# Care screens, round three

I changed the JS and CSS for comfort, takeaway and text plan. The shell and care-dev.html already call initComfort() with #shell-comfort present. No shell change is needed. I left the cases, stage and other owners’ files alone.

## QA answers

- **25 · Quotes.** Stretch evidence, disagreements and All sources now use the same case source records. Scene plates supply the source ID and treatment only. A repeated ID within a stretch gets one citation. A second verified passage in `quote2` has its own quotation marks. I checked the updated Tacoma Dome record for “Accessible: Yes” and “Accessible: Unknown” and checked Other things to check and the show plan for raw stop IDs. No station navigation appeared. A stale Expand/Collapse/Loading passage is suppressed, with the citation retained.
- **26 · Phone.** The card comes first in reading order. At 800 px and narrower, “Share and listen” is the only action row immediately beneath it. It starts closed and exposes the read, print, copy, send and script buttons, language picker and plan link. Translation status stays visible. The origin choices and script follow. Wider screens keep the open tools. Print still selects only the card or script.
- **27 and 29 · Words.** Care copy uses “travelers,” “curbs” and “meters.” Data field names and verbatim quotes stay intact. Every kind-none owner label reads “No one” on the plan, card, printout, spoken card and shared text, even with an older case label. The person walking can still be named separately.
- **3 and 28 · Time.** The plan shares the engine’s tripTime() with the stage. Arrival, each timed stretch and departure rows have local clock times with the elapsed minutes underneath when zeroClock is available. Whistle and encore use minutes after the named event. Preview paths remain outside the clock. The table puts a repeated initial time in the row header only, keeping the case’s destination or event beside it.
- **34 and 37 · Whistle sources.** The updated case now supplies the single 11:22 p.m. bus departure and a plain OpenStreetMap finding with “Not surveyed.” The plan uses those exact quotes and Pacific read times like “9:34 pm, Dec 11, 2026,” matching the shell. The stage overflow in item 2 belongs to the stage owner.

## Choices and limits

- For a passage over 240 characters, the short view uses sentence boundaries and matches words and numbers from the finding, favoring numbers and the earliest tie. This is a heuristic for locating the fact. “Show the whole quote” swaps in the untouched source string and allows collapsing again. Listening and printing use the visible version. None of the eight current cases needs truncation, so I tested this with an in-memory longer passage.
- A `?comfort=` query starts from standard settings so saved choices cannot affect a review. The last recognized size or motion token wins. Omitted motion follows the system. Dialog edits and Reset on a review URL stay in the current document, including across hash routes. Removing the query and reloading restores the saved preferences. The URL tokens `easy-taps` and `spacing` set the existing `easier-taps` and `dyslexia-spacing` classes. Other supported tokens include `text-lg`, `motion-full` and `read-aloud`.
- The hint sits next to the opener in the wrapping navigation. It is also the opener’s accessible description. Dismiss returns focus to Comfort settings. Opening settings also dismisses it. The first ordinary visit records `comfort:hint-seen` separately from preferences. Preview loads only record that flag on dismissal or opening settings. If local storage is disabled, dismissal lasts for this document. Reset does not bring the hint back.

## Checks from the project root

```sh
node --check app/web/a11y.js
node --check app/web/takeaway.js
node --check app/web/textplan.js
node --test app/web/engine.test.js
git diff --check -- app/web/a11y.js app/web/a11y.css app/web/takeaway.js app/web/takeaway.css app/web/textplan.js app/web/textplan.css
```

The syntax and whitespace checks passed, as did all 16 engine tests. A temporary in-memory Node harness used simulated DOM and storage with the actual modules, cases and engine. I checked all eight cards and 306 combinations of choices, switches and minimum/default/maximum numbers. The checks covered owner overrides, shared text, phone disclosure state, results, timed stretches, departure rows, midnight, source wording, quote expansion and collapse, hint dismissal, focus, URL flags and Reset isolation.

The single local server attempt failed at bind with “Operation not permitted.” I reviewed the prior QA images and reasoned through the layouts. I could not verify live browser rendering, console output, native speech, keyboard behavior or print pagination here.

## Browser review for the lead

Use the app preview on port 4174 or start it from the project root with

```sh
(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)
```

Open each link as a page load. Check 1440 × 900, 1280 × 720 and 390 × 844. Use a fresh browser profile for the first link.

1. [First visit and standard phone card](http://127.0.0.1:4174/#/trip/whistle/card) — dismiss the tip, check focus, reload, then save Large. Return here after using Reset in a review link. Large should remain saved and the tip should stay gone.
2. [Whistle card and script with all six review settings](http://127.0.0.1:4174/?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/whistle/card) — check the settings dot and dialog, then expand Share and listen on the phone. Test copy, language, the script shortcut and numeric answers. At 390 px the card has one flexible column, the call number can wrap below its label, and the dialog stacks the size choices and scrolls vertically.
3. [Whistle plan with all six settings](http://127.0.0.1:4174/?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/whistle/plan?pace=unhurried&detour=14) — check 51 min after the final whistle and a six-minute miss. Check both Tacoma quotes, bus time, curbs and read dates.
4. [Ferry plan with all six settings](http://127.0.0.1:4174/?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/ferry/plan) — check the 10:40 am and 11:25 am rows with 35 and 80 min underneath. On the phone the three columns have fixed proportions, wrapping text and reduced padding. Check the spoken order.
5. [Airport plan with all six settings](http://127.0.0.1:4174/?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/airport/plan) — check the midnight rollover to 12:06 am, 56 min after the start, and untimed previews.
6. [Show plan with Largest and High](http://127.0.0.1:4174/?comfort=text-xl,contrast-high#/trip/show/plan) — check Westlake evidence and the 11:46 pm last train.
7. [Standalone trip switcher with all six settings](http://127.0.0.1:4174/care-dev.html?comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/clinic/card) — try the longest origin checks and print both panels separately. At 1280 px with Largest, tools span the row above two phones. At 1440 px they have their own column. Switch to the plan and try market, dimsum and encore.
