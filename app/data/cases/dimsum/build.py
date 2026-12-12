"""Rebuild the geometry and walking times in the authored case.json, offline.

OpenStreetMap contributors, ODbL. Run from any directory. Only case.json changes.
"""
import heapq
import json
import math
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
PACE = {"steady": 0.8, "rests": 0.5}  # assumed average metres/second
DOOR = [-122.32262, 47.59828]  # museum description and building outline


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


nodes, ways = {}, {}
for item in read("osm.json")["elements"]:
    if item["type"] == "node":
        # Overpass returns some nodes a second time without their tags.
        if item.get("tags") or item["id"] not in nodes:
            nodes[item["id"]] = item
    elif item["type"] == "way":
        ways[item["id"]] = item


def xy(n):
    return [nodes[n]["lon"], nodes[n]["lat"]]


def distance(p, q):
    dx = (p[0] - q[0]) * math.cos(math.radians((p[1] + q[1]) / 2))
    return 6371000 * math.radians(math.hypot(dx, p[1] - q[1]))


def allowed(t):
    return (t.get("highway") != "steps" and t.get("wheelchair") != "no"
            and t.get("access") not in ("private", "no")
            and t.get("foot") not in ("private", "no") and t.get("kerb") != "raised")


def graph():
    edges = defaultdict(list)
    for wid, way in ways.items():
        t = way.get("tags", {})
        if t.get("highway") not in ("footway", "pedestrian", "path", "elevator"):
            continue
        if not allowed(t) or t.get("layer", "0") != "0" or t.get("bridge") == "yes":
            continue
        ns = way["nodes"]
        for a, b in zip(ns, ns[1:]):
            if all(allowed(nodes[n].get("tags", {})) for n in (a, b)):
                edges[a].append((b, wid))
                edges[b].append((a, wid))
    return edges


def snap(edges, p):
    return min(edges, key=lambda n: distance(xy(n), p))


def platform_snap(edges, wid, stop):
    # Split the mapped longitudinal platform path at the boarding position.
    # Nearest isolated sidewalk nodes can be across a traffic lane.
    ns = ways[wid]["nodes"]
    for a, b in zip(ns, ns[1:]):
        x, y = xy(a)
        u, v = xy(b)
        if min(x, u) < xy(stop)[0] < max(x, u) and abs(v - y) < 0.00001:
            # On the 7th Ave platform take the edge shared with the exit path.
            if wid == 425646006 and 4249361346 not in (a, b):
                continue
            f = (xy(stop)[0] - x) / (u - x)
            n = -stop
            nodes[n] = {"lon": xy(stop)[0], "lat": round(y + (v - y) * f, 7)}
            for end, other in ((a, b), (b, a)):
                edges[end].remove((other, wid))
                edges[end].append((n, wid))
                edges[n].append((end, wid))
            return n
    raise ValueError(f"No platform segment for {stop}")


def shortest(edges, start, finish):
    best, prev = {start: 0}, {}
    queue = [(0, start)]
    while queue:
        d, a = heapq.heappop(queue)
        if d > best[a]:
            continue
        if a == finish:
            path, route = [a], []
            while a != start:
                a, wid = prev[a]
                path.append(a)
                route.append(wid)
            return path[::-1], route[::-1]
        for b, wid in edges[a]:
            cost = d + distance(xy(a), xy(b))
            if cost < best.get(b, math.inf):
                best[b] = cost
                prev[b] = a, wid
                heapq.heappush(queue, (cost, b))
    raise ValueError(f"No step-free path from {start} to {finish}")


def geometry(ns, route):
    path = [xy(n) for n in ns]
    length = sum(distance(a, b) for a, b in zip(path, path[1:]))
    kerbs, crossings, inclines, lifts = [], [], [], []
    for wid in dict.fromkeys(route):
        t = ways[wid].get("tags", {})
        if "incline" in t:
            inclines.append({"way": wid, "value": t["incline"]})
        if t.get("highway") == "elevator":
            lifts.append({"way": wid})
    for i, n in enumerate(ns):
        t = nodes[n].get("tags", {})
        near = [ways[w].get("tags", {}) for w in route[max(0, i-1):i+1]]
        if t.get("highway") == "crossing":
            kind = t.get("crossing", "unmarked" if t.get("crossing:markings") == "no" else "unknown")
            crossings.append({"p": xy(n), "kind": kind})
            # A crossing on a continuous sidewalk may have no separate kerb nodes.
            if "kerb" not in t and not any(w.get("footway") == "crossing" for w in near):
                kerbs.append({"p": xy(n), "kind": "unknown"})
        if "kerb" in t or t.get("barrier") == "kerb":
            kerbs.append({"p": xy(n), "kind": t.get("kerb", "unknown")})
        if "incline" in t:
            inclines.append({"p": xy(n), "value": t["incline"]})
        if t.get("highway") == "elevator":
            lifts.append({"p": xy(n)})
    return dict(path=path, metres=round(length, 2), kerbs=kerbs, crossings=crossings,
                inclines=inclines, lifts=lifts)


def routes():
    edges = graph()
    king = snap(edges, xy(281774974))
    jackson = snap(edges, xy(281774914))
    door = snap(edges, DOOR)
    for n, ref in ((3404819552, "1652"), (3404819553, "1651")):
        tags = nodes[n]["tags"]
        assert (tags["name"], tags["ref"], tags["wheelchair"]) == ("5th & Jackson", ref, "yes")
    rail = ways[1059789995]["nodes"]
    start, end = 3404819552, 3295641460
    ride = rail[rail.index(start):rail.index(end)+1]
    board = platform_snap(edges, 647548982, start)
    alight = platform_snap(edges, 425646006, end)
    walks = {"gap": (king, door), "approach": (jackson, board), "last": (alight, door)}
    result = {k: geometry(*shortest(edges, *pair)) for k, pair in walks.items()}
    result["ride"] = geometry(ride, [1059789995] * (len(ride)-1))
    return result


def check_evidence(trips):
    # Fail before overwriting the case if new geometry invalidates the authored facts.
    for key, archive in (("gap", "stationB_to_entrance"), ("last", "streetcar7th_to_entrance")):
        saved = read(f"evidence/{archive}.json")
        path = trips[key]["path"][1 if key == "last" else 0:]
        assert len(path) == len(saved) and max(map(distance, path, saved)) < 0.1
    elevations = read("evidence/usgs-epqs-elevations.json")["stationB_to_entrance"]
    assert round(elevations[-1]["z"] - elevations[0]["z"]) == 17
    for end in (0, -1):
        assert distance(trips["gap"]["path"][end], elevations[end]["at"]) < 0.1
    for key, metres in (("gap", 461), ("approach", 86), ("ride", 280), ("last", 213)):
        assert round(trips[key]["metres"]) == metres
        assert not trips[key]["lifts"] and not trips[key]["inclines"]


def rebuild():
    trips = routes()
    check_evidence(trips)
    for key, leg in trips.items():
        print(key, leg["metres"], "m", leg["path"][0], leg["path"][-1],
              "kerbs", [k["kind"] for k in leg["kerbs"]],
              "crossing nodes", [c["kind"] for c in leg["crossings"]],
              "inclines", leg["inclines"], "lifts", leg["lifts"])
    case = read("case.json")
    legs = {leg["id"]: leg for leg in case["legs"]}
    for key, geo in trips.items():
        legs[key].update(geo)
        if key != "ride":
            values = {k: math.ceil(geo["metres"] / (60 * v)) for k, v in PACE.items()}
            legs[key]["minutes"] = {"by": "pace", "values": values}
    for key, move, index in (("king", "gap", 0), ("jackson", "approach", 0),
                             ("wait", "approach", -1), ("desk", "gap", -1)):
        legs[key]["at"] = trips[move]["path"][index]
    for zone in case["map"]["zones"]:
        zone["polygon"] = [xy(n) for n in ways[zone["way"]]["nodes"]]
    case["map"]["movers"][0]["path"] = trips["ride"]["path"]
    (HERE / "case.json").write_text(json.dumps(case, ensure_ascii=False, indent=2) + "\n",
                                    encoding="utf-8")


if __name__ == "__main__":
    rebuild()
