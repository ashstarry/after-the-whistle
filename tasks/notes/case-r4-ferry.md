# Ferry, round 4

The checker exited 0. The default still takes 29 minutes, from 10:05 am to 10:34 am, with 6 minutes to spare before the 10:40 am departure. Rebuilding produced identical JSON.

## Changes and decisions

- **28, 126.** The two boats are identified by time. I changed the source ID to `wsf-next-boat`, updated both sides of the elevator comparison and used exact, contiguous excerpts without vessel names. The old name remains only in a local archive filename. The new ID also prevents reuse of the old browser and server reads. I left the saved read and evidence files alone.
- Each source asks about one topic. The schedule check asks for Sunday departure times only. The two elevator checks ask about access and the December 9 restriction respectively. All three tell the reader to leave names out of findings and quotes. I checked the morning cells in the archived weekend table and the December 9 entry in the bulletin.
- **123, 127.** The default walk displays about 625 m and the Yesler Way walk about 760 m, rounded to the nearest five meters. The map keeps the measured 626.3 m and 762 m. Both walks cross at 2nd and Cherry, 2nd and Columbia, and 1st and Columbia. Only the Yesler Way walk also crosses at 3rd and James. The card, signal finding, map pin and scenes explain the difference. Seattle’s December 11 records list no audible signal at those four intersections.
- **124, 125.** The 11:25 am boat has its own alert heading and an action underneath. The builder keeps that heading separate from the rail label. The schedule quote is the weekend Seattle heading. For the city records I kept the exact field value “N” and supplied a plain finding for both routes. I verified that the shared text plan displays the finding in place of the code.
- Both station scenes cite Pioneer Square Station. The walks cite the city’s signal records and bridge page. The boarding step cites the help policy and both arrival recommendations. I moved the information booth hours pin to the terminal page that gives them. The last step cites the schedule, the next boat’s accessibility page and the dated alert.
- **106, 109, 128.** The moving label says “To Bainbridge”. Both departures remain on the rail and map. The shared stage now hides waiting boats at a missed ending. The traveler stays at the dock in the engine. At 11:09 am the next departure is 11:25 am, and even the latest modeled arrival is 11:13 am. The miss advice asks for boarding help and flags elevator 2. The card and phone script use the same fallback. No boarding cutoff is assumed.

## Verification

I reviewed the QA screenshots and text dump, the reading rows, both routes, all verdicts, the card and phone script. I mounted the text plan with an in-memory DOM stub for both exits and all verdicts. I checked all 14 archives, including the five additional references, and all 164 whole-minute dial settings. Results were 30 ok, 20 tight and 114 misses.

The work was offline. I did not run a live model read or a fresh browser layout pass. The next live QA pass should check the generated headline and expanded quotes. The case can steer model output but cannot enforce a filter on it. Rail keys and layout, reading list height, type and the mobile footer belong to the shared screen owners (5, 17, 104, 112, 113, 115).

Run from the project root.

```sh
export PYTHONDONTWRITEBYTECODE=1
shasum -a 256 app/data/cases/ferry/case.json
app/.venv/bin/python app/data/cases/ferry/build.py
shasum -a 256 app/data/cases/ferry/case.json
app/.venv/bin/python tools/check_case.py app/data/cases/ferry
node --test --test-name-pattern=ferry app/web/engine.test.js
git diff --check -- app/data/cases/ferry/build.py app/data/cases/ferry/case.json
```

```sh
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate
root = Path('app/data/cases/ferry')
case = json.loads((root/'case.json').read_text())
for s in case.pop('more_sources'):
    s['quote'] = s.pop('archived_quote')
    case['sources'].append(s)
validate(case, root)
for s in case['sources']:
    s.pop('archive')
assert not re.search(r'Tacoma|Wenatchee|12:30 pm|[ap]\.m\.|tonight', json.dumps(case), re.I)
print(len(case['sources']), 'archives verified')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/ferry/case.json','utf8'))
const counts = {ok:0,tight:0,miss:0}
for (const lift of [true,false]) for (const pace of ['steady','careful']) for (let help=5;help<=45;help++) {
  const p = plan(c,{lift,pace,help})
  const t = help + (lift ? 14 : 18) + (pace==='steady' ? 0 : 5)
  assert.equal(p.arrive,t)
  assert.equal(p.slack,35-t)
  assert.equal(p.verdict.state,t>35 ? 'miss' : t>30 ? 'tight' : 'ok')
  assert.equal(p.departures[1].state,'ahead')
  if (t>35) {
    assert.match(p.verdict.s,/11:25 am/)
    assert.equal(whereAt(c,p,t).riding,false)
    assert.deepEqual(whereAt(c,p,t).position,c.legs.at(-1).at)
  } else assert.equal(whereAt(c,p,36).label,'To Bainbridge')
  counts[p.verdict.state]++
}
console.log(counts)
JS
```
