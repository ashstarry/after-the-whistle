# Backend r3 handoff

## GET /api/stats

The top level covers this server run. `total` has the same fields, including this run and any totals loaded at startup. It has no nested `total`.

| Field | Meaning |
| --- | --- |
| `since` | UTC ISO start time. `total.since` keeps the original start across restarts. |
| `tavily.search`, `tavily.extract` | Search and Extract attempts, including failures and fresh retries. Shared requests count once. |
| `tavily.stored` | Successful extracts flagged by the existing stored-copy check on Tavily response time. |
| `fetches` | Direct page GET attempts, including retries. Excludes tiles and the alerts feed. |
| `claude.reader.model`, `claude.reader.calls` | Configured Sonnet name and calls for reading, understanding free text and translating. |
| `claude.judge.model`, `claude.judge.calls` | Configured Opus name and calls for judgments and drafts. Both roles count each SDK call, including explicit retries. SDK-internal retries are opaque. |
| `quotes.checked`, `quotes.rejected` | Claude quote candidates evaluated and those that failed verification. Includes corrected attempts. Excludes earlier-quote comparisons, date checks, phone extraction and duplicate checks against a second copy. |
| `caught` | Cross-checks that found a dated older copy. A missing quote alone does not count. |
| `pages` | Verified live case findings plus completed free-text page readings, including pages with no useful facts. Two readings of one URL can share a fetch. |
| `trips` | Live built-in reads with at least one verified finding, including watch checks and judge fallback. Replays and archive-only reads add nothing. |
| `drafts` | Free-text trips reaching the draft event, including partial drafts. |
| `translations`, `alerts` | Newly validated translations and successful live lift-feed reads. Cache hits and archive fallbacks add nothing. |
| `last.what`, `last.when` | Fixed activity label and UTC ISO timestamp, both null before the first event. No trip text, URLs, keys or provider error messages are collected. |

## GET /api/health

Kept `tavily` and `claude` as key-presence booleans and `cases` as the case count. Added `models.reader`, `models.judge`, `last.tavily` and `last.claude`. Each service starts at `not yet` and reports `ok` or `failed` in completion order for this server run. Claude health tracks the SDK response independently of quote verification. Health checks make no provider calls.

## Persistence and limits

`app.state.stats` is shared by the server's request and stream tasks. The single background writer checks for changes every 10 seconds and flushes pending changes on shutdown. It uses atomic replacement of `app/data/stats.json` off the event loop. Missing or invalid files start fresh. Failed writes leave counts in memory for retry. Designed for the existing single server process. Multiple workers would need shared storage, and an abrupt stop can lose unsaved changes.

## Verification

From the project root, 57 tests passed with mocked services. The existing pytest-asyncio fixture scope warning remains. Tests use temporary data under `app/server/tests/`. The runtime file appeared separately with one lift-feed read. A repeat test run left its modification time unchanged. I made no live requests and left that untracked runtime file alone. The lead can exclude `app/data/stats.json` from checkpoints.

```sh
(cd app && PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS='-p no:cacheprovider' .venv/bin/python -m pytest -q)
```
