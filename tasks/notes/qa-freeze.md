FREEZE: yes

# QA freeze pass (Sat 2026-12-12, 04:05 to about 05:00)

Reviewer: QA agent. I edited nothing in the app. Scripts, logs and screenshots are in `tasks/_probe/qa5/`. `drive.mjs` and `chrome.sh` are copied from qa3, with the same replay guard. `mk8.mjs` builds the 8-trip sweep, `mkrest.mjs` builds the changed-notice, phone and comfort jobs, and `sheet.mjs` makes review sheets in Chrome (this Mac has no Pillow). Each run used its own fresh Chrome profile.

Budget: **1 live trip read** (whistle, from the story button in the 1440 walk) and **0 own-trip runs**. `budget-log.txt` has exactly one LIVE READ line. Every other read was a saved replay, and no `/api/plan` request was made.

Console: **94 jobs, all clean.** No console errors or warnings, no exceptions, no 4xx/5xx responses and no failed loads on any screen.

---

## Walk timings

### 1440 × 900, fresh profile, live read, real mouse clicks (`walk14-log.txt`, `w*.png`)

| Step | Machine time | Held for presenter | Screenshot |
|---|---|---|---|
| `/#/story` loads, "See if they can" ready | 0.1 s | 4.4 s | `w1-story-1s`, `w1-story-4s` |
| "See if they can" → read finished (headline, Disagree pair, tiles) | **about 8 to 9.5 s.** It was still reading page 7 of 7 at 7 s and finished by the 9 s frame. 6 pages were read live, 1 was saved, and 1 older copy was caught. | 9.4 s | `w2-read-01s` to `-09s`, `w2-read-done`, `-done-4s`, `-done-9s` |
| "Play the trip" → autoplay running | 0.8 s | | `w3-stage-00s` |
| Playback → ending card | **23.2 s**, including the 3.5 s "No one is responsible for the next 246 meters." beat | 3.8 s | `w3-stage-02s` to `-20s`, `w4-end-0s`, `w4-end` |
| "What if it takes 25 min?" → miss card | 0.0 s. The card fades in over about 1 s. | 4.0 s | `w4-whatif-0s`, `w4-whatif` |
| "Back to 10 min" → success card | 0.0 s | 1 s | `w4-back` |
| "Get the card" | 0.1 s | 1 s | `w5-card` |
| 简体中文 | 0.1 s | 1 s | `w5-card-zh` |
| العربية | 0.1 s | 1 s | `w5-card-ar` |
| "How it works" | instant | 1.5 s | `w6-how` |
| "The last word" (big button at y 472, no scrolling) | instant | | `w7-closing`, `w7-closing-3s` |
| **Total** | **about 34 s of machine time** | | **61.7 s with the holds** |

The live headline was "Elevator 1 at King Street is still out, yet the station listing says accessible." Above it: "Claude Opus 5.5 · same as our last reading, Dec 11, 10:25 pm".

Nothing in the walk looked wrong, late or broken. On the reading screen the map is 311 px tall and Play the trip sits at y 812 to 861, fully in view. The script and print buttons on the card are now translated in 简体中文 and العربية, and so is "分钟", so 206 is fixed. The mid-animation frames are listed under "Presenter should know".

### 1280 × 720, fresh profile, saved replay (`walk12-log.txt`, `v*.png`)

The timings match the 1440 walk: read 9.6 s, autoplay 1.0 s, playback 23.2 s, total 61.6 s. **Nothing is clipped, overlapping, hidden or pushed off screen** on any step. The page never scrolls sideways.
- The reading map is 271 px tall, and Play the trip sits at y 652 to 701.
- The ending card's three buttons and "The last word" fit on one row, and so does the miss card.
- The card page scrolls (expected). "Copy for a text message" wraps onto two lines inside its pill, which is fine.

---

## Must fix before the demo

None.

---

## Could fix if there is time

**C1. With comfort text at Largest, the Disagree quotes collapse to an empty “…”.**
- Where: `?comfort=text-xl,…#/trip/whistle` and `#/trip/airport` at 1440 × 900.
- Seen: both featured cards show only `“…”` where the quote should be. At normal text size the quotes show (`e14-*-read`, `e12-*-read`).
- Screenshots: `cf-whistle-read`, `cf-airport-read`.
- Owner: reading.css.
- Fix: under text-xl, raise the quote's line clamp to 3, or hide the quote line when it has no room.

**C2. Airport ending at 1280 × 720: the picture strip cuts both faces at the nose.**
- Where: `#/trip/airport/play?t=54&go=1` at 1280 × 720.
- Seen: the strip is 128 px tall with `object-position: 50% 17%`, so it shows eyes and hair but no mouths. At 1440 it is fine (`e14-airport-end`). This trip is not in the walk.
- Screenshot: `e12-airport-end`.
- Owner: app/web/art.css.
- Fix: `@media (max-height: 760px) { .st-end img[src*="airport/arrive"] { object-position: 50% 42%; } }`.

**C3. The ending's guess sentence uses a straight apostrophe**, as in "Sound Transit doesn't publish that number." Every other line uses curly quotes ("It’s", "we’ll"). It appears on the whistle ending in the walk and on every trip.
- Screenshot: `w4-end`.
- Owner: stage.js (`guessSentence`).
- Fix: use ’.

**C4. Live featured alert quote ends "…In effect: Dec.…"**, a period followed by an ellipsis.
- Where: 1440 live read.
- Screenshot: `w2-read-done-4s`.
- Owner: reading.js.
- Fix: cut at the last word boundary before "In effect", or strip a trailing period before adding "…".

**C5. Comfort all on, airport what-if: the miss card opens scrolled down.** The heading "You missed the 12:06 am train" is above the card's visible top, and the card starts at "by 34 min". The card is still usable.
- Screenshot: `cf-airport-whatif`.
- Owner: stage.js.
- Fix: set `scrollTop = 0` on the end card after swapping in the miss card.

---

## Presenter should know

1. **Fresh profile:** the "Bigger text, calmer motion, read aloud: set it up here" tip sits in the top bar of the story page (`w1-story-4s`). Press its × before the judges look. It is gone by the reading screen.
2. **The read takes 8 to 10 s.** Rows go from Waiting to Reading to Quote checked, and the headline, the Disagree pair and the three tiles appear together at the end. "Play the trip" only appears once the read is done, so talk over it.
3. **The verdict panel shows "Makes the last train · 10 min to spare" from minute 0.** The ending card is not a surprise reveal.
4. **During the 3.5 s "No one is responsible…" beat** the play button shows ▶ because playback is holding. Don't click it. Playback resumes by itself.
5. **The miss card is smaller than the success card and sits higher on screen.** "Back to 10 min" is about 120 px above where "What if it takes 25 min?" was, so move the mouse. After Back, Dad's map pill reads "At King Street Station" instead of "On the train", which is harmless.
6. **Play again on the miss card** now replays the 10 min success version and ends with the what-if button again, so 301 is fixed (`p301-replay-end`).
7. **Opening a `/play` URL directly, or reloading the stage, does not autoplay.** Press ▶. Only "Play the trip" from the reading screen autoplays.
8. **The card language sticks.** After the walk, every card in that tab opens in العربية until you pick English.
9. **My live read at 04:06 is now the saved copy.** Any saved-replay view says "Read at 4:06 am, Dec 12, 2026 · Saved copy". The demo's own live read replaces this in the presenter's tab. Use a fresh profile or private window, as before.
10. **How it works:** the small "N this session" numbers count since the server started, not since the browser opened (for example "39 this session"). Tavily searches shows "0 this session".
11. **"Changed today" notice.** It only appears when a live read finds changed pages, and it checks out at all three sizes (`ch14-*`, `ch12-*`, `ch39-*`, `chp*-play*`, `che*-end`).
    - On the stage it sits at the top of the verdict panel during playback. At 1280 it is compact, with "See what changed" at the top right. It is hidden on the ending card.
    - On a phone it is below the fold under the controls.
    - On the card page it is a full-width box above the phones, readable at all three sizes.
12. **Check the Sound Transit alert at 12:30** (judge-critique Q1). If Elevator 1 is back, the live read will say so, and the Disagree pair changes.

---

## Sweeps with nothing to file

- **All 8 trips, 1440 and 1280, saved replay** (sheets `x-e14-<trip>`, `x-e12-<trip>`, shots `e14-*` and `e12-*`). Covered: the reading screen after the read, the stage at the start, the stage at the "No one" stretch, the ending, and the what-if plus back on whistle, market, ferry, show, clinic and airport.
  - No clipped text, overlaps or sideways scroll.
  - The 1280 stage panel now always has a picture, about 122 px tall, with faces in frame, so 203 is fixed.
  - The "No one" pictures show the travelers whole, though they are still small (about 50 px).
  - The miss margins and fallback texts match qa-round7.
  - Clinic says "the Terrace stop" (306 fixed). Dimsum shows no what-if with default dials, which is by design.
  - Saved-replay headlines on the 7 non-whistle trips are the generic "What the pages tell us". This is known and does not affect the live walk.
- **Phone 390 × 844** (`x-phone-a`, `x-phone-b`, `m-*`): story, overview, reading, stage, ending, what-if and back, card and closing page. Everything fits with no sideways scroll, and the what-if card stacks its buttons cleanly.
- **Comfort all on at 1440** (`x-cf-a`, `x-cf-b`, `cf-*`): reading, stage, ending, what-if and card on whistle, airport and ferry. Nothing is unusable. The panels truncate behind "More", the ending hides its picture, and the reading map shrinks to a strip. C1 and C5 are the only oddities.
