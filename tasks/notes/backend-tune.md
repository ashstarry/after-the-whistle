# Backend tune (live path against the real services), Sat 2026-12-12 ~00:25

Result: whistle reads 6 of 6 sources live in **10.3 s** (was 24 s). Findings are short and answer `expect`. `changed` stays false when nothing changed. The two station listings read correctly. The 594 reading uses the Sunday table. `cd app && .venv/bin/python -m pytest -q` passes: 35 tests, up from 21, network mocked.
All 8 cases were read live: whistle, market, encore, clinic, dimsum, ferry and airport read all pages live. show read 7 of 9 because of a case problem (see below).

## What was wrong

1. **Station listings ("Neither copy contains the earlier quote").** There were two causes.
   - `visible_text` dropped `[aria-hidden=true]`, `[hidden]` and anything that was not visible. Sound Transit renders `Accessible: <strong>Yes</strong>` inside `<ul aria-hidden="true">`, which is visible on screen and hidden only from screen readers. The station's alerts sit in a tab with `style="display:none"`. So the page text had neither.
   - Tavily's copy of King Street is a **stored copy from Dec 8**. It has `Accessible: **Yes**` in markdown, which also broke the exact-substring match, and it lacks the Elevator 1 alert. The Tacoma Dome copy from Tavily contains only bus alerts.
2. **Long, off-target findings.** The prompt asked Claude to "answer the check" while the data also carried the traveller's question. Nothing limited the length.
3. **594 PDF showed only weekdays.** `excerpt()` scored windows by distinct keywords without stemming ("Sunday" never matched "Sundays"). Ties went to the earliest window, so the weekday tables won. The archived quote row appears in both the Saturday and the Sunday tables.
4. **~190 ms Tavily times.** This is a real `extract(extract_depth="advanced")` call. `ms` is our wall-clock round trip to the Tavily API. Tavily's own `response_time` is 0.01 to 0.02 s, which means **Tavily answers from its stored copy** and does not crawl at request time. A forced fresh crawl (same URL plus a dummy query parameter) took 3.1 s and returned the current page, including the Elevator 1 alert.
5. Other problems found on the way:
   - Opus `done` sometimes failed because of the headline length check.
   - The 1 Line PDF read hit `max_tokens` 700 on thinking alone and returned no tool call. The stream then fell back to the archived finding.
   - A Tavily failure dropped the source even when the page itself was readable.
   - A direct-fetch failure dropped the source even when Tavily had it.
   - Two sources on one URL fetched it twice.
   - A Sonnet misreading of a flattened PDF table claimed "changed" (1 Line: SeaTac 12:09 instead of the correct 12:06).

## What changed (app/server only, plus tools/live_check.py)

- `sources.visible_text`: keeps one block per line. Inline markup stays inline (`Accessible: Yes`, `Stop #SS01`), table cells stay on their row, and `aria-hidden`, tabs and collapsed panels are kept. Only script, style, noscript and template are dropped.
- `sources.contains`: compares word tokens (`\w+`) in order, case-sensitive. It ignores punctuation, markdown and spacing (`**Yes**`, `# SS07` versus `#SS07`, line breaks, ’ versus '). A changed, missing or added word still fails, so a paraphrase is never accepted. `tidy_quote` fixes literal `\n` in model quotes.
- `sources.crosscheck`: adds `stale`. If the page itself shows a past date newer than the newest date in Tavily's copy, the note says "Tavily returned an older copy of this page: its newest date is Dec 8, the page itself shows Dec 11. We read the page itself." Future dates (schedules) are ignored. Notes now cover each case: agree, quote missing from Tavily, page lost the quote, neither has it, PDF, page did not open.
- `tavily_extract` returns `(text, ms, cached)`. The `fetch` event gains `cached: true` when Tavily answered from its stored copy. `fresh=True` asks Tavily to read the page again; it is used only when there is nothing to compare against (a PDF, or the page did not open) and the stored copy lost the earlier quote.
- `reader.excerpt`: replaces the "first N characters" approach.
  - Terms are stemmed and weighted by rarity on the page. The `expect` text weighs twice as much.
  - When the previous quote is still on the page, the main window ends just after the occurrence whose lead-in best matches the check, so headings are included. A second window covers the best keyword span.
  - Windows snap to line breaks. The limit is 8,000 characters.
- `reader.read_page`:
  - The new prompt answers `expect` only, in the register of the archived finding, with at most 14 words. Over-long findings are cut to whole clauses, then retried once.
  - `previous_quote_on_page` is computed and given to the model. If the model claims a change while the earlier quote is still on today's page word for word, the earlier reading is confirmed: earlier finding and quote, `changed: false`, `read` set to now.
  - Sonnet runs with `effort: low` and `max_tokens` 6000 (thinking counts against it). Quote verification is unchanged.
- `judge.judge_trip(case, findings)`:
  - Opus with `effort: low` sees the earlier finding, today's finding, the quote, the reader's `changed` and the earlier clash for each page.
  - The headline has at most 16 words. It is retried once, then trimmed to whole clauses, then falls back to "N pages changed since the last reading" or "Nothing changed since the last reading".
  - `changed` lists live IDs only. Clashes must be valid triples of known IDs.
- `read.py`:
  - All pages are read at once (`CONCURRENCY=8`).
  - Within a read there is one Tavily call and one direct fetch per URL.
  - The direct fetch gets one retry and is capped at 10 s, so it never holds back Tavily's copy.
  - If Tavily fails, the page itself is still read.
  - A finished group streams before a slow one.
  - Budgets: pages 30 s, the whole stream 44 s, and every failure still ends in the archived finding with `archived: true`.
- `alerts.py`: normalises the feed's `\r\n\n` line breaks.
- `translate.py`: gives Claude the trip context. The Arabic card had translated "a pick-up at the final whistle" as "a car or help". It now reads correctly: a staff member returns for you.
- `tools/live_check.py`: `live_check.py <case> ...` reads those cases only and prints timings, notes, the finding, the flag and changed. With no arguments it runs the full host check as before.
- Raw page copies are cached in `tasks/_probe/live/` (sha1(url)[:10] `.tavily-advanced.json` and `.direct`). About 60 Tavily calls were used in total.

## Final live output, whistle (`app/.venv/bin/python tools/live_check.py`, all PASS)

```
  0.0s fetch_failed osm  This route comes from the saved map.
  0.0s finding osm saved Sidewalks, kerbs and crossings on the 246 metres [ok]
  0.2s fetch st-king-street  tavily 196 ms, 722 chars, Tavily's stored copy
  0.9s crosscheck st-king-street  Tavily returned an older copy of this page: its newest date is Dec 8, the page itself shows Dec 11. We read the page itself.
  2.4s finding st-king-street  Still says “Accessible: Yes”, no date on that entry [clash]
  2.4s finding seahawks-guide  Escort ends at your desired exit; staff arrange end-of-game pick-up time [ok]
  2.4s finding st-alerts  Elevator 1 still out since Dec. 11, 6:59 pm; no detour duration given [alert]
  2.4s finding st-gameday  Trains leave about 10, 20 and 45 minutes after the game [ok]
  2.4s crosscheck st-tacoma-dome  Tavily’s copy is missing the earlier quote. The page itself still has it. We read the page itself.
  3.1s finding st-tacoma-dome  Still shows both “Yes” and “Unknown” for stop SS07 [ok]
  3.1s crosscheck st-594  We read Tavily’s stored copy of the PDF. It has the earlier quote. We can’t read the PDF ourselves to compare.
  4.3s finding st-594  Every 30 minutes until 11:22 pm; last bus reaches Tacoma Dome 12:04 am [ok]
 10.3s done  (below)
 whistle: 6/6 live, 10.3 seconds
```
`done` (also saved in app/data/cases/whistle/last_read.json):
```json
{"changed": [],
 "headline": "Nothing changed: Elevator 1 is still out, and King Street still says accessible.",
 "clashes": [["st-king-street", "st-alerts", "Listing says accessible; alert says Elevator 1 out indefinitely."]],
 "note": "Ask escort staff to arrange end-of-game pick-up; trains leave 10, 20, 45 minutes after; bus 594 runs until 11:22 pm. Call Sound Transit about Elevator 1 detour.",
 "findings": [...]}
```
Time split: pages are done by about 4 s. The Opus judgement takes 5 to 8 s and is now the largest part. Other cases took 6 to 19 s. airport is the slowest because Sonnet needs about 12 s on the 1 Line PDF.

## Case-specific problems (I did not edit case files)

- **show, `oba-westlake-sun` and `oba-route7-sun`:** the URLs are OneBusAway API calls without `key=`. Both Tavily and a direct GET return 401, so these two sources always show the archived reading. Fix: add `&key=TEST` (or a real key) to the URLs, or treat them as saved data like the OSM row.
- **ferry, `sdot-signals`:** the URL is the ArcGIS layer description, not the query that produced `evidence/sdot-signals-route.json`. The live read honestly reports "Page no longer says whether audible walk signals exist" with `changed: true`. That is misleading, and it is now in ferry's last_read.json replay. Fix: use the query URL, or make the row saved data.
- **airport, `st-1line-pdf`:** Sonnet misreads the flattened 16-column table and claims "SeaTac 12:09 am". The guard keeps the archived (correct) 12:06 am / 12:45 am. No action needed; just be aware that live re-reads of that PDF are the confirmed earlier reading.
- **dimsum, `wl-tours` and `wl-tours-dates`:** Tavily's stored copy predates the Dec 12 cancellation, and the crosscheck now says so. In one run the page itself failed once; Claude then read the stale copy and wrongly said "changed". The retry, the shared fetch and the fresh Tavily read now cover this.

## For the lead to decide

1. **Fresh Tavily reads.** Tavily serves stored copies, which makes the "Tavily returned an older copy" moment possible. We read the page itself in that case. We could instead always ask Tavily for a fresh read (about 3 s more per page, same credits). That would remove the stale-copy story. I kept stored copies plus the crosscheck, and use a fresh read only as a fallback.
2. The `fetch` event now carries `cached`. The `crosscheck` event carries `stale`. The front end could label "Tavily's stored copy, older than the page" from these two fields. I did not touch app/web.
3. The fresh read appends `?atw=<minute>` (or `&atw=`) to the URL. It is harmless for every page tested, but it is a workaround: Tavily Extract has no documented "no cache" option.
