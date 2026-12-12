# J3 — scene scripts 02-home, 03-reading, 04-play
Read `video/CONTRACT.md` first, then the app source you need (`app/web/city.js`, `reading.js`, `stage.js`, `main.js`, the CSS).
Write only `video/rec/scenes/02-home.mjs`, `03-reading.mjs`, `04-play.mjs`. Use only the harness API in the contract.
The hero trip's id is `whistle`. Lower-third texts below are exact.

## 02-home (24 s) — route `#/`
1. Load, wait for the map and the eight people to be drawn; hold 2 s. mark("Eight real trips", "The people are fictional. The pages are real.")
2. Glide over three trip cards in the bottom strip, about 1.3 s each (hovering a card lights up its person on the map). End on the hero card.
3. camera to the hero person's label on the map (scale 1.5); mark("Who is responsible, in order", "Stadium · 246 m no one · Sound Transit"); hold 2.5 s; camera back to full.
4. Move to the "Who's responsible?" legend; hold 1.2 s.
5. Move to the lift-alert pill (top right), mark("Live lift alerts", "Sound Transit's alert feed, read by our server"), click "Check again";
   wait for the status text to go through its steps and end with "live from Sound Transit" (about 2.5 s).
6. Click the alerts link in the pill ("2 alerts" or similar; skip if hidden) to open the list; hold 2 s; close it with Escape.

## 03-reading (30 s)
1. From `#/`, click the hero trip's card (so the viewer sees the click), which opens the reading screen. If the app needs a flag
   to force a live read, find how the route does it (look for `live` in `reading.js`/`main.js`) and use it after the click navigation
   only if that can be done without a visible jump; otherwise accept what the click gives.
2. As the work panel starts: mark("Tavily Extract", "fetches every official page on the route").
   About 4 s later: mark("Claude Sonnet 5.5", "reads each page and must quote it exactly").
   About 4 s later: mark("Our code", "checks every quote word for word").
   When the cross-check / judging step shows: mark("Claude Opus 5.5", "weighs the whole trip").
   If the read takes longer than about 16 s, speed up the middle of the wait (h.speed(3) … h.speed(1)) but never the first 3 s or the result.
3. When the result is shown (wait for it, do not press Skip): camera to the headline/result area (1.3) for 3 s, then full frame;
   move over the first two findings (1.5 s each); if a finding or page pair is tagged "Disagree", hover it.
4. mark("The answer", "246 m between the stadium and the platform belong to no one"); glide along the map's gap stretch; hold 2 s.

## 04-play (24 s) — route `#/trip/whistle/play`
1. Load; hold 1.2 s; mark("Play the trip", "Every hand-off, on the map"); click the Play button (`.st-play`).
2. Let it play to the end without touching anything (about 20 s including the pause at the gap). When the gap title appears:
   mark("Where help stops", "246 m on your own"). Wait for the ending by observing the page, not by a fixed sleep (cap 40 s).
3. After the end: mark("Your guess, your answer", "Change a number nobody publishes"); change one main guess control (a `dials` control:
   read `stage.js` to see how the range / choice / switch controls are built and pick the first main one), so that the verdict text
   visibly updates; camera to the verdict (1.3); hold 2.5 s; camera back.

Done means: three files that import nothing but what they need, pass `node --check`, and your final message lists every selector you
relied on and anything you were unsure about.
