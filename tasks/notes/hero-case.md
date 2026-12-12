# Hero case

The playable file is `app/data/cases/whistle/case.json`. It has five legs, three owners, seven sources and the four original story lines. The checker is `tools/check_case.py`.

## Verification from the project root

```sh
app/.venv/bin/python tools/check_case.py app/data/cases/whistle
node --test app/web/engine.test.js
app/.venv/bin/python -B - <<'PY'
import json
from pathlib import Path
from tools.check_case import arrival
case = json.loads(Path('app/data/cases/whistle/case.json').read_text())
for state, expected in [({}, (35, 10)), (dict(pace='unhurried', detour=14), (51, -6))]:
    t = arrival(case, state)
    result = (t, case['deadline']['t'] - t)
    print(state, result)
    assert result == expected
PY
```

The checker exited 0. The default journey takes 10 + 8 + 7 + 10 = 35 minutes, with 10 minutes left until the last train. The slower journey takes 15 + 12 + 10 + 14 = 51 minutes, 6 minutes late. Waiting at the platform does not add to arrival time.

All five engine tests passed. I also compared the leg endpoints in time, arrival and departure choice against the original for all 48 settings. To repeat that comparison, run this in the project root.

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan } from './app/web/engine.js'
const src = readFileSync('prototype/app.js','utf8')
const model = src.slice(src.indexOf('const DEPS ='), src.indexOf('function sceneAt('))
const original = Function(model + '\nreturn values => { Object.assign(state,values); return plan() }')()
const data = JSON.parse(readFileSync('app/data/cases/whistle/case.json','utf8'))
for (const {id:pace} of data.dials[0].options) for (let detour=2; detour<=25; detour++) {
  const p = plan(data,{pace,detour})
  const {a,b,c,T,dep} = original({pace,detour})
  assert.deepEqual(p.legs.slice(0,4).map(l=>l.end),[a,b,c,T])
  assert.equal(p.arrive,T)
  assert.equal(p.departures.find(d=>d.state==='yours')?.t ?? null,dep)
}
JS
```

I checked all five HTML copies against SHA256SUMS, both other extracts against their inputs, all four origin notes against the Tacoma page, and the route, kerbs, zones, crowd and rail against the prototype. The gap measures 246.23 m. In memory, the checker rejected 36 malformed variants, every missing top-level field, and a discontinuity on an inactive switch branch. It accepted whitespace variations, equivalent phone formatting, mutually exclusive routes and a total-time case with no deadline.

## Decisions and handoff

- The first five sources use the HTML snapshots and manifest time. Four also appear in the advanced Tavily extract. Tacoma was fetched directly. The prototype gives the other two read times to the minute. I used the five pins in the warm look board. No Tacoma or bus pin was drawn there.
- The Route 594 URL and timetable come from `evidence/2026-12-11/tavily/pdf.json`. The archive is the complete unmodified `raw_content` of the PDF extract. The quoted times are the Jackson, Spokane and Tacoma columns in the last Sunday row. The prototype's “every 30 minutes” is approximate. The timetable marks Jackson and Tacoma as estimated stops, and lists 8:55 pm between 8:22 and 9:22. I kept the requested copy. The lead should review that wording before publication.
- The seventh source is mapped evidence. The quote comes from the attribution and survey note in the archived copy of `prototype/geo.js`. The OpenStreetMap homepage link in the prototype cannot verify this local route. Use the saved geometry for replay. The alert pin is illustrative, since the mapped lift's identity has not been confirmed.
- The King Street listing itself also carries the outage notice. The disagreement in the prototype is between its undated accessibility field and the dated alert. The Tacoma listing has two SS07 entries. Its quote spans the intervening navigation text so both values remain verbatim. It gives no drop-off or lift details. Those appear only as questions to check.
- I used the SPEC game name and added the inbound times from the build plan. Both pace and detour are guesses. The clock stays at 60 minutes as in the prototype, even though the maximum unhurried setting takes 62. The unowned stretch uses the exact path and four kerbs. The seat, escort midpoint, direct depot-to-platform segment and illustrated crowd follow the prototype. Only the requested hero and gap art are attached to scenes. The lead supplies the three image files.
- Each leg and finding names its source. The two clashing sources link to each other. The train has the optional label “On the train” read by the engine. The card and phone script use frame 4, including its wording where the older dialog differs. Only the detour answer changes a dial.
- The checker expects case-relative evidence files, HTML or plain text, North American phone numbers, and coordinates from 122.65° W to 122.05° W and 47.10° N to 47.85° N. It checks every reachable combination of leg switches. The first invalid field stops the check with exit 1. It does not fetch pages or require the lead's art to exist.

## Prototype wording for the screen owners

The schema gives the platform one static scene. I used “On the platform.” and the full conditional “If you miss the last train…” paragraph, with the changing outcome in the three verdicts. A successful boarding message would be misleading in the missed-train state. The following original strings need UI support for separate platform states or controls. They are preserved here for the lead.

- “On the platform with {slack} minutes to spare.” The original uses “minute” for 1.
- “You board the last train to Tacoma. This holds only if the staff detour takes what you guessed.”
- “The last train has gone.” and “Missed the last train”
- “Bus 594 leaves 2nd Ave Ext S & S Jackson St every 30 minutes on Sunday evenings until 11:22 pm, and reaches Tacoma Dome Station about 45 minutes later.”
- “You might even catch the +20, if it is not full.” The fastest possible arrival is +27, so this branch never runs.
- “The last train home leaves 45 minutes after the game ends. Play those 45 minutes and see where the plan can break.”
- “Play the 45 minutes”, “Read the plan”, “Make a card for Dad”, “Play again”, “Follow Dad again”, “no more trains”, “Your guesses. Nobody publishes these numbers.”
- “Two things to settle before kickoff”, “What we could not confirm”, “What to say on the phone”, “Tap to write the answer”, “Call now”
- “The family is made up. Every notice on this page is real and linked.” and “The crowd on the map is an illustration, not a count. Map data from OpenStreetMap.”

## New copy for review

The inbound row uses “From Tacoma Dome” with “10:05 / 10:40 am”. I reused “King Street Station” and “station staff” for the station polygon. All other new lines are below.

### Station checks

- Check where we can get out with the wheelchair or park.
- Check whether we need a lift to reach the platform and whether it’s working.
- Check where the driver can drop us off and pick us up after the game.
- Check for a step-free way from the drop-off to the train.
- Check which entrance we can use without stairs.
- Check whether we can get on the train and get back out of the station at night.

### Fresh reads

- Where does the wheelchair escort end, and can we arrange a pick-up for the end of the game?
- When do the S Line trains leave Tacoma and return from King Street Station for the December 13 game, and which trains leave when full?
- Does the King Street Station listing still say “Accessible: Yes”, and is that entry dated?
- Is Elevator 1 at King Street Station still out, since when, and what does the alert say about where to meet staff and how long the detour takes?
- Does Tacoma Dome Station still show both “Accessible: Yes” and “Accessible: Unknown” for stop SS07?
- How often does bus 594 leave 2nd Ave Ext S & S Jackson St on Sunday evenings, and when does the last bus reach Tacoma Dome Station?
- Does the mapped route from the northeast exit to the southwest corner of the depot still avoid steps, and which kerbs are marked as lowered?
