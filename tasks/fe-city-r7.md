# Task: fe-city-r7 (final QA fixes)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your latest notes, and the final QA report `tasks/notes/qa-final.md` (section B, findings 201-217; screenshots in `tasks/_probe/qa3/`). The demo is in a few hours: fix exactly what is listed, change as little as possible, no restyling, nothing visual may regress at 1440x900.

Already done by the lead, do not undo or duplicate: `app/web/art.css` (loaded last) sets where the faces are in each picture (`object-position` per picture) for the stage panel, ending card and card header; the eight `gap.jpg` pictures were re-cropped to wide 2.8:1 strips around the travelers. Do not set `object-position` for scene pictures anywhere else; if an older rule of yours fights art.css, delete your rule.

Your latest notes: `tasks/notes/fe-city-r6.md`. You own: city.js / city.css, reading.js / reading.css, main.js / shell.css; notes in `tasks/notes/fe-city-r7.md`. Write nothing else.

1. (205) How it works: "The last word" becomes a large primary button, shown twice: right under the six steps (same row as a short line "Why we built it") and at the bottom. 
2. (217) Reading screen at 1440x900: the watch bar ("Keep watching until we leave" / "Check now") must be fully visible without scrolling; take the height from the map, not from the headline or the clash cards. Check 1280x720 too.
3. (213) The whistle alert time is written two ways on the reading screen ("Dec. 11, 6:59 pm" in the row, "Fri 6:59 pm" in the featured card). Where your code formats it, use one form: "Fri 6:59 pm". If both strings come from data, leave it and say so.

Done means: every item answered in notes (fixed / not fixed and why); `node --test app/web/engine.test.js` green (Node 22 on PATH).
