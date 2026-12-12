# After the Whistle: build spec

Read docs/BUILD-PLAN.md first (goal, founder decisions, look tokens, verified facts). This file fixes the interfaces so parallel builders do not collide.

## Layout
```
app/
  .env                      keys (never read out, never commit)
  pyproject.toml            uv project (fastapi, uvicorn, httpx, anthropic, tavily-python)
  server/                   Python package: the live core (owner: backend builder)
  data/cases/<id>/case.json one trip (schema below); evidence/ holds archived snapshots; research.md, sources.json, osm.json from research
  data/city.json            city overview data (transit lines, ferries, lifts)
  data/tiles/               disk cache of map tiles, style, glyphs, sprites (filled by the server)
  web/                      static front end, plain ES modules, no build step, no CDN
    index.html main.js      shell and router (owner: FE-city)
    base.css                tokens, fonts, shared components (owner: lead; do not edit, ask via notes)
    map.js warm.js          map factory and warm style (owner: lead)
    engine.js               pure timeline logic + tests (owner: FE-stage)
    stage.js stage.css      the playable stage (owner: FE-stage)
    city.js city.css        city overview (owner: FE-city)
    reading.js reading.css  the reading screen (owner: FE-city)
    takeaway.js takeaway.css phone card, phone script, languages, print (owner: FE-care)
    a11y.js a11y.css        comfort settings: text size, contrast, motion, read aloud (owner: FE-care)
    textplan.js             text-only plan equal in content to the map (owner: FE-care)
    art/<id>/portrait.jpg, hero.jpg, gap.jpg ...   pictures (owner: lead)
    vendor/                 fonts, maplibre (already there)
tools/                      helper scripts (osm routing etc.)
tasks/                      task briefs and builder notes: tasks/notes/<builder>.md
```
A builder writes only the files it owns plus its own notes file. If it needs a change elsewhere, it writes the request in its notes file and works around it.

## Screens and routes (hash routes)
- `#/` city overview. `#/trip/<id>` reading screen for a trip, then `#/trip/<id>/play` the stage, `#/trip/<id>/plan` text-only plan, `#/trip/<id>/card` phone card and script.
- main.js loads `/api/cases`, mounts one screen at a time into `<main id="screen">`, and gives each screen module `mount(el, ctx)` returning `unmount()`. `ctx = { cases, getCase(id), go(hash), settings, api }`.
- A persistent top bar (wordmark, "All trips", comfort settings button, sources button) belongs to main.js.

## Module contracts
- `map.js`: `createMap(container, {center, zoom, pitch, bearing, interactive}) -> Promise<maplibregl.Map>` (warm style and sky applied, resolves after load); `W` colour tokens; helpers `FC, line, point, measure(path), at(path, metres), slice(path, a, b)`.
- `engine.js` (no DOM, no map): `defaults(case) -> dialState`; `plan(case, dialState) -> { legs: [{id, owner, start, end, minutes}], arrive, deadline, slack, verdict: {state: 'ok'|'tight'|'miss'|'open', k, n, s} , departures:[{t,label,state:'gone'|'yours'|'ahead'}] }`; `whereAt(case, plan, t) -> { legId, position:[lng,lat], label, riding: bool }`; `sceneAt(plan, t) -> legId`. Times in minutes from the case's zero moment. Covered by `node --test`.
- `stage.js`: `mount(el, ctx, case)`: map stage, evidence panel per leg, verdict card, time rail with play / scrub / dials, "Follow" chip, movers (trains, ferries, buses), optional crowd, kerb marks, alert tags. Playback always animates when the person presses play; ambient motion follows the comfort setting. Clock driven by real time, not frame counts.
- `reading.js`: `mount(el, ctx, case)`: opens `EventSource('/api/cases/<id>/read')` (or `?replay=1`), shows each source as it is read, drops its pin on the map, marks clashes, then the three findings and the "Play" button. Must show that Tavily fetched the page and Claude read it (small step labels per row: "Tavily fetched", "Claude read", "checked against the page").
- `takeaway.js`: `mount(el, ctx, case)`: phone-style card (steps with owner bar, one big call button, closing line), phone script with tap-to-write answers that feed back into dial values, language switcher using `/api/cases/<id>/translate?lang=xx`, print styles.
- `a11y.js`: `initComfort() -> settings` (text size 100/125/150 %, high contrast, motion full/calm, read aloud via speechSynthesis), persisted in localStorage, applied as classes on `<html>` (`text-lg`, `text-xl`, `contrast-high`, `motion-full` / `motion-calm`). Every screen must stay usable in each setting.
- Accessibility floor for every screen: real buttons and links, visible focus, labels for screen readers, `aria-live` for the verdict and the reading progress, touch targets at least 44 px, colour never the only signal (owner colours always come with a text label or pattern), all text at least 4.5:1.

## API (FastAPI, served on http://localhost:4174, also serves web/ at /)
- `GET /api/cases` -> `[{id, status, title, persona:{line, portrait}, place:{label, center}, summary}]`
- `GET /api/cases/{id}` -> case.json
- `GET /api/cases/{id}/read` -> SSE. Events: `start {sources:[{id,title,publisher,url}]}`, then per source `fetch {id, via:'tavily', ms, chars}` | `fetch_failed {id, reason}`, `crosscheck {id, same: bool, note}`, `finding {id, finding, quote, flag:'ok'|'clash'|'alert', changed: bool, read: ISO time}`, finally `done {findings:[{n,t}], changed:[ids]}`. On any failure for a source, fall back to its archived finding with `archived: true`. `?replay=1` replays the archive with realistic pacing and no network.
- `GET /api/alerts` -> live Sound Transit lift alerts `[{stop, header, since, text}]` with `read` time; cached 60 s; archived fallback.
- `GET /api/cases/{id}/translate?lang=es` -> card and script in that language via Claude, cached on disk; response carries `machine: true`.
- `POST /api/plan {text}` -> stretch goal: a draft trip from free text (Tavily search + extract, Claude structures it). Returns the same shapes with `status:'draft'`.
- `GET /tiles/...` fetch-through disk cache for OpenFreeMap style, tiles, glyphs, sprites so the map works offline after one warm-up; `tools/warm_tiles.py` pre-fetches a bounding box.
- Models: `claude-sonnet-5-5` for per-page reading (speed), `claude-opus-5-5` for the trip-level judgement. Keys from app/.env. Never log keys.

## case.json
```jsonc
{
  "id": "whistle", "status": "ready",              // ready | draft
  "title": "Can Dad and I stay until the final whistle?",
  "summary": "Lumen Field to the Sounder train",
  "persona": { "who": "Dad and me", "line": "Dad uses a wheelchair", "fictional": true,
               "story": ["My dad has been a Seahawks fan for 40 years.", "He can no longer climb stairs.", "..."],
               "portrait": "art/whistle/portrait.jpg", "hero": "art/whistle/hero.jpg" },
  "trip": [ { "k": "Game", "v": "Seahawks vs New York Giants, Sunday, December 13, kickoff 1:25 pm" } ],
  "place": { "label": "Lumen Field", "center": [-122.3316, 47.5952],
             "view": { "center": [-122.3307, 47.5968], "zoom": 15.55, "pitch": 56, "bearing": -24 } },
  "clock": { "zero": "the final whistle", "max": 60, "speed": 1.15 },   // minutes; speed = minutes per second of playback
  "owners": { "host": { "label": "Stadium staff", "kind": "host" }, "transit": { "label": "Sound Transit staff", "kind": "transit" },
              "none": { "label": "No one", "kind": "none" } },            // kind: host | transit | city | none
  "dials": [ { "id": "pace", "type": "choice", "label": "Dad's pace", "options": [ { "id": "steady", "label": "Steady" }, { "id": "unhurried", "label": "Unhurried" } ], "default": "steady" },
             { "id": "detour", "type": "range", "label": "Staff detour takes", "unit": "min", "min": 2, "max": 25, "default": 10, "unknown": true },
             { "id": "lift", "type": "switch", "label": "The hillclimb lift is working", "default": true } ],
  "legs": [                                         // in order; a leg with "when" is used only if the dial matches
    { "id": "wait", "owner": "host", "kind": "stay", "label": "Wait for escort", "who": "Dad and me", "at": [-122.33085, 47.59545],
      "minutes": { "by": "pace", "values": { "steady": 10, "unhurried": 15 } },
      "scene": { "art": "art/whistle/hero.jpg", "title": "Final whistle. You wait for the escort.", "text": "...",
                 "plates": [ { "quote": "...", "source": "seahawks-guide", "kind": "normal" } ],   // normal | old | alert
                 "facts": [ { "n": "246 m", "t": "on mapped sidewalks, no steps" } ],
                 "task": "At the gate, name the northeast exit." } },
    { "id": "gap", "owner": "none", "kind": "move", "label": "No one's stretch", "who": "On our own", "path": [[-122.33, 47.59], "..."],
      "minutes": { "by": "pace", "values": { "steady": 7, "unhurried": 10 } }, "kerbs": [ { "p": [-122.33, 47.59], "kind": "lowered" } ], "scene": {} },
    { "id": "detour", "owner": "transit", "kind": "move", "label": "Staff detour", "path": ["..."], "minutes": { "dial": "detour" }, "scene": {} },
    { "id": "platform", "owner": "transit", "kind": "stay", "label": "On the platform", "at": ["..."], "minutes": { "until": "deadline" }, "scene": {} },
    { "id": "lift-out", "when": { "lift": false }, "owner": "none", "kind": "move", "path": ["..."], "minutes": { "fixed": 9 }, "scene": {} }
  ],
  "deadline": { "t": 45, "label": "last train to Tacoma", "source": "st-gameday" },      // or null
  "departures": [ { "t": 10, "label": "leaves when full" }, { "t": 20, "label": "leaves when full" }, { "t": 45, "label": "last train to Tacoma", "last": true } ],
  "verdict": { "mode": "deadline", "tightBelow": 5,           // mode: deadline | total
               "ok": { "k": "Makes the last train", "n": "{slack} min to spare", "s": "On the platform {arrive} minutes after the whistle." },
               "tight": { "k": "Just makes it", "n": "{slack} min to spare", "s": "..." },
               "miss": { "k": "Misses the last train", "n": "by {late} min", "s": "Bus 594 leaves ... every 30 minutes until 11:22 pm." } },
  "sources": [ { "id": "st-alerts", "title": "Sound Transit service alerts", "publisher": "soundtransit.org", "url": "https://...",
                 "read": "2026-12-11T21:34:00-08:00", "via": "tavily", "finding": "Elevator 1 out since Fri 6:59 pm", "quote": "King Street Station - Elevator 1 unavailable ...",
                 "flag": "alert", "clashesWith": "st-king-street",
                 "pin": { "at": [-122.32946, 47.59757], "label": "Elevator 1 out", "sub": "alert, Fri 6:59 pm", "owner": "none" },
                 "expect": "what a re-read should look for, in one sentence", "archive": "evidence/st-alerts.html" } ],
  "findings": [ { "n": "246 m", "t": "nobody is responsible for" }, { "n": "2 pages", "t": "that disagree" }, { "n": "1 number", "t": "nobody publishes" } ],
  "before": [ { "owner": "transit", "title": "Call Sound Transit Security, 206-398-5268.", "text": "Ask how long ...", "tel": "+12063985268" } ],
  "unknowns": [ { "q": "How long the staff-guided detour takes.", "how": "Ask Sound Transit Security." } ],
  "origin": { "question": "How do you get to the station?", "station": "Tacoma Dome Station",
              "options": [ { "id": "driven", "label": "Someone drives us", "checks": ["..."] } ], "notes": ["..."] },
  "card": { "title": "Sunday's plan, Dad", "steps": [ { "owner": "host", "text": "At the gate we ask for a wheelchair escort ..." } ],
            "help": { "label": "Call station help", "tel": "206-398-5268" }, "closing": "Everyone deserves to stay until the final whistle." },
  "script": { "to": "Sound Transit Security", "owner": "transit", "tel": "206-398-5268", "say": "I'm bringing my father ...",
              "asks": [ { "q": "How long does the staff detour to the Sounder platform take?", "dial": "detour" } ] },
  "map": { "zones": [ { "owner": "host", "polygon": [["..."]], "label": "Lumen Field", "sub": "stadium staff", "tagAt": [-122.3327, 47.5949] } ],
           "movers": [ { "kind": "train", "path": ["..."], "departures": [10, 20, 45] } ],      // kind: train | ferry | bus | tram | monorail
           "crowd": { "paths": [ ["..."] ], "n": 320 },                                          // optional, an illustration
           "alerts": [ { "at": [-122.32946, 47.59757], "label": "Elevator 1 out", "sub": "since Fri 6:59 pm" } ] }
}
```
Rules for content: quotes are exact and come from the archived page; every finding names its source; durations that no source gives are dials with `"unknown": true` (the person's guess); nothing is invented. Personas are fictional and marked `"fictional": true`.

## Voice
Plain, warm, active English. Short sentences. No jargon, no all-caps labels, no exclamation marks. Speak to the person making the trip ("you", "we").

## Addendum (Sat 00:00): verdict mode "total"
For trips with no hard deadline: `"deadline": null`, `"verdict": {"mode": "total", "tightAbove": 40, "ok": {...}, "tight": {...}}`. The engine reports `state: 'ok'` when the total minutes are at most `tightAbove`, else `'tight'`; there is no `miss`. Template fields: `{total}` (all minutes), `{unowned}` (minutes on legs whose owner kind is none). A soft deadline (a closing time far away) can still be listed in `departures` for the rail.

## Addendum (Sat 00:55): round 3 conventions
- American English everywhere on screen: meters, curb, traveler, favorite, color. (Data keys such as `kerbs` keep their names.)
- The owner kind `none` is always labelled "No one" (`owners.<key>.label` for kind none is "No one"); a leg's `who` may still say who is walking ("Dad and me, on our own").
- `clock.zeroClock` (optional, "10:05 am"): when present, the stage and the text plan show real clock times ("10:26 am") as the main time and the offset as secondary. When absent (the hero trip: nobody knows when the game ends) show words, "21 min after the final whistle", never "+21:00" alone.
- `gap` (top level, optional): `{"n": "246 m", "t": "no one is responsible"}` for the overview map and cards; the overview draws the first leg whose owner kind is none.
- Departure labels say where the vehicle goes or what it is to the traveler ("10:40 am to Bainbridge", "11:25 am, next boat"), not vessel or route names alone.

## Addendum (Sat 01:55): round 4 conventions
- `#/trip/<id>/play?go=1`: the stage starts playing by itself once the map and the trip are ready (about half a second after the first frame). Links named "Play the trip" (reading screen, text plan, card) use it. Without `go` the stage waits, as before. `t=` still sets the start minute.
- Playback pace: legs with a responsible owner play fast (about 3 trip-minutes per second), a leg whose owner kind is none plays slowly (about 1 trip-minute per second). The scrubber stays linear in trip time.
- The gap beat: on entering the first leg whose owner kind is none, playback holds for about 3.5 s while the title is shown large and the camera shows the whole unowned stretch from end to end; then playback continues. Space or Play during the hold continues at once. Under `motion-calm` there is no camera move and no hold: the title shows in the panel.
