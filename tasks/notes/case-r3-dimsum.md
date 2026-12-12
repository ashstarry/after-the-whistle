# Grandpa’s Sunday at the Wing Luke Museum

## Round 3 changes and choices

- Set `clock.zeroClock` to 3:00 pm, when the family steps off Link. The 3:30 pm deadline and departure both say “3:30 pm museum tour (the old hotel)”. The story, desk scene and phone card explain that the tour visits the old Freeman Hotel rooms inside the museum.
- Chose a 40-minute rail in place of 75. The stage already extends it to the last leg’s end for longer plans. The longest settings still take 73 minutes. The timing rules, dial ranges, route geometry and builder are unchanged.
- Set the owner label to “No one” and added the 461 m King Street walk to the overview. Property owners look after their sidewalks. We found no offer of help walking from the station to the museum.
- Shortened the King Street panel from four facts to two. The 17 m rise and estimated 10 or 16 minutes stay in the scene. The trip details now carry the 9 lowered curbs, the 5 crossings with missing curb information and the note that the walk hasn’t been checked in person.
- Reviewed both routes, map labels, phone copy and sources for plain American English. Kept the crossing and wait separate because you check boarding access before crossing and decide how long to wait at the stop. The streetcar still depends on confirming access at 5th and Jackson.
- Trimmed the archived passages, including the stop listing, sidewalk rule, museum hours and tour limit. The stop title and finding identify 5th and Jackson so the quote can simply read “Accessible: No”. The longest live quote is 78 characters. Kept the existing `archived_quote` field for 14 additional records and verified them in memory alongside all 9 live sources.

## Results

The checker and engine test passed. The walk uses 3 legs and the streetcar uses 6, with 4 dials including 3 main controls. The default walk reaches the desk at 3:14 pm. Allowing 10 minutes for the line leaves 6 minutes to spare. With rests the margin is zero. Switching only to the streetcar leaves the family 4 minutes short of the planned time for the line. Neither result guarantees a spot. The galleries remain the fallback until 5:00 pm.

All 1,674 distinct active settings reached the museum and gave the expected verdict. The counts were 132 with time to spare, 140 tight and 1,402 short.

I reviewed the original QA screenshot. I didn’t run a new browser check. The stage owner should verify panel fit at minute 9, the short leg markers, clock display and curb legend. The text plan owner should verify the shared curb labels. Those files are outside this task.

## Verify from the project root

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/dimsum
node --test --test-name-pattern='dimsum' app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json, re
from pathlib import Path
from tools.check_case import validate,active
d=Path('app/data/cases/dimsum')
c=json.loads((d/'case.json').read_text())
validate(c,d)
assert c['clock']['zeroClock']=='3:00 pm' and c['clock']['max']==40
assert c['deadline']['label']==c['departures'][0]['label']=='3:30 pm museum tour (the old hotel)'
assert c['owners']['none']['label']=='No one' and c['gap']['n']=='461 m'
assert [sum(active(l,{'streetcar':b}) for l in c['legs']) for b in (False,True)]==[3,6]
assert len(c['dials'])==4 and sum(bool(t.get('main')) for t in c['dials'])==3
assert len(c['summary'].split())<8 and len(c['persona']['line'].split())<9
assert len(c['sources'])==9 and max(len(s['quote']) for s in c['sources'])<200
assert not any(re.search(r'Stop #|Expand|Collapse|Loading',s['quote']) for s in c['sources'])
for l in c['legs']:
 s=l['scene']
 assert len(s['title'].split())<9 and 2<=len(re.findall(r'[.?!](?: |$)',s['text']))<=3
 assert 1<=len(s['plates'])<=2
 if l['id']=='gap':
  assert [sum(k['kind']==t for k in l['kerbs']) for t in ('lowered','unknown')]==[9,5]
print('Longest live source quote:',max(len(s['quote']) for s in c['sources']))
extra=c.pop('more_sources')
for s in extra: s['quote']=s.pop('archived_quote')
c['sources'].extend(extra)
validate(c,d)
print(len(c['sources']),'archives verified')
PY
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,whereAt} from './app/web/engine.js'
const c=JSON.parse(readFileSync('app/data/cases/dimsum/case.json','utf8'))
const counts={ok:0,tight:0,miss:0}
let longest=0
for (const streetcar of [false,true]) for (const pace of ['steady','rests'])
for(let line=0;line<=30;line++) for(let wait=0;wait<=(streetcar?25:0);wait++){
 const p=plan(c,{streetcar,pace,line,wait})
 const walk=pace==='steady'?(streetcar?7:10):(streetcar?11:16)
 const t=4+walk+line+(streetcar?wait+3:0)
 assert.equal(p.arrive,t)
 assert.equal(p.verdict.state,t>30?'miss':t>25?'tight':'ok')
 assert.deepEqual(whereAt(c,p,t).position,c.legs.at(-1).at)
 counts[p.verdict.state]++
 longest=Math.max(longest,t)
}
for (const setting of [{},{pace:'rests'},{streetcar:true}]) {
 const p=plan(c,setting)
 console.log(setting,p.arrive,p.slack,p.verdict.state)
}
console.log(counts,longest)
JS
```
