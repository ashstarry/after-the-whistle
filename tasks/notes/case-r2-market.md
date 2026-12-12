# Market round two

## Shared checker and sources screen

The first run of `app/.venv/bin/python tools/check_case.py app/data/cases/market` stopped at `case.more_sources[0].quote: missing quote source`. The checker reads only the nine live archives, then visits quotes in both arrays. Please include both arrays in the archive index and require the live list for plates, findings and leg references. The sources screen now uses both lists. I left shared files alone.

The checker exits 0 with one field name exception. I used `archived_quote` in the eleven background entries, preserving every value. A reader looking only for `quote` will miss those excerpts. Once the checker supports both lists, those keys can return to `quote`. The builder checks the excerpts and archive paths against sources.json under either name. The audit below also restores the original key in memory, compares the complete records with round one, and validates all 20 archives.

## Choices and results

- Six legs on the garage route, seven via Overlook Walk. Nine distinct legs in the file. Each route starts with the Market clock through the Leland lift, the city crossing at Western, then the pergola where you choose which way down. The garage wait is separate because this is where you decide whether you can afford to wait for a second ride. The detour changes hands at the upper walk, the Pavilion lift and the plaza. Both finish at Pier 59 with one scene for tickets, the scan and finding a spot. Arrival means reaching the glass. No extra wait for the dive.
- Clock to Leland 53.66 m, across Western 95.39 m, along the pergola 53.68 m. The garage route adds 198.80 m for 401.53 m total. The 199 m headline means no promised door-to-door guide. Seattle Center patrols the park. The mapped Alaskan Way curbs are lowered, with no curb details at the bike path and two drives. Signal waits are extra. The step-free route is mapped, not surveyed.
- The alternative adds 148.78 m above the road and 84.89 m across the plaza for 436.40 m of mapped paths. The map stops before the stairs and resumes by the southeast corner, 10.4 m away horizontally. No verified step-free link between those points. The Pavilion estimate includes finding the lift, waiting, riding and reaching the plaza. Both paths assume the necessary lifts fit an open double stroller. The Westlake walk of 576.39 m is before breakfast and outside the clock.
- The park's southeast and the city's southwest may describe different viewpoints. Both pins are approximate. The two routes across Alaskan Way are choices. The Market describes both. We have no current lift alert. The old construction notice stays with the background reading.
- Nine live pages include the directions, both sides of the disagreement, the two help numbers, Seattle Center patrols, walk-up line and dive schedule. The Market FAQ covers both lifts and the park guide also covers ramps. The eleven remaining records include the duplicates for those two pages. Every plate, leg, finding, deadline and fallback uses a live ID. The direct copy has both dive times, Tavily's copy missed them. I kept `via` as recorded. The schedule quote keeps the page's original spacing. I left out the Westlake phone number since that page is now background reading.
- Five dials. Pace, garage wait and ride, and garage switch come first and carry `main: true`. The garage is on by default as a scenario. Its wait and ride take 1–20 minutes, initially 4. The phone script sends the garage answer to that dial. The alternate lift takes 1–30 minutes, initially 12. These ranges are choices. No published wait or live lift status found.
- Speeds remain 0.8 and 0.6 m/s, rounded to whole minutes per walk. The two fixed estimates are 4 minutes for the Leland wait and ride and 3 minutes for the scan and walk to the glass. The builder adds them once each to the merged legs. The map spreads Leland time over the first walk and represents the indoor visit at the entrance. The ticket choices are online for the right time (0), a busy morning guess (20, default) and the Aquarium's published upper estimate (30). They add up to 3, 23 or 33 minutes with entry. The ticket control now uses `booked`, `busy` and `long` in place of numeric line values.
- Planned departure is 10:45 am on December 12, 2026. The 11:30 am dive is at +45, the 2:30 pm fallback at +225. Under five minutes to spare is tight. Exactly on time still makes the start. Default arrival is +39, 11:24 am, six minutes early. Switching off the garage lift gives +48, 11:33 am, three minutes late. With online tickets that detour becomes +28. The unhurried pace alone changes the default result to tight at +42.

With the default ticket choice, these are whole minutes on the active lift dial. The garage dial measures wait and ride. The backup dial also includes finding the lift.

| Route and pace | In time | Tight | Miss |
| --- | --- | --- | --- |
| Garage, steady | 1–5 | 6–10 | 11–20 |
| Garage, unhurried | 1–2 | 3–7 | 8–20 |
| Pavilion, steady | 1–4 | 5–9 | 10–30 |
| Pavilion, unhurried | 1–2 | 3–7 | 8–30 |

## Verify from the project root

```sh
app/.venv/bin/python app/data/cases/market/build.py --check
app/.venv/bin/python tools/check_case.py app/data/cases/market
app/.venv/bin/python -B - <<'PY'
import json
from tools.check_case import active, arrival
c = json.load(open('app/data/cases/market/case.json'))
print('dials, main, live, extra', len(c['dials']), sum(d.get('main', False) for d in c['dials']), len(c['sources']), len(c['more_sources']))
for lift, dial, end in [(True, 'garageTime', 20), (False, 'pavilionTime', 30)]:
    print('lift', lift, 'legs', sum(active(l, {'lift': lift}) for l in c['legs']), 'default minutes', arrival(c, {'lift': lift}))
    for pace in ['steady', 'unhurried']:
        last = None
        for n in range(1, end + 1):
            t = arrival(c, {'lift': lift, 'pace': pace, dial: n})
            slack = c['deadline']['t'] - t
            result = 'miss' if slack < 0 else 'tight' if slack < c['verdict']['tightBelow'] else 'ok'
            if result != last or (lift and pace == 'steady' and n == 4):
                print(pace, dial, n, t, result)
            last = result
PY
```

I also ran the actual playback engine over all 300 combinations of route, pace, ticket choice and active lift minutes. Arrival, verdict, leg count, branch and finite positions passed.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/market/case.json'))
const price = {booked:0,busy:20,long:30}
const states = new Set()
let count=0
for(const lift of [true,false]) for(const pace of ['steady','unhurried'])
for(const line in price) for(let n=1;n<=(lift?20:30);n++){
  const values = {lift,pace,line,[lift?'garageTime':'pavilionTime']:n}
  const p=plan(c,values)
  const minutes = (lift ? (pace==='steady'?8:11) : (pace==='steady'?9:11)) + 4 + n + price[line] + 3
  assert.equal(p.arrive,minutes)
  assert.equal(p.verdict.state,minutes>45?'miss':minutes>40?'tight':'ok')
  assert.equal(p.legs.length,lift?6:7)
  assert.equal(p.legs.some(l=>l.id==='gap'),lift)
  assert.equal(p.legs.some(l=>l.id==='pavilion'),!lift)
  for(let t=0;t<=Math.max(45,p.arrive);t+=.5)
    assert.ok(whereAt(c,p,t).position.every(Number.isFinite))
  states.add(p.verdict.state)
  count++
}
console.log(count,states)
for (const v of [{},{pace:'unhurried'},{garageTime:10},{garageTime:11},{lift:false},{lift:false,line:'booked'},{line:'long'}]){
  const p=plan(c,v)
  console.log(v,p.arrive,p.verdict)
}
JS
```

## Archive and copy audit

```sh
app/.venv/bin/python -B - <<'PY'
import json, subprocess, re
from pathlib import Path
from tools.check_case import validate
d=Path("app/data/cases/market")
c=json.loads((d/"case.json").read_text())
prev=json.loads(subprocess.check_output(["git","show","7faf7700f500cc8ea74fcdf25cc9f45db16fce0d:app/data/cases/market/case.json"]))
all_prev={s["id"]:s for s in prev["sources"]}
live={s["id"] for s in c["sources"]}
assert len(live)==len(c['sources'])==9
assert len(c["more_sources"])==11
assert set(all_prev)==live | {s['id'] for s in c["more_sources"]}
for s in c['more_sources']:
 if 'archived_quote' in s:
  s['quote']=s.pop('archived_quote')
 assert s==all_prev[s['id']]
for s in c["sources"]:
 assert all(s[k]==all_prev[s["id"]][k] for k in ("url","archive","via","read"))
 if s.get('clashesWith'): assert s['clashesWith'] in live
assert c['card']['closing']=='Every child deserves to wave back.'
assert len(c['summary'].split())<8 and len(c['persona']['line'].split())<9
assert c['title'].endswith('?')
assert [x["id"] for x in c["dials"] if x.get("main")]==["pace","garageTime","lift"]
assert all(d["main"] for d in c["dials"][:3])
assert all(a["source"] in live for a in c["findings"]+[c["deadline"],c["fallback"]])
for l in c["legs"]:
 sc=l["scene"]
 assert l["source"] in live and all(p["source"] in live for p in sc["plates"])
 assert len(sc["title"].split())<9
 assert 2<=len(re.findall(r'[.?](?: |$)',sc['text']))<=3
assert c["findings"][0]["geometry"]=="gap"
validate({**c,"sources":c["sources"]+c["more_sources"],"more_sources":[]}, d)
print("All 20 sources, all archives and references, extra record equality and copy limits passed.")
PY
```
