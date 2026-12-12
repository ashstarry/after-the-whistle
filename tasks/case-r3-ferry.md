# Task: case-r3-ferry (third round on one trip: wording and details from QA)
Read `tasks/_common.md`, `docs/SPEC.md` (both addenda), and the QA report `tasks/notes/qa-round2.md` section "Case files" plus any item elsewhere that names the trip `ferry`.

You may write: `app/data/cases/ferry/case.json`, `app/data/cases/ferry/build.py`, `tasks/notes/case-r3-ferry.md`. Nothing else.

1. Fix every QA item that applies to this trip.
2. American English in every on-screen string (meters, curb, traveler...). Quotes from official pages stay exactly as written.
3. Owner kind none is labelled "No one" (SPEC addendum). Departure labels say where it goes or what it is to the traveler.
4. Add `clock.zeroClock` when the story fixes a real clock time for the zero moment (not for a moment nobody can know); add top-level `gap` {"n", "t"} for the main unowned stretch.
5. Quotes: each `sources[].quote` is the shortest exact passage that carries the fact (ideally under 200 characters), free of navigation text, and still found in the archive (the checker verifies). 
6. The source `sdot-signals` points at the wrong ArcGIS URL and a live re-read falsely reports a change (see tasks/notes/backend-tune.md): correct the URL from the evidence files or research.md; if you cannot determine the right URL from local files, set `"live": false` on that source so it is shown from the saved copy only. Departures: "10:40 am to Bainbridge", "11:25 am, next boat" (the vessel names may appear in scene text).
7. Read the whole trip once more as its traveler: every scene title and text plain and kind, no agency jargon, nothing that sounds like a dashboard. Keep limits from round 2 (legs, dials, sources).
8. `app/.venv/bin/python tools/check_case.py app/data/cases/ferry` must pass.

Done means: checker exits 0; notes list what changed.
