# Task: fe-care-r7 (changes from the judge's-eye review)
Read `tasks/_common.md`, `tasks/_fe-common.md` (front-end jobs), `docs/SPEC.md` (with addenda), your latest notes, and `tasks/notes/judge-critique.md` (a judge's-eye review; sections 3-5; screenshots in `tasks/_probe/judge/`). The demo is in a few hours. Build exactly what is listed below, as small as possible; nothing else on the approved screens may change; nothing may regress at 1440x900 or 1280x720. Scene picture crops live in `app/web/art.css` (lead's file): do not touch.

Your latest notes: `tasks/notes/fe-care-r6.md`. You own: a11y.js / a11y.css, takeaway.*, textplan.*; notes in `tasks/notes/fe-care-r7.md`. Write nothing else.

1. Card page: the button "Send to my phone" only opens a copy box; rename it "Copy for a text message" (everywhere it is named, including announcements).
2. Text plan: each source line shows when it was read. If this tab holds a live read of the trip, show that read's time ("Read 2:59 am, Dec 12") instead of the saved one; otherwise unchanged. Use whatever the reading screen already stores in the tab; do not start a read from the plan page.
3. The whistle card now has a sixth step (the bus 594 fallback). Check the card phone still lays out well with six steps at 1440x900 and 390 px (scrolling inside the phone is fine).

Done means: each item answered in notes; `node --test app/web/engine.test.js` green (Node 22 on PATH).
