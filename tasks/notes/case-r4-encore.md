# Encore, round 4

## Changes and decisions

- QA 138. Seattle Center’s ten business days’ notice for personal assistance now has an ordinary reading row (`ok`) and a normal quote on the walk from Entry 8. The actual 3rd Avenue N detour stays on the map. The map and its builder now point to Seattle Storm Way and ask travelers to check Westlake elevator access after hours.
- Regression 39 names Whistle, but the same seat-to-door estimate affects Ruth’s trip. I put “From your seat to Entry 8” under More guesses. The 1–30 minute range is a planning choice. Eight minutes remains the default. The three main controls stay in place.
- Each of the nine reading rows and 13 additional records now asks about one fact. The Monorail boarding guide replaces the general Sound Transit alert feed in the reading rows so the line scene can cite the yellow gates for doors 2 and 7. The feed stays in additional sources for the security number. It did not mention Westlake in the archive. Sound Transit’s Westlake page also confirms the number and the option to text.
- I checked the reading rows, both routes, both verdicts, text plan, card and script against the saved QA screens, case content and rendering code. I kept the clash between the Monorail elevator directions and Sound Transit’s unknown rating. Neither reports an outage. The wait to board is separate from the 8 to 10 minutes between trains during construction. The usual 11:00 pm Saturday closing is separate from the last boarding question.
- The stage uses each scene’s quote. The text plan uses the corresponding source’s quote. The Link step now cites the Saturday schedule alone, so the plan no longer repeats the Monorail’s unknown access rating for Link. The security contact is in the station notes. On schedule page 19, the last row gives 12:34 am at Westlake and 12:52 am at Columbia City. I kept the PDF’s exact punctuation in the single departure quote and used plain am/pm in authored text.

## Outcomes and scope

The checker exited 0 before and after. Defaults still give **40 minutes**, including **12 minutes on your own**, with no deadline or slack. The final horn has no published time. The total-time model has only `ok` and `tight`, so there is no `miss` verdict. A 16-minute line or a 9-minute seat-to-door estimate gives 41 minutes. With the elevator off, the steady route ends at MoPOP in 22 minutes, before waiting for a car.

The 18 engine tests and 144,000 dial combinations passed. The checks below also cover supplemental quotes and the Saturday timetable columns. I worked offline and didn’t run a live reread or a new browser session. Rail numbering, reading-list layout and the shared ending image are controlled by the front end. The stage owner should check that the MoPOP ending doesn’t imply Ruth boarded a train.

## Verification from the project root

```sh
app/.venv/bin/python app/data/cases/encore/build.py --report
app/.venv/bin/python tools/check_case.py app/data/cases/encore
node --test app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate, arrival
p = Path('app/data/cases/encore')
c = json.loads((p/'case.json').read_text())
assert arrival(c)==40 and c['deadline'] is None and 'zeroClock' not in c['clock']
assert len(c['sources'])==9 and len(c['dials'])==5
assert sum(bool(d.get('main')) for d in c['dials'])==3
assert c['gap']['n']==f"{round(c['legs'][1]['metres'])} m"
assert all(l['source'] in {b['source'] for b in l['scene']['plates']} for l in c['legs'])
assert all(len(l['scene']['title'].split())<9 for l in c['legs'])
assert all((Path('app/web')/l['scene']['art']).is_file() for l in c['legs'])
assert all(b['kind']=='normal' for l in c['legs'] for b in l['scene']['plates'])
assert next(s['flag'] for s in c['sources'] if s['id']=='sc-accessibility')=='ok'
assert c['card']['help']['tel']==c['script']['tel']
validate(c,p)
for s in c.pop('more_sources'):
    s['quote']=s.pop('archived_quote')
    c['sources'].append(s)
validate(c,p)
for s in c['sources']:
    assert s['expect'].count('?')==1 and len(s['finding'].split())<=14, s['id']
raw=(p/'evidence/st-1line-schedule.txt').read_text()
page=next(pg for pg in raw.split('=====PAGE=====') if '\n19\n' in pg)
head=[t.strip() for t in page.strip().splitlines()]
assert head[:2]==['1 Line | Saturdays','to Federal Way']
stops=dict(zip(head[3:19],re.findall(r'\d+:\d+ [ap]\.m\.',head[head.index('19')-1]),strict=True))
assert stops['Westlake']=='12:34 a.m.' and stops['Columbia City']=='12:52 a.m.'
print(len(c['sources']), 'source records verified, including quotes and Saturday service')
PY
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {plan} from './app/web/engine.js';
const c = JSON.parse(readFileSync('app/data/cases/encore/case.json'));
let n = 0;
for (const pace of ['steady','unhurried']) for (const lift of [true,false])
for (let seat=1;seat<=30;seat++) for (let line=1;line<=60;line++) for (let down=1;down<=20;down++) {
  const p = plan(c,{pace,lift,seat,line,down});
  const alone = (pace==='steady'?9:15)+(lift?down:pace==='steady'?5:8);
  const total = seat+alone+(lift?line+2+3:0);
  assert.equal(p.legs.length,lift?6:3);
  assert.equal(p.legs.at(-1).id,lift?'link':'pickup');
  assert.equal(p.arrive,total);
  assert.equal(p.slack,null);
  assert.equal(p.verdict.state,total>40?'tight':'ok');
  assert.equal(p.verdict.n,total+' min in all');
  assert.ok(p.verdict.s.includes(alone+' min'));
  n++;
}
console.log(n,'scenarios passed');
JS
```
