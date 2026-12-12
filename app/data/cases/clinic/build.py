"""Rebuild the geometry in the hand-written clinic case, offline, from this directory.

Run without arguments for an audit only. --write updates just the geometry fields
and pace calculation in case.json. Coordinates from OpenStreetMap contributors.
"""
import argparse
import heapq
import json
import math
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# The Denny end is outside the clinic extract. These are the research.md points.
LIFT = [-122.321094, 47.618383]
EXIT = [-122.321036, 47.618393]
DENNY = [-122.320971, 47.618060]
TERRACE = [-122.320879, 47.605039]
SPEED = {"steady": 0.7, "unhurried": 0.35}  # m/s, for the short transfer only

# OSM via local OpenFreeMap tile 14/2625/5721, planet 20261122_124456_pt.
# Keep the relevant rings/vertices here so rebuilding needs no tile cache.
# Building feature 27771620, ring at the Denny entrance (POI 39694777511).
SOUTH_BUILDING = [
    [-122.3210424, 47.6184768], [-122.3210424, 47.6184551],
    [-122.3210371, 47.6184551], [-122.3210317, 47.6183286],
    [-122.3212463, 47.6183286], [-122.3212463, 47.6183901],
    [-122.3213643, 47.6183901], [-122.3213643, 47.6184768],
    [-122.3210424, 47.6184768],
]
# Transportation 3361255082 (platform) and 539195190 (footways, not steps).
DENNY_PLATFORM = [
    [-122.320962, 47.6181623], [-122.320962, 47.6179598],
    [-122.320978, 47.6179598], [-122.3209834, 47.6181623],
    [-122.320962, 47.6181623],
]
# Project the platform spur onto the long, simplified north-south sidewalk.
# Service road 4327739070 crosses it. Tile does not encode kerb heights.
SERVICE = [-122.3210049, 47.6182563]
APPROACH = [
    EXIT, [-122.3210049, 47.6183937], SERVICE, [-122.3210049, 47.6180646],
    [-122.3209995, 47.6180646], [-122.320978, 47.6180574],
]


def metres(a, b):
    dx = math.radians(b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    dy = math.radians(b[1] - a[1])
    return 6371000 * math.hypot(dx, dy)


def length(path):
    return sum(metres(a, b) for a, b in zip(path, path[1:]))


def allowed(tags):
    return (tags.get("wheelchair") != "no" and tags.get("highway") != "steps"
            and tags.get("access") not in {"private", "no"}
            and tags.get("foot") not in {"private", "no"})


def network():
    # Overpass out geom embeds most untagged nodes only inside ways.
    coords, tags, ways = {}, {}, {}
    for item in json.loads((ROOT / "osm.json").read_text())["elements"]:
        key = item["id"]
        if item["type"] == "node":
            coords[key] = [item["lon"], item["lat"]]
            tags[key] = item.get("tags", {})
        elif item["type"] == "way":
            ways[key] = item
            for n, p in zip(item["nodes"], item["geometry"], strict=True):
                coords[n] = [p["lon"], p["lat"]]
    graph = defaultdict(list)
    for wid, way in ways.items():
        t = way.get("tags", {})
        if t.get("highway") not in {"footway", "pedestrian", "path"} or not allowed(t):
            continue
        if t.get("area") == "yes":
            continue
        nodes = way["nodes"]
        for a, b in zip(nodes, nodes[1:]):
            if allowed(tags.get(a, {})) and allowed(tags.get(b, {})):
                d = metres(coords[a], coords[b])
                graph[a].append((b, d, wid))
                graph[b].append((a, d, wid))
    return graph, coords, tags, ways


def shortest(graph, start, end):
    dist, prev, queue = {start: 0}, {}, [(0, start)]
    while queue:
        d, u = heapq.heappop(queue)
        if u == end:
            break
        if d > dist[u]:
            continue
        for v, cost, way in graph[u]:
            if d + cost < dist.get(v, math.inf):
                dist[v] = d + cost
                prev[v] = (u, way)
                heapq.heappush(queue, (d + cost, v))
    else:
        raise ValueError("No connected step-free path between snapped points")
    nodes, edges = [end], []
    while nodes[-1] != start:
        u, way = prev[nodes[-1]]
        nodes.append(u)
        edges.append(way)
    return nodes[::-1], list(dict.fromkeys(reversed(edges)))


def geometry():
    graph, coords, tags, ways = network()
    door = coords[3404864097]

    def snap(p):
        return min(graph, key=lambda n: metres(p, coords[n]))

    def points(wid):
        return [coords[n] for n in ways[wid]["nodes"]]

    nodes, edges = shortest(graph, snap(TERRACE), snap(door))
    gap = [coords[n] for n in nodes]
    print(f"Terrace platform centre to first node {metres(TERRACE, gap[0]):.2f} m")
    print(f"Sidewalk {length(gap):.2f} m, last node to door {metres(gap[-1], door):.2f} m")
    print("Ways", edges)
    saved = json.loads((ROOT / "evidence/osm-routes-stepfree.json").read_text())
    if gap != saved["SB platform 336125512 -> NJB entrance"]["path"]:
        raise ValueError("Route differs from the archived walk. Review copy and slopes.")
    kerbs, crossings, inclines, lifts = [], [], [], []
    for n in nodes:
        t = tags.get(n, {})
        if t.get("barrier") == "kerb" or "kerb" in t:
            kerbs.append({"p": coords[n], "kind": t.get("kerb", "unknown")})
        if t.get("highway") == "crossing":
            crossings.append(n)
            print("Crossing", n, t)
        if t.get("highway") == "elevator":
            lifts.append(n)
        if "incline" in t:
            inclines.append((n, t["incline"]))
    for wid in edges:
        t = ways[wid]["tags"]
        if "incline" in t:
            inclines.append((wid, t["incline"]))
    # At two service alleys the map records a crossing but no kerb either way.
    # A marker denotes missing information, not a physical kerb.
    for n in crossings:
        if any(n in w["nodes"] and w.get("tags", {}).get("service") == "alley"
               for w in ways.values()):
            kerbs.append({"p": coords[n], "kind": "unknown"})
    print("Kerb marks", kerbs, "inclines", inclines, "lifts", lifts)
    samples = json.loads((ROOT / "evidence/usgs-elevation-terrace-to-njb.json").read_text())
    hill = [s for s in samples if 120 <= s[0] <= 195]
    print("Sample grades (%)", [round(100 * (b[3]-a[3]) / (b[0]-a[0]), 1)
                               for a, b in zip(hill, hill[1:])])

    # City rail supplies the very short piece north of the first full track way.
    tracks = json.loads((ROOT / "../../city.json").read_text())["tram"]
    rail = points(318161537)
    join = [round(v, 5) for v in rail[0]]
    stub = next(line for line in tracks if line[0] == join and line[-1][1] >= DENNY[1])
    start = min(range(len(stub)), key=lambda i: metres(stub[i], DENNY))
    stop = ways[318161537]["nodes"].index(3295692390)  # stop position 41988
    ride = stub[start:0:-1] + rail[:stop+1]
    print(f"Southbound track {length(ride):.2f} m, Denny platform offset {metres(DENNY, ride[0]):.2f} m")
    print(f"Terrace track to sidewalk node {metres(ride[-1], gap[0]):.2f} m")
    pace = {k: math.ceil(length(APPROACH) / v / 60) for k, v in SPEED.items()}
    print(f"South exit to Denny {length(APPROACH):.2f} m along footways, pace {pace}")
    print(f"Lift to exit {metres(LIFT, EXIT):.2f} m straight. Station kerb unknown.")
    legs = {
        "start": {"at": EXIT},
        "transfer": {"path": APPROACH, "minutes": {"by": "pace", "values": pace},
                     "kerbs": [{"p": SERVICE, "kind": "unknown"}]},
        "board": {"at": DENNY}, "ride": {"path": ride},
        "gap": {"path": gap, "kerbs": kerbs},
        "clinic-detour": {"at": door}, "desk": {"at": door},
    }
    zones = [SOUTH_BUILDING, DENNY_PLATFORM, points(336125512), points(228887619)]
    return legs, zones


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    legs, zones = geometry()
    if args.write:
        target = ROOT / "case.json"
        case = json.loads(target.read_text())
        for leg in case["legs"]:
            leg.update(legs[leg["id"]])
        for zone, polygon in zip(case["map"]["zones"], zones, strict=True):
            zone["polygon"] = polygon
        case["map"]["movers"][0]["path"] = legs["ride"]["path"]
        target.write_text(json.dumps(case, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
