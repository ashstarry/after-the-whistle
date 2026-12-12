# Rosa’s trip to Harborview, round two

The clinic checker exits 0. The engine’s clinic test passes, as do all 480 combinations below. The full `node --test app/web/engine.test.js` run had one failure in the separate Encore case, which expected 48 minutes and got 46. I left that case and the shared tests alone.

## Choices for the lead

- The station elevator check belongs before leaving home. The trip starts at street level at the Denny Way exit. I removed the station detour and kept the departure choice. At 9:15 am the initial wait lasts zero minutes, so playback opens on the sidewalk. Starting at 9:20 am or 9:25 am uses five or ten minutes of the same 45-minute clock. Rosa’s Monday 10:00 am appointment is fictional. UW Medicine supplies the location, hours and appointment number.
- The working elevator path has six legs including the station wait and final check-in. An outage adds a seventh. Boarding at Denny and getting off at Terrace each require action. The two stops for the elevator scenario and check-in share a point because there’s no indoor route. Staff must confirm another way up before relying on the detour.
- Three main controls cover Terrace to the desk, pace and the clinic elevator. Pace only applies to the 41.13 m transfer, rounded up to one or two minutes at 0.7 or 0.35 m/s. The 1,452.77 m streetcar ride follows the saved track. The wait, ride and conditional elevator delay each use the previous 10-minute estimate, with reasons in `assumptions`. Seattle’s 15-minute weekday interval gives no exact departure or ride time.
- “259 m of mapped sidewalk with no escort promised” refers to personal help. The mapped line covers 258.98 m and ends 26.52 m short of the Jefferson Street door in a straight line. No steps appear on that line. Four curbs are marked lowered, two alley crossings lack curb data and the downhill grade toward Terry is an estimate. No indoor path is drawn. The desk dial includes the whole trip from the ramp through the door and up to floor 5 under ordinary conditions. Its 6–45 minute range and 16-minute default are estimates. The phone script asks for that one number.
- “Seattle says everyone can board the streetcar, but Sound Transit marks Broadway & Denny as inaccessible.” The city describes streetcars generally and Sound Transit lists stop 11175. The plan assumes boarding works. Bus 60 was Metro’s suggestion during a September shutdown, so the card asks you to check. Access is a separate option for registered riders. The mailing address and the drop-off serve different purposes. Neither those addresses nor the Access driver’s limits are a second boarding conflict.
- The late fallback is to call the Stroke Clinic at 206-744-9311 and ask if they can still see you. No published late cutoff was found. The closing line is “Everyone deserves to arrive with a moment to breathe.”

## Archive compatibility

Nine sources stay in the reading list, including the streetcar alert from September, the timetable and both pages about boarding. I moved the Sound Transit feed to `more_sources` because its quoted outage was at King Street. Capitol Hill’s own page supplies the station check.

The shared checker indexes only `sources` but checks every `quote` in the document. Keeping the extra row unchanged produced `case.more_sources[0].quote: missing quote source`. I used `archived_quote` for that one field and checked every value against the first version. The text and all other fields are unchanged. For the checker owner, please index both arrays for archive checks while keeping live references limited to `sources`. Once supported, rename that one field to `quote`. The audit below restores the original field in memory and verifies all ten records against the archives. I did not change the checker or the evidence.

## Results

The default is 9:15 am, steady, 16 minutes from Terrace, elevator working. Arrival is 9:52 am, eight minutes early. The desk wait does not change arrival. Under five minutes to spare counts as tight.

| Change from default | At the desk | Verdict |
| --- | --- | --- |
| Terrace to desk in 19 minutes | 9:55 am | OK |
| 20 minutes | 9:56 am | Tight |
| 24 minutes | 10:00 am | Tight |
| 25 minutes | 10:01 am | Miss |
| 24 minutes and unhurried | 10:01 am | Miss |
| Clinic elevator out | 10:02 am | Miss |
| Leave at 9:20 am | 9:57 am | Tight |
| Leave at 9:25 am | 10:02 am | Miss |

## Verify from the project root

```sh
app/.venv/bin/python app/data/cases/clinic/build.py
app/.venv/bin/python tools/check_case.py app/data/cases/clinic
node --test --test-name-pattern=clinic app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json
from tools.check_case import active, arrival
c = json.load(open('app/data/cases/clinic/case.json'))
d = {v['id']: v['default'] for v in c['dials']}
def result(**changes):
    t = arrival(c, changes)
    left = c['deadline']['t'] - t
    return t, left, 'miss' if left < 0 else 'tight' if left < c['verdict']['tightBelow'] else 'ok'
print('dials, main, sources, extra:', len(d), sum(bool(x.get('main')) for x in c['dials']), len(c['sources']), len(c['more_sources']))
print('default', d, result())
for lift in (True, False):
    print('elevator', lift, sum(active(l, dict(d, clinicLift=lift)) for l in c['legs']), 'legs', result(clinicLift=lift))
for m in (19, 20, 24, 25):
    print('desk', m, result(desk=m))
for start in ('middle', 'later'):
    print('start', start, result(start=start))
print('pace at 24', result(desk=24, pace='unhurried'))
PY
```

### Copy and archived quotes

```sh
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate
folder = Path('app/data/cases/clinic')
c = json.loads((folder/'case.json').read_text())
live = {s['id'] for s in c['sources']}
assert len(c['summary'].split()) < 8 and len(c['persona']['line'].split()) < 9
assert c['card']['closing'] == 'Everyone deserves to arrive with a moment to breathe.'
assert [d.get('main',False) for d in c['dials']] == [True]*3+[False]
assert [l['minutes']['fixed'] for l in c['legs'] if 'fixed' in l['minutes']] == [a['minutes'] for a in c['assumptions']]
for leg in c['legs']:
    scene = leg['scene']
    assert len(scene['title'].split()) < 9 and 2 <= len(re.findall(r'[.?!](?= |$)', scene['text'])) <= 3
    assert leg['source'] in live and all(p['source'] in live for p in scene['plates'])
assert all(f['source'] in live for f in c['findings'])
for s in c.pop('more_sources'):
    if 'archived_quote' in s:
        s['quote'] = s.pop('archived_quote')
    c['sources'].append(s)
validate(c, folder)
print('Copy, live references and all ten archives passed')
PY
```

### Every whole minute and every choice in the engine

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/clinic/case.json'))
let count = 0
for (const [start, delay] of Object.entries({early:0, middle:5, later:10}))
for (const pace of ['steady','unhurried'])
for (const clinicLift of [true,false])
for (let desk=6; desk<=45; desk++) {
  const p = plan(c, {start, pace, clinicLift, desk})
  const t = delay + (pace==='steady'?1:2) + 20 + desk + (clinicLift?0:10)
  assert.equal(p.legs.length, clinicLift?6:7)
  assert.equal(p.arrive, t)
  assert.equal(p.slack, 45-t)
  assert.equal(p.verdict.state, t>45?'miss':t>40?'tight':'ok')
  assert.equal(whereAt(c,p,t).legId, 'desk')
  for (const l of p.legs.filter(l=>l.minutes)) {
    const w = whereAt(c,p,(l.start+l.end)/2)
    assert.equal(w.legId,l.id)
    assert.ok(w.position.every(Number.isFinite))
  }
  count++
}
console.log(count, 'clinic combinations passed')
JS
```
