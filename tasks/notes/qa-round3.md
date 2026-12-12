# QA round 3: second pass (Sat 2026-12-12, about 01:30)

Reviewer: QA agent. I edited nothing except this file and `tasks/_probe/qa2/`.

Method: two headless Chrome instances with `--enable-gpu`, driven in real time over the DevTools protocol by `tasks/_probe/qa2/drive.mjs`. It takes step lists: waits, key presses (Space, Tab, Escape), clicks, JS evals and screenshots. Reduced motion is emulated as `no-preference`. The job files are `j-*.json`, the logs `*-log.txt`, and the text dumps are in `txt/all.txt`. All 169 PNGs are in `tasks/_probe/qa2/`.

Live reads I ran: whistle once (the judge walk), ferry once, airport once, and the free-text dialog once (29 s). Later visits in the same tab restored the saved read. No run logged a console error, uncaught exception or HTTP status of 400 or above.

Counts: Section A has 35 fixed, 3 partly and 1 not fixed. Section B has **0 blockers, 14 should fix and 25 polish** (39 new).

---

## A. Regression (items 1 to 39 of qa-round2)

| # | Status | Evidence |
|---|---|---|
| 1 | fixed | The panels fit at 1440 and at 1280. At Largest text, long scenes get a fade and a More button (`s-market-t0`, `r1-m1280-whistle-21`, `c-xlhc-sa`). |
| 2 | fixed | At Largest text with high contrast the rail stays on screen and the dials move into More guesses (`c-xlhc-sw`). The right panel still clips, see 103. |
| 3 | fixed | Real clock times appear where the case has a start time, and words are used for whistle and encore (`s-show-t0`, `w5-gap-16s`). Clinic has a redundant subline, see 134. |
| 4 | fixed | The needle has a gap and ticks, so labels stay readable (`w5-gap-17s`). |
| 5 | partly | Short legs now get numbered keys with a legend. The numbers change meaning when the dials change, and "No one" sometimes appears only as a digit (104). |
| 6 | fixed | At t=0 the whole route is in view on encore, ferry, show, clinic, dimsum and airport (`s-*-t0`). |
| 7 | fixed | Whistle t=30 shows the platform picture (`r7-whistle-30`). |
| 8 | fixed | The ending is a centered card with arrive.jpg and the closing line in large type, on all 8 trips (`s-*-end-b`). The airport card clips, see 102. |
| 9 | fixed | More guesses opens next to its button (`k-esc-moreguesses`). |
| 10 | fixed | The legend says "Lowered curb" and "Unknown curb". |
| 11 | fixed | The traveler pill is one line. Other pills still wrap or get cut off, see 106. |
| 12 | fixed | Stage fact tiles use the body face for words. The reading tiles still use mono (113). |
| 13 | fixed | Time after arrival is a solid sand fill. |
| 14 | fixed | The Colman Dock pins merge into one caption (`m1280-readferry`). Whistle shows two gap tags side by side (114). |
| 15 | fixed | Titles wrap in full. |
| 16 | fixed | The row line now reads "Read at 1:13 am · quote checked". New notes under the rows are unclear (111). |
| 17 | partly | At Largest text the source list still shows about 2.5 rows and the clash row is cut (`c-xlhc-read`, 112). |
| 18 | fixed | The button says "Play the trip". |
| 19 | fixed | The reading map uses a lower pitch and fainter buildings. |
| 20 | fixed | No word break any more. At 1280 the entry sits below the fold (117). |
| 21 | fixed | The cards are in a 4 x 2 grid with heavier questions. |
| 22 | fixed | Labels are readable at 1440 and 1280. The "293 m" bubble still sits on a line, which is minor. |
| 23 | fixed | Striped stretches with "246 m · No one" tags are on the overview map. |
| 24 | fixed | Sources starts with whistle. |
| 25 | fixed | The plan shows "Accessible: Yes" and "Accessible: Unknown" cleanly. A live row shows a raw stop id (131). |
| 26 | fixed | On the phone the card comes first (`m390-card`). |
| 27 | fixed | Meters, curbs and travelers everywhere I looked. The free-text dialog still says "towards" (121). |
| 28 | partly | The rail now says "to Bainbridge" and "next boat". Vessel names are still on screen in the stage, the plan and the live headline (126). |
| 29 | fixed | The rail and the panel tag always say "No one". |
| 30 | fixed | The verdict says "Within your 40-minute plan". |
| 31 | fixed | Clinic says "June and I" throughout. Ferry uses "you" consistently. |
| 32 | fixed | No stop 11175 in the case or the JS. |
| 33 | fixed | No "m/s" or "per second" anywhere. |
| 34 | fixed | The quote is "11:22 p.m." |
| 35 | fixed | Dimsum `clock.max` is 40. |
| 36 | fixed | The stage gives the date of the records ("Seattle's December 11 records"), and the live read agrees ("still show N"). |
| 37 | fixed | Plain OpenStreetMap wording. The read-time format still differs between the stage and the plan, which is minor. |
| 38 | fixed | "3:30 pm museum tour (the old hotel)". |
| 39 | not fixed | There is still no seat dial for whistle. The panel only says "depends on where you sit". |

---

## B. New defects (grouped by owner)

### stage.js / stage.css
101. **"Play the trip" opens a paused stage.** Screen: stage, whistle, reached from `/#/trip/whistle` → Play the trip. The page lands at "0 min" with Play still showing (checked at 4 s and 8 s). The judge has to find a second Play button, and the button just pressed said "Play". Fix: autoplay when arriving from the reading screen (for example `play?autoplay=1`, with reading.js setting the link). **Should fix.** `w3-stage-08s.png`
102. **The airport ending card overflows.** Screen: stage ending, airport, `/#/trip/airport/play?t=55`, then Space. The disclosure rows "Train to Westlake" and "Westlake to the hotel" are cut at the card's bottom edge. **Should fix.** `s-airport-end-b.png`
103. **The right verdict panel clips its last link at Largest text.** Screen: stage, airport, `/?comfort=text-xl,contrast-high#/trip/airport/play?t=48`. "Back to the reading" is half visible. This was a known leftover and is still open. **Should fix.** `c-xlhc-sa.png`
104. **Numbered rail keys change meaning and hide "No one".** On clinic, key 1 means No one at the default dials but Sound Transit at the slowest dials. On airport at 1280, the No one segment shows only "2". The core idea should always be spelled out, at least on the No one segment. **Should fix.** `s-clinic-t0.png`, `s-clinic-miss-b.png`, `m1280-sa.png`
105. **The ending button label does not match its target.** "Get the plan for the trip" opens `#/card`, while "Read this as text" opens the plan. Rename it to "Get the card". **Polish.** `w6-end-40s.png`
106. **Map pills wrap or get cut off.** The train pill puts one word, "full", on a second line ("To Tacoma, leaves when / full"). The show rail flags take three lines ("76 min · last / train to / Columbia City"). The ferry ending pill is cut off ("On the way to Bainbri…"). **Polish.** `w3-stage-08s.png`, `s-show-t0.png`, `s-ferry-end-b.png`
107. **The camera is too close at the unowned stretch.** At the gap, 3D blocks fill the frame, the airport garage renders as giant "000" rings, and the gap banner covers the "246 m on your own" tag. **Polish.** `s-airport-gap-a.png`, `w5-gap-16s.png`
108. **Stage Tab order is off.** The order is map canvas, attribution, Follow, Play. Play should come first. Focus rings are visible everywhere. **Polish.** `k-st-tab02.png` (log in the k-st output)
109. **Missed endings show the wrong traveler state.** Ferry miss shows the avatar on a boat at 11:09 am. Whistle miss says "On the platform" at 62 min, after the last train has gone. **Polish.** `s-ferry-miss-b.png`, `s-whistle-miss-b.png`
110. **The screen-reader text at the ending has a double period:** "Everyone deserves to stay until the final whistle.. Makes the last train". **Polish.** (walk2 log)

### reading.js / reading.css
111. **Cryptic notes under four of the seven whistle rows.** Examples: "Tavily's copy is missing the earlier quote. The page itself still has it. We read the page itself." and "We read Tavily's stored copy of the PDF. It has the earlier quote." "Earlier quote" means nothing to an older reader. Use one plain line ("Checked against the page itself") or an info icon. **Should fix.** `w2-read-30s.png`
112. **The alert falls below the fold when the read finishes.** The clash row opens automatically and pushes the alert row (Elevator 1 out, the fact the trip hinges on) below the list fold at 1440. At Largest text even the clash row is cut. Show the clash and the alert as two compact cards and collapse the other rows. **Should fix.** `w2-read-30s.png`, `c-xlhc-read.png`
113. **Mono type on words in the three finding tiles and map tags:** "2 pages", "1 number", "2 unknowns", "15 or 20 min", and "246  m" letter-spaced. **Polish.** `w2-read-30s.png`, `m1280-readferry.png`
114. **Two yellow tags for the same gap on the whistle map** ("246 m · No one" and "246 m on your own / 2 curb heights unknown"). The cluster caption "○○ 2 pages" is cryptic. **Polish.** `w2-read-30s.png`
115. **At 390 px the sticky footer covers about 40% of the screen,** so the source list shows one row. **Polish.** `m390-readferry.png`

### city.js / city.css
116. **Overview Tab order is long.** The first Tab goes to the map attribution toggle, then 8 map avatars, then the same 8 trips as cards. That is 17 stops before "Going somewhere else?". Take the avatars out of the tab order, since the cards are the same links, and put attribution last. **Polish.** `k-ov-tab03.png`
117. **"Going somewhere else?" is still a small dashed box at the bottom right,** and it is below the fold at 1280 x 720. It is the clearest live proof for judges. **Should fix.** `01-overview.png`, `m1280-ov.png`
118. **The story button arrives late.** "See if they can" fades in about 5 s after load. Until then, "Skip to all trips" sits alone beside an empty space. **Polish.** `02-story.png` vs `w0-story-6s.png`

### anywhere.js / anywhere.css (and the server's plan cleaning)
119. **Raw markdown shows in quotes in the first screen of the result:** "[main@soundtransit.org](mailto:main@soundtransit.org) [1-888-889-6368](tel:1-888-889-6368), TTY Relay 711,". Escaped numbering appears too: "1\. Cross the North Mezzanine. 2\. Take…". Strip link markup and backslash escapes before display. **Should fix.** `a3-result-top.png`
120. **Placeholder rows with no number:** "A phone number this page gives" appears four times (twice under SAM Shop) with nothing after it. **Should fix.** `any-log.txt`
121. **Jargon and odd formatting are back.** "Tavily fetched · 0.2 s (stored copy)", "Quote checked against Tavily's copy (not in the page's plain text)", "29  s" in mono, the British "towards", and a dotted phone number "206.654.3210". **Polish.** `a2-run-08s.png`, `a4-result-5.png`
122. **Weak sources.** The museum phone comes from a blog page ("George Tsutakawa Archives - SAM Stories"). The museum shop page and an old exhibition page are used as evidence. **Polish.** `a4-result-5.png`

### textplan.*
123. **Distances disagree:** ferry plan step 2 says "About 626 meters" while every other screen says 625 m. **Polish.** `txt/all.txt`
124. **Two items run together under "Things to check":** "11:25 am, next boat Dec 9 alert on elevator 2". **Polish.** `txt/all.txt`
125. **Quotes that mean nothing on their own.** Ferry shows "N" (walk signals) and "10:40 2" (schedule). The airport string "12:06 a.m. 12:09 a.m. … 12:45 a.m." appears three times. Hide quotes under about 6 characters, or show the readable finding instead (case owners may also replace them). **Should fix.** `t-ferry-plan.png`, `txt/all.txt`

### Case files
126. **ferry: vessel names are still on screen.** Stage t=29: "the next boat is the Tacoma at 11:25 am". The plan source title: "Aboard the Tacoma". The live row: "10:40 am is boat 2 (Wenatchee); 11:25 am is Tacoma". The live headline: "Nothing changed: the 10:40 is the Wenatchee…". Seattle viewers will read "the Tacoma" as the city the whistle trip goes to. Fix the text and the `expect` lines that steer the live headline. **Should fix.** `m1280-readferry.png`, `txt/all.txt`
127. **ferry: card step 3 is unclear.** It ends "From Yesler Way, add 3rd and James." It also lists three crossings while the source says "all four crossings". **Polish.** `t-ferry-card.png`
128. **ferry: miss card contradicts the clock.** It arrives at 11:09 am, yet says "try the 12:30 pm ferry" although the 11:25 am boat is still reachable. **Polish.** `s-ferry-miss-b.png`
129. **dimsum: the "How early to line up" dial is counted as travel time.** At 30 min the clock runs to 3:50 pm, past the 3:30 tour, while the card says "If the tour hasn't started, ask about open spots" and "20 min short". The line leg should not push arrival past the deadline. **Should fix.** `s-dimsum-miss-b.png`
130. **whistle: the "Game-day trains" row shows the wrong fact.** It says "Tacoma train 10:05 a.m. or 10:40 a.m.", the morning times. The trip depends on trains about 10, 20 and 45 minutes after the game. It also mixes "a.m." with "am". Adjust `expect`/`finding`. **Should fix.** `w2-read-30s.png`
131. **whistle: raw stop id and a missing quote mark in a live row:** "Stop SS07 still listed as both “Accessible: Yes” and “Accessible: Unknown". **Polish.** `w2-read-30s.png`
132. **airport: the live headline names Prospect without explaining it:** "…book Prospect ahead." It also uses a straight apostrophe in "Saturday's". **Polish.** `t-airport-read.png`
133. **whistle: wrong time of day.** The platform scene says "the last train to Tacoma tonight" for a 1:25 pm kickoff, and "Sunday evenings" for the bus. **Polish.** `txt/all.txt`
134. **clinic: the clock repeats itself:** "9:15 am / 0 min after 9:15 am at Capitol Hill Station". Set `clock.zero` to "leaving Capitol Hill Station". **Polish.** `s-clinic-t0.png`
135. **clinic: two addresses for the destination.** The panel says "meet us at 908 Jefferson St." and the map tag says "325 Ninth Ave / Mailing address". **Polish.** `s-clinic-gap-a.png`, `s-clinic-end-b.png`
136. **market: unclear sentences:** "We reach the glass in 39 minutes" (which glass?) and "Check that the stroller fits while open." **Polish.** `s-market-t0.png`
137. **airport: the miss card states a contradiction instead of an action:** "the bridge is open all night and also closed from midnight to 4:00 am". Say "Ask Security if the bridge to Bay 2 is open." **Polish.** `s-airport-miss-b.png`
138. **encore: a booking rule is labeled "Alert"** ("contact Seattle Center customer service ten (10) business days in advance"). **Polish.** `s-encore-gap-a.png`
139. **airport: wrong sources on two plan steps.** Step 8, "Westlake to the hotel", cites the Sea-Tac Prospect help quote. Step 5 repeats step 4's quotes. **Should fix.** `txt/all.txt` (airport plan)

Comfort settings (a11y.*): all four `?comfort=` sets applied to all 7 screens with no horizontal overflow. Escape closes More guesses, the comfort dialog and the free-text dialog. Focus rings are a 3 px outline everywhere. The only layout defects found are 103 and 112, filed under their owners above.

---

## C. The judge's first 60 seconds (whistle, 1440 x 900)

| Step | Time | Screenshot | What happens |
|---|---|---|---|
| Story | 0 to 7 s | `w1-story.png` (`w0-story-1s/6s`) | Strong. The button fades in after about 5 s. |
| "See if they can" → reading | +2 s | `w2-read-02s.png` | Rows tick through Tavily → Claude → quote checked, and the camera moves to each pin. |
| Read done | +13 s | `w2-read-13s.png` | Big headline over the map: "Nothing changed: Elevator 1 is still out, and King Street still says accessible." This is the best moment. |
| Idle | +30 s | `w2-read-30s.png` | The clash row opens. The alert row falls below the fold, and the "earlier quote" notes appear. |
| Play the trip → stage | +4 s, +8 s | `w3-stage-04s.png`, `w3-stage-08s.png` | **The stage sits paused at 0 min.** |
| Space → playback | +8 s | `w4-play-08s.png` | About 16 s at the stadium (escort wait, then seat to exit) before anything happens. |
| Gap | +16 to 19 s | `w5-gap-16s.png`, `w5-gap-17s.png`, `w5-gap-19s.png` | "No one is responsible for the next 246 meters." is shown for 2.5 s. The camera is close, with grey blocks. |
| Detour | +28 s | `w5-detour-28s.png` | Platform picture, alert plate and the struck-through "Accessible: Yes". Good. |
| Ending | +40 to 47 s | `w6-end-40s.png`, `w6-end-43s.png`, `w6-end-47s.png` | Centered card: train picture, "Everyone deserves to stay until the final whistle.", "Makes the last train · 10 min to spare". Lands well. |
| Card | | `t-whistle-card.png` | Phone card with "I'll push your chair about 250 meters to the depot." Warm. The call button is below the fold. |

The whole walk takes about 7 + 13 + 4 + 47 = 71 s, even with an instant click on every step. It does not fit in 60 s.

**Weakest moment:** the hand-off from the reading screen to the stage. The live-read headline lands, the judge clicks "Play the trip", and gets a paused map (101). After pressing Play, 16 s pass at the stadium before the stretch the product is about. The gap itself, the core idea, is on screen for only 2.5 s.

Three concrete suggestions:
1. **Autoplay on arrival and compress the owned legs.** "Play the trip" should start playback. Play owned legs at about 3 min per second and slow to 1 min per second inside the No one stretch. That brings whistle from about 47 s down to about 20 s and puts the time where the story is.
2. **Enlarge the gap beat and hold it.** Pause playback for 3 to 4 s while the banner is up, pull the camera back to show the whole striped line from exit to depot, and count "246 m" along it. Drop the duplicate title in the side panel during the beat.
3. **Cut the noise after the read.** Remove the "Tavily's copy… earlier quote" notes (111) and the morning "10:05 a.m. or 10:40 a.m." row (130). When the read completes, show the two disagreeing pages as two side-by-side cards under the headline: "Elevator 1 out since Fri 6:59 pm" and "Still says Accessible: Yes". Then the clash is visible from the back of the room instead of being buried in a scrolling list (112).
