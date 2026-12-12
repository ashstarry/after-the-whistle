# Task: fe-city-r2 (second round on the shell, the city overview and the reading screen)
Read `tasks/_common.md`, `tasks/_fe-common.md`, `tasks/fe-city.md` and your earlier notes first. Same files as before, notes in `tasks/notes/fe-city-r2.md`.

The lead looked at the first version at 1440 x 900 with eight trips. It works end to end and the opening story is right. This round:

Reading screen (the place where judges must feel Tavily and Claude at work):
1. When the stream is done, the three findings and the primary button "Play the N minutes" were below the fold of the scrolling list. Make the panel three fixed parts: header (portrait, question), a scrolling list of sources, and a footer that is always visible: while reading it shows progress ("Reading page 3 of 7"); when done it shows the judge's headline, the three findings tiles (count up once) and the Play button. Never require scrolling to find the next step.
2. Source rows: one compact line each when finished (flag icon + words, title, the finding); the row being read is expanded with its live steps; rows flagged clash or alert stay expanded with their exact quote. Others expand on click or Enter. Show "New since the saved copy" only when the event says `changed: true`; never label a page "changed" otherwise. Map pins use the source's own `pin.label` and `pin.sub`.
3. Make the machinery visible and honest in one tidy strip under the header: three small step chips that light up per page as events arrive, "Tavily fetched the page" (with the milliseconds from the `fetch` event), "Claude read it", "Quote checked against the page"; and a running total, for example "7 pages, 5 read live just now, 2 from the saved copy". When a `crosscheck` event says Tavily's copy and the page differ, show that note on the row: it is a feature. No brand logos; the names in words.
4. Pins drop onto the map one by one as their page is read (a short drop, calm), the camera eases to keep the new pin and the earlier ones in view with padding for the panel; when done, draw the unowned stretch of the trip (legs whose owner kind is none) with the hazard line and a tag with its length, so the screen ends on the finding.
5. If the trip was already read in this session, show the last result at once with "Read at 12:41 am" and the button "Read the pages again"; the live read starts only on first visit or on that button (saves calls and time during a demo).

City overview:
6. Give the map more presence: it should fill the area behind the headline with a soft cream fade under the text, pitched (about 55) and close enough that buildings read as 3D around the waterfront and downtown, slow drift under `motion-full`, trains and ferries visibly moving along their lines. Portrait labels must not overlap each other: show the label pill only for the hero trip and for the hovered / focused one; others show the portrait alone (accessible name always present).
7. One trip is far from downtown (`place.far`, the airport): its portrait sits at `place.center` like the others.
8. Lift alerts: the "3 alerts" control opens a small list (station, what is out, since when, read time) and each alert with a known place shows as a yellow tag on the map.
9. The intro (first visit): keep it; make sure the picture never hides the faces behind text at 1280 x 720, and that Enter / Space on "See if they can" works. Add a way to see it again: the wordmark link on the overview replays it when Alt is held, and `#/story` always shows it.
10. A "Sources" view from the top bar (`#/sources`): every official page used across all trips, grouped by trip, with publisher, when it was read, and a link; plus one paragraph "How this works" in plain words (Tavily finds and fetches pages, Claude reads them and must quote exactly, every quote is checked against the page, what is mapped but not walked is said so).
11. Console must be clean: find and remove the 404 requests seen on load (missing pictures should not be requested twice; use the fallback block).
12. Check phone width (390 px): overview becomes headline, a shorter map, then a vertical list of trips; reading screen becomes map on top, panel below with the footer sticky at the bottom of the screen.

Done means: all routes work for all eight trips with a clean console; notes list what to look at.
