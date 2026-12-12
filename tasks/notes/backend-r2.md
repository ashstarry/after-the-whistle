# Backend round 3 handoff

## API and choices

- `GET /api/cases` adds optional `gap`, `place.far` (defaults to false), `persona.hero` and `closing` from `card.closing`. Missing hero and closing values are null. The order is whistle, market, encore, ferry, show, dimsum, clinic, airport, then other IDs alphabetically.
- `GET /api/sources` returns an array in the same order. Each trip has `id`, `title`, `sources` and `more_sources` (defaults to an empty array). Each source carries only `id`, `title`, `publisher`, `url`, `read` and `flag` from the case.
- `GET /api/languages` returns the 15 translation targets in the specified order. Each includes `code`, native `name`, `english` and `dir`. Arabic uses rtl. The original English card stays local to the client.
- `GET /api/cases/{id}/read` honors `live: false` in every mode, including older replays. It uses the existing `fetch_failed.reason` for the saved-copy explanation and follows it with an archived finding. These rows and map attribution rows do not prevent a successful read from being saved. Optional `finding.quote2` comes from the case archive even on live reads. The offline checker verifies it with the same whitespace normalization and source lookup as `quote`. The live reader still verifies the primary quote.
- `GET /api/cases/{id}/read?only=alerts` selects case sources with `flag: "alert"` or `watch: true`. Saved-only rules take precedence. Selection stays tied to the case so an alert clearing does not silently turn off the watch. The previous successful `last_read.json` supplies the comparison and fallback values, with the case archive as the baseline if the snapshot is absent, invalid or stale. Other rows keep their previous facts and read time with `archived: true` and `changed: false`.
- Watch `done.headline` reports the change count or no change. It distinguishes unavailable checks, no eligible pages and replay. The judge still supplies `done.changed`, with verified reader results as the fallback. Only a successful judgment with all eligible pages verified advances the snapshot. Failed or partial reads leave the previous good snapshot intact.

## Integration

The current `app/web/reading.js` watch callback still calls the full read. The front-end owner can use `?only=alerts` for watch checks and count missing pages only among eligible sources. The current UI treats most archived rows as failures. Airport, clinic and market currently have no alert or watch rows. I left the web files, cases and plan code untouched.

## Offline verification from the project root

51 tests passed with mocked network calls. All eight cases passed the archive checker. The existing pytest-asyncio fixture loop scope warning remains. An in-process TestClient check also replayed all 70 main sources and checked the catalog fields for those and 56 additional sources.

```sh
(cd app && PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS='-p no:cacheprovider' .venv/bin/python -m pytest -q)
for case_dir in app/data/cases/*; do app/.venv/bin/python -B tools/check_case.py "$case_dir" || exit 1; done
```

## Networked host only

I tested the warmer with mocked responses. I did not contact the real services or warm the real cache. The lead can run either command with the server running. The first covers all trips and languages. The second shows how to select a subset.

```sh
app/.venv/bin/python tools/warm_i18n.py
app/.venv/bin/python tools/warm_i18n.py --cases whistle show --langs es zh-Hans ar
```

The default server is `http://127.0.0.1:4174`. Override it with `--server`. The script discovers omitted lists through the catalog endpoints, requests up to three translations concurrently, retries each failure once, prints one ok or failed row per pair and exits nonzero on failure.
