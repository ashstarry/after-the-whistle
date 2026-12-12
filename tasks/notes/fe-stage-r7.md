# Stage ending comparison

Changed only `app/web/stage.js`, `stage.css`, `engine.js`, `engine.test.js` and this note. No changes to case data, artwork or crops.

## 1. Ending card

- For an on-time or tight deadline result, the engine tries each guessed duration at its maximum while holding every other value fixed. The latest missed arrival wins, with case order breaking ties. I included options with explicit minutes, such as the Market ticket line, and skipped switches and paces. An ordinary miss, a trip without a deadline or a result with no deciding duration gets no new controls.
- Whistle reads “That is if the detour with staff takes 10 min. Sound Transit doesn't publish that number.” The button “What if it takes 25 min?” moves the clock from 45 to 50, shows “Misses the last train” by 5 min and the full bus 594 fallback. “Back to 10 min” restores the successful ending. Back uses the actual previous value, including a custom guess.
- I used the timed leg's source for attribution, taking Sound Transit's display name from the detour owner. I used “Nobody publishes that number.” for the airport chair wait and clinic trip because the regulation and sidewalk map give no named provider for those times. Ferry reads “That is if getting from the booth to the boat with help takes 15 min. Washington State Ferries doesn't publish that number.” Airport reads “That is if the wait for my chair takes 25 min. Nobody publishes that number.”
- Each press updates the affected dial, including one in More guesses, replans the rail and map, and focuses the replacement button. The ending live region announces the change once. The hidden side verdict refreshes on replay or seeking away. A manual change or replay clears the comparison.
- On these cards the actions share a wrapping row. Get the card stays first in Tab order. The last word remains on successful endings only. Bundled font measurements estimate about 635 px for the row at standard text size, with about 680 px available at 1280 × 720 and 654 px at 1440 × 900.

## 2. Tests

All 19 tests passed on Node 22.23.5. The new test covers Whistle, unknown flags, an existing miss, exact deadline equality, competing Airport guesses, an inactive Dim Sum wait, Encore without a deadline and Market's timed choices.

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
git diff --check -- app/web/stage.js app/web/stage.css app/web/engine.js app/web/engine.test.js
```

An additional in-memory Node check with simulated DOM controls passed 399 mounts, including the 360 dial combinations in the suite. On 138 eligible mounts I checked both directions, the fallback, dial values, playhead, replacement focus, one live-region update per press and replay from the miss.

## Browser checks remaining

The one preview attempt, `app/.venv/bin/python -B -m http.server 4197 --bind 127.0.0.1 --directory app`, failed on bind with `PermissionError`. I reviewed the existing judge captures. Browser layout, native focus, screen reader speech and WebGL remain unverified.

On the running app, reload `http://127.0.0.1:4174/?r=7#/trip/whistle/play?t=45` at 1280 × 720 and 1440 × 900. Check that all four actions fit and use Tab and Enter to compare both endings. Check focus, one announcement per press, the 10/25 min dial and 45/50 min clock. Repeat with `#/trip/ferry/play?t=35` and `#/trip/airport/play?t=56`, including both airport disclosures. Spot-check wrapping at 390 px and with Largest text and high contrast.
