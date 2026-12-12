# Grandpa’s Sunday at the Wing Luke Museum

## QA 129 and the trip clock

The original checker counted 24 minutes and 6 minutes of slack. It included the family’s 10-minute guess about lining up. With that double count removed, the walk takes **14 minutes, with 16 minutes of slack**. Starting at 3:00 pm, the family spends 4 minutes getting to exit B and 10 walking up King Street. They reach the museum at 3:14 pm. The 3:30 pm tour, route geometry, walking speeds and streetcar estimates are unchanged.

- Removed the line-up slider and its link to the phone answer. The museum gives no required lead time. Grandpa can still ask and save the answer as a note. The engine has one fixed deadline, so I used the family’s existing 10-minute guess as the target for lining up. Less than 10 minutes left is tight. Arrival at 3:30 pm is tight with zero to spare. Only a later arrival misses the tour.
- The front desk scene uses `until: deadline`. It shows only the time remaining at the museum before the tour. It adds nothing to arrival and lasts zero minutes if the family arrives at or after 3:30 pm. Updated the geometry builder to place the renamed desk scene at the same door. The 40-minute rail still extends for a longer journey.
- The old QA settings (`pace=rests&line=30&streetcar=false&wait=25`) now give 3:20 pm arrival and 10 minutes to line up. Playback ends at 3:30 pm. The old link also set `t=49`, which requests a later scrub position. To test playback from the start, omit that parameter.
- The streetcar wait is now a main control. The other two are Grandpa’s pace and the streetcar switch. On the streetcar route, steady walking allows up to 16 minutes of waiting before a miss. With rests it allows 12. The longest trip reaches the museum at 3:43 pm, 13 minutes late.

## Screen and evidence review

- Reviewed the archived QA screenshot and stage log, reading rows, both routes, all three verdicts, text plan citations, card and phone questions. The plan distinguishes getting there in time from securing three of the 15 first-come spots. A miss points directly to the galleries, open until 5:00 pm.
- Gave every reader prompt a single question. Kept stop numbers out of the boarding check and separated the conflicting Sunday service intervals from the estimated time spent waiting. Preserved official wording and capitalization in exact quotes.
- The last walk now cites the museum’s entrance at 8th and King. The text plan uses source-level quotations, so I included the exact ramp passage as the second quote on the city boarding page. The desk cites the tour rules and the schedule. The museum offers different extensions for accommodations and day-of tour times. The card keeps ext. 202 for Sunday’s call.
- To keep nine live rows, I moved the Saturday cancellation and its saved-copy comparison to the additional sources and promoted the entrance directions. Saturday’s cancellation remains in the trip details. The three crossings without curb heights on the final walk are called out separately from the four mapped level or lowered curbs.
- Verified offline. The checker and engine test passed. Rebuilding produced identical case data. All 23 source records passed archive validation. The 54 distinct active settings produced 12 ok, 20 tight and 22 miss results. Each stayed identical with every retired line value from 0 through 30. No live network read or new browser capture was run. No shared code changes are needed for the timing fix.

## Verify from the project root

```sh
set -e
export PYTHONDONTWRITEBYTECODE=1
before=$(shasum app/data/cases/dimsum/case.json)
app/.venv/bin/python app/data/cases/dimsum/build.py
test "$before" = "$(shasum app/data/cases/dimsum/case.json)"
app/.venv/bin/python tools/check_case.py app/data/cases/dimsum
node --test --test-name-pattern='dimsum' app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
import json
from tools.check_case import validate
d=Path('app/data/cases/dimsum')
c=json.loads((d/'case.json').read_text())
src={s['id']:s for s in c['sources']}
assert len(src)==9
for leg in c['legs']:
    assert leg['source'] in {p['source'] for p in leg['scene']['plates']}
    for plate in leg['scene']['plates']:
        s=src[plate['source']]
        assert plate['quote'] in (s['quote'],s.get('quote2'))
for s in c.pop('more_sources'):
    s['quote']=s.pop('archived_quote')
    c['sources'].append(s)
validate(c,d)
print(len(c['sources']),'archived sources verified')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan, tripTime, whereAt } from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/dimsum/case.json'))
const counts={ok:0,tight:0,miss:0}
for(const streetcar of [false,true]) for(const pace of ['steady','rests'])
for(let wait=0; wait<=(streetcar?25:0); wait++){
  const values={streetcar,pace,wait}
  const p=plan(c,values)
  const t=streetcar?(pace==='steady'?14:18)+wait:(pace==='steady'?14:20)
  assert.equal(p.arrive,t)
  assert.equal(p.slack,30-t)
  assert.equal(p.verdict.state,t>30?'miss':t>20?'tight':'ok')
  assert.equal(p.departures[0].state,t>30?'gone':'yours')
  const desk=p.legs.at(-1)
  assert.equal(desk.start,t)
  assert.equal(desk.end,Math.max(30,t))
  assert.deepEqual(whereAt(c,p,t).position,c.legs.at(-1).at)
  for(let line=0; line<=30; line++) assert.deepEqual(plan(c,{...values,line}),p)
  counts[p.verdict.state]++
}
console.log(counts)
for(const values of [{},{line:30,streetcar:false,pace:'rests',wait:25},{streetcar:true},{streetcar:true,wait:16},{streetcar:true,wait:17},{streetcar:true,pace:'rests',wait:25}]){
  const p=plan(c,values)
  console.log(values,tripTime(c.clock,p.arrive).primary,p.verdict)
}
JS
```
