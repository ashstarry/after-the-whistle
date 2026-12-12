# Task: backend-r6 (changes from the judge's-eye review, server side)
Read `tasks/_common.md`, `docs/SPEC.md` (with addenda), `tasks/notes/backend-r5.md` and section 3 and 5 of `tasks/notes/judge-critique.md`. You own `app/server/**`; notes in `tasks/notes/backend-r6.md`. Smallest possible change; the demo is in a few hours.

1. The judge's headline (the `done` event of `/api/cases/{id}/read`) must lead with what stands now, in one sentence a room can read, for example "Elevator 1 at King Street is still out, yet the station listing says accessible." It must never begin with "Nothing changed" or any other comparison to an earlier reading; whether anything changed is carried only by the existing `changed` list. Change the prompt, and also strip such a prefix in code as a safety net.
2. Add `previousAt` to the `done` event: the ISO time of the saved reading this one was compared with (null when there was none). In archived (offline) mode leave the event as it is today plus `previousAt: null`.
3. Tests for both; all existing tests stay green (`cd app && .venv/bin/python -m pytest -q`). No live calls in tests.

Done means: notes give the exact event shape.
