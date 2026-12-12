# Encore, second round

## Result and one schema exception

The case checker exits 0. The shared engine’s 14 tests pass. The two Encore tests cover actual verdict text and scrubbing. I also checked every whole-minute combination across both paces, both lift states, 60 line waits and 20 lift transfers. All 4,800 matched the expected path, total, minutes without help and verdict, with finite positions every quarter minute.

Nine distinct pages stay live, including both sides of the Westlake disagreement, the alert feed, the timetable and the pickup instructions. The arena transportation page covers both the short walk and pickup. The Monorail FAQ covers frequency, ride length and lift directions. Every leg, plate, finding and live clash link resolves within the nine.

The original split failed with `case.more_sources[0].quote: missing quote source`. The shared checker walks both lists but indexes only the live archives. I followed the other trips’ convention of naming the extra records’ quote field `archived_quote`. This is the sole difference from the requested unchanged shape. All 13 records retain every original value and their relative order. The archive test below restores the key in memory, compares against the first round and verifies every quote. For the checker owner, please index both archive lists while limiting trip references to live IDs. Once supported, restore `quote` on those 13 records. The shared sources screen now includes both lists. I edited no shared files.

## Story and timing choices

- Fictional Mia remembers Grandma Ruth teaching her to follow the puck. Ruth’s need to sit after about ten minutes is part of the story. Mia’s 40-minute goal gives the existing total-mode threshold a human meaning. It’s a planning choice, with no medical or timetable significance.
- The headline is 421 m from Entry 8 through Seattle Center without an arranged escort. The ten-business-day notice comes from Seattle Center. The distance comes from OpenStreetMap, measured locally. The arena describes early pickup only. We ask about help back to the door. We do not assume a return escort or a place to sit.
- Seven leg definitions give six legs to Link or three to MoPOP. One queue replaces the two train-count variants. Neither four minutes between peak trains nor eight to ten during construction tells you the wait to board. The queue is where you ask for a seat. Boarding requires confirming a way down at Westlake, and the ride follows its own two-minute path. Both the Monorail and Sound Transit statements appear together. “Unknown” does not establish an outage.
- Three main controls cover pace, time in line and whether the Westlake mall lift works after closing. The fourth, `down`, stays adjustable because it determines time without help at Westlake. The phone script can set it as well as `line`. It covers the walk, lift wait and ride to the Link ticket hall, default 3 min, range 1–20. The line runs from joining to boarding, default 15 min, range 1–60. The bounds are illustrative. The two minor estimates are in `assumptions`, 8 min from seat to Entry 8 and 3 min from the ticket hall to the 1 Line platform. The Monorail FAQ supplies the two-minute ride.
- Neither the horn nor the last boarding relative to the horn is published. The SPEC addendum gives total mode only ok and tight. Both verdicts and the card give the MoPOP rideshare fallback if you miss the Monorail. If the lift is out before boarding, the clock ends near MoPOP and excludes car wait and ride. If you discover a problem at Westlake, stay with staff and call mall security. The old shuttle is historical. The Link clock ends at the platform, before waiting for the 1 Line. Regular Saturday closing is 11:00 pm. The last southbound train leaves Westlake at 12:34 am and reaches Columbia City at 12:52 am. No relative departures were invented.
- The unchanged mapped distances are 421.1 m across campus, 17.7 m on the station approach, 1,482.2 m on the Monorail, 23.3 m to the mall lift and 221.7 m from the Monorail entrance to MoPOP. The 1 Line track shown spans 1,613.5 m. The entrance and platform represent the unmapped indoor stretches. No walk was surveyed. One campus bollard and one mall lift are mapped. No curb or slope data on these walks. At 0.8 or 0.5 m/s, rounded up per walk, allow 9 or 15 minutes across campus and another 5 or 8 to MoPOP. No rest delay is included.
- Original quotes keep their publishers’ spelling and clock formats. The historical picture brief and research use the previous name and are outside this assignment. The case uses Ruth throughout. Review the timing goal, the two help boundaries and the conditional pickup wording in the case. No network or browser work.

## Results

| Lift | Pace | Wait in line | Legs | Total min | On our own min | Verdict |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Working | Steady, default | 15 | 6 | 40 | 12 | ok |
| Working | Steady | 16 | 6 | 41 | 12 | tight |
| Working | Unhurried | 9 | 6 | 40 | 18 | ok |
| Working | Unhurried | 10 | 6 | 41 | 18 | tight |
| Working | Unhurried | 15 | 6 | 46 | 18 | tight |
| Out | Steady | skipped | 3 | 22 | 14 | ok |
| Out | Unhurried | skipped | 3 | 31 | 23 | ok |

At the defaults, changing `down` from 3 to 4 also flips ok to tight. With a 16-minute line, turning off the lift changes the destination and flips tight to ok. The shorter clock does not mean an earlier arrival home.

## Verify from the project root

```sh
app/.venv/bin/python app/data/cases/encore/build.py --report
app/.venv/bin/python tools/check_case.py app/data/cases/encore
node --test app/web/engine.test.js
```

The builder without `--report` refreshes only the case geometry, map labels and walking estimates.

```sh
app/.venv/bin/python -B - <<'PY'
import json
from tools.check_case import active, arrival
c = json.load(open('app/data/cases/encore/case.json'))
defaults = {d['id']: d['default'] for d in c['dials']}
print(len(defaults), 'dials', len(c['sources']), 'live', len(c['more_sources']), 'extra')
def outcome(**changes):
    s = defaults | changes
    legs = [l for l in c['legs'] if active(l, s)]
    total = arrival(c, s)
    alone = arrival(dict(c, legs=[l for l in legs if c['owners'][l['owner']]['kind'] == 'none']), s)
    return len(legs), legs[-1]['id'], total, alone, 'tight' if total > c['verdict']['tightAbove'] else 'ok'
print('default', defaults, outcome())
for pace in ('steady', 'unhurried'):
    for lift in (True, False):
        rows = [outcome(pace=pace, lift=lift, line=m) for m in range(1, 61)]
        flips = [(i, i+1) for i in range(1, 60) if rows[i-1][-1] != rows[i][-1]]
        print(pace, lift, rows[14], 'wait thresholds', flips)
PY
```

Check the archive split and every quotation.

```sh
app/.venv/bin/python -B - <<'PY'
from pathlib import Path
from tools.check_case import validate
import json, subprocess
f = Path('app/data/cases/encore/case.json')
c = json.loads(f.read_text())
first = json.loads(subprocess.check_output(['git', 'show', '7faf770:' + str(f)]))
for s in c['more_sources']:
    if 'archived_quote' in s:
        s['quote'] = s.pop('archived_quote')
live = {s['id'] for s in c['sources']}
assert c['more_sources'] == [s for s in first['sources'] if s['id'] not in live]
assert live | {s['id'] for s in c['more_sources']} == {s['id'] for s in first['sources']}
validate({k:v for k,v in c.items() if k != 'more_sources'}, f.parent)
validate(dict(c, sources=c['sources'] + c['more_sources']), f.parent)
print('All live references and all 22 archived records checked.')
PY
```

Reproduce the full dial sweep against the shared engine.

```sh
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { plan, whereAt } from './app/web/engine.js';
const c=JSON.parse(readFileSync('app/data/cases/encore/case.json','utf8'));
let count=0;
for (const pace of ['steady','unhurried']) for (const lift of [true,false])
for (let down=1;down<=20;down++) for (let line=1;line<=60;line++) {
  const p=plan(c,{pace,lift,line,down});
  const walk=pace==='steady'?9:15;
  const alone=walk+(lift?down:pace==='steady'?5:8);
  const total=8+alone+(lift?line+2+3:0);
  const state=total>40?'tight':'ok';
  assert.deepEqual(p.legs.map(l=>l.id),lift?['exit','gap','queue','ride','lift','link']:['exit','gap','pickup']);
  assert.equal(p.arrive,total);
  assert.equal(p.verdict.state,state);
  assert.equal(p.verdict.n,total+' min in all');
  assert.ok(p.verdict.s.includes(alone+' min'));
  assert.ok(p.verdict.s.includes('MoPOP'));
  assert.ok(!JSON.stringify(p.verdict).match(/\{\w+\}/));
  for(let t=0;t<=total;t+=.25) {
    const pos=whereAt(c,p,t);
    assert.ok(pos.position.every(Number.isFinite));
    assert.equal(pos.riding,pos.legId==='ride');
  }
  if (down===3 && [9,10,15,16].includes(line) && (lift || line===15)) console.log(pace,lift,line,p.arrive,alone,p.verdict.state);
  count++;
}
console.log(count,'scenarios passed');
JS
```
