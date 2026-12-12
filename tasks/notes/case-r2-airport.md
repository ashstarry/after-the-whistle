# Sea-Tac to Westlake, round two

Mira reaches the platform at **12:05 am**, one minute before the last train. With the other settings unchanged, a 26-minute chair return uses the last minute. At 27 minutes she misses it. The question is who will take her suitcase across the **293 m** between Skybridge 6 and the station.

## Decisions

- Both paths have eight legs. Six are timed. Ask for the chair, collect the bag, meet Prospect, find the terminal lift, cross the garage, then take the working lift to the platform. The station approach, possible backtrack and lift ride now form one move. The checker counts nine definitions because the south and north routes are mutually exclusive.
- The last two legs are always available as previews of the train and hotel walk. I removed the preview switch and the separate platform wait. The stage already waits for the chosen departure and shows zero-clock paths as optional details after the verdict. The engine keeps Mira at the airport on a miss. The 39-minute scheduled ride and estimated 4 or 7 minutes on the sidewalk are outside the train clock. The previews describe a possible onward trip even on a miss. The closing line and `place.far` are unchanged.
- The three main dials are chair return (10–60 minutes, default 25), pace (steady 0.8 m/s or unhurried 0.5 m/s), and whether the south lift works (default yes). The fourth dial is the wait for Prospect after collecting the bag (0–30 minutes, default 5). The phone script updates it. The examples assume help with the bag at both ends, no overlapping waits and no extra boarding buffer. A failed south lift is a scenario. The north lift is assumed available.
- Three estimates in `assumptions` drive the build. Allow 13 minutes to get from chair return to bag in hand, 2 for the terminal lift and its 28.8 m path, and 2 for either platform lift and the last 5 m. Round the 292.7 m garage walk, 33.8 m approach and optional 60.6 m backtrack up separately at the chosen pace. This gives 7/10, 1/2 and 2/3 minutes respectively. The default is 25 + 13 + 5 + 2 + 7 + 1 + 2 = 55 minutes after the 11:10 pm gate arrival on Saturday, December 12.
- The station paths are 39.2 m and 99.7 m. The downtown route is 186.9 m from C1 to the Olive Way side of the hotel. The door is unmapped. The map now marks lifts and the crossing of 4th at Pine with two lowered curbs and no audible signal recorded. Geometry uses the same local OpenStreetMap extracts and sketches as round one. The aircraft door to baggage claim and the join between rail extracts are illustrative. No site visit or live checks.
- Nine pages are read live. The Port’s general Saturday hours and the actual 12:06 am airport departure are the headline clash. The airline and Prospect pages describe different services without promising bag help. I kept these as ordinary sources. The first tile uses the Port’s route page for the walkway. Its distance is measured on OpenStreetMap. The archived 597 schedule showed Friday, so the miss text asks for Saturday’s times, warns about the bridge and lift, and gives the SP Plus wheelchair taxi number. Original punctuation and time styles stay in exact quotes.

## Shared checker

An unchanged move of the 2019 Port distance article to `more_sources` failed with `case.more_sources[0].quote: missing quote source`. The checker loads only live archives and scans quotes in both arrays. I kept the exact text under `archived_quote` for that one record. All values match the original. The sources screen uses the title, publisher, link and date. The checker owner should load both lists for archive checks while keeping leg, plate and finding references live. Restore the key to `quote` when supported. No shared files were changed.

## Outcomes

The clock gives a tight result with zero to four minutes spare. With all other controls at their defaults, the chair wait changes from comfortable to tight at 22 minutes and to a miss at 27. The Prospect wait changes at 2 and 7 minutes respectively.

| Pace | South lift | Arrival after gate | Spare | Verdict | Last chair wait in time | First miss |
| --- | --- | ---: | ---: | --- | ---: | ---: |
| Steady | Working | 55 min | +1 min | Tight | 26 min | 27 min |
| Steady | Out | 57 min | −1 min | Miss | 24 min | 25 min |
| Unhurried | Working | 59 min | −3 min | Miss | 22 min | 23 min |
| Unhurried | Out | 62 min | −6 min | Miss | 19 min | 20 min |

## Verify from the project root

The checker exited 0. The airport engine test passed 36 combinations, and the full sweep passed all 6,324 whole-minute settings.

```sh
app/.venv/bin/python app/data/cases/airport/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/airport
node --test --test-name-pattern=airport app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import active, arrival
c = json.loads(Path("app/data/cases/airport/case.json").read_text())
def outcome(**state):
    t = arrival(c, state)
    spare = c["deadline"]["t"] - t
    return t, spare, "miss" if spare < 0 else "tight" if spare < c["verdict"]["tightBelow"] else "ok"
print("dials", len(c["dials"]), [d["id"] for d in c["dials"] if d.get("main")])
print("live / extra", len(c["sources"]), len(c["more_sources"]), "default", outcome())
for lift in (True, False):
    path = [l["id"] for l in c["legs"] if active(l, {"lift": lift})]
    print(len(path), path)
    assert len(path) <= 8 and path[-1] == "hotel"
    for pace in ("steady", "unhurried"):
        last = max(n for n in range(10,61) if outcome(chair=n, lift=lift, pace=pace)[1] >= 0)
        print(lift, pace, outcome(lift=lift, pace=pace), "last chair wait", last, "first miss", last+1)
for dial, values in (("chair", [21,22,25,26,27]), ("pickup", [1,2,5,6,7])):
    print(dial, [(v, outcome(**{dial:v})) for v in values])
PY
```

The archive audit validates the live case first, then checks the extra source against the first round and all the evidence in memory.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
import json, re, subprocess
from tools.check_case import validate
f = Path("app/data/cases/airport")
c = json.loads((f/"case.json").read_text())
v1 = json.loads(subprocess.check_output(["git","show","7faf770:app/data/cases/airport/case.json"]))
assert c["card"]["closing"] == v1["card"]["closing"] and c["place"]["far"]
assert len(c["summary"].split()) < 8 and len(c["persona"]["line"].split()) < 9
assert len(c["dials"]) <= 5 and [bool(d.get("main")) for d in c["dials"]] == [True, True, True, False]
live = {s["id"] for s in c["sources"]}
assert len(live) <= 9 and all(r["source"] in live for r in c["findings"])
for l in c["legs"]:
    scene = l["scene"]
    assert len(scene["title"].split()) < 9 and 2 <= len(re.findall(r"[.?!](?: |$)", scene["text"])) <= 3
    assert l["source"] in live and all(p["source"] in live for p in scene["plates"])
more = c.pop("more_sources")
validate(c, f)
for s in more:
    if "archived_quote" in s:
        s["quote"] = s.pop("archived_quote")
assert more == [s for s in v1["sources"] if s["id"] not in live]
c["sources"].extend(more)
validate(c, f)
print("Checked the copy, live references, original extra record and all ten archives.")
PY
```

The engine sweep checks both preview paths, departure selection and whether Mira rides away.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan, whereAt} from './app/web/engine.js'
const data = JSON.parse(readFileSync('app/data/cases/airport/case.json','utf8'))
let count=0
for (const pace of ['steady','unhurried']) for (const lift of [true,false])
for (let chair=10;chair<=60;chair++) for (let pickup=0;pickup<=30;pickup++) {
  const p=plan(data,{chair,pickup,pace,lift})
  const time=chair+13+pickup+2+(pace==='steady'?7:10)+(pace==='steady'?1:2)+(lift?0:pace==='steady'?2:3)+2
  assert.equal(p.arrive,time)
  assert.equal(p.verdict.state,time>56?'miss':time>51?'tight':'ok')
  assert.equal(p.legs.length,8)
  assert.deepEqual(p.legs.filter(l=>l.preview).map(l=>l.id),['link','hotel'])
  const train=p.departures.find(d=>d.state==='yours')
  assert.equal(train?.t,time<=40?40:time<=56?56:undefined)
  assert.equal(whereAt(data,p,train?train.t+0.2:time+1).riding,Boolean(train))
  assert.equal(whereAt(data,p,time).legId,lift?'south':'detour')
  count++
}
console.log(count,'settings passed')
JS
```
