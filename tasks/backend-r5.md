# Task: backend-r5 (final QA fixes, server side)
Read `tasks/_common.md`, `docs/SPEC.md` (with addenda), `tasks/notes/backend-r4.md` and findings 206 and 216 in `tasks/notes/qa-final.md`. You own `app/server/**` and `tools/warm_i18n.py`; notes in `tasks/notes/backend-r5.md`. Change as little as possible; the demo is in a few hours.

1. (206) `/api/cases/{id}/translate`: add three labels to `labels`: `readScript` ("Read the script"), `printScript` ("Print the script"), `min` (the short unit "min" as used in "2-25 min"). If a trip's card has a second help line (for example ferry: "Call or text Sound Transit Security at 206-398-5268."), return it translated as `help2` at the top level of the translation, phone numbers and proper names untouched; omit the key when the trip has none. Find where that line lives in the case data yourself and say so in notes.
2. Saved translations (`app/data/cases/<id>/i18n/*.json`) made before this change must count as stale so that `tools/warm_i18n.py` redoes them and the endpoint never serves a file without the new labels. Keep the staleness rule simple (for example a version number in the saved file).
3. (216) Own-trip plans (`/api/plan`): text shown to people uses typographic apostrophes and quotation marks (It’s, Sound Transit’s, “...”), done in the server's final cleaning step; never change quotes inside verified page quotes (they must stay word for word).
4. Tests for 1-3; all existing tests stay green (`cd app && .venv/bin/python -m pytest -q`). No live calls in tests.

Done means: notes say what changed and the exact response shape for the front end.
