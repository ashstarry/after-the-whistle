# Market · round 3

## Changes and choices

- Used Mai’s planned 10:45 am start for `clock.zeroClock`. This walk has no vehicle departures. The deadline names Santa’s 11:30 am dive and the fallback names the 2:30 pm dive at Pier 59.
- The overview gap covers 199 m from the garage elevator to Pier 59. “No one” means no guide is offered for this walk. Seattle Center patrols the park. The alternate route still has its own 85 m plaza walk, measured from the southeast corner because the elevator location is uncertain.
- Used American English throughout the case, including elevator, curb and meters. Kept the internal keys, dial IDs, map data and timing assumptions. Updated the builder’s map labels and both assumption lookups to match.
- Shortened the first scene, the crossing and the ticket scene. The map tag now says “To Pier 59.” Kept “Steady” and “Unhurried” on the dial and showed 4–6 minutes for the walk plus time at the light. Kept both conflicting directions in the Pavilion scene.
- Trimmed quotes to the relevant passages. All nine live excerpts are under 200 characters. The city sentence keeps both the stroller and street crossing in context. Kept the eleven background excerpts under `archived_quote` because the shared checker indexes only live pages. Verified all twenty against their archives below. Kept the recorded retrieval methods, including the dive schedule from the direct copy.
- Six legs by garage, seven by Overlook Walk, five dials, three main dials. All 300 plans passed. The default reaches the glass at 11:24 am, six minutes early. With only the garage switch off, arrival is 11:33 am, three minutes late.

## Shared stage follow-up

Reviewed the round-two screenshots at minutes 0, 14 and 30. Please recheck panel fit and map tags at 1440 and 1280 after integration. The stage owner handles overflow, clock rendering, rail icons and playhead, ending, dialog placement, legend and footer (QA 1, 3–5, 8–11 and 27). No shared UI files changed or new screenshots taken.

## Verify from the project root

```sh
app/.venv/bin/python app/data/cases/market/build.py --check
app/.venv/bin/python tools/check_case.py app/data/cases/market
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from tools.check_case import validate
import json, re
d = Path("app/data/cases/market")
c = json.loads((d/"case.json").read_text())
live = {s["id"] for s in c["sources"]}
assert len(live) == len(c["sources"]) == 9
assert len(c["dials"]) == 5 and sum(d.get("main", False) for d in c["dials"]) == 3
assert c["clock"]["zeroClock"] == "10:45 am"
assert c["owners"]["none"]["label"] == "No one"
assert c["gap"]["n"] == c["findings"][0]["n"] == "199 m"
assert len(c["persona"]["line"].split()) < 9 and len(c["summary"].split()) < 8
assert all(a["source"] in live for a in c["findings"]+[c["deadline"],c["fallback"]])
for leg in c["legs"]:
    sc = leg["scene"]
    assert len(sc["title"].split()) < 9 and 2 <= len(re.findall(r"[.?](?: |$)",sc["text"])) <= 3
    assert leg["source"] in live and all(p["source"] in live for p in sc["plates"])
    print(leg["id"],sc["title"],sc["text"],sc["task"])
assert all(len(s["quote"]) < 200 for s in c["sources"])
for s in c.pop("more_sources"):
    s["quote"] = s.pop("archived_quote")
    c["sources"].append(s)
validate(c,d)
print(len(c["sources"]), "archived sources checked")
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/market/case.json'))
assert.equal(plan(c).arrive,39)
assert.equal(plan(c,{lift:false}).arrive,48)
let count = 0
for (const lift of [true,false]) for (const pace of ['steady','unhurried'])
for (const [line,wait] of Object.entries({booked:0,busy:20,long:30}))
for (let n=1; n<=(lift?20:30); n++) {
  const p = plan(c,{lift,pace,line,[lift?'garageTime':'pavilionTime']:n})
  const t = (pace==='unhurried'?11:lift?8:9)+4+n+wait+3
  assert.equal(p.legs.length,lift?6:7)
  assert.equal(p.arrive,t)
  assert.equal(p.verdict.state,t>45?'miss':t>40?'tight':'ok')
  count++
}
console.log(count,'plans checked')
JS
```
