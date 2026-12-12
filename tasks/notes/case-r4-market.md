# Market trip, round 4

## Changes and choices

- QA 136. I chose “the viewing window at Pier 59” for the arrival point. The last scene and card name Window on Washington Waters so Mai can ask staff for it. The three-minute estimate still starts at the ticket scan. I updated the builder’s assumption lookup and map labels to match the case.
- Mai now asks whether she can ride without folding her double stroller. The first scene, call checklist, open questions, Link check and phone script all use that wording. The archived pages do not confirm a fit.
- Narrowed each of the nine live checks and eleven background checks to one fact. The Market directions check asks which level to choose in both elevators. The two guides still disagree about where the Ocean Pavilion elevator is. Its location, availability and wait remain unconfirmed.
- Matched steps to their evidence. The Market directions support both rides and the Western Avenue crossing. The parking page supplies the help number. The park guide covers the upper ramps and the city page covers the elevated crossing. Both elevator directions remain visible, with the Aquarium contact from the park’s accessibility page. The Aquarium visitor page covers the plaza and ticket line. The event page supports the exhibit and dive times. Added exact second excerpts where the text plan uses the same page for different steps.
- Gave the card’s alternate route its own conditional step and added source IDs for the card, calls and script. Kept the 199-meter garage walk separate from the 85-meter estimate across the plaza from the southeast corner. The patrol page describes staff coverage. OpenStreetMap supplies the walking distances and curb data.
- Reviewed the reading rows, scenes, text plan evidence, three verdicts, card and script offline against the QA screenshots and archived pages. Kept the Aquarium’s original time spacing in the direct quote. All authored times use “11:30 am” style.
- Regression items 5 and 17 concern shared rail and reading layouts. Items 28 and 39 concern other trips. No shared files changed. I did not run a fresh browser session or live network read.

## Results

The checker passed before and after. Leaving the Market clock at 10:45 am still gives 39 minutes to the viewing window, arriving at 11:24 am with six minutes to spare. With other defaults unchanged, six minutes for the garage elevator gives a tight 11:26 am arrival. Eleven minutes gives an 11:31 am arrival. Switching off the garage elevator gives 11:33 am. The fallback is the 2:30 pm dive at Pier 59.

Both routes passed all 300 combinations of active dials, with 99 on time, 30 tight and 171 late. All 20 source records passed the archive check.

## Verify from the project root

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/market
app/.venv/bin/python app/data/cases/market/build.py --check
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate
d = Path("app/data/cases/market")
c = json.loads((d/"case.json").read_text())
assert len(c["sources"]) == 9
assert not re.search(r"the glass|while open|[ap]\.m\.|tonight", str(c), re.I)
for s in c.pop("more_sources"):
    s["quote"] = s.pop("archived_quote")
    c["sources"].append(s)
validate(c, d)
assert all(len(s["finding"].split()) <= 14 for s in c["sources"])
print(len(c["sources"]), "source records verified")
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, tripTime} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/market/case.json'))
assert.equal(tripTime(c.clock, plan(c).arrive).primary, '11:24 am')
assert.equal(plan(c).slack, 6)
assert.equal(plan(c,{lift:false}).arrive, 48)
const counts = {ok:0,tight:0,miss:0}
for (const lift of [true,false]) for (const pace of ['steady','unhurried'])
for (const [line,wait] of Object.entries({booked:0,busy:20,long:30}))
for (let n=1; n<=(lift?20:30); n++) {
  const p = plan(c,{lift,pace,line,[lift?'garageTime':'pavilionTime']:n})
  const t = (pace==='unhurried'?11:lift?8:9)+4+n+wait+3
  assert.equal(p.legs.length,lift?6:7)
  assert.equal(p.arrive,t)
  assert.equal(p.slack,45-t)
  assert.equal(p.verdict.state,t>45?'miss':t>40?'tight':'ok')
  assert.ok(!JSON.stringify(p.verdict).match(/\{\w+\}/))
  if (t>45) assert.match(p.verdict.s,/2:30 pm/)
  counts[p.verdict.state]++
}
console.log(counts)
JS
```
