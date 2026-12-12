# Task: fe-stage-r5 (accessibility fixes from the audit)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your latest notes, and the accessibility audit `tasks/notes/a11y-audit.md` (axe-core plus keyboard, focus, live-region, reflow, motion, language and speech checks on the running app). Raw results: `tasks/_probe/a11y/out/`. Your latest notes: `tasks/notes/fe-stage-r4.md`.

You own: stage.js / stage.css (and engine.js only if a finding needs it); notes in `tasks/notes/fe-stage-r5.md`. Write nothing else.

Fix every finding in the audit that names your files: all "should fix" ones, and the polish ones unless a fix would risk the layout (then say why in notes). Use the exact fix the audit suggests unless it is wrong; if you disagree with a finding, say why in notes. Change as little as possible: this is the last round before the demo, the screens are approved, and nothing visual may regress. No restyling, no refactoring.

Also, known to the lead (do not undo): the last block of `stage.css` ("Flat artwork") centres picture crops and hides the round portrait on the success ending; the pictures were redrawn in a flat look. Keep it.

Done means: every finding of yours is answered in notes (fixed / not fixed and why); existing tests stay green (`node --test app/web/engine.test.js` with Node 22 on PATH).
