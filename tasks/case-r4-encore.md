# Task: case-r4-encore (fourth round on one trip: details from the second QA report)
Read `tasks/_common.md`, `docs/SPEC.md` (with addenda), and the QA report `tasks/notes/qa-round3.md`: section "Case files", the regression table (items marked partly or not fixed), and any item elsewhere that names the trip `encore` (stage, reading, text plan items sometimes come from the case data: fix them here when they do). Screenshots and text dumps: `tasks/_probe/qa2/`.

You may write: `app/data/cases/encore/case.json`, `app/data/cases/encore/build.py`, `tasks/notes/case-r4-encore.md`. Nothing else.

1. Fix every item that applies to this trip. Facts stay exactly as the archived sources say; quotes stay exact.
2. `expect` lines of sources steer what the live reader looks for: make each name the one fact this trip depends on (and only that), in words that would produce a short, plain finding.
3. Every plan step and scene cites the source that actually supports it; no step cites a source about something else.
4. Time-of-day words must match the trip's clock (no "tonight" for an afternoon). Times are written "10:40 am" (no "a.m.").
5. Item 138. Also regression item 39 if it applies here.
6. Read the whole trip once more as its traveler, screen by screen (reading rows, stage scenes, verdict in ok / tight / miss, card, script): plain, kind, consistent names and numbers everywhere.
7. `app/.venv/bin/python tools/check_case.py app/data/cases/encore` must pass, with the same default result as before (same minutes and slack) unless a QA item requires a change; say so in notes if it changed.

Done means: checker exits 0; notes list what changed.
