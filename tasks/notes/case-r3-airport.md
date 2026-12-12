# Sea-Tac to Westlake, round three

Updated `app/data/cases/airport/case.json`. The existing `build.py` reproduced the same geometry and preserved the edits without changes.

## Choices and QA

- The clock starts when Mira’s plane reaches the gate at 11:10 pm Saturday. All three departure labels name Westlake. The last one leaves at 12:06 am Sunday. The airport’s 1:00 am figure describes general Saturday service.
- The first “No one” leg now runs 293 meters from Skybridge 6 to the station entrance. The new overview gap describes the missing promise of suitcase help. I grouped the wait for prearranged Prospect wheelchair service with the Port’s airport steps, matching the call script and pickup pin. The two pages describe different destinations for that help. Neither promises to carry a suitcase. The second gap remains the 187-meter route from Exit C1 to the hotel.
- I reread the trip from Mira’s perspective, used American English throughout, and shortened the scene titles, instructions, source titles and pins. The garage panel now puts the 7- and 10-minute pace estimates in one tile beside the distance. The train preview uses the arrival illustration. The missed-train advice keeps the wheelchair taxi number and warns about conflicting bridge hours. The archived bus schedule is for Friday, so the card still asks for Saturday’s times.
- I checked all 28 passages against the saved pages, including scene quotes, second quotes and the extra distance article. The longest is 157 characters. I used `quote2` for separate facts, including both bridge statements. I kept the shortest continuous timetable row from the airport to Westlake so the two times remain tied to one train. The finding explains the intervening stops. The extra article retains the round-two `archived_quote` key because the checker loads only the nine primary archives.

## Verification

The checker exited 0. Both paths have eight legs including two previews. The checker counts nine definitions because the two elevator routes are alternatives. Four dials remain, three main, with nine primary sources and one extra. The default trip takes 55 minutes and reaches the platform at 12:05 am. At the other defaults a 26-minute chair wait just makes the train and 27 minutes misses it. The airport engine test passed 36 combinations. A separate sweep passed all 6,324 settings.

Run from the project root.

```sh
app/.venv/bin/python app/data/cases/airport/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/airport
node --test --test-name-pattern=airport app/web/engine.test.js
git diff --check -- app/data/cases/airport/case.json
```

The full sweep and archive checks can be repeated with the following commands.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan, whereAt} from './app/web/engine.js'
const data=JSON.parse(readFileSync('app/data/cases/airport/case.json','utf8'))
let count=0
for(const pace of ['steady','unhurried']) for(const lift of [true,false])
for(let chair=10;chair<=60;chair++) for(let pickup=0;pickup<=30;pickup++){
  const p=plan(data,{pace,lift,chair,pickup})
  const t=chair+pickup+17+(pace==='steady'?8:12)+(lift?0:pace==='steady'?2:3)
  assert.equal(p.arrive,t)
  assert.equal(p.verdict.state,t>56?'miss':t>51?'tight':'ok')
  assert.equal(p.legs.length,8)
  const train=p.departures.find(d=>d.state==='yours')
  assert.equal(train?.t,t<=40?40:t<=56?56:undefined)
  assert.equal(whereAt(data,p,train?train.t+0.2:t+1).riding,Boolean(train))
  assert.equal(whereAt(data,p,t).legId,lift?'south':'detour')
  count++
}
console.log(count,'settings passed')
JS
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import archives
d = Path('app/data/cases/airport')
c = json.loads((d/'case.json').read_text())
sources = c['sources'] + c['more_sources']
pages = archives(d, {s['id']:s for s in sources})
quotes = [(s['id'], s[k]) for s in sources for k in ('quote','quote2','archived_quote') if k in s]
quotes += [(p['source'], p['quote']) for l in c['legs'] for p in l['scene']['plates']]
assert all(q in pages[key] and len(q) < 200 for key,q in quotes)
print(len(quotes), 'passages checked')
PY
```

## Shared screens

I reviewed the round-two screenshots and worked offline. I did not edit or run the shared UI. The stage owner should verify the panel at `#/trip/airport/play?t=48` and short rail labels at `?t=0` (QA 1, 3, 5). The city owner should verify pin spacing, the play button and source order (QA 14, 18, 24). The overview portrait stays at Westlake with `place.far` true. The 293-meter gap is at Sea-Tac, outside the downtown view.
