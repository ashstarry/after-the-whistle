# Show, round 3

## What changed

- Sam’s story and the question are in Sam’s voice. The plan and walking directions speak to the traveler. Kept the fictional siblings, forearm crutches, possible encore and original closing line. Used American English, including “meters,” “curbs” and “elevator,” while preserving proper names, source language and internal keys.
- Added `clock.zeroClock` at 10:30 pm and a 518 m `gap` down Pine without a staff escort. Kept “No one” on both unescorted legs. All five departures name Columbia City. Federal Way Downtown is the train sign to look for. The builder checks that each train serves Columbia City, the departure times match the labels and the gap agrees with the walk.
- Removed stop numbers from the directions, map and Westlake quote. “Accessible: Yes” does not promise an open elevator. The bus fallback names 3rd and Pine, Rainier Beach and a possible pickup along Rainier Avenue South.
- Shortened scenes, used one quote per scene and reduced the Pine panel from four facts to two. The crossing and curb counts are in the prose. The two paces show 11 or 15 minutes instead of speed units. Confirm another elevator before walking the extra 192 m to 3rd. The map and an old alert cannot establish Sunday access.
- Set the starting map view a little wider and flatter. Assigned the street picture to the elevator checks so the theater image does not return. The train picture belongs to the platform. The shared stage owns the follow camera at minute zero, text clipping, rail layout and final card. I reviewed the three saved QA screenshots and checked the case data offline. I did not run a browser or edit shared screens. The stage owner should verify the opening framing with `/#/trip/show/play?t=0` and the walk at `?t=60`.

## Evidence choices

- Set `live: false` for `oba-westlake-sun` and `oba-route7-sun`. The public route page in the archive lacks the same dated Westlake timetable. No equivalent bus page was saved. The two JSON schedules supply exact destination signs as quotes and numeric times that the builder checks in Seattle time. The extra Columbia City record is already outside live reading.
- Switched the alerts row from a King Street outage in the feed to Sound Transit’s public service alerts page, using the URL and timestamp from the archive manifest. It warns that late changes may be missing. Friday’s list had no Westlake outage. Marked the page for rechecks. The older notice is separately labeled and quoted as historical evidence only.
- Included exact second passages for the escort notice period and Friday’s mall hours. The calendar lists Sunday closing at 7:00 pm. The FAQ skips Sunday and differs from the calendar for Friday, December 18. Kept round 2’s `archived_quote` for extra records because the shared checker only indexes primary sources. The check below validates both groups and both quote fields in memory. All 22 passages across 20 records match, with a maximum of 170 characters.

## Results

The checker exits 0. There are five active legs normally and six with the detour, four dials including three main controls, nine primary sources and eleven extras. No timing assumptions changed. With a guessed 11:20 pm finish, six minutes to exit, eleven to walk and six to get downstairs, Sam arrives at 11:43 pm for the 11:46 pm train. A finish at 11:19 pm makes the plan tight and 11:24 pm misses. At 11:23 pm there is no boarding margin. At the default finish, unhurried walking misses by one minute and the detour by two.

All 16 engine tests passed. All 10,920 whole-minute combinations matched the expected arrivals, boarding and outcomes, with 4,170 on time, 600 tight and 6,150 misses.

## Verify from the project root

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/show
app/.venv/bin/python app/data/cases/show/build.py
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import archives, indexed, normal, validate
root = Path('app/data/cases/show')
c = json.loads((root / 'case.json').read_text())
primary = indexed(c['sources'], 'sources')
assert len(primary) == 9 and len(c['dials']) == 4
assert sum(bool(d.get('main')) for d in c['dials']) == 3
assert {i for i, r in primary.items() if r.get('live') is False} == {'oba-westlake-sun', 'oba-route7-sun'}
assert all(f['source'] in primary for f in c['findings'])
for leg in c['legs']:
    scene = leg['scene']
    assert len(scene['title'].split()) < 9 and Path('app/web', scene['art']).is_file()
    assert all(p['source'] in primary for p in scene['plates'])
for row in c.pop('more_sources'):
    if 'archived_quote' in row:
        row['quote'] = row.pop('archived_quote')
    c['sources'].append(row)
pages = archives(root, indexed(c['sources'], 'sources'))
quotes = [r[k] for r in c['sources'] for k in ('quote','quote2') if k in r]
for row in c['sources']:
    for k in ('quote','quote2'):
        if k in row:
            assert normal(row[k]) in pages[row['id']] and len(row[k]) < 200
validate(c, root)
print(len(pages), 'source records checked,', len(quotes), 'quotes, longest', max(map(len, quotes)))
PY
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan, tripTime, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/show/case.json', 'utf8'))
const time = t => tripTime(c.clock, t).primary
assert.equal(time(0), '10:30 pm')
assert.equal(time(plan(c).arrive), '11:43 pm')
assert.equal(time(c.deadline.t), '11:46 pm')
assert.equal(time(90), '12:00 am')
const counts = {ok:0, tight:0, miss:0}
for (const lift of [true,false]) for (const pace of ['steady','slow'])
for (let end=0; end<=90; end++) for (let down=1; down<=30; down++) {
  const p = plan(c, {lift, pace, end, down})
  const a = end + 6 + (pace==='steady' ? (lift?11:16) : (lift?15:21)) + down
  const train = [28,40,52,64,76].find(t => t >= a)
  assert.equal(p.arrive, a)
  assert.equal(p.legs.length, lift?5:6)
  assert.equal(p.verdict.state, a>76?'miss':a>71?'tight':'ok')
  assert.equal(p.departures.find(d => d.state==='yours')?.t, train)
  assert.equal(whereAt(c,p,(train??a)+0.5).riding, !!train)
  counts[p.verdict.state]++
}
console.log(counts)
JS
node --test app/web/engine.test.js
```
