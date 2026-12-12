# Ferry, round 3

## Changes and choices

- Used “You and Juniper” throughout the trip, including both exits and all six avatar labels. The phone script stays in Walter’s voice so he can read it aloud. Changed the copy to American English, kept the data keys intact, and replaced walking speeds with estimated minutes. The estimates still come from the same distances and paces.
- Set the example start to 10:05 am at Pioneer Square. The 10:40 am deadline stays at minute 35. The rail now ends at minute 80, the earliest end that still shows the 11:25 am alternative. The two departure labels are “10:40 am to Bainbridge” and “11:25 am, next boat”. The missed ferry verdict also gives the 12:30 pm option and explains the December 9 elevator alert.
- Set the owner to “No one”. The overview shows 625 m, the 626.3 m walk from 3rd and James rounded to the nearest five meters. The gap concerns staff guidance to the booth. The Yesler Way alternative is 762 m. The map keeps three crossing marks on the usual walk and four from Yesler. Both routes assume the bridge is open.
- Combined the two sailings into one reading pin at the slip. Kept a separate information booth pin and removed redundant terminal and vessel pins. The stage alert uses the second departure label even after rebuilding. Both dock scenes explicitly use `arrive.jpg`. Widened and lowered the initial map view, shortened the verdict, and reduced text in the fact tiles.
- Checked the quotes against the archived pages. The Sunday Seattle table places morning and evening times side by side. “10:40 2” is the morning cell with its boat number. The following cell is an afternoon sailing. The brochure and terminal quotes preserve the distinction between at least 20 minutes and about 15 minutes. Neither gives a boarding cutoff.

## Seattle signal records

The evidence manifest gives the ArcGIS `/query` endpoint and bounding box. I used that box and the four signal IDs in the saved response to request the street names, service status and audible device field. This keeps the nearby signal on Western Avenue out of the result. I kept the source live. The updated URL also invalidates the previous replay in the server’s source comparison. I left `last_read.json` alone.

The December 11 snapshot records `PEDAUDIODEVICEYN` as `N` at 2nd and Cherry, 2nd and Columbia, 1st and Columbia, and 3rd and James. The quote is the exact field value, explained in the finding. The checker rejects the uppercase field name in a quote. The scenes and card date the records so travelers know what was checked. No one checked the signals in person.

The project requires offline work. I verified the query against the manifest and archived rows only. The backend owner should check the next live read. A single “N” can still match if just one row changes, so reliable change detection for this dataset requires comparing the audio field by intersection. The stage and city owners handle the moving camera, playhead, ending layout, reading metadata and play button. I did not edit or visually retest those shared screens.

## Verification

The checker exited 0. The rebuild produced identical JSON. Four legs run per route, with three main dials, nine primary sources and five additional references. The default trip takes 29 minutes, reaching the boat at 10:34 am, six minutes before departure. Of 164 settings, 30 were on time, 20 were tight and 114 missed the sailing. At a steady pace via James, 17 minutes from booth to boat makes it tight and 22 minutes misses it.

Run from the project root.

```sh
shasum -a 256 app/data/cases/ferry/case.json
app/.venv/bin/python app/data/cases/ferry/build.py
shasum -a 256 app/data/cases/ferry/case.json
app/.venv/bin/python tools/check_case.py app/data/cases/ferry
node --test --test-name-pattern=ferry app/web/engine.test.js
git diff --check -- app/data/cases/ferry/build.py app/data/cases/ferry/case.json
```

The following checks include the five additional quotes in memory and exercise every whole minute on the help dial.

```sh
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from tools.check_case import validate
root = Path('app/data/cases/ferry')
c = json.loads((root/'case.json').read_text())
assert len(c['sources']) == 9 and len(c['more_sources']) == 5
assert len(c['dials']) == 3 and all(d['main'] for d in c['dials'])
assert all(len(s['quote']) < 200 for s in c['sources'])
pins = [tuple(s['pin']['at']) for s in c['sources'] if 'pin' in s]
assert len(pins) == len(set(pins))
for leg in c['legs']:
    scene = leg['scene']
    assert len(scene['title'].split()) < 9
    assert len(re.findall(r'[.?](?: |$)', scene['text'])) in (2,3)
    assert (Path('app/web')/scene['art']).is_file()
src = next(s for s in c['sources'] if s['id']=='sdot-signals')
url = urlsplit(src['url'])
q = parse_qs(url.query)
manifest = (root/'evidence/MANIFEST.tsv').read_text()
assert url.path.endswith('/query') and url._replace(query='').geturl()+' (bbox '+q['geometry'][0]+')' in manifest
data = json.loads((root/src['archive']).read_text())
assert set(q['outFields'][0].split(',')) <= {f['name'] for f in data['fields']}
ids = re.findall(r'SGL-\d+', q['where'][0])
rows = [r['attributes'] for r in data['features'] if r['attributes']['UNITID'] in ids]
assert len(rows)==len(ids)==4 and all(r['PEDAUDIODEVICEYN']==src['quote']=='N' for r in rows)
print([r['UNITDESC'].strip() for r in rows])
for s in c.pop('more_sources'):
    s['quote'] = s.pop('archived_quote')
    c['sources'].append(s)
validate(c,root)
print('All 14 archives verified')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,whereAt} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/ferry/case.json','utf8'))
const counts={ok:0,tight:0,miss:0}
for (const lift of [true,false]) for (const pace of ['steady','careful']) for(let help=5;help<=45;help++){
  const p=plan(c,{lift,pace,help})
  const t=help+(lift?14:18)+(pace==='steady'?0:5)
  assert.equal(p.arrive,t)
  assert.deepEqual(p.legs.map(l=>l.owner),['link','none','wsf','wsf'])
  assert.equal(p.verdict.state,t>35?'miss':t>30?'tight':'ok')
  const gap=c.legs.find(l=>l.id===p.legs[1].id)
  assert.equal(gap.kerbs.filter(k=>k.kind==='crossing-no-sound').length,lift?3:4)
  for (const m of [0,8,20,35,36,80]) {
    const s=whereAt(c,p,m)
    assert(s.position.every(Number.isFinite))
    assert.equal(s.riding,t<=35 && m>35)
  }
  counts[p.verdict.state]++
}
console.log(plan(c).verdict,counts)
JS
```
