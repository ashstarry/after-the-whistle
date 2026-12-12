"""Rebuild the show case's geometry and clock from local data, preserving authored copy.

Run with --write to refresh case.json, or without arguments to audit it.
OpenStreetMap contributors, ODbL. Distances are horizontal and unsurveyed.
"""
import argparse
from collections import Counter, defaultdict
from datetime import datetime, timedelta
import heapq
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent
DOOR = [-122.33128, 47.61292]  # approximate Pine/9th corner, not a verified exit
HALL = [-122.33140, 47.61325]
A1 = [-122.3365408, 47.6119208]
C2 = [-122.338154, 47.6108386]
PACES = {"steady": 0.8, "slow": 0.6}  # assumed effective meters per second
LOCAL = ZoneInfo("America/Los_Angeles")
ZERO = datetime(2026, 12, 13, 22, 30, tzinfo=LOCAL)


def read(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def clock_time(minutes):
    return (ZERO + timedelta(minutes=minutes)).strftime("%I:%M %p").lstrip("0").lower()


def metres(a, b):
    dx = (a[0] - b[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    return math.radians(math.hypot(dx, a[1] - b[1])) * 6371000


def allowed(t):
    return (t.get("highway") != "steps" and t.get("wheelchair") != "no"
            and t.get("access") not in {"private", "no"} and t.get("foot") != "no"
            and t.get("indoor", "no") == "no" and t.get("layer", "0") == "0"
            and t.get("level", "0") == "0" and t.get("tunnel", "no") == "no"
            and t.get("bridge", "no") == "no")


class Streets:
    def __init__(self):
        self.points, self.tags, self.ways = {}, {}, {}
        self.edges = defaultdict(list)
        for e in read("osm.json")["elements"]:
            if e["type"] == "way":
                self.ways[e["id"]] = e
                # Overpass embeds geometry and only lists some nodes separately.
                for n, p in zip(e["nodes"], e["geometry"], strict=True):
                    self.points[n] = [p["lon"], p["lat"]]
            elif e["type"] == "node":
                self.points[e["id"]] = [e["lon"], e["lat"]]
                self.tags[e["id"]] = e.get("tags", {})
        for wid, way in self.ways.items():
            t = way.get("tags", {})
            if t.get("highway") not in {"footway", "pedestrian", "path"} or not allowed(t):
                continue
            for a, b in zip(way["nodes"], way["nodes"][1:]):
                if allowed(self.tags.get(a, {})) and allowed(self.tags.get(b, {})):
                    distance = metres(self.points[a], self.points[b])
                    self.edges[a].append((b, distance, wid))
                    self.edges[b].append((a, distance, wid))

    def snap(self, p):
        return min(self.edges, key=lambda n: metres(p, self.points[n]))

    def path(self, way_id):
        return [self.points[n] for n in self.ways[way_id]["nodes"]]

    def route(self, start, end):
        src, dst = self.snap(start), self.snap(end)
        queue, best, prev = [(0, src)], {src: 0}, {}
        while queue:
            d, u = heapq.heappop(queue)
            if d > best[u]:
                continue
            if u == dst:
                break
            for v, length, wid in self.edges[u]:
                if d + length < best.get(v, math.inf):
                    best[v] = d + length
                    prev[v] = u, wid
                    heapq.heappush(queue, (best[v], v))
        else:
            raise ValueError(f"No outdoor step-free path from {start} to {end}")
        nodes, ways = [dst], []
        while nodes[-1] != src:
            u, w = prev[nodes[-1]]
            nodes.append(u)
            ways.append(w)
        nodes.reverse()
        ways = list(dict.fromkeys(reversed(ways)))
        kerbs, lifts, inclines, crossings = [], [], [], []
        for n in nodes:
            tags = self.tags.get(n, {})
            if tags.get("barrier") == "kerb" or "kerb" in tags:
                kerbs.append({"p": self.points[n], "kind": tags.get("kerb", "unknown")})
            if tags.get("highway") == "elevator":
                lifts.append(n)
            if "incline" in tags:
                inclines.append(tags["incline"])
        # Count crossing ways once, even where multiple lanes have crossing nodes.
        # Record standalone crossing nodes on sidewalks separately (service drives).
        on_crossing = set()
        for w in ways:
            tags = self.ways[w]["tags"]
            if tags.get("footway") == "crossing":
                crossings.append({"way": w, "kind": tags.get("crossing", "unknown")})
                on_crossing.update(self.ways[w]["nodes"])
            if "incline" in tags:
                inclines.append(tags["incline"])
        other = [n for n in nodes if n not in on_crossing and
                 self.tags.get(n, {}).get("highway") == "crossing"]
        return {"path": [self.points[n] for n in nodes], "kerbs": kerbs,
                "metres": round(best[dst]), "crossings": crossings, "otherCrossingNodes": other,
                "inclines": inclines, "lifts": lifts,
                "minutes": {"by": "pace", "values": {
                    k: math.ceil(best[dst] / s / 60) for k, s in PACES.items()}}}


def schedules():
    def trips(name, route):
        data = read("evidence/oba-" + name + "-sun.json")["data"]
        entry = data["entry"]
        stop = next(s for s in data["references"]["stops"] if s["id"] == entry["stopId"])
        assert datetime.fromtimestamp(entry["date"] / 1000, LOCAL).date() == ZERO.date()
        times = [t for r in entry["stopRouteSchedules"] if r["routeId"] == route
                 for direction in r["stopRouteDirectionSchedules"]
                 for t in direction["scheduleStopTimes"] if t["departureEnabled"]]
        return [stop["lon"], stop["lat"]], times

    stop, westlake = trips("westlake-1108", "40_100479")
    _, columbia = trips("columbia-city-40_56039", "40_100479")
    _, bus = trips("3rd-pine-430", "1_100263")
    # Every train labeled for Columbia City must stop there on the same trip.
    arrivals = {t["tripId"]: t["arrivalTime"] for t in columbia}
    assert all(arrivals[t["tripId"]] > t["departureTime"] for t in westlake
               if t["departureTime"] >= ZERO.timestamp() * 1000)
    last = westlake[-1]
    arrival = datetime.fromtimestamp(arrivals[last["tripId"]] / 1000, LOCAL)
    assert arrival.strftime("%H:%M:%S") == "00:03:30"

    def offsets(times):
        return [int((t["departureTime"] / 1000 - ZERO.timestamp()) / 60)
                for t in times if t["departureTime"] >= ZERO.timestamp() * 1000]

    trains = offsets(westlake)
    assert trains == [4, 16, 28, 40, 52, 64, 76]
    assert offsets(bus)[-7:-2] == [76, 91, 121, 151, 181]
    return stop, trains


def report(label, route):
    print(label, route["metres"], "m", Counter(k["kind"] for k in route["kerbs"]),
          Counter(c["kind"] for c in route["crossings"]),
          "other crossing nodes", route["otherCrossingNodes"],
          "inclines", route["inclines"], "lifts", route["lifts"], route["minutes"]["values"])


def rebuild(case):
    streets = Streets()
    station, times = schedules()
    gap = streets.route(DOOR, A1)
    # This switch models discovering the failure at A1, after walking there.
    c1 = streets.points[2778547420]
    detour = streets.route(A1, c1)
    direct = streets.route(DOOR, C2)
    for name, route in (("Door to A1", gap), ("A1 to C1", detour), ("Door to C2", direct)):
        report(name, route)
    assert gap["metres"] == 518 and direct["metres"] == 667 and detour["metres"] == 192
    assert streets.snap(A1) == 3397455479 and streets.snap(c1) == 2778547420
    assert streets.tags[2778547420]["wheelchair"] == "yes"

    # Use Link's actual underground platform, not the mall's monorail building.
    polygon = streets.path(774680182)
    platform = min(polygon, key=lambda p: metres(p, station))
    track = streets.ways[1500859747]
    assert track["tags"]["railway:preferred_direction"] == "forward"
    stop_id = next(n for n in track["nodes"] if streets.tags.get(n, {}).get("gtfs:stop_id") == "1108")
    rail = streets.path(track["id"])[track["nodes"].index(stop_id):]
    print("Snap distances (m): door", round(metres(DOOR, gap["path"][0]), 1),
          "platform", round(metres(station, platform), 1), "to track", round(metres(platform, rail[0]), 1))
    print("Track (m)", round(sum(metres(a, b) for a, b in zip(rail, rail[1:]))))

    legs = {leg["id"]: leg for leg in case["legs"]}
    legs["show"]["at"] = HALL
    legs["gap"].update(gap)
    assert case["gap"]["n"] == case["findings"][0]["n"] == f'{gap["metres"]} m'
    legs["detour"].update(detour)
    # No continuous indoor graph. Endpoints illustrate the change of location only.
    for key, path in (("exit", [HALL, DOOR, gap["path"][0]]),
                      ("lift", [A1, platform]), ("otherLift", [c1, platform])):
        leg = legs[key]
        leg["path"] = path
        leg["schematic"] = True
        print(key, "illustration (m)", round(sum(metres(a, b) for a, b in zip(path, path[1:])), 1))
    legs["platform"]["at"] = platform

    case["clock"]["zeroClock"] = clock_time(0)
    case["deadline"]["t"] = times[-1]
    # With the lift working, even the quickest trip takes 18 minutes.
    dials = {dial["id"]: dial for dial in case["dials"]}
    exit_minutes = legs["exit"]["minutes"]["fixed"]
    assert [a["minutes"] for a in case["assumptions"]] == [exit_minutes]
    earliest = (dials["end"]["min"] + exit_minutes
                + min(gap["minutes"]["values"].values()) + dials["down"]["min"])
    times = [t for t in times if t >= earliest]
    assert [row["t"] for row in case["departures"]] == times
    for row in case["departures"]:
        assert row["label"].startswith(clock_time(row["t"]))
    zones = case["map"]["zones"]
    zones[0]["polygon"] = streets.path(115042486)
    zones[1]["polygon"] = polygon
    mover = case["map"]["movers"][0]
    mover.update(path=rail, departures=times)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    case = read("case.json")
    rebuild(case)
    if args.write:
        (ROOT / "case.json").write_text(json.dumps(case, ensure_ascii=False, indent=2) + "\n",
                                       encoding="utf-8")
    elif case != read("case.json"):
        raise SystemExit("Geometry or timing changed. Inspect the data before running with --write.")


if __name__ == "__main__":
    main()
