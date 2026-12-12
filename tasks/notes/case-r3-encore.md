# Encore, round 3

## Changes and choices

- QA 27, 29, 30 and 33. The rail and panel owner is “No one.” The overview gets `gap` of “421 m, no one” for the mapped walk from Entry 8 to the Monorail. The scene and phone card use “meters,” and all traveler-facing references to the mall and station elevators use American English. The builder reproduces the map labels. Internal keys and route math are unchanged.
- Grandma is Ruth throughout. Mia introduces herself only in the fictional story. Both verdicts address “your 40-minute plan.” Steady and unhurried walks show estimates of 9 and 15 minutes. The plan keeps the unsurveyed path, missing curb heights and slopes, and the need to check for a place to rest. The queue distinguishes the interval between trains from the unknown wait to board with a walker.
- QA 3 and the clock addendum. The arena publishes the start of play, with no time for the final horn. I left out `zeroClock` and kept the relative departure lists empty. The vehicle labels name Westlake and Columbia City. Saturday’s usual 11:00 pm closing is separate from the last boarding question. The last 1 Line pin names Columbia City. The archived Saturday schedule on page 19 shows 12:34 am at Westlake and 12:52 am at Columbia City.
- QA 1, 7, 11, 12, 15 and 25. I shortened the evidence panels, source titles, map labels and actions. Each scene has explicit art. The outdoor picture covers the walk, line and MoPOP alternative. The train picture previews the trip home during the ride and transfer. There is no dedicated mall picture. The Westlake quotes keep both sides of the access question without the stop code. “Unknown” doesn’t establish an outage.
- Friday’s archived alert feed has no mention of Westlake, so no excerpt can prove an elevator is working. I replaced the unrelated King Street outage headline with the security contact from the feed, also confirmed on the Westlake Station page. The mall security number stays separate. The 1 Line quote spans the two relevant stops, including the intervening times. Every live source excerpt is under 100 characters. All 13 additional records keep the round 2 `archived_quote` field because the checker indexes only live IDs. I verified those against the archive in memory too.
- Seven leg definitions give six legs to Link or three to MoPOP. Four dials, three main, nine live sources. Default is 40 minutes, including 12 without an escort. With a 16-minute line it becomes 41 minutes. With the elevator off, the steady walk ends at MoPOP at 22 minutes and excludes waiting for a car and riding home. I retained the existing assumptions, geometry and timing thresholds.

## Shared screen checks

I reviewed the saved Encore screenshots at minutes 0, 12 and 35. QA 1, 5, 6, 12 and 13 also require shared stage layout, camera, type and rail behavior. Those belong to the stage builder. Please check these same moments after integration, including a narrow window and large text. Keep the MoPOP ending distinct from a successful Link transfer when the elevator is off. No shared UI files were changed or live browser checks run here.

## Verification from the project root

The case checker exits 0. All 16 engine tests and 4,800 Encore scenarios passed. The combined archive check covers all 22 records and the scene quotations.

```sh
app/.venv/bin/python app/data/cases/encore/build.py --report
app/.venv/bin/python tools/check_case.py app/data/cases/encore
node --test app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate
f = Path('app/data/cases/encore/case.json')
c = json.loads(f.read_text())
assert c['gap']['n'] == f"{round(c['legs'][1]['metres'])} m"
assert 'zeroClock' not in c['clock'] and not c['departures']
assert all(o['label']=='No one' for o in c['owners'].values() if o['kind']=='none')
assert len(c['legs']) <= 8 and len(c['dials']) <= 5 and len(c['sources']) <= 9
assert sum(bool(d.get('main')) for d in c['dials']) == 3
for leg in c['legs']:
    scene = leg['scene']
    assert len(scene['title'].split()) < 9 and (Path('app/web') / scene['art']).is_file()
    assert 2 <= len(re.findall(r'[.?!](?: |$)', scene['text'])) <= 3
for s in c.pop('more_sources'):
    s['quote'] = s.pop('archived_quote')
    c['sources'].append(s)
validate(c, f.parent)
print(len(c['sources']), 'sources checked, longest quote', max(len(s['quote']) for s in c['sources']))
def strings(x):
    if isinstance(x,str): yield x
    if isinstance(x,dict):
        for v in x.values(): yield from strings(v)
    if isinstance(x,list):
        for v in x: yield from strings(v)
for s in strings(c):
    assert not re.search(r'(?i)rosa|metre|kerb|travell|\bm/s\b|stop #|expand |collapse |loading |\blifts?\b', s) or s == 'lift', s
    if 'Mia' in s: assert s in c['persona']['story']
PY
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {plan} from './app/web/engine.js';
const c=JSON.parse(readFileSync('app/data/cases/encore/case.json'));
let n=0;
for (const pace of ['steady','unhurried']) for (const lift of [true,false])
for (let line=1;line<=60;line++) for (let down=1;down<=20;down++) {
  const p=plan(c,{pace,lift,line,down});
  const alone=(pace==='steady'?9:15)+(lift?down:pace==='steady'?5:8);
  const total=8+alone+(lift?line+2+3:0);
  assert.equal(p.legs.length,lift?6:3);
  assert.equal(p.legs.at(-1).id,lift?'link':'pickup');
  assert.equal(p.arrive,total);
  assert.equal(p.verdict.state,total>40?'tight':'ok');
  assert.equal(p.verdict.n,total+' min in all');
  assert.ok(p.verdict.s.includes(alone+' min'));
  assert.ok(!JSON.stringify(p.verdict).includes('Mia'));
  n++;
}
console.log(n,'scenarios passed');
JS
```
