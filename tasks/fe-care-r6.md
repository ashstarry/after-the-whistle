# Task: fe-care-r6 (final QA fixes)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your latest notes, and the final QA report `tasks/notes/qa-final.md` (section B, findings 201-217; screenshots in `tasks/_probe/qa3/`). The demo is in a few hours: fix exactly what is listed, change as little as possible, no restyling, nothing visual may regress at 1440x900.

Already done by the lead, do not undo or duplicate: `app/web/art.css` (loaded last) sets where the faces are in each picture (`object-position` per picture) for the stage panel, ending card and card header; the eight `gap.jpg` pictures were re-cropped to wide 2.8:1 strips around the travelers. Do not set `object-position` for scene pictures anywhere else; if an older rule of yours fights art.css, delete your rule.

Your latest notes: `tasks/notes/fe-care-r5.md`. You own: a11y.js / a11y.css, takeaway.*, textplan.*; notes in `tasks/notes/fe-care-r6.md`. Write nothing else.

1. (206) Translated card: inside the two phone panels nothing stays English. "Read the script", "Print the script" and the unit "min" come from the translation's `labels` (the backend job running now adds `labels.readScript`, `labels.printScript`, `labels.min`, and a translated `help2` line for a trip's second help line; read `tasks/backend-r5.md` for the exact shape). Fall back to English when a label is missing. Any line that still can only be English gets `dir="auto"` so it aligns correctly in Arabic.
2. (207) The comfort tip ("Bigger text, calmer motion...") hides itself at the first route change or after 12 seconds, whichever comes first, and never returns in that tab.
3. On the card page add a quiet text link "The last word" to `#/closing?trip=<id>` next to "Read the full plan as text".

Done means: every item answered in notes (fixed / not fixed and why); `node --test app/web/engine.test.js` green (Node 22 on PATH).
