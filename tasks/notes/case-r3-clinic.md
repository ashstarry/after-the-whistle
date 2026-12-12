# Clinic, round three

Updated `app/data/cases/clinic/case.json`. The route, timing assumptions, archived evidence and geometry script are unchanged.

## Changes and choices

- Rosa tells the story in first person. She introduces herself and her manual wheelchair on the overview. Her friend June travels with her. Every avatar label says “June and I,” and the rail says “My 10:00 am checkup.” The phone card and script follow the same voice.
- Added `clock.zeroClock` at 9:15 am, when Rosa and June reach the Denny Way exit. A later start still uses the same clock. The streetcar schedule gives an interval, so I left both departure arrays empty. The moving streetcar is labeled “Our streetcar to Terrace.”
- Set the owner label to “No one.” The new `gap` and first finding describe 259 m of mapped sidewalk from Broadway & Terrace without a listed escort. The map ends about 26 m before the door. The desk estimate still includes that last stretch and the elevator.
- Used American English and replaced both numeric stop IDs with names. The two pace choices are Steady and Unhurried. The transfer fact gives one or two minutes. I kept the exact Sound Transit words “Accessible: No” next to the named stop and checked the full stop row in the archive. The longest live source quote is 80 characters.
- At minute 28, two facts and one quote replace five facts and two quotes. The curb details remain in the questions and on the map. The estimated slope is in the return trip notes. The desk uses the arrival picture. I kept the bus alternative conditional and the clinic phone number in the late result.
- The extra Sound Transit alert still uses round two’s `archived_quote` field. The checker indexes only live sources. I verified the extra quote in memory along with the nine live entries.

## Shared screens

For the overview owner, please draw the longest unescorted path or prefer the leg named `gap`. The first one here is a separate 41 m sidewalk at Capitol Hill. Using that line with the 259 m label would put the headline at the wrong stop. Both sidewalks lack a promised escort, so I kept both under “No one.”

For the stage owner, the station wait, short transfer and check-in have different owners from their neighbors. The rail still needs a key or labels for short legs. Panel scrolling, clock formatting and the curb legend belong to the shared screen. I reviewed the round-two screenshot and reduced the content, but did not verify the new layout in a browser.

## Verification

The checker exited 0. There are six active legs normally and seven with the elevator out, four dials including three main controls, nine live sources and one extra source. The default is 37 minutes, arriving at 9:52 am with eight minutes to spare. At the default start and pace, 20 minutes from Terrace makes the result tight and 25 minutes makes it late. An elevator outage alone moves arrival to 10:02 am. All 480 combinations passed.

Run from the project root.

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/clinic
app/.venv/bin/python app/data/cases/clinic/build.py
node --test --test-name-pattern=clinic app/web/engine.test.js
```

The additional checks below run without writing files.

```sh
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate, archives, metres
root = Path('app/data/cases/clinic')
case = json.loads((root/'case.json').read_text())
sources = {s['id']:s for s in case['sources']}
assert len(sources) == 9 and len(case['dials']) == 4
assert [d.get('main', False) for d in case['dials']] == [True]*3+[False]
assert case['clock']['zeroClock'] == '9:15 am' and case['deadline']['t'] == 45
assert all(owner['label']=='No one' for owner in case['owners'].values() if owner['kind']=='none')
assert len(case['summary'].split()) < 8 and len(case['persona']['line'].split()) < 9
assert all(f['source'] in sources for f in case['findings'])
assert all(len(s['quote']) < 200 for s in sources.values())
assert all(l['who']=='June and I' for l in case['legs'])
for leg in case['legs']:
    sc = leg['scene']
    assert len(sc['title'].split()) < 9 and 2 <= len(re.findall(r'[.?!](?= |$)',sc['text'])) <= 3
    assert leg['source'] in sources and all(p['source'] in sources for p in sc['plates'])
    if leg.get('path') and leg['owner']=='none':
        distance = sum(map(metres,leg['path'],leg['path'][1:]))
        assert sc['facts'][0]['n'] == f'{distance:.0f} m'
        if leg['id']=='gap':
            assert case['gap']['n']==case['findings'][0]['n']==sc['facts'][0]['n']
def strings(x):
    if isinstance(x,str): yield x
    if isinstance(x,dict):
        for v in x.values(): yield from strings(v)
    if isinstance(x,list):
        for v in x: yield from strings(v)
assert not re.search(r'11175|41904|\b(?:stop #|metres?|kerbs?|travellers?|travelling|lift|m/s|you|your)\b', '\n'.join(strings(case['legs'])), re.I)
assert not re.search(r'11175|41904|\b(?:metres?|kerbs?|travellers?|travelling|lift|m/s)\b', '\n'.join(strings(case)),re.I)
pages=archives(root,sources)
assert 'Broadway And Denny Stop # 11175 '+sources['st-capitol-hill']['quote'] in pages['st-capitol-hill']
print('Checked copy and limits. Longest source quote:',max(len(s['quote']) for s in sources.values()),'characters')
for s in case.pop('more_sources'):
    s['quote']=s.pop('archived_quote')
    case['sources'].append(s)
validate(case,root)
print('All ten archives passed')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan, whereAt } from './app/web/engine.js'
const data = JSON.parse(readFileSync('app/data/cases/clinic/case.json'))
let count = 0
assert.equal(plan(data).arrive, 37)
for (const [start, delay] of Object.entries({early:0, middle:5, later:10}))
for (const pace of ['steady','unhurried'])
for (const clinicLift of [true,false])
for (let desk=6; desk<=45; desk++) {
  const p = plan(data, {start, pace, clinicLift, desk})
  const t = delay + (pace==='steady'?1:2) + 20 + desk + (clinicLift?0:10)
  assert.equal(p.legs.length, clinicLift?6:7)
  assert.equal(p.arrive, t)
  assert.equal(p.slack, 45-t)
  assert.equal(p.verdict.state, t>45?'miss':t>40?'tight':'ok')
  assert.equal(whereAt(data,p,t).legId, 'desk')
  for (const l of p.legs.filter(l=>l.minutes)) {
    const w = whereAt(data,p,(l.start+l.end)/2)
    assert.equal(w.legId,l.id)
    assert.equal(w.label,'June and I')
    assert.ok(w.position.every(Number.isFinite))
  }
  count++
}
console.log(count,'clinic combinations passed')
JS
```
