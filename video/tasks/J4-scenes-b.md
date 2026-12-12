# J4 — scene scripts 05-keep, 06-typed, 07-comfort
Read `video/CONTRACT.md` first, then the app source you need (`app/web/takeaway.js`, `textplan.js`, `anywhere.js`, `a11y.js`,
`city.js`, `main.js`, the CSS). Write only `video/rec/scenes/05-keep.mjs`, `06-typed.mjs`, `07-comfort.mjs`. Use only the harness API.
The hero trip's id is `whistle`. Lower-third texts below are exact.

## 05-keep (22 s)
1. `#/trip/whistle/card`: wait for the card; hold 1.5 s; mark("A card to keep", "What to settle before you leave home").
2. Choose Spanish in the card's language control (read `takeaway.js` for how languages are chosen); mark("Claude translates", "15 languages");
   wait until the translated card is shown (cap 25 s; if it takes more than 5 s, h.speed(3) during the wait); hold 2 s.
3. `#/trip/whistle/plan`: hold 1 s; mark("A plain checklist", "Copy it, print it, read it aloud"); scroll down slowly about 300 px; hold 1 s.
4. `#/sources` ("How it works"): mark("How it works", "Live counts of every Tavily and Claude call"); camera to the "Today" counts (1.4); hold 3 s;
   camera back; scroll to "Pages for each trip"; hold 1.5 s.

## 06-typed (30 s) — route `#/`
1. Load; move to the big text field of the "Or type your own trip" form; mark("Your own trip", "Type it, or say it");
   type exactly: `From Northgate to T-Mobile Park for a Mariners game with my mom. She uses a walker and can't do stairs.` (cps 34).
2. Hover the microphone button for 1 s (do not click it). Click "Read the official pages".
3. The dialog shows staged progress (read `anywhere.js` for the stage texts). As stages appear:
   mark("Claude", "understands the request"), then mark("Tavily Search", "finds the official pages"),
   then mark("Tavily Extract + Claude", "read and check every page"). The whole run takes about 30 s in real time:
   keep the first 3 s at 1x, then h.speed(4) until the result is shown, then h.speed(1).
4. Result: hold 2.5 s on the top (the who-is-responsible strip and "Where help stops"); mark("Where help stops", "Found for a trip nobody prepared");
   camera to that box (1.3) 2.5 s; camera back; scroll the dialog's content down slowly through "Stretch by stretch" (about 500 px in 3 s); hold 1.5 s.

## 07-comfort (20 s) — route `#/trip/whistle` is not needed; use `#/`
1. Load; click "Comfort settings" in the top bar; mark("Comfort settings", "Built for the people who need it most").
2. In the settings panel (read `a11y.js`: toggles for larger text, high contrast, motion, plain map, easier taps, spacing, read aloud,
   point to hear), switch on, with a 1.1 s pause after each so the page visibly changes behind/around the panel:
   Larger text → mark("Larger text and high contrast", "") → High contrast → Plain map → mark("Calm motion, plain map, easier taps", "") → Easier taps
   → Point to hear → mark("Point to hear", "Rest the pointer on any text and hear it").
   Before the first toggle, stub speech so no sound is made:
   `await h.page.evaluate(() => { speechSynthesis.speak = () => {}; })`.
3. Close the panel; move the pointer onto a trip card's question and rest 1.5 s (the outline of Point to hear should show); hold 1 s.
4. Switch the settings back is NOT needed (the recording browser is thrown away).

Done means: three files that pass `node --check`, and your final message lists every selector you relied on and anything you were unsure about.
