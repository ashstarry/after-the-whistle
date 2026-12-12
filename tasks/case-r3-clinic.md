# Task: case-r3-clinic (third round on one trip: wording and details from QA)
Read `tasks/_common.md`, `docs/SPEC.md` (both addenda), and the QA report `tasks/notes/qa-round2.md` section "Case files" plus any item elsewhere that names the trip `clinic`.

You may write: `app/data/cases/clinic/case.json`, `app/data/cases/clinic/build.py`, `tasks/notes/case-r3-clinic.md`. Nothing else.

1. Fix every QA item that applies to this trip.
2. American English in every on-screen string (meters, curb, traveler...). Quotes from official pages stay exactly as written.
3. Owner kind none is labelled "No one" (SPEC addendum). Departure labels say where it goes or what it is to the traveler.
4. Add `clock.zeroClock` when the story fixes a real clock time for the zero moment (not for a moment nobody can know); add top-level `gap` {"n", "t"} for the main unowned stretch.
5. Quotes: each `sources[].quote` is the shortest exact passage that carries the fact (ideally under 200 characters), free of navigation text, and still found in the archive (the checker verifies). 
6. The traveler is Rosa, with her friend June.
7. Read the whole trip once more as its traveler: every scene title and text plain and kind, no agency jargon, nothing that sounds like a dashboard. Keep limits from round 2 (legs, dials, sources).
8. `app/.venv/bin/python tools/check_case.py app/data/cases/clinic` must pass.

Done means: checker exits 0; notes list what changed.
