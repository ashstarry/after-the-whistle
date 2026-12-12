# Task: backend-r2 (small server additions for round 3)
Read `tasks/_common.md`, `docs/SPEC.md` (API and both addenda), `tasks/notes/backend.md` and `tasks/notes/backend-tune.md` first.

You may write: `app/server/**` except `plan.py` and any `plan_*.py` (finished by another builder: do not touch, and do not restore the old `/api/plan` test that builder removed from test_api.py), `tools/warm_i18n.py`, tests under `app/server/tests/`, `tools/check_case.py`, and `tasks/notes/backend-r2.md`. Keep changes small and safe: the live path was tuned against the real services by someone with network access; do not restructure it.

1. Sources with `"live": false` in a case are never fetched live: the read stream emits them straight from the saved copy (`archived: true`, a note such as "Shown from the saved copy: this page cannot be re-read automatically"), in both live and replay modes.
2. A source may carry `quote2` (a second short exact quote). The stream's `finding` event includes it when present; `tools/check_case.py` verifies `quote2` against the archive exactly like `quote`.
3. `GET /api/cases` items also carry `gap` (when the case has it), `place.far`, `persona.hero`, and `closing` (from `card.closing`). Order: `whistle` first, then market, encore, ferry, show, dimsum, clinic, airport, then any others.
4. `GET /api/languages` returns the translation languages `[{code, name (in its own language), english, dir}]` in the order of `tasks/backend.md` item 9.
5. `GET /api/sources` returns, per trip in the same order, its `sources` and `more_sources` with id, title, publisher, url, read time and flag (no page text).
6. Read stream: accept `?only=alerts` to re-read only sources flagged `alert` or marked `"watch": true` (used by "Keep watching"); everything else in that mode is emitted from the last result. The `done` event then says in `headline` whether anything changed since the previous read.
7. `tools/warm_i18n.py [--cases ...] [--langs ...]`: asks the running server (default http://127.0.0.1:4174) for `/api/cases/<id>/translate?lang=<code>` for every trip and language, three at a time, with one retry, and prints a table of ok / failed. (You cannot run it: no network in your sandbox. The lead will.)
8. Tests (network mocked) for each item; `cd app && .venv/bin/python -m pytest -q` stays green.

Done means: tests pass; notes list the new endpoints and fields.
