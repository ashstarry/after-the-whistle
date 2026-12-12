# Whistle, round 4

I edited `app/data/cases/whistle/case.json` directly. This trip has no `build.py`. The default still reaches the platform 35 minutes after the final whistle, with 10 minutes to spare before the 45-minute train. There is no clock time for the final whistle.

## Changes and choices

- **130** Each source now asks about one fact. Game-day trains asks only for the three S Line return intervals from King Street to Tacoma, about 10, 20 and 45 minutes after the game. The morning trains remain in the outbound trip details.
- **131** The Tacoma Dome check asks for the conflicting accessibility answers in plain words, without a stop code or quotation marks. The reader strips a closing quote at the end of a finding. The new finding avoids that problem. I verified both exact quotes against the same train stop and kept them separate.
- **133** The platform scene uses minutes after the game. The Sunday bus fallback and the return check at Tacoma Dome no longer assume an evening trip. The archived Sunday timetable toward Lakewood puts the Jackson stop in column four and Tacoma Dome in column six. The last bus is due around 11:22 pm and reaches Tacoma Dome around 12:04 am. Dotted times appear only inside verbatim quotes.
- **39** I added an optional seat switch under More guesses. It starts the traveler at the existing bend in the illustrated escort path. I scaled the 8 and 12 minute estimates by the remaining share of that path (about 44%) and rounded to 4 and 5 minutes. These are guesses for an example seat. The escort wait stays the same. Seven leg records give five active steps per trip. With the switch off, all 48 original combinations keep their timing.
- **106, 109, 114** Shortened the first two train labels, kept the station label neutral even on a miss, and removed the duplicate sidewalk pin. The reading map draws its own 246 m tag. Both unknown curb heights remain in the gap scene and plan.
- Checked the reading rows, each scene and plan citation, all verdicts, card and phone script against the QA dumps and current case. The guide now also quotes the pickup arrangement for the first step. The platform cites the train schedule and bus timetable separately. The card keeps the escort with stadium staff and gives the same 246 meters for the stretch on our own.

## Verification

The checker exited 0. All 16 engine tests passed. The full sweep returned 43 ok, 20 tight and 33 miss results. All seven archived findings replayed correctly. The reader’s local excerpts contained every source quote.

Run from the project root.

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/whistle
node --test app/web/engine.test.js
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan, whereAt} from './app/web/engine.js'
const c = JSON.parse(readFileSync('app/data/cases/whistle/case.json'))
const counts = {ok: 0, tight: 0, miss: 0}
for (const [seat, pace, base] of [[false,'steady',25], [false,'unhurried',37],
                                  [true,'steady',21], [true,'unhurried',30]]) {
  for (let detour = 2; detour <= 25; detour++) {
    const p = plan(c, {seat, pace, detour})
    assert.equal(p.legs.length, 5)
    assert.equal(p.arrive, base + detour)
    assert.equal(p.slack, 45 - p.arrive)
    const state = p.slack < 0 ? 'miss' : p.slack < 5 ? 'tight' : 'ok'
    assert.equal(p.verdict.state, state)
    assert.equal(p.departures.find(d => d.state === 'yours')?.t, state === 'miss' ? undefined : 45)
    assert.equal(whereAt(c,p,Math.max(46,p.arrive)).riding, state !== 'miss')
    counts[state]++
  }
}
console.log(counts)
JS
app/.venv/bin/python -B - <<'PY'
import asyncio, json, re
from pathlib import Path
from app.server import read, reader, sources
from tools.check_case import metres
folder = Path('app/data/cases/whistle')
c = json.loads((folder / 'case.json').read_text())
by_id = {s['id']: s for s in c['sources']}
for s in c['sources']:
    f = folder / s['archive']
    page = sources.visible_text(f.read_text()) if f.suffix == '.html' else f.read_text()
    excerpt = reader.excerpt(page, [(s['expect'], 2), (s['quote'], 1), (s['finding'], 1),
                                    (c['title'], .5)], anchors=[s['quote']])
    for key in ['quote','quote2']:
        if key in s:
            assert sources.contains(excerpt,s[key]), (s['id'], key)
    assert len(s['finding'].split()) <= reader.FINDING_WORDS
    assert reader.clean(sources.fit(s['finding'], reader.FINDING_WORDS)) == s['finding']
    print(s['id'], 'ok')
legs = {l['id']:l for l in c['legs']}
a,b,d = legs['escort']['path']
r = metres(b,d)/(metres(a,b)+metres(b,d))
assert legs['escort-near']['path'] == [b,d]
assert legs['escort-near']['minutes']['values'] == {k: round(r*v) for k,v in legs['escort']['minutes']['values'].items()}
plain = json.loads(json.dumps(c),object_hook=lambda o:{k:v for k,v in o.items() if k not in ('quote','quote2')})
assert not re.search(r'SS07|tonight|Sunday evenings|at night|[ap]\.m\.', json.dumps(plain), re.I)
async def replay():
    read.REPLAY_INTERVAL = (0,0)
    events = read.replay_events(c,folder/'last_read.json')
    rows = [json.loads(e['data']) async for e in events if e['event']=='finding']
    assert len(rows)==7
    for row in rows:
        assert row['finding'] == by_id[row['id']]['finding']
    print('Offline replay:',len(rows),'rows')
asyncio.run(replay())
PY
```

## Scope

I used the supplied QA captures and offline checks. I did not run a new browser session or call live services. The next live read should confirm the generated wording for 130 and 131. Stage owns playback, rail layout, camera, focus and ending announcements (regression 5 and 101–110). Reading owns row layout, cross-check notes, type and cluster captions (regression 17 and 111–115). Regression 28 concerns the ferry. No shared UI files, caches or translations were edited for this task.
