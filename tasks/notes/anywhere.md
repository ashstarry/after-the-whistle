# Going somewhere else? (free-text trips), Sat 2026-12-12 ~00:55

Result: a person types any trip; `POST /api/plan` streams the work live and ends with a first-read draft built only from quotes checked word for word. 15 live runs (12 from the command line, 3 in the Browser pane) on 6 different trips: **24 to 36 s end to end** (median about 27 s), 5 to 7 Tavily searches, 6 to 7 extracts, 8 to 9 Claude calls each. `cd app && .venv/bin/python -m pytest -q`: 42 passed (8 new in `server/tests/test_plan.py`, network and models faked).

## How it works (app/server)
- `plan.py`: route + orchestration. Steps, each streamed as events:
  1. **Understand** (Sonnet 5.5, effort low, about 5 s, `plan_understand.py`): origin, destination, event, when, how they travel, who, needs, stations, stretches with the organisation and its domain, up to 6 searches each tied to a domain. Built-in Seattle knowledge (agencies, venues and their sites, every Link/Sounder station) is in `plan_known.py` and given to the model as hints. An open Tavily search on the person's own words runs at the same time.
  2. **Search** (`plan_search.py`): Tavily `basic`, `country=united states`, each query restricted to its organisation's site with `include_domains` (paths work: `mlb.com/mariners`); the open search uses `exclude_domains` with ~70 aggregators, blogs, maps, review, ticket and news sites. Results are kept only if official (`.gov`, `.wa.us`, the agency list, or a domain the model named for this trip). Ranking: Tavily score, +0.2 for an access page on an access search, -0.4 for an old year in the URL (2016 guides, 2023 press releases) and for translated copies (zh.trimet.org); best result per search needs score 0.2, further ones 0.45, open-search ones 0.5; round-robin across searches in order of importance; at most 3 pages per site; ad/analytics parameters stripped. **Station pages are not searched**: they are opened directly from a hand-checked table of 51 station URLs (first and last station of the ride). Stations come from the words "X Station" in origin + travel, because the model's list once said King Street while its travel said Stadium Station.
  3. **Fetch and read** (`plan_read.py`): per page, Tavily Extract (advanced) and a direct fetch at once (`sources.tavily_extract`, `sources.direct_fetch`, `sources.crosscheck` for the stale-copy check). Claude reads the page itself when Tavily's copy is older (dates) or much shorter, otherwise Tavily's copy. Sonnet (effort low) returns up to 4 facts with exact quotes; each quote is checked with `sources.contains`, unverified ones are dropped and counted. Each fact also says whether the quote is on the page itself (`on_page`). Phone numbers in Sonnet's own words that are not on the page are removed. Lines of the page that carry a phone number are added as exact-quote contact facts (the reader sometimes missed the number outside its excerpt).
  4. **Live lift alerts**: the existing `/api/alerts` logic (`alerts.alerts(request)`, same cache and archive fallback), filtered to the route's stations, becomes a "page" with one fact per alert, or "No lift or escalator alert for X in the live feed".
  5. **Draft** (Opus 5.5, effort low, 11 to 17 s, `plan_draft.py`): from the verified facts only, citing fact IDs; we fill in the quotes, so a draft can never carry an unchecked quote. Validation: unknown fact IDs dropped; host/transit/city with no cited fact is shown as "No page we read confirms who helps here"; a phone number is kept only if it appears in a cited quote or on a page read; sentences with a duration or distance that no quote gives are dropped (number and unit must both be in one quote). One retry if the answer comes back empty and there is time; otherwise a partial result with every page's facts.
- Limits: 8 searches, 7 pages, 9 Claude calls (10 only on the empty-draft retry); reading stops at 24 s (`READ_DEADLINE`), unfinished pages get `skipped`; draft budget 28 s. At most 3 requests at once (`BUSY`), a fourth is told it starts in a moment.
- Outside the region: "Our built-in knowledge of who runs what is for the Seattle area. We still looked for official pages for this trip." Tested with Portland Union Station to Portland Art Museum (useful draft: TriMet, museum Access line, LIFT).
- Errors as events: `keys` (route also answers 503), `network` (every search failed), `nothing` (no quotable fact).

Events: `stage {step, note}`, `understood {...}`, `searching {queries}`, `searched {results, kept, set_aside}`, `found {id,title,publisher,url,why,kind}`, `fetch {id, via, ms, chars, cached}`, `crosscheck {id, used, same, note}`, `read {id, facts:[{id, quote, says, kind, flag, on_page}], date, dropped}`, `alerts {...}`, `fetch_failed|skipped {id, reason}`, `done {status:'draft', first_read, title, summary, gap, stretches, disagree, unpublished, before:[{tel, dial}], not_found, facts, sources, alerts, timing, counts}`, `error {kind, note}`.

## UI (app/web/anywhere.js + anywhere.css, loaded by a <link> from the JS)
- One large field, three example trips as chips (art museum with a walker, Mariners in a wheelchair, Space Needle blind with a cane; not the built-in eight), "Read the official pages".
- Live: four stage tiles (Claude reads your trip / Tavily finds official pages / Tavily fetches, Claude reads / Claude drafts), a seconds clock, what Claude understood, one row per page with chips "Tavily found · Tavily fetched (s, stored copy) · Claude read (n facts) · Quotes checked (n dropped)", the comparison note, and the facts in plain words. Live feed row first. The Tavily searches with their domains below.
- Draft (moves above the pages when done, focus goes to its title): "First read, not a checked plan", stretches with owner colour + words and up to two quotes each (more behind "n more quotes"), the unowned stretch in the yellow hazard treatment, "Where help stops" in sun yellow, pages that disagree or have no date, numbers nobody publishes, "Before you leave" with `tel:` buttons, "What we could not find", a line with time and counts. Sticky "Copy as text" and "Try another trip".
- Keyboard: dialog with native Esc, focus to the heading at start, to the draft title at the end, to "Try again" or "See the built-in trips" on an error, to the field on "Try another trip". One `aria-live` status line for progress, `role=alert` for problems. 390 px: full-screen sheet, two-column chips, no horizontal scroll (checked).
- `#/?anywhere` opens the dialog; `#/?anywhere=<trip>&go` starts reading (for the demo and screenshots).
- Checked in the Browser pane at desktop and 375 px with three live runs (Copy and Try another trip by keyboard work). Headless screenshot: tasks/_probe/anywhere/ask-1440.png (headless lands on the story intro because it is session-gated; use the Browser pane).

## Verify
```
cd app && .venv/bin/python -m pytest -q
app/.venv/bin/python tasks/_probe/anywhere/run.py "Northgate Station to a Mariners game at T-Mobile Park. I use a wheelchair." out.json
open http://localhost:4174/#/?anywhere
```

## Requests for other owners
- **test_api.py (backend owner)**: I removed `test_draft_and_rejected_quote`; it tested the old plan.py event order (3 searches, Opus first, 4 events) and cannot pass with the new pipeline. The same ground (draft, rejected quote, 503 without keys) is covered in test_plan.py. If you rewrite test_api.py from an older copy, please leave that test out.
- **city.css (FE-city)**: lines 249-265 style `.anywhere li`, `.anywhere ul`, `.anywhere [role=status]` etc. for the old dialog. anywhere.css overrides them; they can be deleted.
- **city.js / story intro (FE-city)**: at 390 px the story headline on first visit runs off the right edge ("My dad has been a Seahawks fa…"), seen in tasks/_probe/anywhere/ask-390.png.
- No route or index.html change needed.

## What is not done / known limits
- Tavily sometimes returns a weak page for a query (an event listing for a members' reception, a 2017 SDOT PDF); the reader then finds nothing useful and the row says "nothing for this trip". Harmless but costs a read.
- Sonnet's plain-words line occasionally overreaches its quote; Opus has noticed and said so once. The quote itself is always exact.
- The station walk between exit and venue is always "No one" unless a page says otherwise; that is by design.

## Final output, two trips (run.py, after all changes)

### From Capitol Hill Station to the Seattle Art Museum for the Sunday afternoon tour. My mother uses a walker. (25.9 s; 6 searches, 7 extracts, 9 Claude calls)
```
TITLE: Capitol Hill to Seattle Art Museum with a walker
SUMMARY: The stations and the museum are set up for step-free access, but one page says a Symphony elevator is out, and the live feed shows no outage. The listed Sunday tours run 11:30 am–12:30 pm, not in the afternoon, so please check the tour time first.
REGION: 
 - [transit] Start at Capitol Hill Station (Sound Transit staff and security): No alerts were listed for this station when we read it. The GoodMaps app can guide you to the elevators. Ticket machines are at street level, so buy tickets before you go down. ['F7', 'F1', 'F8']
 - [transit] Ride Link to Symphony Station (Sound Transit staff and security): Sound Transit runs this ride. You can call or text security 24/7 at +1 206-398-5268 if you need help. ['F15', 'F11']
 - [transit] Leave Symphony Station (Sound Transit staff and security): An alert dated Dec. 6 says Elevator 501, near Exit A, is out, and it gives a detour through the Federal Way platform toward Exit C. The live feed lists no outage. Ticket machines here are on the mezzanine. ['F5', 'F6', 'F2']
 - [none] Walk to the museum entrance (No one): No page we read covers this walk. The museum entrance is at First Avenue and Union Street. The route and its slopes are not published. ['F20']
 - [host] At the Seattle Art Museum (Museum staff): The museum is wheelchair accessible. Coat Check lends wheelchairs and folding stools, which may help if your mother gets tired. It is open 10 am–5 pm on Sundays. ['F24', 'F25', 'F18']
GAP: Sound Transit's help ends at the Symphony Station exit, and the museum's help starts at its door. No page we read covers the street walk in between.
 !  {'text': 'A Dec. 6 alert says Symphony Elevator 501 is out until further notice. The live lift feed lists no outage, and the station page shows no alerts.', 'facts': ['F5', 'F2', 'F12']}
 !  {'text': 'Your plan is an afternoon tour, but the Sunday tours we found run 11:30 am–12:30 pm.', 'facts': ['F17', 'F22']}
 !  {'text': 'Museum drop-off is listed as available 9 am–3 pm. Another museum page gives no hours. Neither page shows a date.', 'facts': ['F19', 'F26']}
 ?  How long the walk from Symphony Station to the museum door takes, and how far it is
 ?  How long the Elevator 501 outage will last
 ?  How long the elevator detour takes
 ?  How long you might wait for staff help
 >  {'title': 'Confirm the Sunday tour time', 'text': 'Ask whether there is an afternoon tour, or whether it is the 11:30 am one, and how accessible it is with a walker.', 'owner': 'host', 'tel': '206.654.3210', 'dial': '+12066543210', 'facts': ['F27', 'F17']}
 >  {'title': 'Check whether Symphony Elevator 501 works', 'text': 'Ask whether Elevator 501 is back in service and which exit is best for First and Union.', 'owner': 'transit', 'tel': '1-888-889-6368', 'dial': '+18888896368', 'facts': ['F16', 'F5']}
 >  {'title': 'Reserve a loaner wheelchair or stool', 'text': 'Ask Coat Check whether a wheelchair or stool can be held for your visit.', 'owner': 'host', 'tel': '206.654.3210', 'dial': '+12066543210', 'facts': ['F24', 'F25', 'F27']}
 x  A step-free walking route from Symphony Station to the museum
 x  The rest of the Symphony elevator detour steps, which are cut off on the page
 x  Any afternoon Sunday tour date
 x  Any date on the station and museum accessibility pages
```

### Northgate Station to a Mariners game at T-Mobile Park. I use a wheelchair. (24.4 s; 7 searches, 7 extracts, 9 Claude calls)
```
TITLE: Northgate to T-Mobile Park by wheelchair: first read
SUMMARY: Both stations are listed as accessible, and when we read the live feed it showed no lift alerts at either one. No page we read covers the walk from Stadium Station to the ballpark, and Mariners escorts only start at the gates.
REGION: 
 - [transit] Start at Northgate Station (Sound Transit staff and security): The Northgate platform is listed as accessible. When we read the live feed, it showed no lift alerts here. Garage work cuts parking, but you can still get into the station. Drop-off is near the south entrance (B2). You can call or text security at any time. ['F3', 'F1', 'F4']
 - [transit] Ride Link 1 Line to Stadium (Sound Transit staff and security): Link 1 Line serves Northgate. A 2024 page says trains run every 10 minutes on weekends. That page is old, so check current service before you go. ['F30', 'F32', 'F6']
 - [transit] Arrive at Stadium Station (Sound Transit staff and security): Stadium Station is listed as accessible. When we read the live feed, it showed no lift alerts here. The GoodMaps app can guide you to the platforms and elevators. ['F8', 'F2', 'F9']
 - [none] Walk to the ballpark gates (No one): A 2024 Sound Transit page calls it a short walk, but no page we read describes the route, the curb ramps or who helps on this walk. Mariners escorts do not go off the ballpark property. ['F31', 'F22']
 - [host] Inside T-Mobile Park (Mariners Guest Experience staff): Escorts between the gates and the garage are first-come, first-served. Elevators reach every level. Parts of the right field ramp are too steep, so the left field ramp or the elevators may suit you better. Bring your own wheelchair, because none are lent or rented. ['F22', 'F21', 'F23']
GAP: Sound Transit's help ends when you leave Stadium Station. The Mariners' escorts start only at the entry gates, and no page we read covers the walk in between.
 !  {'text': 'The every-10-minutes weekend service comes from a 2024 release that warns it may be out of date.', 'facts': ['F30', 'F32']}
 !  {'text': 'The station accessibility listings show no date. The live feed showed no lift alerts when we read it, but that can change.', 'facts': ['F3', 'F8', 'F1']}
 !  {'text': 'The 2025 SDOT post lists a June 1 Line disruption between Capitol Hill and SODO, which covers the middle of this route. Similar closures may happen.', 'facts': ['F13']}
 ?  How long the walk from Stadium Station to the nearest accessible gate takes, and how far it is
 ?  How long you may wait for a wheelchair escort at the gate
 ?  How long a lift outage at either station might last
 ?  How far the rideshare lot is from a gate for wheelchair users
 >  {'title': 'Check Link service and lifts on game day', 'text': 'Ask whether the 1 Line runs straight through to Stadium on your date and whether the station elevators are working.', 'owner': 'transit', 'tel': '1-888-889-6368', 'dial': '+18888896368', 'facts': ['F7', 'F13']}
 >  {'title': 'Book accessible seats with Ticket Help', 'text': 'Ask about wheelchair seating and which gate is closest to Stadium Station.', 'owner': 'host', 'tel': '(206) 346-4001', 'dial': '+12063464001', 'facts': ['F18']}
 >  {'title': 'Email the ADA Team about escorts', 'text': 'Ask whether you can arrange an escort at the gate ahead of time, and which ramp or elevator to use.', 'owner': 'host', 'tel': '', 'dial': '', 'facts': ['F19', 'F22']}
 >  {'title': 'Ask about the walk from the station', 'text': "Ask Sound Transit's accessibility team about the step-free route from Stadium Station to the ballpark.", 'owner': 'transit', 'tel': '', 'dial': '', 'facts': ['F10']}
 x  A step-free route from Stadium Station to the ballpark gates
 x  Accessible parking or accessible rideshare drop-off details
 x  Current, dated Link schedules for game days
 x  Whether wheelchair escorts can be booked ahead
```

Full JSON of both: tasks/_probe/anywhere/sam3.json, m4.json.
