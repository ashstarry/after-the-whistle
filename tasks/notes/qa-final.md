# QA final pass (Sat 2026-12-12, about 02:35)

- **0 blockers, 6 should fix, 11 polish.** No console errors, exceptions, failed requests or HTTP errors in any of 151 scripted screens.
- **Judge walk: 59.7 s** with presenter pauses (5 s story, 12 s read, 5 s ending), or about 38 s of machine time. The live read took 8.6 s and playback took 23.2 s.
- Regressions 101 to 139: 39 fixed. 107 and 121 have small leftovers, noted in the table.
- The new flat art is consistent and on topic, with no painted pictures left. The weak spot is cropping. In the "No one" picture the people are about 10 to 15 px tall and partly cut off. At 1280 × 720 the stage panel picture is either missing or a thin strip that cuts off faces.
- Presenter stumbles: "The last word" is a small text link after about 1,700 px of scrolling. After the Chinese switch, the card still shows English buttons.

Reviewer: QA agent. I edited nothing in the app. Scripts and screenshots are in `tasks/_probe/qa3/`: `drive.mjs` (headless Chrome with `--enable-gpu`, now with a stopwatch, real mouse taps, `tabTo`, and a budget guard that rewrites every `/read` to `?replay=1` unless the job says it is live), `chrome.sh`, `ends.mjs`, `mkstage.mjs`, `mkpages.mjs`, `mklang.mjs`, `crops.py` and `sheet.py`. Review sheets are `x-*.png` and logs are `*-log.txt`.

Budget: 1 live trip read (whistle, in the judge walk) and 1 free-text run, both logged in `budget-log.txt`. Every other read was a saved replay.

---

## A. Regression (101 to 139)

| # | Status | Evidence |
|---|---|---|
| 101 | fixed | Play the trip starts playback 0.8 s after the click (`w3-stage-start`, walk log). |
| 102 | fixed | The airport ending shows both summaries above the rail (`s14-airport-end`, `x-end14-3`). |
| 103 | fixed | At Largest text with high contrast, "Back to the reading" sits inside the panel (y 580 to 624, panel 120 to 638) (`t-103-airport-xlhc`). |
| 104 | fixed | Short No one segments get a "No one" caption. Keys stay stable on the slow clinic dials (`t-104-clinic-slow`, `s12-airport-gap`). |
| 105 | fixed | The button says "Get the card" (`w4-end`). |
| 106 | fixed | "To Tacoma when full" fits on one line. Show flags take two lines. The ferry ending pill reads "To Bainbridge" and is not clipped (`w3-stage-start`, `s14-show-t0`). |
| 107 | fixed | The gap camera shows the whole striped stretch and the banner clears the counter. The airport garage still draws as 3D rings, which is minor (`w3-stage-06s`, `t-107-airport-gap-hold`). |
| 108 | fixed | The first Tab on the stage lands on Play/Pause (`keys-log.txt`). |
| 109 | fixed | Missed endings label the marker "You and Juniper" and "Dad and me". No boat or platform state remains (`m109-ferry`). |
| 110 | fixed | The ending announcement has single periods (`text-log.txt`). |
| 111 | fixed | Only one note is left: "Older copy caught · Tavily's copy was older. We read the page itself." (`w2-read-done-4s`). |
| 112 | fixed | The headline sits above two side-by-side cards (alert vs "Accessible: Yes"), both in view (`w2-read-done-4s`). |
| 113 | fixed | The reading tiles and map tags use the body face. The stage tiles still use mono, see 215. |
| 114 | fixed | There is one "246 m · No one" tag, and the cluster says "2 pages here". |
| 115 | fixed | On the phone the sticky footer is a slim strip (`m-read`). |
| 116 | fixed | It takes 5 Tabs to reach the whistle card: field, button, alerts, check, card (`keys-log.txt`). |
| 117 | fixed | The trip field and button are in the intro, above the fold at 1280 × 720 (`o12-overview`). |
| 118 | fixed | "See if they can" is ready 0.1 s after load (walk log). |
| 119 | fixed | The free-text result has no link markup and no backslash escapes (`any-log.txt`, `a2-result-top`). |
| 120 | fixed | No phone rows are empty. |
| 121 | fixed | No "towards", no dotted phone numbers, no "stored copy". The step timer "10 s" is still in mono (`a1-run-10s`). |
| 122 | fixed | The sources are the museum's own visit and accessibility pages. No blog. |
| 123 | fixed | The ferry plan says 625 m everywhere. |
| 124 | fixed | "11:25 am boat" and "Check the December 9 alert about elevator 2." are on separate lines. |
| 125 | fixed | No "N", "10:40 2" or rows of clock times in the plans. |
| 126 | fixed | No vessel names in the ferry case or on any screen. |
| 127 | fixed | Card step 3 is clear and covers 3rd and James. |
| 128 | fixed | Ferry miss: "24 min late… next boat to Bainbridge leaves at 11:25 am." |
| 129 | fixed | The line dial is gone. The dimsum miss is driven by the streetcar wait. |
| 130 | fixed | "Trains to Tacoma leave about 10, 20 and 45 minutes after the game." |
| 131 | fixed | "Accessibility still listed as both yes and unknown for the same train stop." |
| 132 | fixed | No "book Prospect ahead" in the case. The saved headline reads "What the pages tell us". |
| 133 | fixed | No "tonight" or "evening" in whistle. |
| 134 | fixed | "9:15 am / 0 min after leaving Capitol Hill Station". |
| 135 | fixed | The map tag says "Stroke Clinic, floor 5 / 908 Jefferson St" (`t-104-clinic-slow`). |
| 136 | fixed | "We reach the viewing window at Pier 59 in 39 minutes." |
| 137 | fixed | "Ask Sound Transit Security if the bridge and elevator to Bay 2 are open." |
| 138 | fixed | The encore booking rule shows as a normal plate (`x-panel14-1`). |
| 139 | fixed | The hotel step cites the Mayflower Park Hotel. Steps 4 and 5 have different quotes. |

Round 5 (accessibility only): nothing regressed visually on the reading screen, stage, card, plan or comfort dialog (`r14-ferry-done`, `r12-whistle-done`, `r14-show-xl`, `comfort14-dialog`, `comfort12-dialog-xl`). "Read it to me", "Read the script" and "Listen to the plan" switch to "Stop reading" with `aria-pressed=true`. A second press, switching readers or Escape stops speech and restores the label (`read-log.txt`, `keys2-log.txt`).

---

## B. New findings

### Should fix

**201. In the "No one" picture the people are tiny and partly cut off.**
- Where: stage at the gap on every trip, at both sizes, for example `/#/trip/whistle/play?t=21`.
- What I saw: whistle, market, ferry and airport `gap.jpg` put the travelers in the bottom quarter of a wide landscape. The panel's centered crop cuts off the wheelchair, stroller or guide dog at the bottom edge. At 1280 the people are about 10 px tall, so the back of the room sees an empty street during the core beat. The market stroller is cut down to two heads. The ferry guide dog is cut at the shoulders.
- Screenshots: `x-panel14-0`, `x-panel14-1`, `s12-whistle-gap`, `w3-stage-06s`.
- Owner: stage.css, and the art owner.
- Fix: `.st-art img[src$="/gap.jpg"] { object-position: 50% 88%; }` stops the cut. A tighter re-crop of the four gap pictures around the people makes them readable.

**202. Faces and mobility aids are cropped in the 1440 stage panel.**
- Where: ferry `/#/trip/ferry/play?t=0` at 1440 × 900, and others.
- What I saw: Walter's face is cut off at the top. Only his beard and phone show at the start of the ferry trip. The card header cuts his cap. On encore at the start the walker is hidden. The tops of heads are cut in whistle-late, market-t0, dimsum-late and clinic-late, though the faces still show.
- Screenshots: `x-panel14-1` (ferry-t0), `x-cardhero-p14`.
- Owner: stage.css (and takeaway.css for the card header).
- Fix: per-picture focal points. For example, `.st-art img[src*="/ferry/hero"] { object-position: 50% 0; }`. Better, add a `focus` value per scene in case.json and have stage.js set `objectPosition`.

**203. At 1280 × 720 (the projector size) the panel picture is missing or a thin strip that cuts off faces.**
- Where: the stage on all trips at 1280 × 720.
- What I saw: 12 of 24 scenes I checked have no picture at all (ferry start and gap, every clinic scene, airport start and gap, whistle late, show gap and late, dimsum late). The rest are 72 to 108 px strips with faces cut in half: show at the start (eyes gone), encore at the start, market at the start, ferry late. Moving between scenes, pictures appear and vanish.
- Screenshots: `x-panel12-0` to `x-panel12-3`, `s12-log.txt` (art sizes such as `356x0`).
- Owner: stage.css / stage.js.
- Fix: pick one rule. Hide the picture whenever it would be under about 120 px, and otherwise give it a fixed 120 px with a top-weighted `object-position` (around `50% 25%`).

**204. Faces are cut off on the ending card.**
- Where: airport `/#/trip/airport/play?t=54&go=1` at 1280 × 720. Also comfort all-on at 1440 (airport) and 1280 (whistle).
- What I saw: the hotel staff member's eyes are above the crop, so only his mouth and chin show. With comfort all on, the ending picture shrinks to a band of about 40 px showing only mouths.
- Screenshots: `x-end12-3`, `x-comfort`.
- Owner: stage.css.
- Fix: give `airport/arrive.jpg` an `object-position` of `50% 20%`, and hide `.st-finale` when its height falls under 100 px.

**205. "The last word" is hard to find.**
- Where: `#/sources` at 1440 × 900.
- What I saw: it is a small underlined text link at the very bottom of a 2,696 px page, after the eight trip disclosures. The presenter has to scroll about 1,700 px to reach it.
- Screenshots: `x-how-bottom`, `how14-full`.
- Owner: main.js / shell.css.
- Fix: style it as a large button (`btn btn-lg`), and also add it next to "Get the card" on the card page or under the six steps.

**206. The translated card still shows English buttons and one English line.**
- Where: `/#/trip/whistle/card` and `/#/trip/ferry/card` in zh-Hans, ar and es.
- What I saw: inside the translated phone panel, "Read the script" and "Print the script" stay in English, and so does "min" in "2–25 min". On ferry, the extra help line "Call or text Sound Transit Security at 206-398-5268." stays English in every language. In Arabic it is also left-aligned under right-to-left text. Everything else translates cleanly, the right-to-left layout is correct, and nothing overflows. The right-hand controls (Read it to me, Print, How do you get to the station?) stay in English, which is acceptable as app chrome. The judges see this during the walk.
- Screenshots: `w5-card-zh`, `l14-whistle-ar`, `l12-ferry-ar-full`, `lang-log.txt`.
- Owner: takeaway.js (labels for the script buttons and the unit), plus the ferry case.json/translate for the help line.
- Fix: add `readScript`, `printScript` and `minutes` to the translated labels. Translate the secondary help line, or wrap it in `dir="auto"`.

### Polish

**207. The comfort tip stays up during the first walk.** "Bigger text, calmer motion…" sits in the top bar on every screen of the walk in a fresh browser (`w1-story` to `w7-closing`). Owner: a11y.js. Fix: hide it after the first route change. Presenter: press its × once before the demo.

**208. The card language carries over to other trips.** After the walk switches to Chinese, every card opened later in that tab is Chinese (`x-cardhero-p14`). Owner: takeaway.js. Fix: keep it if intended, but warn the presenter, or reset to English per trip.

**209. Keyboard: "Get the card" is 8 Tabs away at the ending.** Focus stays on the rail, then passes More guesses, the dials, the map and attribution (`keys2-log.txt`). Owner: stage.js. Fix: move focus to the ending card's heading when it appears.

**210. More guesses pauses playback, and closing it leaves the trip paused with no cue** (`keys2-log.txt`). A presenter who opens it mid-play stops the show. Owner: stage.js. Fix: resume on close if it was playing.

**211. Clinic's gap beat fires on the wrong stretch.** The 3.5 s beat fires on the 41 m transfer at minute 0, not on the 259 m walk the overview advertises (`ends.json`). Owner: stage.js (hold on the longest unowned leg) or clinic case.json.

**212. Layout problems at 1280 × 720 with all comfort settings on.** The Follow chip covers the traveler pill ("…uniper"). The curb legend is cut at the right. The ending's "Get the card" is hidden behind More (`c-stage12-ferry`, `x-comfort`). Owner: stage.css.

**213. The whistle alert time is written two ways.** The alert row says "Dec. 11, 6:59 pm" and the featured card says "Fri 6:59 pm" (`w2-read-done-4s`). Owner: whistle case.json finding / reading.js.

**214. Airport "Take the south elevator up" reuses `gap.jpg`.** That picture is a walkway with a suitcase, not an elevator (`x-panel14-3`). Owner: airport case.json (`scene.art`).

**215. Stage fact tiles still use mono digits with spaced units** ("54  m", "4 min"). The reading tiles use the body face (`x-panel14-0`). Owner: stage.css.

**216. The free-text result uses straight apostrophes** ("It's open Sunday", "Sound Transit's") (`any-log.txt`). Owner: anywhere.js or the server's plan cleaning.

**217. The reading screen's watch bar is half below the fold at 1440 × 900.** "Keep watching… / Check now" is cut at the bottom edge (`w2-read-done-12s`). Owner: reading.css.

Sweeps with nothing to file:
- Phone at 390 × 844: overview, reading, stage and card fit with no horizontal scroll (`x-phone`). The story at Largest text puts the button below the fold, which is expected.
- Comfort all on: the stage and card stay usable at 1440 (`c-stage14-t21`, `c-card14`).
- 1440 × 790 (a real browser window with toolbars): story, reading, stage and ending all fit (`x-790`).
- Story page at all sizes: both people are visible, the headline is readable, nothing overlaps (`w1-story-5s`, `p12-story`, `p14-story-xl`, `p12-story-xl`, `m-story`).
- Closing page at all sizes: `/#/closing` and `?trip=market` lay out cleanly at 1440, 1280 and 390, and at Largest text with high contrast. The selected trip leads with a ringed portrait. All 8 portraits link to their trips. It is reachable from the bottom of How it works (`w7-closing-3s`, `p14-closing-market`, `p12-closing-xl-full`, `m-closing`).
- Ending cards (success and miss) for all 8 trips at 1440 are clean apart from 204 (`x-end14-0` to `x-end14-3`).

---

## C. Judge walk (whistle, 1440 × 900, real mouse clicks, stopwatch in `walk-log.txt`)

| Step | Seconds | Screenshot | Notes |
|---|---|---|---|
| Story loads, button ready | 0.1 | `w1-story` | The lines fade in over about 5 s. I held 5.4 s for the presenter. |
| "See if they can" to read finished | **8.6** | `w2-read-02s`, `w2-read-done` | Live read: 6 pages live, 1 saved. The finding tiles count up for about 1 s. Strong moment. I held 12.4 s. |
| "Play the trip" to playback starts | **0.8** | `w3-stage-start` | No dead second. |
| Playback to ending card | **23.2** | `w3-stage-03s` to `w3-stage-19s`, `w4-end` | Includes the 3.5 s "No one is responsible for the next 246 meters." beat. The gap picture shows no visible people (201). I held 4.9 s. |
| "Get the card" | 0.1 | `w5-card` | |
| Switch to 简体中文 | 0.1 to 0.3 | `w5-card-zh` | Served from cache. English buttons remain (206). |
| How it works | instant | `w6-how` | |
| The last word | 0.5, with a long scroll | `w7-closing-3s` | The link sits about 1,700 px down the page (205). |
| **Total** | **59.7** | | About 38 s is machine time. The rest is presenter pauses. |

Where a presenter would stumble:
1. Finding "The last word": press End or scroll to the bottom of How it works.
2. The Chinese card keeps "Read the script" and "Print the script" in English.
3. The comfort tip pill on a fresh browser: dismiss it beforehand.
4. Clicking More guesses during playback pauses the trip.
5. After the walk, other trips' cards open in Chinese.
