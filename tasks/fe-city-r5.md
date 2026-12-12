# Task: fe-city-r5 (accessibility fixes from the audit)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your latest notes, and the accessibility audit `tasks/notes/a11y-audit.md` (axe-core plus keyboard, focus, live-region, reflow, motion, language and speech checks on the running app). Raw results: `tasks/_probe/a11y/out/`. Your latest notes: `tasks/notes/fe-city-r4.md`.

You own: city.js / city.css, reading.js / reading.css, main.js / shell.css, index.html; notes in `tasks/notes/fe-city-r5.md`. Write nothing else.

Fix every finding in the audit that names your files: all "should fix" ones, and the polish ones unless a fix would risk the layout (then say why in notes). Use the exact fix the audit suggests unless it is wrong; if you disagree with a finding, say why in notes. Change as little as possible: this is the last round before the demo, the screens are approved, and nothing visual may regress. No restyling, no refactoring.

Also:
- Known to the lead (do not undo): the last block of `city.css` ("Opening picture in the flat look") and `persona.opening` in city.js place the new story picture. Keep them.
- On the "How it works" page add a short section "Checked for access" that appears only if `GET /a11y-report.json` (a static file in `app/web/`, written by the lead after re-running the audit) returns JSON of the shape `{"date": "...", "tool": "axe-core 4.x, WCAG 2.2 A and AA", "screens": 27, "clean": 27, "notes": ["..."]}`: show "<clean> of <screens> screens with no automated findings", the tool and date, and the notes as a plain list. If the file is missing, show nothing.

Done means: every finding of yours is answered in notes (fixed / not fixed and why); existing tests stay green (`node --test app/web/engine.test.js` with Node 22 on PATH).
