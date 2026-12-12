# Backend round 4

## Response and integration

`GET /api/cases/whistle/translate?lang=zh-Hans` returns the following shape. This example uses illustrative translations and omits the contents of the unchanged card and script structures.

```json
{
  "lang": "zh-Hans",
  "dir": "ltr",
  "machine": true,
  "card": {},
  "script": {},
  "labels": {
    "host": "体育场工作人员",
    "transit": "Sound Transit 工作人员",
    "none": "无人负责",
    "callNow": "立即拨打",
    "writeAnswer": "记下答复",
    "whatToSay": "打电话时怎么说",
    "fictional": "旅客为虚构人物。",
    "noOne": "无人负责",
    "machine": "由 Claude 翻译，官方原文保留英文。未经母语者审核。"
  }
}
```

I chose a flat lookup for FE-care. Use `labels[step.owner]` for the case's owner key and `labels.machine` for the translated notice. The top-level `machine` stays boolean. All owners are included, even if they have no card step. The card, script and labels share a single Claude request with one output per distinct input. Repeated strings such as “No one” share one translation.

The prompt asks for local punctuation and spacing, exact organization names and translated roles. Only `zh-Hans`, `zh-Hant` and `ja` get a code adjustment. The five ASCII marks `,?!:;` immediately after Han or kana become `，？！：；`. Protected numbers, place names and quoted wording are preserved. Periods and spaces stay as returned.

The next request regenerates an old cache entry if the labels object or any required key is missing. The lead should warm translations after the last case edits for offline use. I left the live cache and front end untouched.

## Offline verification

All 68 tests passed, including 11 new translation checks. The existing pytest-asyncio fixture loop scope warning remains. An additional in-memory check with an echo mock confirmed that all eight cases retain their card and script structures and include every owner key. No live Claude calls were made, so translation quality remains unverified.

Run from the project root.

```sh
(cd app && PYTHON_DOTENV_DISABLED=1 PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS='-p no:cacheprovider' .venv/bin/python -m pytest -q)
```
