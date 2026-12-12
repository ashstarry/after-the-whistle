"""Refresh the geometry in case.json from the local OpenStreetMap and Seattle snapshots.

Run from anywhere with Python 3. No network, third-party modules or intermediate
files. Editorial copy and the booth-to-boat dial live in case.json.
"""
from collections import defaultdict
import heapq
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
WALK = {"footway", "path", "pedestrian", "corridor", "elevator", "service"}
SPEED = {"steady": 0.9, "careful": 0.65}  # effective m/s, including crossings
SIGNALS = {
    10744496274: "2nd Ave and Cherry St",
    10742720635: "2nd Ave and Columbia St",
    10742852392: "1st Ave and Columbia St",
}
YESLER_CROSSING = 10744555673  # 3rd and James, only on the detour


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def metres(a, b):
    dx = math.radians(a[0] - b[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    return 6371000 * math.hypot(dx, math.radians(a[1] - b[1]))


def allowed(tags):
    return (tags.get("wheelchair") != "no" and tags.get("highway") != "steps"
            and tags.get("access") not in ("private", "no", "destination")
            and tags.get("foot") not in ("private", "no", "destination")
            and tags.get("exit") != "only")


class Walk:
    def __init__(self):
        self.points, self.tags, self.ways = {}, {}, {}
        self.edges = defaultdict(list)
        for item in read("osm.json")["elements"]:
            if item["type"] == "node":
                self.tags[item["id"]] = item.get("tags", {})
            elif item["type"] == "way":
                self.ways[item["id"]] = item
                # Overpass out geom includes many points only inside ways.
                for n, p in zip(item["nodes"], item["geometry"]):
                    self.points[n] = [p["lon"], p["lat"]]
        for i, way in self.ways.items():
            tags = way.get("tags", {})
            if tags.get("highway") not in WALK or not allowed(tags):
                continue
            nodes = way["nodes"]
            for a, b in zip(nodes, nodes[1:]):
                if not all(allowed(self.tags.get(n, {})) for n in (a, b)):
                    continue
                length = metres(self.points[a], self.points[b])
                self.edges[a].append((b, length, i))
                self.edges[b].append((a, length, i))

    def snap(self, point):
        n = min(self.edges, key=lambda i: metres(point, self.points[i]))
        assert metres(point, self.points[n]) < 1, point
        return n

    def shortest(self, start, end):
        queue = [(0, start)]
        best, prev = {start: 0}, {}
        while queue:
            d, u = heapq.heappop(queue)
            if u == end:
                break
            if best[u] < d:
                continue
            for v, length, way in self.edges[u]:
                if d + length < best.get(v, math.inf):
                    best[v] = d + length
                    prev[v] = u, way
                    heapq.heappush(queue, (best[v], v))
        if end not in best:
            raise ValueError(f"No step-free walk from {start} to {end}")
        nodes, ways = [end], []
        while nodes[-1] != start:
            n, w = prev[nodes[-1]]
            nodes.append(n)
            ways.append(w)
        return nodes[::-1], ways[::-1]

    def shape(self, way):
        return [self.points[n] for n in self.ways[way]["nodes"]]

    def stretch(self, *stops, approach=()):
        nodes, ways = [stops[0]], []
        for start, end in zip(stops, stops[1:]):
            section, used = self.shortest(start, end)
            nodes.extend(section[1:])
            ways.extend(used)
        path = [*approach, *(self.points[n] for n in nodes)]
        length = sum(metres(p, q) for p, q in zip(path, path[1:]))
        kerbs, crossings, lifts, inclines = [], [], [], []
        for n in nodes:
            t, point = self.tags.get(n, {}), self.points[n]
            if "kerb" in t or t.get("barrier") == "kerb":
                kerbs.append({"p": point, "kind": t.get("kerb", "unknown")})
            if t.get("highway") == "crossing":
                crossings.append(point)
            if t.get("highway") == "elevator":
                lifts.append(point)
            if "incline" in t:
                inclines.append(t["incline"])
        for w in dict.fromkeys(ways):
            t = self.ways[w]["tags"]
            if "incline" in t:
                inclines.append(t["incline"])
            if t.get("highway") == "elevator":
                lifts.append(self.shape(w)[0])
        return dict(path=path, metres=round(length, 1), kerbs=kerbs, crossings=crossings,
                    lifts=lifts, inclines=inclines)


def midpoint(a, b):
    return [round((x + y) / 2, 7) for x, y in zip(a, b)]


def geometry():
    walk = Walk()
    james = walk.snap([-122.331938, 47.602649])
    yesler = walk.snap([-122.330893, 47.601994])
    landing = walk.snap([-122.337900, 47.602950])
    slip = walk.snap([-122.339841, 47.602895])
    door = walk.snap([-122.339280, 47.602740])
    station = walk.shape(916405941)
    # OSM does not join the platform to either lift. Illustrate the walk
    # from the north end along the platform axis, then to each lift symbol.
    north = midpoint(*station[:2])
    south = midpoint(*station[2:4])
    lift = walk.points[3397390369]
    length = metres(north, south)
    fraction = (length**2 + metres(north, lift)**2 - metres(south, lift)**2) / (2 * length**2)
    assert 0 < fraction < 1
    turn = [round(a + fraction * (b - a), 7) for a, b in zip(north, south)]
    routes = {
        "station": walk.stretch(3397390369, james, approach=[north, turn]),
        "other-lift": walk.stretch(yesler, approach=[north, south]),
        # Keep the three researched intersections, using the sidewalk on
        # 2nd instead of the destination-only alley from James to Cherry.
        "gap": walk.stretch(james, *SIGNALS, landing),
        "detour": walk.stretch(yesler, YESLER_CROSSING, *SIGNALS, landing),
        # Via the ticket walkway and a mapped entrance. The direct route
        # through node 11391442469 would enter through an exit-only door.
        "help": walk.stretch(landing, 11391427968, door, slip),
    }
    # The careful pace allows more time at crossings, only outdoors.
    for key in ("station", "other-lift"):
        leg = routes[key]
        leg["minutes"] = {"fixed": math.ceil(leg["metres"] / (60 * SPEED["steady"]))}

    rows = read("evidence/sdot-signals-route.json")["features"]
    signals = {r["attributes"]["UNITDESC"].strip(): r["attributes"]["PEDAUDIODEVICEYN"]
               for r in rows}
    for key in ("gap", "detour"):
        leg = routes[key]
        leg["minutes"] = {"by": "pace", "values": {
            k: math.ceil(leg["metres"] / (60 * v)) for k, v in SPEED.items()}}
        assert len(leg["kerbs"]) == (8 if key == "gap" else 10)
        assert all(k["kind"] == "lowered" for k in leg["kerbs"])
        # One mark per intersection, even where the map splits a crossing.
        streets = {YESLER_CROSSING: "3rd Ave and James St"} if key == "detour" else {}
        for node, street in (streets | SIGNALS).items():
            point = walk.points[node]
            assert point in leg["crossings"] and signals[street.upper()] == "N"
            if node in SIGNALS:
                assert walk.tags[node]["traffic_signals:sound"] == "no"
            leg["kerbs"].append({"p": point, "kind": "crossing-no-sound"})
        leg["kerbs"].sort(key=lambda mark: leg["path"].index(mark["p"]))
    ferry = walk.shape(332476322)
    assert ferry[0] == routes["help"]["path"][-1]
    return routes, station, walk.shape(1154870285), ferry


def main():
    case = read("case.json")
    legs = {leg["id"]: leg for leg in case["legs"]}
    routes, station, terminal, ferry = geometry()
    for key, route in routes.items():
        legs[key].update(route)
        print(key, route["metres"], "m", legs[key]["minutes"],
              "crossing nodes", len(route["crossings"]), "lifts", route["lifts"],
              "inclines", route["inclines"])
    for assumption, key in zip(case["assumptions"], ("station", "other-lift"), strict=True):
        assumption["minutes"] = legs[key]["minutes"]["fixed"]
    legs["sailing"]["at"] = ferry[0]
    chart = case["map"]
    chart["zones"][0]["polygon"] = station
    chart["zones"][1]["polygon"] = terminal
    # The alert has its own heading so it reads naturally in the text plan.
    chart["alerts"][0]["at"] = ferry[0]
    chart["movers"][0].update(path=ferry, departures=[d["t"] for d in case["departures"]])
    (HERE / "case.json").write_text(json.dumps(case, ensure_ascii=False, indent=2) + "\n",
                                    encoding="utf-8")


if __name__ == "__main__":
    main()
