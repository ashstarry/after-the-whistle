"""Refresh mapped paths and timed legs in case.json, or audit with --check."""
import argparse
import heapq
import json
import math
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
CASE = HERE / "case.json"
PACE = {"steady": 0.8, "unhurried": 0.6}  # meters per second, editable scenario
CLOCK, LELAND, WESTERN, GARAGE = 4217400413, 4839184531, 8035332739, 8035332737
WESTLAKE, DOOR = 3397455479, 3717470484
# Last upper footway point before steps and a separate plaza vertex at the
# southeast corner. Neither is an elevator. Never route across this missing link.
UPPER, PLAZA = 11685314887, 8653585205
STRETCHES = {
    "origin": (WESTLAKE, CLOCK),
    "arcade": (CLOCK, LELAND),
    "western": (LELAND, WESTERN),
    "pergola": (WESTERN, GARAGE),
    "gap": (GARAGE, DOOR),
    "overlook": (GARAGE, UPPER),
    "promenade": (PLAZA, DOOR),
}
STOPS = {"garage": GARAGE, "pavilion": UPPER, "tickets": DOOR}
ZONES = [
    (231357660, "market", "Main Arcade", "Pike Place Market"),
    (184870422, "market", "Market garage", "Elevator to Alaskan Way"),
    (1256939021, "aquarium", "Ocean Pavilion", "Where’s the elevator?"),
    (774680182, "transit", "Westlake", "Link platform"),
    (774680524, "transit", "Westlake", "Link platform"),
]


def metres(a, b):
    x = math.radians(b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    return 6371000 * math.hypot(x, math.radians(b[1] - a[1]))


def allowed(tags):
    return (tags.get("highway") != "steps" and tags.get("wheelchair") != "no"
            and tags.get("access") not in ("private", "no")
            and tags.get("foot") not in ("private", "no"))


class Network:
    def __init__(self):
        self.xy, self.tags, self.ways = {}, defaultdict(dict), {}
        self.adj = defaultdict(list)
        for e in json.loads((HERE / "osm.json").read_text())["elements"]:
            i = e["id"]
            if e["type"] == "node":
                # Overpass returns some tagged nodes again without their tags.
                self.xy[i] = [e["lon"], e["lat"]]
                self.tags[i].update(e.get("tags", {}))
            elif e["type"] == "way":
                self.ways[i] = e
        for i, way in self.ways.items():
            t = way["tags"]
            if not allowed(t) or t.get("highway") not in (
                    "footway", "corridor", "pedestrian", "path", "service"):
                continue
            for a, b in zip(way["nodes"], way["nodes"][1:]):
                if allowed(self.tags[a]) and allowed(self.tags[b]):
                    d = metres(self.xy[a], self.xy[b])
                    self.adj[a].append((b, d, i))
                    self.adj[b].append((a, d, i))

    def snap(self, n):
        if n in self.adj:
            return n
        return min(self.adj, key=lambda i: metres(self.xy[i], self.xy[n]))

    def route(self, start, end):
        start, end = self.snap(start), self.snap(end)
        best, via, queue = {start: 0}, {}, [(0, start)]
        while queue:
            d, a = heapq.heappop(queue)
            if d != best[a]:
                continue
            if a == end:
                break
            for b, length, way in self.adj[a]:
                if d + length < best.get(b, math.inf):
                    best[b] = d + length
                    via[b] = a, way
                    heapq.heappush(queue, (d + length, b))
        else:
            raise ValueError(f"No mapped step-free connection from {start} to {end}")
        nodes, ways = [end], []
        while nodes[-1] != start:
            prev, way = via[nodes[-1]]
            nodes.append(prev)
            ways.append(way)
        nodes.reverse()
        ways = list(dict.fromkeys(reversed(ways)))
        kerbs, crossings, lifts, inclines = [], [], [], []
        for i in nodes:
            t, p = self.tags[i], self.xy[i]
            if "kerb" in t or t.get("barrier") == "kerb":
                kerbs.append({"p": p, "kind": t.get("kerb", "unknown"),
                              "tactile": t.get("tactile_paving", "unknown")})
            if t.get("highway") == "crossing":
                crossings.append({"p": p, "node": i, "signals": t.get("crossing:signals", "unknown")})
            if t.get("highway") == "elevator":
                lifts.append(i)
            if "incline" in t:
                inclines.append({"node": i, "value": t["incline"]})
        for w in ways:
            if "incline" in self.ways[w]["tags"]:
                inclines.append({"way": w, "value": self.ways[w]["tags"]["incline"]})
        # These three crossing nodes have no mapped kerb on either side.
        # Show one unknown per location rather than inventing pairs of kerbs.
        for c in crossings:
            if c["node"] in (13772874505, 10708070565, 10708070559):
                kerbs.append({"p": c["p"], "kind": "unknown"})
        return dict(path=[self.xy[n] for n in nodes], metres=round(best[end], 2),
                    ways=ways, kerbs=kerbs, crossings=crossings, inclines=inclines, lifts=lifts)

    def zone(self, way, owner, label, sub):
        points = [self.xy[i] for i in self.ways[way]["nodes"]]
        if points[0] != points[-1]:
            raise ValueError(f"Open outline {way}")
        center = [round(sum(axis) / len(axis), 7) for axis in zip(*points[:-1])]
        return dict(owner=owner, label=label, sub=sub, polygon=points, tagAt=center)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="audit without writing")
    args = parser.parse_args()
    net = Network()
    for n in (CLOCK, DOOR):
        print(f"Snap {n} to {net.snap(n)} by {metres(net.xy[n], net.xy[net.snap(n)]):.1f} m")
    routes = {name: net.route(a, b) for name, (a, b) in STRETCHES.items()}
    for name, r in routes.items():
        print(name, r["metres"], "m", [k["kind"] for k in r["kerbs"]],
              "crossing nodes", [c["node"] for c in r["crossings"]],
              "inclines", r["inclines"], "lifts", r["lifts"])
    print("Unrouted Pavilion transition, endpoints",
          round(metres(net.xy[UPPER], net.xy[PLAZA]), 1), "m apart")
    # A changed snapshot must not silently leave the old distances, crossings
    # and directions in the narrative. Check against the researcher's traces.
    reference = json.loads((HERE / "routes.json").read_text())["legs"]
    for key, names in (
        ("market_to_leland", ("arcade",)),
        ("leland_to_garage_elevator", ("western", "pergola")),
        ("garage_elevator_to_aquarium_door", ("gap",)),
        ("westlake_A1_to_clock", ("origin",)),
    ):
        ways = list(dict.fromkeys(w for name in names for w in routes[name]["ways"]))
        length = sum(routes[name]["metres"] for name in names)
        if round(length) != reference[key]["m"] or ways != reference[key]["ways"]:
            raise SystemExit(f"Review changed route before publishing: {key}")
    data = json.loads(CASE.read_text())
    # The shared checker only indexes the live pages. Also guard the exact
    # excerpts and archive paths of the background pages against the research.
    originals = {s["id"]: s for s in json.loads((HERE / "sources.json").read_text())}
    for source in data["more_sources"]:
        original = originals[source["id"]]
        quote = source.get("quote", source.get("archived_quote"))
        if quote != original["quote"] or source["archive"] != original["archive"]:
            raise SystemExit(f"Review changed background source: {source['id']}")
    data["origin"]["walk"] = routes["origin"]
    data["map"]["zones"] = [net.zone(*zone) for zone in ZONES]
    # The walk to Leland includes the first lift. At Pier 59, even visitors
    # with timed tickets need time to reach the viewing window.
    fixed = {a["what"]: a["minutes"] for a in data["assumptions"]}
    tickets = next(d for d in data["dials"] if d["id"] == "line")
    for leg in data["legs"]:
        if leg["kind"] == "stay":
            leg["at"] = net.xy[net.snap(STOPS[leg["id"]])]
            if leg["id"] == "tickets":
                leg["minutes"] = {"by": "line", "values": {
                    opt["id"]: opt["minutes"] + fixed["Ticket scan to the viewing window at Pier 59"]
                    for opt in tickets["options"]}}
            continue
        route = routes[leg["id"]]
        leg.update(route)
        extra = fixed["Leland elevator wait and ride"] if leg["id"] == "arcade" else 0
        leg["minutes"] = {"by": "pace", "values": {
            key: round(route["metres"] / (speed * 60)) + extra for key, speed in PACE.items()}}
    if args.check:
        if data != json.loads(CASE.read_text()):
            raise SystemExit("Stale case geometry or pace times")
    else:
        rendered = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        if rendered != CASE.read_text():
            CASE.write_text(rendered)


if __name__ == "__main__":
    main()
