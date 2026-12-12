# Demo freeze fixes

- **C1** — `app/web/reading.css` and `fitPair` / `fitQuote` in `app/web/reading.js` allow three lines at Largest and let the page grow. I chose four words containing a letter or number as the minimum for excerpts and for all quotes at Largest. Complete short originals such as “Accessible: Yes” still appear when they fit at default size. A failed fit hides only the visual quote. The verification line and screen reader text remain. Each refit restores the original before measuring, with 1 px allowed for rounding.
- **C4** — `fitQuote` trims trailing punctuation, dangling connectors and unfinished labels such as “In effect: Dec.” before measuring a shortened ending. It keeps the existing whole-word selection and number grouping.
- **C5** — The what-if handler in `app/web/stage.js` focuses the replacement button without scrolling and resets the new `.st-ending` scroll area to the top in both directions.

## Verification

Run from the project root with Node 22. Both syntax checks and all 19 engine tests passed.

```sh
node --check app/web/reading.js
node --check app/web/stage.js
node --test app/web/engine.test.js
git diff --check -- app/web/reading.css app/web/reading.js app/web/stage.js
```

In-memory Node checks passed for 22 distinct case and saved-read quotes over simulated fit limits, including hiding, restoration and the whistle date cut. A mock of both swaps checked focus options and the replacement scroll position.

## Browser checks remaining

The sandbox denied the local bind for `app/.venv/bin/python -B -m http.server 4189 --bind 127.0.0.1 --directory app/web`. No screenshots or live reads.

1. At 1440 × 900 and 1280 × 720, reload completed verified reads at `?comfort=text-xl#/trip/whistle` and `?comfort=text-xl#/trip/airport`. Check for up to three lines or no quote, both verification lines, and no lone ellipsis. The short station listing should keep its check. Return to default size and compare the cards, map and watch bar with the freeze screenshots. Resize through the whistle date cut and check for “outage…” instead of “In effect: Dec.…”.
2. Open `?comfort=text-xl,contrast-high,motion-calm,easy-taps,map-plain,spacing#/trip/airport/play?t=54&go=1`. Scroll down inside the ending, choose What if, then scroll down and choose Back. Check that each heading is visible and `document.querySelector('.st-ending').scrollTop` is zero after each swap.
