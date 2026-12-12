# Task: anywhere-r2 (second round on the free-text "type your own trip" dialog)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `tasks/notes/anywhere.md` (how it works, by the previous builder) and the QA report `tasks/notes/qa-round3.md`, group "anywhere.js / anywhere.css (and the server's plan cleaning)" plus anything else that names the dialog. Screenshots: `tasks/_probe/qa2/`.

You may write: `app/web/anywhere.js`, `app/web/anywhere.css`, `app/server/plan.py`, `app/server/plan_*.py`, their tests under `app/server/tests/`, `tasks/notes/anywhere-r2.md`. You have no network: the live pipeline was tuned against the real services, so change its behaviour as little as possible; fix presentation and cleaning.

1. Fix every item in your QA group. In particular: text shown from pages must be clean prose (no raw markdown such as `[label](url)`, `**`, `#`, tables or navigation fragments): clean it on the server where facts are made and again defensively in the UI; never show an empty "A phone number this page gives" row or any row without content.
2. The overview page is getting a large "type your own trip" field that opens this dialog already reading via `#/?anywhere=<trip>&go`: make sure that path focuses the dialog, announces progress, and that closing returns focus sensibly.
3. While reading, the four stage tiles and page rows must make it obvious which product does what: "Tavily" for search and fetch, "Claude" for reading and drafting, by name, in the rows and in the summary line at the end ("6 pages found and fetched by Tavily, read by Claude, 14 quotes checked word for word, in 31 s").
4. The finished draft ends with one warm closing line in the product's voice ("Everyone deserves to know before they leave home.") and two buttons: "Copy as text", "Try another trip".
5. American spelling in every string you own.

Tests stay green: `cd app && .venv/bin/python -m pytest -q`. Done means: every QA item of yours answered in notes.
