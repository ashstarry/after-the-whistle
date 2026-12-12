# The last word

Added `#/closing` and `#/closing?trip=<id>` in `app/web/main.js` and `app/web/city.js`, with styles in `city.css` and `shell.css`. The last link on How it works opens the page. The top bar, keyboard handling and trip screens are unchanged. The trip-specific URL is ready for links from trip endings. Those screens are outside this task.

## Choices

- The shell already loads and orders `/api/cases`. The page uses those summaries, the shared portrait fallback, and the same quiet fictional-traveler note as the story. Each portrait links to the trip’s reading screen.
- A matched trip moves to the front with a 15% larger portrait and the shared accent border. The other seven keep their order. Unknown or empty IDs show the general closing. If the catalog is unavailable the general text and both links still work.
- Opening the closing page marks the introduction seen in memory so See all trips goes directly to the overview even on a fresh deep link. It does not write to session storage.
- In full motion the eight portraits start 60 ms apart and take 320 ms each. The heading starts at 740 ms, when the last portrait finishes. Keyboard focus makes a portrait visible immediately. Calm motion uses the static layout.
- The page fills the space below the bar and can grow vertically for large text. The portrait grid switches from eight columns to four at 36rem.

## Verification

From the project root, both syntax checks, all 18 engine tests and the whitespace check passed.

```sh
node --check app/web/main.js
node --check app/web/city.js
node --test app/web/engine.test.js
git diff --check -- app/web/main.js app/web/shell.css app/web/city.js app/web/city.css
```

An in-memory Node run with a minimal DOM and all eight case files checked the actual router, document titles, default and personalized headings, empty and unknown IDs, portrait paths, empty alt text, link labels and destinations, preserved catalog order, the last link on How it works, missing catalog and unmount. Pillow measurements using the bundled Atkinson Next at weight 800 estimated two or three heading lines at 1440, 1280 and 390 px at all three text settings.

The single preview attempt `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with Operation not permitted. Browser layout, motion and keyboard focus remain unverified.

For the lead’s browser check, start `tools/run.sh` and open these URLs.

- `http://127.0.0.1:4174/?comfort=motion-full#/closing` at 1440 × 900 and 1280 × 720. Check the single entrance, two-line heading, tab order, visible focus and both links. See all trips should bypass the intro. End should retain normal browser behavior.
- `http://127.0.0.1:4174/?comfort=text-xl,contrast-high,motion-calm#/closing?trip=clinic` at 390 px. Check the two rows of four, larger clinic portrait first, clinic heading, no motion, no horizontal scrolling and reachable buttons.
- `http://127.0.0.1:4174/#/sources` with the source lists loaded. The last link should open the general closing.
