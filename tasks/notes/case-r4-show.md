# Show, round 4

## Changes and choices

- QA 106. Shortened the last departure to “11:46 pm, last train”. Columbia City stays in the deadline, earlier departures, opening scene, verdict and card. The train sign still reads “Federal Way Downtown”. With the bundled Atkinson Next font at the approximate 111 px flag width in `s-show-t0.png`, the offset and label measured two lines instead of three.
- Kept the clock at 10:30 pm and named the starting action “you check the time” so the opening offset no longer repeats the clock. The opening scene makes clear that the show’s end is a guess.
- Focused the reading questions on one fact each. The mall comparison now covers Sunday’s 7:00 pm closing and the missing Sunday hours in the FAQ. Removed the unrelated Friday quote. Routine hours and the 48-hour escort policy no longer appear as alerts. Friday’s service check says only that no Westlake elevator outage was listed.
- Reviewed the reading rows, each leg and its text-plan evidence, all three verdicts, card and call script. The map supports the elevator location at 5th. Sound Transit supplies the accessibility listing and the exact Security contact quote. The old notice applies to the detour. Ask Security to confirm an open elevator before walking the extra 192 meters. Added source references to the card steps.
- The early result allows an earlier train. For a miss, the traveler stays with their sister and checks the next bus 7 at 3rd and Pine. At the 12:51 am arrival in `s-show-miss-b.png`, the first two buses on the old card have already left. The card now includes all four scheduled departures from 12:01 am through 1:31 am, with no promise about which one is reachable.

## Results

The checker exited 0. The default is unchanged at 73 minutes, arriving at 11:43 pm with 3 minutes to spare for the 11:46 pm train. The geometry and schedule audit passed without changing `build.py`. All 22 source quotations across 20 records and the scene quotations matched their archives. All 16 engine tests passed. The whole-minute sweep gave 4,170 ok, 600 tight and 6,150 miss results.

Verification was offline using the saved QA screens, case data, bundled font and engine. I did not run a new browser capture or a live read. The shared stage owner can verify the final wrap at `/#/trip/show/play?t=0`. No shared files changed.

## Verify from the project root

```sh
export PYTHONDONTWRITEBYTECODE=1
app/.venv/bin/python tools/check_case.py app/data/cases/show
app/.venv/bin/python app/data/cases/show/build.py
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import validate, indexed, archives, normal
root = Path('app/data/cases/show')
c = json.loads((root/'case.json').read_text())
primary = indexed(c['sources'], 'sources')
assert all(len(r['finding'].split()) <= 14 for r in primary.values())
assert all(l['source'] in primary and l['source'] == l['scene']['plates'][0]['source'] for l in c['legs'])
assert all(s['source'] in primary for s in c['card']['steps'])
for r in c.pop('more_sources'):
    r['quote'] = r.pop('archived_quote')
    c['sources'].append(r)
validate(c, root)
pages = archives(root, indexed(c['sources'], 'sources'))
quotes = [r[k] for r in c['sources'] for k in ('quote','quote2') if k in r]
assert all(normal(r[k]) in pages[r['id']] for r in c['sources'] for k in ('quote','quote2') if k in r)
print(len(pages), 'sources,', len(quotes), 'source quotes')
PY
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan,tripTime,whereAt} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/show/case.json','utf8'))
assert.equal(tripTime(c.clock,plan(c).arrive).primary,'11:43 pm')
assert.equal(tripTime(c.clock,c.deadline.t).primary,'11:46 pm')
const counts={ok:0,tight:0,miss:0}
for(const lift of [true,false]) for(const pace of ['steady','slow'])
for(let end=0;end<=90;end++) for(let down=1;down<=30;down++){
  const p=plan(c,{lift,pace,end,down})
  const a=end+6+(pace==='steady'?(lift?11:16):(lift?15:21))+down
  const train=[28,40,52,64,76].find(t=>t>=a)
  assert.equal(p.arrive,a)
  assert.equal(p.slack,76-a)
  assert.equal(p.verdict.state,a>76?'miss':a>71?'tight':'ok')
  assert.equal(p.departures.find(d=>d.state==='yours')?.t,train)
  assert.equal(whereAt(c,p,(train??a)+0.5).riding,!!train)
  counts[p.verdict.state]++
}
console.log(counts)
JS
node --test app/web/engine.test.js
git diff --check -- app/data/cases/show/case.json
```
