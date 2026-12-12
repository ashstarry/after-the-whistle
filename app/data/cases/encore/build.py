"""Refresh only the geometry and pace calculations in the adjacent case.json.

Run with --report to inspect routes without writing. All inputs are local.
Map data © OpenStreetMap contributors, ODbL, 2026-12-12T07:45:21Z.
"""
import argparse
import heapq
import json
import math
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASE = HERE / "case.json"
PACE = {"steady": 0.8, "unhurried": 0.5}  # m/s, adjustable scenarios
ARENA = [-122.354041, 47.622121]
SC = [-122.349690, 47.621252]
WEST = [-122.337013, 47.612046]
LINK = [-122.336488, 47.611776]
CLOSED = {56629740, 335668923}  # Seattle Center pedestrian detour


def metres(a, b):
    dx = math.radians(b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    return 6371000 * math.hypot(dx, math.radians(b[1] - a[1]))


def length(path):
    return sum(metres(a, b) for a, b in zip(path, path[1:]))


def allowed(t):
    return (t.get("wheelchair") != "no" and t.get("highway") != "steps"
            and t.get("foot") not in ("no", "private")
            and t.get("access") not in ("no", "private"))


def street(t):
    return (t.get("highway") in ("footway", "pedestrian", "path")
            and t.get("level", "0") == "0" and t.get("layer", "0") == "0"
            and t.get("indoor") != "yes" and t.get("bridge") != "yes")


class Network:
    def __init__(self):
        items = json.loads((HERE / "osm.json").read_text())["elements"]
        self.xy = {e["id"]: [e["lon"], e["lat"]] for e in items if e["type"] == "node"}
        self.tags = {e["id"]: e["tags"] for e in items if e["type"] == "node" and "tags" in e}
        self.ways = {e["id"]: e for e in items if e["type"] == "way"}

    def points(self, nodes):
        return [self.xy[n] for n in nodes]

    def outline(self, wid):
        points = self.points(self.ways[wid]["nodes"])
        assert points[0] == points[-1]
        return points

    def graph(self, accept):
        graph = defaultdict(list)
        for wid, w in self.ways.items():
            t = w.get("tags", {})
            if wid in CLOSED or not allowed(t) or not accept(t):
                continue
            for a, b in zip(w["nodes"], w["nodes"][1:]):
                if allowed(self.tags.get(a, {})) and allowed(self.tags.get(b, {})):
                    distance = metres(self.xy[a], self.xy[b])
                    graph[a].append((b, distance, wid))
                    graph[b].append((a, distance, wid))
        return graph

    def snap(self, graph, point, limit=1):
        n = min(graph, key=lambda i: metres(point, self.xy[i]))
        if metres(point, self.xy[n]) > limit:
            raise ValueError(f"No close node at {point}")
        return n

    def route(self, graph, start, end):
        distances, previous, queue = {start: 0}, {}, [(0, start)]
        while queue:
            d, u = heapq.heappop(queue)
            if u == end:
                break
            if d > distances[u]:
                continue
            for v, delta, wid in graph.get(u, []):
                if d + delta < distances.get(v, math.inf):
                    distances[v] = d + delta
                    previous[v] = (u, wid)
                    heapq.heappush(queue, (distances[v], v))
        if end not in distances:
            raise ValueError(f"No connection from {start} to {end}")
        nodes, ways = [end], []
        while nodes[-1] != start:
            node, wid = previous[nodes[-1]]
            nodes.append(node)
            ways.append(wid)
        return nodes[::-1], list(dict.fromkeys(ways[::-1]))

    def walk(self, graph, start, end, prefix=()):
        nodes, ways = self.route(graph, start, end)
        path = [*prefix, *self.points(nodes)]
        attrs = {"path": path, "metres": round(length(path), 1),
                 "kerbs": [], "crossings": [], "inclines": [], "lifts": [], "barriers": []}
        for n in nodes:
            t = self.tags.get(n, {})
            p = self.xy[n]
            if "kerb" in t or t.get("barrier") == "kerb":
                kind = t.get("kerb")
                attrs["kerbs"].append({"p": p, "kind": kind if kind in
                                       ("lowered", "flush", "raised") else "unknown"})
            if "crossing" in t or t.get("highway") == "crossing":
                attrs["crossings"].append({"p": p, "kind": t.get("crossing", "unknown")})
            if "incline" in t:
                attrs["inclines"].append({"p": p, "incline": t["incline"]})
            if t.get("highway") == "elevator":
                attrs["lifts"].append({"p": p, "level": t.get("level", "unknown")})
            if "barrier" in t:
                attrs["barriers"].append({"p": p, "kind": t["barrier"]})
        for wid in ways:
            t = self.ways[wid]["tags"]
            if "incline" in t:
                attrs["inclines"].append({"way": wid, "incline": t["incline"]})
            if t.get("footway") == "crossing" or "crossing" in t:
                attrs["crossings"].append({"way": wid, "kind": t.get("crossing", "unknown")})
        return attrs


def geometry():
    osm = Network()
    foot = osm.graph(street)
    gate = osm.snap(foot, [-122.353272, 47.621457])
    station = osm.snap(foot, [-122.349994, 47.621130])
    museum = osm.snap(foot, [-122.348721, 47.621667])
    gap = osm.walk(foot, gate, station)
    pickup = osm.walk(foot, station, museum)
    # The covered footway runs down the platform. Use the western platform
    # access node, not the far end of the polygon or a speculative gate number.
    approach = osm.walk(foot, station, 5767157138)
    # Westlake is an area, not a routable line. Inside its convex platform,
    # join the research boarding point to the only level-2 footway connection.
    upper = osm.graph(lambda t: t.get("level") == "2" and t.get("highway") == "footway")
    door, = set(osm.ways[333355316]["nodes"]).intersection(upper)
    lift = osm.snap(upper, [-122.336859, 47.611874])
    handoff = osm.walk(upper, door, lift, prefix=[WEST])
    rail = osm.graph(lambda t: t.get("railway") == "monorail")
    # Pick a connected pair of stop positions on a single beam.
    stops = {n for n in rail if osm.tags.get(n, {}).get("railway") == "stop"}
    start = osm.snap(stops & set(osm.ways[394955955]["nodes"]), SC, 12)
    finish = osm.snap(stops, WEST, 12)
    ride = osm.points(osm.route(rail, start, finish)[0])
    # Only the downtown portion of the southbound 1 Line is in the extract.
    track = osm.ways[1500859747]["nodes"]
    link = osm.points(track[track.index(3401122597):])
    for name, walk in [("campus", gap), ("approach", approach), ("handoff", handoff),
                       ("pickup", pickup)]:
        print(name, {k: v for k, v in walk.items() if k != "path"})
    print(f"Monorail {length(ride):.1f} m, southbound track shown {length(link):.1f} m")
    print(f"Lift to Link {metres(osm.xy[lift], LINK):.1f} m apart in plan only")
    print(f"Platform to lift {metres(WEST, osm.xy[lift]):.1f} m in a straight line")
    print(f"Boarding and alighting offsets {metres(approach['path'][-1], ride[0]):.1f}, "
          f"{metres(ride[-1], WEST):.1f} m")
    if round(gap["metres"]) != 421 or gap["kerbs"] or gap["inclines"]:
        raise ValueError("Campus map changed, review the story before rebuilding")

    for walk in [gap, pickup]:
        walk["minutes"] = {"by": "pace", "values": {
            name: math.ceil(length(walk["path"]) / (60 * speed)) for name, speed in PACE.items()}}
    legs = {
        "exit": {"at": osm.xy[gate]},
        "gap": gap,
        "queue": approach,
        "ride": {"path": ride, "metres": round(length(ride), 1)},
        "lift": handoff,
        "link": {"at": LINK},
        "pickup": pickup,
    }

    def zone(way, owner, label, sub, tag):
        return {"owner": owner, "polygon": osm.outline(way), "label": label, "sub": sub, "tagAt": tag}

    alternate = osm.snap(foot, [-122.354720, 47.621455])
    paths = [osm.walk(foot, a, b)["path"] for a in (gate, alternate) for b in (station, museum)]
    print("Illustrative crowd paths (m)", [round(length(p)) for p in paths])
    # No scheduled departure is expressed relative to the final horn.
    view = {
        "zones": [
            zone(25123756, "host", "Climate Pledge Arena", "Guest Services", ARENA),
            zone(637649471, "mono", "Seattle Center", "Monorail entrance", osm.xy[station]),
            zone(333355314, "mono", "Boarding gates", "Monorail staff", SC),
            zone(36869314, "mall", "Westlake Center", "Check elevator hours", [-122.337514, 47.612042]),
            zone(333355312, "mono", "Westlake Monorail", "Third floor", WEST),
            zone(774680182, "transit", "Southbound 1 Line", "Sound Transit", LINK),
        ],
        "movers": [
            {"kind": "monorail", "label": "To Westlake", "path": ride, "departures": []},
            {"kind": "train", "label": "Toward Columbia City", "path": link, "departures": []},
        ],
        "crowd": {"paths": paths, "n": 120},
        "alerts": [
            {"at": [-122.35143, 47.6227], "label": "3rd Ave N detour", "sub": "Use Seattle Storm Way"},
            {"at": osm.xy[lift], "label": "Westlake elevator", "sub": "Check after-hours access"},
        ],
    }
    return legs, view


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report", action="store_true", help="compute without writing")
    args = parser.parse_args()
    legs, view = geometry()
    if not args.report:
        case = json.loads(CASE.read_text())
        for leg in case["legs"]:
            leg.update(legs[leg["id"]])
        case["map"] = view
        CASE.write_text(json.dumps(case, ensure_ascii=False, indent=2) + "\n")
