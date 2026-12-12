# Backend round 6

## Read stream

`GET /api/cases/{id}/read` ends with SSE event `done`. Its JSON data has this shape.

```ts
{
  findings: Array<{ n: string, t: string }>,
  changed: string[],
  previousAt: string | null,
  headline?: string,
  clashes?: Array<[string, string, string]>,
  note?: string,
  archived?: true
}
```

- A successful live judgment includes `headline`, `clashes` and `note`. Each clash holds two source IDs and a reason. The note may be empty. Only `changed` lists source IDs whose facts changed.
- If the judge fails, the server keeps the individual checks, their changed IDs and the error note. It omits the judge's headline and clashes. A partial `?only=alerts` check uses an availability message for the headline.
- Replay, missing keys and fully archived checks set `archived: true` and `previousAt: null`. Replay preserves the saved summary, including any older headline. Without a snapshot the archive supplies the case findings and an empty changed list. Offline alert replay keeps its saved-copy headline and empty changed list. A watch with no checked pages retains its status message.

## Choices

I used the latest valid ISO timestamp with a time zone among the saved sources actually checked live. I compared instants and kept the original offset. Full reads compare with `case.json`. Alert checks use the last valid `last_read.json` when available, otherwise the case. Reused and failed pages do not set the date. With no qualifying time, `previousAt` is null.

The judge requests one sentence of at most 16 words about current conditions. The server strips common comparison openings and capitalizes the remaining sentence. If no usable headline remains it uses a verified live finding, preferring an alert, then a neutral direction to the page checks. Successful alert checks keep the judge's headline. I updated the older comparison and replay assertions to reflect the new contract.

## Verification

All 89 tests passed offline. The existing pytest-asyncio fixture loop scope warning remains. No live model or network calls were made, so live wording is unverified. No other owner changes requested.

```sh
(cd app && PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS='-p no:cacheprovider' .venv/bin/python -m pytest -q)
git diff --check -- app/server
```
