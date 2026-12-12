# Task: fe-care-r4 (fourth round on comfort settings, card, script, text plan)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `docs/SPEC.md` (with addenda), your notes `tasks/notes/fe-care-r3.md`, the second QA report `tasks/notes/qa-round3.md`: Section A items still open that belong to you, Section B groups "takeaway.* / textplan.*" and "a11y.*", and Section C; and `tasks/notes/backend-r2.md` (`GET /api/languages`). Screenshots: `tasks/_probe/qa2/`. Same files as before; notes in `tasks/notes/fe-care-r4.md`.

Fix every blocker and "should fix" that is yours, polish items if time allows. Also:
1. Card languages come from `GET /api/languages` (name in its own language, direction), falling back to your built-in list if the call fails. A translated card that fails to load says so kindly and stays in English.
2. Translated cards: the translate response is gaining `labels` (see `tasks/backend-r4.md`: owner labels keyed by owner key, and `callNow`, `writeAnswer`, `whatToSay`, `fictional`, `noOne`, `machine`). When `labels` is present use them on the card and the phone script instead of the English labels (owner names on each step, "Call now", "Write the answer", "What to say on the phone", the fictional note, the machine-translation note); when absent keep English. The surrounding page chrome stays English.
3. Keep everything that works. Do not restyle; fix.

Done means: every QA item of yours is answered in notes.
