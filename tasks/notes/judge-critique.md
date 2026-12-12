# Judge critique: After the Whistle (Sat 2026-12-12, about 03:00)

How I looked: one presenter walk at 1440 × 900 in a fresh headless Chrome profile, with one live trip read (whistle, 13.6 s this time). After that: the overview, the whistle miss ending (`?detour=25`), the text plan, the ferry trip end to end, and 1280 × 720 checks of the gap and the ending. Every other read was a saved replay, and there were no own-trip runs. `tasks/_probe/judge/budget-log.txt` shows exactly 1 LIVE READ. Screenshots are in `tasks/_probe/judge/` (`j*` = walk, `k*` = the rest). I edited nothing in the app.

---

## 1. What I would tell the other judges

"The wheelchair-to-the-Seahawks one: it read Sound Transit's pages live and caught the station listing saying 'Accessible: Yes' while Sound Transit's own alert says the elevator is out, then played the walk out of the stadium on a map with a big 'No one is responsible for the next 246 meters'. It's the most polished thing we've seen today, but I couldn't tell how much of it was live, and its happy ending rests on a number they guessed."

## 2. Scores, as it is now

| | Score | Why |
|---|---|---|
| Problem / idea | 8 | It's a real, specific problem: nobody owns the handoffs between organizations. The framing is fresh ("the stretch nobody is responsible for"). The thesis line only appears on the overview, which the walk skips. |
| Tavily use | 6 | Extract on 7 pages with a cross-check is visible. But Search, the impressive part, never appears in the walk. Every row says "Tavily returned a stored copy". How it works shows "Tavily searches 0" right under "Tavily Search finds the official pages". Tavily looks like a fetcher being second-guessed. |
| Claude use | 7 | The work is real and non-trivial: Sonnet must quote exactly, code verifies the quote, Opus weighs the trip, Claude translates. On screen, though, it reads as one-line labels. The quote check is hidden behind "+", and Opus is never named where its output appears. |
| Craft | 9 | Best-in-room polish. The warm art, the map stage, the owner colors, the RTL card and the comfort settings are all strong. |
| Memorability | 7 | The 246 m beat and the elevator-vs-"Accessible: Yes" clash will be repeated. But the verdict is visible from minute 0, and the trip ends happy, so the "one unpublished number decides it" punchline never lands. |
| Honesty | 8 | Very good labeling: fictional people, real pages, live vs saved, "We haven't checked in person". Dents: a confident "Makes the last train" built on a guess, "Nothing changed" with no reference point, "Send to my phone", and the session counters. |

## 3. Sceptical questions a judge will ask

1. **"Did you build these trips by hand? What is actually live?"**
   On screen: partly. You see "7 pages, 6 read live just now, 1 saved", but the headline opens "Nothing changed:" and never says changed since when (`j03-read-done-4s`). Fix: put a dated line above the headline: "Claude Opus 5.5 compared today's 7 pages with our reading from Dec 11, 9:34 pm" (change 2).
   Demo risk: if Sound Transit fixes Elevator 1 before 13:00, the live read will say so and the clash will disappear. Check the alert page at 12:30. If it changed, say "it just caught a change, live". That makes a better proof than the clash.
2. **"Does it work on a trip you didn't prepare?"**
   Not in the walk. The own-trip box exists on the overview, and it is good: it shows the site-scoped Tavily searches (`qa3/a1-run-10s`). But no screen in the walk leads to it. Fix: change 6.
3. **"How do I know Claude didn't make up the quote or the clash?"**
   Only if you expand a row ("Read at 2:59 am · quote checked", `k08-read-row-open`) or read step 5 on How it works. Fix: change 3.
4. **"'Makes the last train, 10 min to spare': who says the detour takes 10 minutes?"**
   The stage slider says "Your guess", but the ending card does not (`j05-end`). Drag the slider to 25 and the result is "Misses the last train by 5 min" plus the bus 594 fallback (`k02-whistle-miss-end`), and nobody will see that. Fix: change 1.
5. **"What does Tavily do here that curl couldn't?"**
   Not answered, and slightly negative as it stands: "Tavily returned a stored copy" on every row, "Tavily's copy was older. We read the page itself.", and on How it works "Tavily searches 0" and "Of those, stored copies 12" of 12 (`j08-how`). Fix: changes 5 and 6.

## 4. The seven changes that raise the score most (ranked)

**1. Ending card: say the result depends on the guess, and offer a one-tap "what if".**
- Now (`j05-end`): "Makes the last train · 10 min to spare / On the platform 35 minutes after the whistle." with buttons Get the card / Play again.
- Instead: under the verdict line, add "If the staff detour takes 10 minutes. Sound Transit doesn't publish that number." Next to Play again, add a quiet button "What if it takes 25 min?". It sets the main `unknown: true` dial to its max and jumps to the ending, which gives the miss card (`k02`: "Misses the last train · by 5 min · Bus 594 …"). On the miss card, add a button "Back to 10 min".
- Make it generic over the case's main unknown dial, so ferry gets "What if help takes 45 min?" for free.
- Why: this is the product's whole idea in one click, so the presenter's best line becomes "one number nobody publishes decides whether Dad gets home". It raises memorability (+2), honesty (+1) and problem/idea (+1).
- Files: stage.js, stage.css. Verdict text in each case.json if you prefer data over code.

**2. Reading headline: lead with what stands now, date the "nothing changed", name Opus.**
- Now (`j03-read-done-4s`, ferry `k04-ferry-read-done`): "Nothing changed: King Street Elevator 1 is still out, and the listing still says accessible."
- Instead: in reading.js, if the headline starts with "Nothing changed:", strip that prefix (capitalize the rest). Above the headline, add a small line: "Claude Opus 5.5 · Same as our last reading, Dec 11, 9:34 pm" (latest `read` in the case's sources). If pages changed, the line reads "Claude Opus 5.5 · 1 page changed since Dec 11, 9:34 pm".
- Why: a first-time viewer has no "before". This answers "what is live?" and puts Claude's name on Claude's judgment. It raises Claude use (+1) and honesty.
- File: reading.js (and reading.css for the small line). Deterministic, so no live read is needed to verify: use `?replay=1`.

**3. Make the quote check visible without expanding anything.**
- Now (`j03-read-done-4s`): row pills say "✓ Read". The two featured cards paraphrase: "Elevator 1 out since Fri 6:59 pm".
- Instead:
  - Change the row pill to "✓ Quote checked" when the quote was verified, and keep "Saved copy" otherwise.
  - In the featured alert card, under the big line, add the exact words in quotes, at body size: "King Street Station - Elevator 1 unavailable until further notice due to unscheduled outage." Follow them with "✓ word for word on soundtransit.org".
  - Do the same for the "Accessible: Yes" card.
- Why: the hardest engineering (exact quotes, checked by code) is currently invisible. It raises Claude use (+1) and honesty.
- Files: reading.js, reading.css.

**4. Name the unpublished number on the hero trip's tiles.**
- Now (`j03-read-done-4s`): "1 number / nobody publishes" and "2 pages / that disagree". The hero trip has the vaguest tiles of all eight. Ferry, market and clinic all say what the thing is.
- Instead, in whistle case.json `findings`:
  - `{"n": "1 number", "t": "nobody publishes: how long the elevator detour takes"}`
  - `{"n": "2 pages", "t": "disagree: elevator out vs “Accessible: Yes”"}`
- Why: a judge glancing at the tiles gets the idea without the presenter. It raises problem/idea and memorability.
- File: app/data/cases/whistle/case.json. If findings are in the translated payload, re-run `tools/warm_i18n.py whistle`.

**5. Stop making Tavily look like the weak link (copy only).**
- Now: the reading row says "Claude is reading it · Tavily returned a stored copy" (`j02-read-01s`). How it works has the big numbers "Tavily searches 0" and "Of those, stored copies 12", plus "Claude reads 134" next to "Quotes checked 12" (`j08-how`).
- Instead:
  - Reading row while working: "Tavily Extract got the page · checking it against the live site".
  - The older-copy note: "Two copies compared. The live page was newer, so we used it."
  - How it works step 1: "Tavily Search finds the official pages. That is how these eight trips were found, and what runs when you type your own."
  - How it works stats: make the big numbers the totals since the day began ("18 Tavily searches today"), with this session small underneath. Drop the "Of those, stored copies" tile. Rename "Claude reads" to "Claude calls (reading, judging, translating)", or drop it.
- Why: the sponsor judges read these numbers. It raises Tavily use (+1) and honesty.
- Files: reading.js, main.js (How it works, `#/sources`).

**6. Put Tavily Search in the walk: end on "Try your own trip".**
- Now (`j09-closing`): buttons See all trips / How it works. The own-trip box is only on the overview.
- Instead: change the primary button to "Try your own trip". It links to `#/?anywhere`, which already opens the "Going somewhere else?" dialog with example chips. Keep "See all trips" as the second button.
- With 3 minutes or more, the presenter taps an example chip and talks for 30 s while the "Tavily searches" list fills in (`qa3/a1-run-10s`). That is about 10 credits. Better still, ask a judge for a destination.
- Why: it is the only place where Search and generality are visible, and it answers questions 2 and 5. It raises Tavily use (+2) and memorability.
- File: city.js (the closing page).

**7. Don't give the answer away at minute 0.**
- Now (`j04-stage-00s`, `j04-stage-07s`): the verdict panel says "Makes the last train / 10 min to spare" while the trip has not started, including during the 246 m beat.
- Instead: during the first autoplay, the panel reads "Will they make the last train?" and below it "Watch, or change the guesses below." It shows the result when the ending card appears, or as soon as the user touches a dial or the scrubber.
- Why: the gap beat gets real tension, and the ending card (with change 1) becomes the reveal. It raises memorability.
- File: stage.js.

## 5. On screen and readable as overclaiming, fake or confusing

- **Reading, whistle and ferry:** "Nothing changed: …" Since when? A first-time viewer saw no earlier state (change 2).
- **Stage panel and ending, whistle:** "Makes the last train · 10 min to spare" is stated as fact, but it rests on "Detour with staff · Your guess 10 min". Ferry already uses the right register ("The 10:40 am ferry looks possible"). Match it, or add the "If the detour takes…" line (change 1).
- **Card:** "Send to my phone" only opens a copy box. Rename it "Copy for a text message".
- **Card, whistle:** there is no Plan B. The five steps end at "The last train to Tacoma leaves about 45 minutes after the game ends." Add a step 6 (owner transit): "If we miss it, bus 594 to Tacoma stops at 2nd Ave Ext S and S Jackson St about every 30 minutes. The last one is due around 11:22 pm." Edit case.json `card.steps`, then re-run `tools/warm_i18n.py whistle`.
- **How it works:** "Tavily Search finds the official pages for your trip" sits right above "Tavily searches 0". Also "Of those, stored copies 12" out of 12 fetches, and "Claude reads 134" next to "Quotes checked 12" (change 5).
- **Reading rows:** "Tavily returned a stored copy" on every row, next to "6 read live just now". These read as contradictory.
- **Text plan:** every source says "Read 9:34 pm, Dec 11, 2026" (`k03-plan`), though the reading screen just said "Read at 2:59 am". It looks as if the plan ignores the live read.
- **Overview:** "Every trip has a stretch nobody is responsible for." This is fine as a thesis. If asked, say "every trip we tried". Don't claim it as a measured fact.
- **Reading tiles, whistle:** "1 number / nobody publishes". Which number? (change 4)

## 6. If the slot is only 90 seconds

- **Walk:**
  1. Story: say one line, then click (5 s).
  2. Live read, talking over it: "it is reading Sound Transit and the Seahawks right now, with Tavily; Claude has to quote every page exactly" (10 to 14 s; it took 13.6 s today).
  3. Point at the Disagree pair (5 s).
  4. Play the trip and let the 246 m beat breathe (23 s).
  5. At the ending, drag Detour to 25, or press the change-1 button, to show the miss and the bus fallback (5 s).
  6. Get the card, then tap العربية (5 s), and stop.
- **Cut:** How it works, The last word page (the ending card already shows the closing line), the Chinese switch (Arabic shows more because of right-to-left), the overview, the text plan, and the ferry trip.
- **Never cut:** the live read landing on "Elevator 1 out ≠ 'Accessible: Yes'". Without it, the rest is a beautiful animation of prepared data.
- **Presenter notes:**
  - Do the demo in a fresh profile or a private window. A second open in the same tab reuses the saved read, so there is no live read and the stamp shows rehearsal time.
  - Check the Sound Transit alert at 12:30 (see question 1).
