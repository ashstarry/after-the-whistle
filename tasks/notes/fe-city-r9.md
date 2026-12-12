# Reading screen, round 9

## Finding 305

The Disagree cards now fit the quotation marks and excerpt together. A short quote stays whole. A longer one gets an ellipsis inside the marks on each omitted end, with no extra space. The excerpt uses whole words and keeps a number with the next word, including a duration unit or a.m. or p.m. I chose to keep the end of a quote when the first number or compass direction falls late. This keeps the brochure’s 20 minutes and the market’s southwest side in view. The full quote remains available to screen readers, on hover and in the expandable source row.

I used the shared 1rem text size and a two-line limit, raised to three at 1440 × 880 and above with standard text. The browser measures the text again after resizing, comfort changes and font loading. The grid equalizes card heights even when stacked. On desktop the map can shrink below its old 190 px minimum when a pair is present, leaving room for the headline and watch bar.

## Verification

From the project root with Node 22.23.5, all 19 engine tests passed, as did the syntax and whitespace checks.

```sh
node --check app/web/reading.js
node --test app/web/engine.test.js
git diff --check -- app/web/reading.js app/web/reading.css
```

I also ran the excerpt function in memory on 28 distinct case and saved-read quotes from all eight trips. I estimated wrapping with Pillow, the bundled Atkinson Next font and six width and text-size combinations. The estimates kept both ferry durations and both market directions, with no partial words. At the QA widths of 243 and 285 px, the whistle excerpt includes “Elevator 1 unavailable” and both ferry times fit. These are estimates only.

The one preview attempt with `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with “Operation not permitted”. No browser render or live reads. For visual verification, use the QA round 7 replay guard on `#/trip/ferry`, `#/trip/whistle`, `#/trip/market` and `#/trip/airport`. Check both heights at 1280 × 720 and 1440 × 900, equal card bottoms, complete times, tight closing marks and the full headline and watch bar without scrolling. Resize between them, then check 390 px and Largest text for wrapping.
