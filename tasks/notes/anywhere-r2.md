# Free-text trip dialog, round 2

## QA round 3

- **119** — The reader checks each passage against the visible words in the selected copy. It removes Markdown links while keeping their labels, unwinds escaped numbering, removes formatting and images, and rejects noisy rows such as tables and menus. A removed line breaks the match so a quote cannot bridge a discarded row. The direct-page comparison uses the same cleaning. Page titles, findings, alerts and draft prose are cleaned too. The UI repeats the checks for older streams and copied text. Source links still point to the original URLs.
- **120** — Extra contact facts show the checked words with the number. The extractor ignores link destinations, image IDs, faxes, duplicate numbers and irrelevant pages. The old generic label is suppressed. Empty facts and blank list items are filtered before display. Call buttons retain the validated dial target. A phone attribution looks for the number in a quote before naming a source.
- **121 and A27** — Removed per-page timings and storage jargon. The UI distinguishes words checked on the page from those found only in Tavily’s copy. The clock uses the body face and the same rounded total as the summary. Dotted phone numbers use hyphens. Authored and model-generated prose uses American English, including “toward.” User input and verbatim source words retain their own spelling.
- **122** — Filtered secondary results before ranking, including the SAM blog, retired www1 exhibition site, shop pages and archives. A trip specifically to a shop or store can still use its pages. This may leave fewer sources when a search returns only weak matches. No extra requests, changed service budgets, ranking weights or station lookups.

## Interaction choices

- **117 integration** — The overview owner added the field. Its form uses the same anywhere/go query API as the deep link, with a detached card. Autostart focuses the reading heading and describes it with the polite live progress line, without focusing the hidden textarea. Empty input opens the entry form. Closing returns to the connected launcher or the overview field `#city-trip-text`, with the main screen as a fallback. Unmounting aborts work without stealing focus.
- The four stages and page rows name Tavily for search and fetch and Claude for reading and drafting. The summary counts completed reads and retained checked quotes. It distinguishes known station URLs and direct fetches, excludes the separate alert feed, and avoids counting failed attempts or model calls as pages.
- “How we read it” keeps the page rows and searches available above the summary. It opens automatically for a partial result. The draft and copied text both end with “Everyone deserves to know before they leave home.” The two actions are “Copy as text” and “Try another trip.”

## Offline checks

Run from the project root.

```sh
(cd app && PYTHONDONTWRITEBYTECODE=1 PYTEST_ADDOPTS="-p no:cacheprovider" .venv/bin/python -m pytest -q)
node --check app/web/anywhere.js
git diff --check -- app/server/plan*.py app/server/tests/test_plan.py app/web/anywhere.*
```

72 tests passed, including four new plan regressions. Pytest emitted the existing asyncio fixture-scope deprecation warning. Syntax and whitespace checks passed.

An in-memory Node DOM and stream probe replayed both saved trips through addCard. It checked the requested text, initial focus and status, seven completed pages excluding the feed, no empty list items, the result title, copy, retry entry, close and return focus. Network error and close during a read also passed. The probe wrote no files. The text portion can be repeated with this command.

```sh
node --input-type=module <<'JS'
import fs from 'node:fs';
import assert from 'node:assert/strict';
const code = fs.readFileSync('app/web/anywhere.js', 'utf8').replace(/^import .*$/m, '');
const { draftText } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
for (const file of ['sam3', 'm4']) {
  const text = draftText(JSON.parse(fs.readFileSync('tasks/_probe/anywhere/' + file + '.json')));
  assert.doesNotMatch(text, /A phone number this page gives|\]\(|stored copy|\*\*|206\.654/);
  assert.match(text, /Tavily.*Claude.*quotes checked word for word/);
  assert.ok(text.endsWith('Everyone deserves to know before they leave home.'));
}
JS
```

## Remaining verification

No live service calls. The sandbox denied the local HTTP server bind, so I could not take a fresh screenshot or verify actual screen reader output. On a running app, check the museum example from the overview and `#/?anywhere=Capitol%20Hill%20Station%20to%20Seattle%20Art%20Museum%20with%20a%20walker&go`. At 1440 × 900, 1280 × 720 and 390 px wide, including Largest text and high contrast, check the four tiles, quote wrapping, closing line and sticky actions. Listen for stage changes, check both buttons, and press Escape during a read and after completion to confirm focus returns to the overview field. Confirm current museum search results with live access.
