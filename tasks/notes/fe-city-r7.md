# Final QA fixes for the reading and sources screens

- **205 — Fixed.** How it works now has two large primary links to `#/closing`. The first follows the six steps beside “Why we built it”. The second follows the source list. I kept native links for navigation, used the shared `btn btn-lg` styles and let the row wrap on narrow screens.
- **217 — Fixed in CSS, browser check pending.** The desktop grid reserves the watch row’s full content height with `min-content`. The flexible map takes the difference. Headline, clash cards, left panel and stacked phone layout are unchanged. Using the existing QA screenshots and bundled font, I estimated a 90 px watch bar ending at y 878 at 1440 × 900 and y 710 at 1280 × 720. That leaves about 375 px and 317 px of map respectively, above its 190 px minimum.
- **213 — Left unchanged as requested.** Both strings come from data. In `reading.js`, `createRow().finish()` displays the live `result.finding` verbatim. For an unchanged alert, `conclusion()` can use the shorter `source.finding` from the whistle case, “Elevator 1 out since Fri 6:59 pm”. Only the separate “Read at” timestamp goes through `readTime()`. No alert text or quotes were rewritten.

No scene picture rules in these screens conflict with `art.css`. I left the art and story layout alone.

## Verification

From the project root, these checks passed under Node 22.23.5, including all 18 engine tests.

```sh
node --check app/web/main.js
node --test app/web/engine.test.js
git diff --check -- app/web/main.js app/web/shell.css app/web/reading.css
```

An in-memory HTML check verified the two destinations, labels, classes and positions. Pillow measurements checked that the controls and help text each fit on one line at both desktop widths, using `w2-read-done-12s.png` and `r12-whistle-done.png` for the original panel geometry.

The single preview attempt with `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with “Operation not permitted”. The estimates above are not new browser measurements.

For the lead’s visual check, run `tools/run.sh` and reload the app at both sizes with default text.

1. Open `http://127.0.0.1:4174/?r=7#/sources`. Check the first button is visible under the steps and the second is at the bottom after the trip lists load. Activate each by keyboard and confirm it opens the general closing.
2. In the QA tab with the saved whistle read, open `http://127.0.0.1:4174/?r=7#/trip/whistle`. At scroll position zero check the entire switch, Check now button and help line above the bottom edge. Compare the headline and both cards with the screenshots above. Check the map labels after resizing and the watch row with the switch on.
