# Sea-Tac to Westlake, round four

Changed `app/data/cases/airport/case.json`. The checker exited 0. Mira reaches the platform at **12:05 am**, 55 minutes after the plane reaches the gate at 11:10 pm Saturday. She has **1 minute to spare** before the 12:06 am train on Sunday. The result is still tight. Running the existing `build.py` reproduced the edited case exactly.

## Decisions

- **132** Each reading question now asks for one fact. The airport hours and the actual last departure have separate checks. The wheelchair row asks how late prearranged help runs. Its title, finding and pin describe wheelchair help. The scene, card and phone script explain what Prospect Airport Services does and leave suitcase help as a question. Authored text uses curly apostrophes and times such as 1:30 am. Exact quotations keep the source punctuation.
- **125** Page 24 of the 1 Line timetable shows the Saturday trip toward Lynnwood. The time 12:06 am appears five times in the archive. The shortest unique sequence starting at the airport has three times. I used that excerpt for the reader and verified that the current text plan displays the plain departure finding instead. The train preview gives the scheduled 39 minutes and the 12:45 am Westlake arrival.
- **139** Step 4 cites the Port’s fourth-floor directions. Step 5 cites its separate accessible transportation page for the cart and midnight cutoff. Step 8 cites the Mayflower Park Hotel for 405 Olive Way. The 293 meters through the garage, both station elevator routes and the 187 meters from Exit C1 come from the existing map paths. The hotel door is unmarked. The plan asks where to enter and who can meet Mira.
- **137** The miss verdict and card tell Mira to check the next Night Bus 597 and ask Sound Transit Security whether the bridge and elevator to Bay 2 are open. The two conflicting bridge statements remain together in the evidence. SP Plus at 206-708-6504 remains the wheelchair taxi option.
- I kept nine primary sources. The Friday bus schedule and taxi reference join the distance article in `more_sources`, using the existing `archived_quote` convention because the checker loads only primary archives. Friday’s departures cannot establish a Saturday night bus time. The Port page checked for the cart also contains the taxi number and pickup doors. The taxi number and bus stop are no longer separate live checks. I omitted a downtown hotel pin to keep the reading map at Sea-Tac.
- I reviewed the reading rows, scenes, both elevator paths, all three verdicts, onward previews, card and script against the QA dumps and screenshots. I shortened the tight verdict and the train label. The two previews stay outside the deadline clock. With other defaults, a 21-minute chair wait gives 5 minutes spare, 26 leaves zero, and 27 misses by one minute.

## Verification

Run from the project root. The engine test passed 36 combinations. I also checked all 6,324 whole-minute settings, including the chosen departure and whether Mira rides away. An in-memory check using the shared text plan’s `stretch` function confirmed the citations for both paths. All 26 quoted passages matched 11 distinct archived files.

```sh
export PYTHONDONTWRITEBYTECODE=1
app/.venv/bin/python tools/check_case.py app/data/cases/airport
node --test --test-name-pattern=airport app/web/engine.test.js
git diff --check -- app/data/cases/airport/case.json
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import archives
d = Path('app/data/cases/airport')
c = json.loads((d/'case.json').read_text())
src = {s['id']:s for s in c['sources']+c['more_sources']}
pages = archives(d,src)
quotes = [(k,s[f]) for k,s in src.items() for f in ('quote','quote2','archived_quote') if f in s]
quotes += [(p['source'],p['quote']) for leg in c['legs'] for p in leg['scene']['plates']]
assert all(q in pages[k] for k,q in quotes)
assert all(len(s['finding'].split()) <= 14 for s in src.values())
assert pages['st-1line-pdf'].count(src['st-1line-pdf']['quote']) == 1
print(len(quotes), 'exact passages')
PY
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan,whereAt} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/airport/case.json'))
let count=0
for(const pace of ['steady','unhurried']) for(const lift of [true,false])
for(let chair=10;chair<=60;chair++) for(let pickup=0;pickup<=30;pickup++){
  const p=plan(c,{pace,lift,chair,pickup})
  const t=chair+pickup+17+(pace==='steady'?8:12)+(lift?0:pace==='steady'?2:3)
  assert.equal(p.arrive,t)
  assert.equal(p.slack,56-t)
  assert.equal(p.verdict.state,t>56?'miss':t>51?'tight':'ok')
  assert.equal(p.legs.length,8)
  const train=p.departures.find(d=>d.state==='yours')
  assert.equal(train?.t,t<=40?40:t<=56?56:undefined)
  assert.equal(whereAt(c,p,train?train.t+0.2:t+1).riding,Boolean(train))
  count++
}
console.log(count,'settings passed')
JS
```

## Shared screens

This was an offline case edit. The live judge generates the headline and its punctuation. The reading and backend owners should check a fresh live read for 132 and verify that any mention of Prospect explains wheelchair help. The stage owner should verify the ending disclosures at minute 55 (102), the largest-text verdict at minute 48 (103), the “No one” rail label at 1280 pixels (5 and 104), and the garage camera (107). I did not change the shared UI or run a browser session.
