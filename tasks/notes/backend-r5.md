# Backend round 5

## 206 · Translated cards

`GET /api/cases/{id}/translate?lang=es` returns this shape. `Card` and `Script` retain the structures of the case’s `card` and `script`. Each owner key from `case.owners` maps to its translated label alongside the fixed keys.

```ts
{
  lang: string,
  dir: "ltr" | "rtl",
  machine: true,
  card: Card,
  script: Script,
  help2?: string,
  labels: {
    [ownerKey: string]: string,
    callNow: string,
    writeAnswer: string,
    whatToSay: string,
    readScript: string,
    printScript: string,
    min: string,
    fictional: string,
    noOne: string,
    machine: string
  }
}
```

The new labels translate “Read the script”, “Print the script” and the short unit “min” in “2–25 min”. All strings share one translation request. Use top-level `help2` as the full second link text, including the phone number when present. Keep the original dial target. The key is absent on whistle.

The ferry line comes from `app/data/cases/ferry/case.json` at `before[1].title`. I matched contacts by digits, ignoring a leading US country code. The card number comes first, followed by a distinct script number, then other numbers in `before`. I use the matching `before` title for the second number, falling back to `script.to` for a script-only contact. Airport and show use `before[0].title`. Clinic, dimsum, encore, ferry and market use `before[1].title`. The server checks that phone numbers and capitalized contact names such as “Sound Transit Security” survive translation. Weekdays can be translated.

## Cache and demo handoff

I used the required fields as the cache version. The endpoint checks the case modification time, all interface and owner labels for nonblank strings, and the presence of a nonblank `help2` exactly when needed. A stale file triggers regeneration or HTTP 503 if the model key is unavailable. The existing warmer already requests every pair through this endpoint, so it needed no changes.

All 120 saved files inspected lacked the three labels. I left the demo cache untouched. The lead should run this from the project root with the updated server running and online before the offline demo.

```sh
app/.venv/bin/python tools/warm_i18n.py
```

## 216 · Own-trip typography

The server applies curly apostrophes and quotation marks to generated plan prose and the displayed trip details in the `understood` and `done` events. Verified page quotes bypass the typography pass. Original requests, search queries, URLs and dial targets stay unchanged.

## Offline verification

All 87 tests passed. The existing pytest-asyncio fixture loop scope warning remains. A separate in-process run of the warmer against temporary copies regenerated 120 entries on the first pass and reused all 120 on the second. All model calls were mocked, so live translation quality remains unverified.

```sh
(cd app && PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS='-p no:cacheprovider' .venv/bin/python -m pytest -q)
git diff --check -- app/server tools/warm_i18n.py
```
