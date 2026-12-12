# Reading screen, round 10

The desktop grid reserves the watch bar’s height and gives the rest to the conclusion and map. The map minimum rises from 200 px at 720 px high to 260 px at 900 px high. I chose linear interpolation between those heights. At Largest the page grows to fit. The phone layout keeps its stacked map sizing.

After a read finishes, a ResizeObserver fits the two cards together before paint. It watches the space above the watch bar, so a new watch message also triggers a fit. Font loading and comfort changes refit the cards. A new read or unmount disconnects the observer.

Each fit starts with the full layout and stops at the first step that fits.

1. Put the publisher and time on one line and let the check join them where it fits. Drop the visible “Read at” prefix in this mode. A long publisher can end in an ellipsis, with the full name in the DOM and on hover. The saved-copy label keeps its date.
2. Fit the quote to one line with the existing whole-word excerpt logic.
3. Use the smaller statement size and clamp to three lines.
4. Hide the visible quote, keeping its screen reader text and any verification line. The source row still has the full quote.

If unusually long content still needs more room, the conclusion can scroll internally. The watch bar and map keep their space.

## Verification

From the project root with Node 22.23.5, all 19 engine tests passed. Syntax and whitespace checks passed.

```sh
node --check app/web/reading.js
node --test app/web/engine.test.js
git diff --check -- app/web/reading.js app/web/reading.css
```

I ran an in-memory Node check with simulated element heights for all eight trips, using saved findings where available and case data otherwise. It exercised all four steps, restoration, verified versus archived labels and full quote text. I estimated wrapping with Pillow and the bundled Atkinson Next font at both sizes, including Largest. All eight standard-text estimates fit. At Largest the extra height needs page scroll.

These are estimated map heights in pixels for the checked quotes with the watch switch off.

| Trip | 1280 × 720 | 1440 × 900 |
| --- | ---: | ---: |
| Ferry | 205 | 289 |
| Whistle | 253 | 311 |
| Market | 216 | 298 |
| Airport | 252 | 308 |

The one preview attempt with `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with “Operation not permitted”. No browser measurements or live reads.

For the lead’s browser check, reload with `?r=10` before the hash. Restore completed reads on `#/trip/ferry`, `#/trip/whistle`, `#/trip/market` and `#/trip/airport`. Use a previously verified read to see the check lines. At both sizes, resize back and forth and toggle watch. Check that the cards fit without clipping, the watch bar stays fully visible, and no card flashes during progress. At Largest check for overlap or horizontal scroll while scrolling down to the watch bar.

After each completed read, run this in the browser console. At standard text expect at least 200 or 260 for the map, a visible watch bar, and zero page and conclusion overflow.

```js
const readBox = selector => document.querySelector(selector)
const watch = readBox('.reading-watch')
const conclusion = readBox('.reading-conclusion')
console.table({
  map: readBox('.reading-geography').getBoundingClientRect().height,
  watchVisible: watch.getBoundingClientRect().bottom <= innerHeight && watch.scrollHeight <= watch.clientHeight,
  pageOverflow: document.documentElement.scrollHeight - innerHeight,
  conclusionOverflow: conclusion.scrollHeight - conclusion.clientHeight,
  fit: readBox('.reading-pair')?.dataset.fit || 'full'
})
```
