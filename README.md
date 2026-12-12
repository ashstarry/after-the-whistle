# After the Whistle

Built for the Claude Community × Tavily Build Day, Seattle, 12 December 2026.

After the Whistle reads every official page along a trip and shows what they leave out:
the stretch nobody is responsible for, the pages that disagree with each other, and the
numbers nobody publishes. It is made for people who cannot improvise on the way: wheelchair
and walker users, parents with strollers, blind travellers, people on crutches.

Everyone deserves to stay until the final whistle.

The people in the app are fictional. The pages it reads are real.

## Run it

You need Python 3.12+ with [uv](https://docs.astral.sh/uv/).

```bash
cd app && uv sync
```

```bash
cd app && .venv/bin/python -m uvicorn server.main:app --host 127.0.0.1 --port 4174
```

Then open http://localhost:4174/#/story

On a Mac you can instead double-click `Start After the Whistle.command`.

Without keys the app still works and shows the saved copy of every page. For live reads,
copy `app/.env.example` to `app/.env` and fill in your own Tavily and Anthropic keys.
Never commit `app/.env`.

## What is where

| Folder | What it holds |
|---|---|
| `app/server` | FastAPI server: reads pages with Tavily, checks quotes, asks Claude for the summary |
| `app/web` | The app itself (plain ES modules, MapLibre map, no build step) |
| `app/web/art`, `art/` | Illustrations (AI-generated, flat style) and the briefs they were made from |
| `app/data/cases` | The eight trips: sources, saved copies of the pages, last read |
| `docs/SPEC.md` | The product plan |
| `docs/BUILD-PLAN.md` | Build log, round by round |
| `docs/MORNING-REPORT.md` | Status report and what was checked (in Chinese) |
| `prototype/`, `prototype-v1/` | The mock-ups the app was built from |
| `tasks/` | Briefs given to the coding and research agents, and their notes |
| `tools/` | Checks: `live_check.py`, `check_case.py` |

## Tests

```bash
node --test app/web/engine.test.js
```

```bash
cd app && .venv/bin/python -m pytest -q
```

## Credits

- Web search and page extraction: Tavily. Reading and summaries: Claude.
- Map: MapLibre GL JS, OpenFreeMap tiles, © OpenStreetMap contributors.
- Typeface: Atkinson Hyperlegible Next.
- Saved copies of official pages under `app/data/cases/*/evidence` belong to their publishers
  and are kept only so the app can show what a page said when it was read.
