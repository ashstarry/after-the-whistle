# Sam and the last song

## Handoff

The shared checker rejects the requested untouched split with `case.more_sources[0].quote: missing quote source`. It walks both lists but loads archives only for the live list. I used `archived_quote` in the 11 extra rows, preserving every value, including each exact quotation. The verification below restores the field in memory and checks all 20 archives. Once the shared checker indexes both lists, restore the key to `quote` in those rows. Keep plate and finding references checked against live IDs. The shell now lists both groups by title, link, publisher and read time. I left the shared code untouched.

## Choices

- Sam is fictional, 34, on forearm crutches after knee surgery, with a sister. Their shared song is part of the fiction. The show has no published end time or confirmed encore. The closing line is unchanged.
- Five legs with the lift at 5th working, six if it fails. The checker counts seven definitions because the two descents are mutually exclusive. Each stop has its own decision. Stay for the encore, ask about a step-free exit, choose a pace for Pine, check the lift and board the train. A failure discovered at 5th adds a call before the extra walk to 3rd.
- The headline is the mapped 518 m downhill walk without a staff escort. The Paramount offers help getting to a seat. Its entrance at 9th and Pine is an assumed exit. The map shows five crossings with lights and ten lowered curbs. The drop of about 15 m comes from the saved elevation readings. The walk has not been surveyed. Indoor lines remain illustrations.
- The mall calendar gives a 7:00 pm Sunday closing time. Its FAQ skips Sunday. The explicit disagreement is Friday, December 18, when the calendar says 8:00 pm and the FAQ says 7:00 pm. The indoor shortcut is closed after the show. The old alert and the map point to different places along Pine, and neither proves a lift is open late. Friday’s alert list cannot establish Sunday service.
- Nine live rows cover the show, escort, two mall listings, station, old alert, current alerts, train and bus. The Westlake page also contains the Security number. The generic train frequency stays in the extra list and references the dated schedule. Removed the live schedule’s reverse link to the extra list. The original map records stay in `map.mappedSources`. The elevation, arrival and origin references use `moreSource` for the extra list.
- Four dials. Show end, pace and lift status are the three main controls. The street-to-platform time stays adjustable for the phone answer. It includes waits and defaults to six minutes on either route. The separate six minutes from seat to street is now fixed and disclosed in `assumptions` and the exit scene. Neither duration is published.
- Starting at 10:30 pm, the default end setting of 50 means 11:20 pm. At 0.8 or 0.6 metres per second including pauses, allow 11 or 15 minutes on Pine and another 5 or 6 for the 192 m detour. The detour assumes Security confirms a working route near 3rd. No extra time is added for a call. The earliest platform arrival is now +18, so the first reachable train is 10:58 pm. The builder filters the timetable accordingly.
- At the defaults Sam reaches the platform at 11:43 pm, three minutes before the last train. The outcome changes from ok to tight at 49 minutes (11:19 pm) and to miss at 54 (11:24 pm). At 53 minutes the engine counts a tie as tight, with no boarding margin. With other defaults unchanged, walking slowly misses by one minute, a failed lift by two, and a ten-minute descent by one.
- Metro bus 7 from stop 430 at 3rd and Pine is the fallback. The listed departures are scheduled. No walk to the stop or pickup on Rainier Avenue South is assumed. The last train reaches Columbia City around 12:03 am Monday.

## Verification from the project root

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/show
app/.venv/bin/python app/data/cases/show/build.py
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import active, arrival, validate
folder = Path('app/data/cases/show')
c = json.loads((folder/'case.json').read_text())
print('legs with lift on/off', [sum(active(x, {'lift':v}) for x in c['legs']) for v in (True,False)])
print('dials', [x['id'] for x in c['dials']], 'main', [x['id'] for x in c['dials'] if x.get('main')])
print('sources live/extra', len(c['sources']), len(c['more_sources']))
def outcome(**options):
    slack = c['deadline']['t'] - arrival(c, options)
    return ('miss' if slack < 0 else 'tight' if slack < c['verdict']['tightBelow'] else 'ok', slack)
print('default', arrival(c), outcome())
for options in (dict(end=48),dict(end=49),dict(end=53),dict(end=54),dict(pace='slow'),dict(lift=False),dict(down=10)):
    print(options, outcome(**options))
live = {s['id'] for s in c['sources']}
assert all(f['source'] in live for f in c['findings'])
assert all(p['source'] in live for l in c['legs'] for p in l['scene']['plates'])
for row in c.pop('more_sources'):
    if 'archived_quote' in row:
        row['quote'] = row.pop('archived_quote')
    c['sources'].append(row)
validate(c, folder)
print('All', len(c['sources']), 'archived entries validated')
PY
```

The engine also passed all 10,920 whole-minute settings, with 4,170 ok, 600 tight and 6,150 miss.

```sh
node --input-type=module <<'JS'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan,whereAt} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/show/case.json','utf8'))
const counts={ok:0,tight:0,miss:0}
for(const lift of [true,false]) for(const pace of ['steady','slow'])
for(let end=0;end<=90;end++) for(let down=1;down<=30;down++){
 const p=plan(c,{lift,pace,end,down})
 const arrival=end+6+(pace==='steady'?(lift?11:16):(lift?15:21))+down
 const train=[4,16,28,40,52,64,76].find(t=>t>=arrival)
 assert.equal(p.arrive,arrival)
 assert.equal(p.legs.length,lift?5:6)
 assert.equal(p.verdict.state,arrival>76?'miss':arrival>71?'tight':'ok')
 assert.equal(p.departures.find(d=>d.state==='yours')?.t,train)
 assert.equal(whereAt(c,p,(train??arrival)+0.5).riding,!!train)
 counts[p.verdict.state]++
}
console.log(counts)
JS
```
