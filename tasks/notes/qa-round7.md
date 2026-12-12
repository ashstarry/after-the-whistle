# QA round 7: regression check of the last round (Sat 2026-12-12, about 03:45)

- **0 blockers, 2 should fix, 4 polish.** No console errors, exceptions, failed requests or HTTP errors in any of the roughly 60 scripted jobs.
- The what-if works on all six default trips that have it. The sentence, button, miss card, "Back to", rail, dial, clock and focus all behave correctly. Nothing overflows the card at 1440 × 900, 1280 × 720, 390 × 844 or at Largest text. Encore shows nothing new. Dim Sum shows the what-if only when the streetcar is on.
- The reading screen, How it works, the closing page, the six-step card in English and 简体中文, and the text plan are all fine. Budget: 0 live reads, 0 own-trip runs, no `/api/plan` request (no `budget-log.txt` was written).

Reviewer: QA agent. I edited nothing in the app. Scripts and screenshots are in `tasks/_probe/qa4/`. `drive.mjs` is copied from qa3 and includes the replay guard. The job generators are `mkwhatif.mjs`, `mkpages.mjs`, `mkcard.mjs` and `mkkeys.mjs`, and the sheet tool is `sheet4.py`. The logs are `w14-log.txt`, `sizes-log.txt`, `pages-log.txt`, `card-log.txt` and `keys-log.txt`. The review sheets are `x-*.png`.

---

## What passed

1. **What-if ending card** (`w14-*`, `w12-*`, `w39-*`, `x14-*`, `x12-*`, sheets `x-w14-1/2`, `x-w12`, `x-w39`, `x-x12`)
   - The sentences read naturally and name the right dial. Whistle uses detour with staff, 10 → 25 min. Market uses the garage elevator, 4 → 20. Ferry uses booth to boat, 15 → 45. Show uses the rest of the show, 50 → 90. Clinic uses Terrace to desk, 16 → 45. Airport uses the chair wait, 25 → 60.
   - Every miss margin matches the arithmetic: whistle 5 min, market 10, ferry 24, show 37, clinic 21 and airport 34. In each case the clock, the dial and the rail bar move to match, and "Back to X" restores all three exactly.
   - Each miss card shows its trip's fallback text, such as bus 594, the 2:30 pm dive, the 11:25 am boat, bus 7, calling the clinic, or SP Plus and bus 597.
   - The panel never scrolls internally and nothing sticks out of the card. The page has no sideways scroll at any size. At 1280 × 720 the four actions fit on 1 row plus a second row with the what-if.
   - Keyboard (`keys-log.txt`, `kb-whatif-focus`, `kb-back-focus`): Tab order from the heading is Get the card, then Play again, then What if. Enter keeps focus on the replacement button in both directions. Toggling 4 times in a row ends in the right state (`kb-ferry-toggles`).
   - Encore has no sentence and no button. Dim Sum with default dials (streetcar off) has neither, which is by design. With `streetcar=true` it shows "What if it takes 25 min?" and a miss of 9 min late (`w14ds-dimsum-*`).
2. **Reading screen in saved-replay mode** (`r14-*`, `r12-*`)
   - On whistle, ferry and market, the Disagree cards show both quotation marks and a single-line ellipsis, with no overflow.
   - The watch bar is fully visible at both sizes: bottom at 878 of 900 and 710 of 720. Play the trip is in view.
   - No headline starts with "Nothing changed". Ferry: "The 10:40 am Sunday sailing still stands; arrive 20 minutes early."
   - Untestable under the no-live rule: the Opus line above the headline, "✓ Quote checked" and "word for word on <domain>". The code shows these only for fresh, non-archived reads (`reading.js:684`, `quoteChecked`). Replay correctly shows "Saved copy" everywhere plus "Showing the saved copy of all N pages."
3. **How it works** (`h14-sources`, `h12-sources`, `h14-sources-counters`): step 1 reads "…when you type your own trip. The eight trips keep the list we chose." The heading says "Today", the nine totals are big and the "N this session" line is small. The values match `/api/stats`. "The last word" is a large button right under the steps, at y 442.
   - **Closing page** (`c14-closing-bottom`, `c14-owntrip`, `c39-owntrip`): the three buttons are See all trips, How it works and Try your own trip, and they wrap cleanly at 390. Try your own trip goes to `#/?anywhere` and opens the dialog with the textarea empty and focused. No request was made.
4. **Card page** (`k14-whistle-full`, `k14-whistle-zh-full`, `x-k39`, `k12-whistle-copy`)
   - The button now reads "Copy for a text message". Its selection includes step 6 with bus 594 (761 characters).
   - The whistle card has 6 steps in English and in Chinese, and the phone mock-up grows cleanly at 1440 and 390.
   - Chinese spacing is consistent on whistle, ferry and airport. There are 21, 32 and 48 Han–Latin boundaries, and every one has a single space. There are no double spaces and no spaces before Chinese punctuation (`k14-ferry-zh`, `k14-airport-zh`).
5. **Text plan** (`plan-fresh`, `plan-afterread`): 17 `time` elements in both a fresh tab and a tab after reading. Every element has a datetime and shows a "Read 9:34 pm, Dec 11, 2026" style time. There is no "Invalid Date", NaN or empty time anywhere.
6. **Console and network:** every job ended "clean" (no error or warn messages, exceptions, 4xx/5xx or failed loads).

---

## Findings

### 301. Should fix: Play again after a what-if leaves no way back to the success ending
- **Where:** `#/trip/whistle/play?t=44&go=1` at 1440 × 900. It is the same on every trip.
- **Seen:** press "What if it takes 25 min?", then Play again. The trip replays with the detour at 25 min and ends on "Misses the last train · by 5 min" with **no "Back to 10 min" button** (`kb-replay-end`, `keys-log.txt`). The only way back is to drag the dial in the rail or reload. A presenter who replays after the what-if will be stuck on the miss in front of the judges.
- **Owner:** `stage.js`.
- **Smallest fix:** keep the comparison `{dial, previous}` through a replay so the replay's miss ending still offers "Back to 10 min". Alternatively, when Play again is pressed on a what-if miss, restore `values[dial.id] = previous` before `start()`.

### 302. Should fix: the Dim Sum sentence says SDOT "doesn't publish that number", but the trip's own source publishes the headway
- **Where:** `#/trip/dimsum/play?streetcar=true&t=23&go=1` at 1440 × 900 (`w14ds-dimsum-a`).
- **Seen:** "That is if the wait for the streetcar takes 10 min. Seattle Department of Transportation doesn't publish that number." The `sdot-fhl` source in the same case says "every 18 to 25 minutes on Sundays", and the dial's maximum of 25 is exactly that headway. A judge who opens the source would see the contradiction. This only shows when the streetcar is switched on.
- **Owner:** `stage.js` (`guessSentence`).
- **Smallest fix:** for `dial.id === 'wait'` on dimsum, use a published-frequency sentence such as "The streetcar runs every 18 to 25 minutes on Sundays." Or use "Nobody publishes the wait itself."

### 303. Polish: at Largest text, 1280 × 720, the new condition sentence is hidden under the pinned actions
- **Where:** `?comfort=text-xl#/trip/show/play?t=75&go=1` and `airport` at 1280 × 720 (`x12-show-a`, `x12-airport-a`, sheet `x-x12`).
- **Seen:** the pinned action area is now two rows tall, so the "That is if…" line is covered or half-cut until the reader presses More. Show shows only a faint sliver of the line. Airport shows "That is if the wait for my chair takes 25" and cuts the rest. It is fine at 1440 × 900 at Largest text.
- **Owner:** `stage.css`.
- **Smallest fix:** at the short-laptop and text-xl breakpoint, let the what-if chip scroll with the content instead of being pinned (exclude `.st-what-if` from `.st-end-links` pinning). Or drop the subtitle sentence there.

### 304. Polish: the what-if miss card has no reminder that it is a what-if, and its spoken text starts a sentence lowercase
- **Where:** every trip, for example whistle at 1440 × 900 (`w14-whistle-b`).
- **Seen:** the miss card reads "Misses the last train · by 5 min · Bus 594…" and never says it assumes the detour takes 25 min. Only the button text "Back to 10 min" gives the context. The live region announces "Misses the last train. by 5 min. …" and airport announces "You missed the 12:06 am train. by 34 min." (`w14-log.txt`).
- **Owner:** `stage.js`.
- **Smallest fix:** in the miss branch with a comparison, append `guessSentence` for the worst value, for example "If the detour with staff takes 25 min." In `spoken()`, capitalize the first letter of each part.

### 305. Polish: Disagree card quotes are cut so short they lose the point, and the closing quotation mark has a stray space
- **Where:** `#/trip/ferry` and `#/trip/whistle` at 1280 × 720 and 1440 × 900 (`r12-ferry`, `r14-whistle`).
- **Seen:** the ferry cards show "“Washington State Ferries r… ”" and "“Please arrive about 15 min… ”". The 20-vs-15 minute disagreement is cut off before or at the number. Whistle shows "“King Street Station - Elevator 1 u… ”". There is a visible gap before the closing ”, and the opening “ has none.
- **Owner:** `reading.css` and `reading.js`.
- **Smallest fix:** allow two lines (`-webkit-line-clamp: 2` instead of `white-space: nowrap`). Remove the gap by putting the closing ” inside the flex row without a separate flex item, or use `gap: 0` / `flex: none` on the marks.

### 306. Polish: the clinic sentence names "Terrace" without context
- **Where:** `#/trip/clinic/play?t=44&go=1` at all sizes (`w14-clinic-a`).
- **Seen:** "That is if getting from Terrace to the clinic desk takes 16 min. Nobody publishes that number." It reads correctly, but "Terrace" alone is unclear to a judge. It is a streetcar stop.
- **Owner:** `stage.js` (`guessSentence` subject `desk`).
- **Smallest fix:** "getting from the Terrace stop to the clinic desk".

### Notes, not findings
- In saved replay, the whistle headline is the generic "What the pages tell us" because the replay `done` event has no headline. This was already the case before this round (qa-final #132) and is not a regression. The live demo read gets the judge's headline.
- On the card in Chinese, the action buttons ("Copy for a text message" and others) stay in English. This was already known in qa-final and is unchanged.
