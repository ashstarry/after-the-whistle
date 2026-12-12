# Grandpa’s Sunday at the Wing Luke Museum

## Shared checker and sources list

The checker exits 0. One field name differs from the requested shape. With the original records in `more_sources`, the checker returned `case.more_sources[0].quote: missing quote source`. It loads archives for the live list alone, then checks quotes recursively in both lists. I used `archived_quote` for the 14 extra entries, as in the clinic and show cases. The audit below restores the key in memory, compares every field with round one and checks all 23 archives. No evidence or checker files changed.

For the checker owner, please index both lists for archived quotes and keep the live references restricted to `sources`. Once supported, rename `archived_quote` back to `quote` in the extra records. The current shell reads both lists for publisher, date and link. Only the nine entries in `sources` need a live read. The fixed estimates belong alongside the timing controls or in the text plan.

## What changed

- The family still steps off Link at 3:00 pm on Sunday, December 13, 2026. The 3:30 pm hotel tour is the last one that day. I kept the fictional meal before the train ride and left the map unchanged. The short title question and first finding put the 461 m climb up King Street first. The 17 m rise is mapped. The city describes sidewalk upkeep. We found no offer of a personal escort between station and museum.
- Walking has three legs. Exit B, the hill and the desk have three different owners. The streetcar has six. Exit A, the crossing, the wait, the ride, the walk down 8th and the desk all change responsibility or require a decision. The two city legs stay separate because you check access before crossing and decide how long you can wait once at the stop. The approach covers 86 m, the ride 280 m and the final walk 213 m.
- I kept pace, how early to line up and the streetcar switch in front. The fourth control, streetcar wait, matters only on the alternate route. The streetcar stop listing and city boarding guide disagree. No step-free boarding guarantee. The two date-specific schedules disagree too. The undated general interval stays in the extra sources. I kept the December 12 cancellation missed by Tavily in the live set. The King Street Station outage is elsewhere.
- The original estimates now give four fixed minutes to either exit and three for one stop including boarding and getting off. Both appear in `assumptions` and in the scenes where they apply. Pace stays at 0.8 m/s steady or 0.5 with rests. The builder rounds each walk up, giving 10 or 16 minutes on King and 2 + 5 or 3 + 8 for the streetcar walks. The line range is 0–30 minutes, the wait 0–25, both defaulting to 10. These are planning choices. The 75-minute clock covers the longest setting of 73 minutes.
- The last leg counts the time you want to allow at the desk once. Meeting that target cannot guarantee three spots. Missing the target may still leave time to ask, and the galleries stay open until 5:00 pm. The phone script still feeds the line estimate back into the plan. The two calls keep the archived phone numbers. The origin notes credit Sound Transit, with Beacon Hill in the extra sources.
- I kept exact quotations in their original spelling and time format. Authored times use lowercase am and pm. The fictional family, pace choices and Sunday date carry over from the first round. The map builder already handles all retained leg IDs.

## Timing results

At default settings the family reaches the desk at 3:14 pm. Adding ten minutes for the line gives 24 minutes total, six to spare, and an ok verdict. With rests the total is 30 and the verdict is tight. Switching to the streetcar with all other defaults gives 34 and a miss. The verdict becomes tight below five minutes of slack and becomes a miss below zero.

| Dial varied with other settings as indicated | ok | tight | miss |
| --- | --- | --- | --- |
| Minutes early, steady walk | 0–11 | 12–16 | 17–30 |
| Minutes early, walk with rests | 0–5 | 6–10 | 11–30 |
| Streetcar wait, steady, ten minutes early | 0–1 | 2–6 | 7–25 |
| Streetcar wait, rests, ten minutes early | none | 0–2 | 3–25 |

The engine agreed with the calculation and finished at the museum for all 1,674 distinct active settings. The counts were 132 ok, 140 tight and 1,402 miss. These counts describe the range of settings. They do not predict admission.

## Reproduce from the project root

```sh
app/.venv/bin/python app/data/cases/dimsum/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/dimsum
node --test --test-name-pattern='dimsum' app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json
from tools.check_case import active, arrival
c = json.load(open('app/data/cases/dimsum/case.json'))
d = {x['id']: x for x in c['dials']}
def outcome(**values):
    total = arrival(c, values)
    slack = c['deadline']['t'] - total
    return total, slack, 'miss' if slack < 0 else 'tight' if slack < c['verdict']['tightBelow'] else 'ok'
print('dials', len(d), 'main', [k for k in d if d[k].get('main')])
print('live', len(c['sources']), 'extra', len(c['more_sources']), 'default', outcome())
for car in (False, True):
    print('streetcar', car, 'legs', sum(active(l, {'streetcar': car}) for l in c['legs']))
    key = 'wait' if car else 'line'
    for pace in ('steady', 'rests'):
        states = [outcome(streetcar=car, pace=pace, **{key: n})[2] for n in range(d[key]['max']+1)]
        print(pace, outcome(streetcar=car, pace=pace), key, [(i,v) for i,v in enumerate(states) if i == 0 or v != states[i-1]])
PY
```

## Check the sources, copy and all active settings

```sh
app/.venv/bin/python -B - <<'PY'
import json, re, subprocess
from pathlib import Path
from tools.check_case import validate
folder = Path('app/data/cases/dimsum')
c = json.loads((folder / 'case.json').read_text())
old = json.loads(subprocess.check_output(['git', 'show', '7faf770:app/data/cases/dimsum/case.json']))
live = {s['id'] for s in c['sources']}
extra = c.pop('more_sources')
for s in extra:
    if 'archived_quote' in s:
        s['quote'] = s.pop('archived_quote')
assert extra == [s for s in old['sources'] if s['id'] not in live]
assert len(live) == len(c['sources']) == 9 and len(extra) == 14
assert [d['id'] for d in c['dials'] if d.get('main')] == ['pace', 'line', 'streetcar']
assert len(c['summary'].split()) < 8 and len(c['persona']['line'].split()) < 9
for leg in c['legs']:
    scene = leg['scene']
    assert len(scene['title'].split()) < 9
    assert 2 <= len(re.findall(r'[.?!](?: |$)', scene['text'])) <= 3
    assert 1 <= len(scene['plates']) <= 2
assert c['card']['closing'] == 'Everyone deserves to reach the top of the hill.'
validate(c, folder)
c['sources'].extend(extra)
validate(c, folder)
print('Live references and all 23 archives verified.')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/dimsum/case.json','utf8'))
const counts = {ok:0, tight:0, miss:0}
for (const streetcar of [false,true]) for (const pace of ['steady','rests'])
for (let line=0; line<=30; line++) for (let wait=0; wait<=(streetcar?25:0); wait++) {
  const p = plan(c,{streetcar,pace,line,wait})
  const walk = pace==='steady' ? (streetcar?7:10) : (streetcar?11:16)
  const t = 4 + walk + line + (streetcar?wait+3:0)
  assert.equal(p.arrive,t)
  assert.ok(t<=c.clock.max)
  assert.equal(p.verdict.state, t>30?'miss':t>25?'tight':'ok')
  assert.equal(p.legs.filter(l=>l.owner==='none').length, +!streetcar)
  assert.deepEqual(whereAt(c,p,t).position,c.legs.at(-1).at)
  counts[p.verdict.state]++
}
console.log(counts)
JS
```
