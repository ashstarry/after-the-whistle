# Task: backend-r3 (a small "what ran" counter for the How it works page)
Read `tasks/_common.md`, `docs/SPEC.md` (API), `tasks/notes/backend-r2.md`, `tasks/notes/backend-tune.md` and `tasks/notes/anywhere.md` first.

You may write: `app/server/**`, tests under `app/server/tests/`, `tasks/notes/backend-r3.md`. Keep every change small and safe; do not restructure the live paths (they were tuned against the real services). Do not restore the old `/api/plan` test.

1. `app/server/stats.py`: an in-memory counter on `app.state`, updated at the single places where the calls are made (wrap, do not rewrite): Tavily Search calls, Tavily Extract calls (and how many answered from Tavily's stored copy), direct page fetches, Claude calls per model (the reader model and the judge model, by their config names), quotes checked and quotes rejected, older copies caught by the cross-check, pages read, trips read, free-text trips drafted, translations made, lift-alert feed reads. Counting must never raise or slow a call.
2. `GET /api/stats` returns `{since, tavily: {search, extract, stored}, fetches, claude: {reader: {model, calls}, judge: {model, calls}}, quotes: {checked, rejected}, caught, pages, trips, drafts, translations, alerts, last: {what, when}}` where `since` is server start time (ISO). Also persist running totals to `app/data/stats.json` (best effort, at most once every 10 s and on shutdown) and return them as `total` with the same shape, so the page can say "since Friday night".
3. `GET /api/health` additionally returns the two model names and whether the last Tavily call and the last Claude call succeeded (`ok`, `failed` or `not yet`).
4. Tests with mocked network for the counters and both endpoints; `cd app && .venv/bin/python -m pytest -q` stays green (51 pass now).

Done means: tests pass; notes list the fields.
