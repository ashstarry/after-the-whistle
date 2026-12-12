"""Refresh the geometry in the hand-authored airport case. No network or packages."""
from collections import defaultdict
from heapq import heappop, heappush
import json
import math
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
PACE = {"steady": 0.8, "unhurried": 0.5}
HOTEL = [-122.3381017, 47.6122694]


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def metres(a, b):
    dx = math.radians(b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    return 6371000 * math.hypot(dx, math.radians(b[1] - a[1]))


def length(path):
    return sum(map(metres, path, path[1:]))


def allowed(tags):
    return (tags.get("highway") != "steps" and tags.get("wheelchair") != "no"
            and tags.get("access") not in ("no", "private") and tags.get("foot") != "no")


class Network:
    def __init__(self, filename):
        self.points, self.tags, self.ways = {}, {}, {}
        for item in read(filename)["elements"]:
            key = item["id"]
            if item["type"] == "way":
                self.ways[key] = item
                for n, p in zip(item["nodes"], item["geometry"], strict=True):
                    self.points[n] = [p["lon"], p["lat"]]
            elif item["type"] == "node":
                self.tags[key] = item.get("tags", {})
                self.points[key] = [item["lon"], item["lat"]]

    def shape(self, way):
        return [self.points[n] for n in self.ways[way]["nodes"]]

    def walk(self, start, end, level=None):
        graph = defaultdict(list)
        for wid, way in self.ways.items():
            tags = way["tags"]
            if not allowed(tags) or tags.get("highway") not in ("footway", "pedestrian", "path"):
                continue
            if level is None:
                if tags.get("indoor") == "yes" or tags.get("layer", "0") != "0":
                    continue
            elif tags.get("level") != level:
                continue
            for a, b in zip(way["nodes"], way["nodes"][1:]):
                if not all(allowed(self.tags.get(n, {})) for n in (a, b)):
                    continue
                cost = metres(self.points[a], self.points[b])
                graph[a].append((b, cost, wid))
                graph[b].append((a, cost, wid))

        def snap(p):
            n = min(graph, key=lambda n: metres(p, self.points[n]))
            distance = metres(p, self.points[n])
            if distance > 18:
                raise ValueError(f"Snap too far from {p}")
            if distance:
                print(f"Snap {p} to node {n}, {distance:.1f} m")
            return n

        src, dst = snap(start), snap(end)
        costs, previous, queue = {src: 0}, {}, [(0, src)]
        while queue:
            cost, u = heappop(queue)
            if u == dst:
                break
            if cost > costs[u]:
                continue
            for v, weight, wid in graph[u]:
                if cost + weight < costs.get(v, math.inf):
                    costs[v] = cost + weight
                    previous[v] = u, wid
                    heappush(queue, (costs[v], v))
        if dst not in costs:
            raise ValueError(f"No step-free path from {src} to {dst}")
        nodes, ways = [dst], []
        while nodes[-1] != src:
            n, wid = previous[nodes[-1]]
            nodes.append(n)
            ways.append(wid)
        nodes.reverse()
        ways = list(dict.fromkeys(reversed(ways)))
        kerbs = []
        for n in nodes:
            t = self.tags.get(n, {})
            if t.get("barrier") == "kerb" or "kerb" in t:
                kind = t.get("kerb")
                kerbs.append({"p": self.points[n], "kind": kind if kind in
                              ("lowered", "flush", "raised") else "unknown"})
        return {"path": [self.points[n] for n in nodes], "kerbs": kerbs,
                "osmWays": ways, "crossings": [n for n in nodes if
                    self.tags.get(n, {}).get("highway") == "crossing"],
                "inclines": [t["incline"] for t in
                    [self.tags.get(n, {}) for n in nodes] + [self.ways[w]["tags"] for w in ways]
                    if "incline" in t],
                "lifts": [n for n in nodes if self.tags.get(n, {}).get("highway") == "elevator"]}


def station_route(approach, boarding, lift_minutes, detour=None):
    """Follow level four to a working lift, then level five to the train."""
    walks = [approach] if detour is None else [approach, detour]
    parts = [*walks, boarding]
    path = [approach["path"][0]]
    for part in parts:
        assert path[-1] == part["path"][0]
        path.extend(part["path"][1:])
    # The last few metres on the platform are in the lift allowance.
    values = {
        name: lift_minutes + sum(math.ceil(length(w["path"]) / (60 * speed)) for w in walks)
        for name, speed in PACE.items()
    }
    route = dict(path=path, minutes={"by": "pace", "values": values})
    for key in ("kerbs", "osmWays", "crossings", "inclines", "lifts"):
        route[key] = []
        for part in parts:
            for item in part[key]:
                if item not in route[key]:
                    route[key].append(item)
    return route


def geometry(lift_minutes):
    sea, city = Network("osm-airport.json"), Network("osm.json")
    p = sea.points
    terminal, bridge, entrance = p[11107919128], p[257569489], p[3401292558]
    south, north = p[7722076237], p[7722076252]
    # The D3 jet bridge is a marker only. No public footway through baggage
    # claim joins it to the terminal lift. This line cannot give travel time.
    gate = sea.shape(1167061773)[0]
    approach = sea.walk(entrance, south, "4")
    detour = sea.walk(south, north, "4")
    paths = {
        "claim": {"path": [gate, terminal], "sketch": True},
        "skybridge": sea.walk(terminal, bridge, "4"),
        "gap": sea.walk(bridge, entrance, "4"),
        "south": station_route(approach, sea.walk(south, p[7722076239], "5"), lift_minutes),
        "detour": station_route(approach, sea.walk(north, p[7722076254], "5"), lift_minutes, detour),
        "hotel": city.walk(city.points[2778547420], HOTEL),
    }
    for key in ("skybridge", "south", "detour"):
        route = paths[key]
        for lift in route["lifts"]:
            route["kerbs"].append({"p": p[lift], "kind": "lift"})
    walk = paths["hotel"]
    for crossing in walk["crossings"]:
        sound = city.tags[crossing].get("traffic_signals:sound")
        kind = "crossing-no-sound" if sound == "no" else "crossing"
        walk["kerbs"].append({"p": city.points[crossing], "kind": kind})
    walk["kerbs"].sort(key=lambda mark: walk["path"].index(mark["p"]))
    # Use only connected, northbound rail for the moving train. The preview
    # joins the two extracts schematically and does not drive the train.
    track = sea.shape(34746781)
    rail = track[track.index(p[405102726]):] + sea.shape(165240081)[1:]
    downtown = city.shape(1500859748)
    stop = downtown.index(city.points[3762229908])
    paths["link"] = {"path": rail + downtown[:stop + 1] + [city.points[2778547420]], "sketch": True}
    zones = [
        dict(owner="port", polygon=sea.shape(23772634), label="Sea-Tac", sub="Main terminal", tagAt=terminal),
        dict(owner="transit", polygon=sea.shape(54139654), label="SeaTac/Airport",
             sub="1 Line to Westlake", tagAt=north),
        dict(owner="hotel", polygon=city.shape(331163045), label="Mayflower Park Hotel",
             sub="405 Olive Way", tagAt=HOTEL),
    ]
    for name, route in paths.items():
        dist = length(route["path"])
        if not route.get("sketch"):
            route["metres"] = round(dist, 1)
        print(name, f"{dist:.1f} m", {k: v for k, v in route.items() if k != "path" and v})
    print(f"Train animation {length(rail):.1f} m")
    reference = read("osm-routes.json")
    for area, key in (("airport", "gap"), ("downtown", "hotel")):
        assert paths[key]["path"] == next(iter(reference[area].values()))["path"]
    return paths, zones, rail


def refresh():
    case = read("case.json")
    assumptions = {row["id"]: row["minutes"] for row in case["assumptions"]}
    paths, zones, rail = geometry(assumptions["platformLift"])
    for leg in case["legs"]:
        key = leg["id"]
        if key in assumptions:
            leg["minutes"] = {"fixed": assumptions[key]}
        if key in paths:
            leg.update(paths[key])
            if key == "gap":
                leg["minutes"]["values"] = {
                    name: math.ceil(length(leg["path"]) / (60 * speed))
                    for name, speed in PACE.items()
                }
        elif key == "chair":
            leg["at"] = paths["claim"]["path"][0]
        elif key == "prospect":
            leg["at"] = paths["claim"]["path"][-1]
    case["map"]["zones"] = zones
    mover = case["map"]["movers"][0]
    mover["path"] = rail
    mover["departures"] = [dep["t"] for dep in case["departures"]]
    raw = json.dumps(case, ensure_ascii=False, indent=2)
    raw = re.sub(r"\[\s+(-122\.\d+),\s+(47\.\d+)\s+\]", r"[\1, \2]", raw)
    (HERE / "case.json").write_text(raw + "\n", encoding="utf-8")


if __name__ == "__main__":
    refresh()
