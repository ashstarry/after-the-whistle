# Clinic, round four

Updated `app/data/cases/clinic/case.json`. The geometry, timing rules, four dials and `build.py` are unchanged.

## What changed

- **QA 134** — The clock starts at 9:15 am. Its second line now reads “0 min after leaving Capitol Hill Station.” The station scene also works when Rosa and June choose a later departure.
- **QA 135** — The clinic door pin and building label both say “Stroke Clinic, floor 5” and “908 Jefferson St.” I removed the general hospital mailing pin. Harborview says security can help people enter but gives no meeting point, so I kept that source without placing staff at a specific door. The phone script asks the clinic to confirm a meeting.
- Every reading prompt asks for one fact. I separated the elevator check at Capitol Hill Station from the boarding warning at Broadway & Denny. Both use the same Sound Transit page. This keeps the streetcar’s “Accessible: No” off the two station steps. I marked the elevator check for repeat checks.
- To keep nine reading rows, I moved the September 9 closure to `more_sources`. Bus 60 remains a question for Metro. The historical alert cannot confirm Monday’s service.
- The boarding step cites Seattle’s timetable alongside both sides of the accessibility disagreement. I used the exact “15 minutes” excerpt with the weekday interval in the finding, and the exact stop list for the ride. The ten-minute wait and ten-minute ride are still estimates. Station help and the blue ramp button come from their respective pages.
- The stretch from Terrace cites the saved map and the clinic page, which gives both the address and the security quote. The desk estimate includes getting upstairs. I kept the 259 meters of mapped sidewalk separate from the roughly 26 meters left to the door. The first 41-meter transfer comes from the local map geometry in `build.py`.
- Reviewed the reading rows, stage scenes, text plan, all three verdicts, phone card and script in Rosa’s voice. Added source references to the card steps and both calls. The late result still gives the Stroke Clinic number, 206-744-9311.

## Verification

The checker exited 0 before and after. The default trip takes **37 minutes** and reaches the desk at **9:52 am**, with **8 minutes to spare**. With other settings at their defaults, 20 through 24 minutes from Terrace is tight. At 25 minutes Rosa arrives at 10:01 am. With only the elevator switched off, the estimate is 10:02 am and depends on staff finding another way up.

Run from the project root.

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/clinic
app/.venv/bin/python -B app/data/cases/clinic/build.py
node --test --test-name-pattern=clinic app/web/engine.test.js
```

The engine test sampled 36 combinations. These additional offline checks verified both extra sources in memory and all 480 combinations at one-minute increments.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
import json,re
from tools.check_case import archives,validate,metres
root=Path('app/data/cases/clinic')
c=json.loads((root/'case.json').read_text())
s={r['id']:r for r in c['sources']}
assert len(s)==9
p=archives(root,s)
assert 'Broadway And Denny Stop # 11175 Accessible: No First Hill Streetcar' in p['st-capitol-hill']
assert '9 a.m. – 4 p.m. 15 minutes' in p['sdot-first-hill-line']
assert 'Monday | 8:00 am - 4:30 pm' in p['uw-stroke-clinic']
assert '206.744.9311' in p['uw-stroke-clinic']
assert 'Drivers cannot go inside the building.' in p['kcm-access-rideguide']
assert 'Capitol Hill' not in (root/'evidence/st-alerts-feed.json').read_text()
assert not re.search(r'325 (?:Ninth|9th)|[ap]\.m\.|tonight|11175|41904',json.dumps(c),re.I)
assert c['map']['zones'][-1]['sub']==s['uw-stroke-clinic']['pin']['sub']=='908 Jefferson St'
assert s['uw-stroke-clinic']['pin']['at']==c['legs'][-1]['at']
assert 'pin' not in s['uw-harborview']
assert all(r['source'] in s for r in c['card']['steps']+c['before']+c['legs'])
for l in c['legs']:
    scene=l['scene']
    assert scene['plates'] and len(scene['title'].split())<9
    if l['kind']=='move' and l['owner']=='none':
        assert scene['facts'][0]['n']==str(round(sum(map(metres,l['path'],l['path'][1:]))))+' m'
    print(l['label'],scene['title'],scene['text'],scene['task'],[l['source']]+[a['source'] for a in scene['plates']])
for r in c.pop('more_sources'):
    r['quote']=r.pop('archived_quote')
    c['sources'].append(r)
validate(c,root)
for r in c['sources']:
    assert len(r['finding'].split())<=14 and r['expect'].count('?')==1
print('Archive checks passed for all',len(c['sources']),'entries.')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan, tripTime, whereAt } from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/clinic/case.json'))
assert.deepEqual(tripTime(c.clock,0),{primary:'9:15 am',secondary:'0 min after leaving Capitol Hill Station',offset:'0 min'})
assert.equal(plan(c).arrive,37)
assert.equal(plan(c).slack,8)
let count=0
for (const [start,delay] of Object.entries({early:0,middle:5,later:10}))
for (const pace of ['steady','unhurried'])
for (const clinicLift of [true,false])
for (let desk=6;desk<=45;desk++) {
  const p=plan(c,{start,pace,clinicLift,desk})
  const t=delay+(pace==='steady'?1:2)+20+desk+(clinicLift?0:10)
  assert.equal(p.arrive,t)
  assert.equal(p.slack,45-t)
  assert.equal(p.verdict.state,t>45?'miss':t>40?'tight':'ok')
  assert.equal(whereAt(c,p,t).legId,'desk')
  assert.equal(p.verdict.n,t>45?(t-45)+' min late':(45-t)+' min to spare')
  for (const l of p.legs.filter(l=>l.minutes)) {
    const w=whereAt(c,p,(l.start+l.end)/2)
    assert.equal(w.legId,l.id)
    assert.equal(w.label,'June and I')
  }
  count++
}
console.log(count,'combinations passed')
for(const values of [{},{desk:20},{desk:24},{desk:25},{clinicLift:false},{start:'later',pace:'unhurried',desk:45,clinicLift:false}]) {
 const p=plan(c,values)
 console.log(values,tripTime(c.clock,p.arrive),p.verdict)
}
JS
```

## Shared screens

QA 104 and regression 5 concern rail numbering. The current shared stage code reserves stable numbers for staffed stretches and gives narrow “No one” stretches a written caption. The clinic already uses the “No one” label for both sidewalks and the optional detour. Regression 17 and QA 112 concern the shared reading layout. I reviewed the saved QA images and stage dump, and inspected the shared rendering code. I did not change shared files, run a live read or capture fresh browser screenshots. The stage and reading owners should verify the rail at both extremes and the reading layout at largest text.
