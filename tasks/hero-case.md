# Task: hero-case (the first trip as data, and the case checker)
Read `tasks/_common.md` first.

You may write: `app/data/cases/whistle/**`, `tools/check_case.py`, `tasks/notes/hero-case.md`.

1. Write `app/data/cases/whistle/case.json` in the exact shape of SPEC "case.json". All content already exists; move it, do not invent:
   - Facts, quotes, times: `docs/BUILD-PLAN.md` "Hero case facts", `prototype/app.js` (legs, scenes, plates, verdict texts, dials, departures, fallback bus 594, before-you-go actions, unknowns), `prototype/index.html`, `prototype/look.html` (frame 2 sources and findings; frame 4 card "Sunday's plan, Dad" and "What to say on the phone").
   - Geometry: `prototype/geo.js` (paths, kerbs, zones, platform, train path, crowd paths) and `prototype/app.js`.
   - Persona: fictional. `story` = the four lines in BUILD-PLAN "Story". `card.closing` = the closing line in BUILD-PLAN.
   - Sources: one entry per official page used, with the exact quote. Copy the archived pages from `evidence/2026-12-11/` into `app/data/cases/whistle/evidence/` and point `archive` at them. URLs are in `evidence/2026-12-11/MANIFEST.tsv`. For each source write `expect`: one sentence saying what a fresh read must check (for example "Is Elevator 1 at King Street Station still listed as unavailable, and since when?").
   - `origin`: station "Tacoma Dome Station". Use only what `evidence/2026-12-11/tacoma-dome-station.html` says (parking, drop-off, lifts, the "Yes" and "Unknown" accessibility values), quoted exactly. Question: "How do you get to the station?" with options "Someone drives us", "Accessible ride service", "On our own"; each option lists what we then check at the station, phrased as checks, with no facts the page does not give.
   - Art paths: `art/whistle/portrait.jpg`, `art/whistle/hero.jpg`, `art/whistle/gap.jpg` (the lead will put the pictures there).
   - Keep every piece of on-screen wording from the prototype (it was written by the lead). Where the schema needs a short text that does not exist yet, write it in the same plain voice and list each such line in your notes for review.
2. `tools/check_case.py <case dir>`: a strict checker any case must pass. It verifies: required fields and types; every `source` reference in legs, plates, deadline and findings resolves; every `quote` is found (whitespace-normalised, case-sensitive) in that source's archive file; coordinates are [lng, lat] inside Seattle-Tacoma bounds; every `move` leg has a path of 2+ points and consecutive legs join within 60 m; every dial referenced exists; `when` conditions reference switches; phone numbers look like phone numbers and each appears in some archived page; no text contains "TODO", "lorem", all-caps words longer than 5 letters, or exclamation marks; then prints a short summary (legs, owners, total minutes for default dials, slack vs deadline). Exit code 1 on any error. Use only the standard library and bs4.
3. Run the checker on the hero case until it passes, and check the numbers: with default dials the traveller reaches the platform 35 minutes after the whistle with 10 minutes to spare; with pace "unhurried" and detour 14 they miss the last train by 6 minutes (must match `prototype/app.js` plan()).

Done means: `app/.venv/bin/python tools/check_case.py app/data/cases/whistle` exits 0, and your notes list any line of text you wrote yourself.
