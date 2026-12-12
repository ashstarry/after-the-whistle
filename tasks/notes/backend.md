# Backend handoff

Built the FastAPI server, grouped live reads and replay, the alerts feed, OpenFreeMap proxy, translations, draft trip stream, launcher, tile warmer and host checks. The build plan and city screen also call for `GET /api/city`, so it serves the single existing `app/data/city.json` file. The rest of the data directory stays private.

## Verification from the project root

21 tests passed. Tests use temporary fixtures under the test directory, fake Tavily and Anthropic clients and HTTPX MockTransport. The last two tests for the scripts exercised their requests against mocks. The separate TestClient check below used the real web directory, city data and whistle case. All seven archived findings arrived with their original quotes.

```sh
(cd app && export PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS="-p no:cacheprovider" && .venv/bin/python -m pytest -q)
(
sh -n tools/run.sh && test -x tools/run.sh && test -x app/.venv/bin/uvicorn && cd app && PYTHON_DOTENV_DISABLED=1 .venv/bin/python -B - <<'PY'
import json
from fastapi.testclient import TestClient
from uvicorn.importer import import_from_string
with TestClient(import_from_string("server.main:app")) as client:
    for path in ["/", "/main.js", "/trip/whistle", "/api/health", "/api/city", "/api/cases", "/api/cases/whistle"]:
        res = client.get(path)
        assert res.status_code == 200, path
        print(path, res.status_code)
    assert "post" in client.get("/openapi.json").json()["paths"]["/api/plan"]
    expected = {s["id"] for s in res.json()["sources"]}
    replay = client.get("/api/cases/whistle/read?replay=1")
    events = [json.loads(line[6:]) for line in replay.text.splitlines() if line.startswith("data: ")]
    assert all(e["archived"] for e in events)
    assert {e["id"] for e in events if "quote" in e} == expected
    assert events[-1]["findings"] == [{"n": f["n"], "t": f["t"]} for f in res.json()["findings"]]
    print("Archived findings", len(expected))
PY
)
tools/warm_tiles.py --help
```

The installed pytest-asyncio warns about its future fixture loop default. The lead can set `asyncio_default_fixture_loop_scope = "function"` under `[tool.pytest.ini_options]` to silence it. I left the project configuration unchanged.

## Host checks still needed

The sandbox has no network. I checked launcher syntax, executable paths, Uvicorn import and FastAPI startup in process. I did not bind a socket, read the secrets file, call external services or populate the real caches. On the networked host, start the server from the project root.

```sh
tools/run.sh
```

In a second terminal at the root, run the following. The first command makes a live read and requests a Spanish translation. It prints a failure for a missed live page, an unavailable judge or an archived alerts response. The map and translation endpoints may return cached results.

```sh
tools/live_check.py
tools/warm_tiles.py --bbox -122.36,47.585,-122.30,47.63 --zooms 0-16
tools/warm_tiles.py --cases --zooms 0-16
```

Use repeated `--bbox` arguments or `--cases whistle market` for selected trips. Each case box spans 0.06° longitude and 0.045° latitude around its centre. The warmer respects each source’s zoom range, requests both sprite scales and both glyph ranges, and reports HTTP 204 responses as missing. A missing tile and an unreachable upstream both return 204.

## Decisions and integration details

- Sources run three at a time. The first available fetch opens a group immediately. Other groups buffer until the current finding is sent. A late failure can therefore follow a fetch or crosscheck. It always sends `fetch_failed` then the archived finding. Page work has 38 seconds and the judge gets the remaining time up to 44 seconds. If the judge fails, the stream keeps the individual results and changed IDs.
- The direct HTML page wins if the copies disagree or neither contains the old quote. The PDF schedule has no direct text parser in this environment. Its crosscheck explicitly says it uses Tavily’s PDF text, and the quote must occur there. The OpenStreetMap homepage is an attribution link. Its row keeps the saved route and is marked archived, including during live reads. The host check expects that row to be saved. A fresh survey or route query would be needed to recheck it.
- Only a successful judgment with all live pages verified can replace `last_read.json`. The saved map is allowed. Missing keys and explicit replay use the last success or the original case. Saved Tavily rows without timing or character metadata have zeroes for those fields. Direct-only archive rows use the saved-copy fallback. File changes invalidate older replay and translation caches.
- Alerts return `{alerts, read, archived}`. Dates use ISO UTC. The saved feed uses its own timestamp. Both live and fallback responses have a 60-second cache.
- Translation sends ordered text values, restores the original shape locally and preserves identifiers, recipients and dial links. It checks quoted English wording, embedded phone numbers and known place and origin labels before saving. Additional names depend on the translation prompt. Only Arabic is right-to-left in the supplied language list.
- The draft endpoint searches three official-page topics, deduplicates up to six HTTPS results and lets Opus select the relevant official pages. The model assesses publisher authority. Each returned quote must match its supplied page, and every leg and action must cite a verified source. The stream ends with the draft object directly in `done`, or `error` with a short note. Drafts have no invented geometry, timings or playable stage and are never persisted. Missing credentials return HTTP 503.
