# Stage final QA

Changed only `app/web/stage.js`, `app/web/stage.css` and this note. No engine, case, shared style or artwork edits. Removed the stage crop overrides so the lead's `art.css` handles 201 and 202.

| Task | Status and choices |
| --- | --- |
| 1 · 203 | Fixed. The picture sits outside the fading scroll area at `clamp(120px, 17dvh, 160px)` (153 px at 900 high, 122.4 px at 720). I reserve room for More and hide the picture only if less than 120 px would remain for reading. This capacity check is independent of the scene copy. |
| 2 · 204 | Fixed. A finale measuring under 110 px after fitting the card is hidden, including on misses. It is measured again when layout changes. |
| 3 · 209 | Fixed. On entry the ending heading takes focus after the shell, with `tabindex="-1"` and no focus ring. Get the card follows in Tab order. Timeline drags retain focus. Heading focus leaves the departing vehicle animation running. |
| 4 · 210 | Fixed. Both dialogs pause and restore running playback, including elapsed time in the hold. Paused trips stay paused. A guess that ends the trip focuses the ending on close. Unmount cannot resume playback. |
| 5 · 211 | Fixed. Measure active, timed unowned paths with the shared map helper. Match the advertised whole meters, otherwise use the longest path. Skip untimed previews and stationary waits. Clinic holds at minute 21 on 259 m, skipping the 41 m transfer. Whistle holds at minute 18 on 246 m. Both hold for 3.5 seconds with full motion. |
| 6 · 212 | Fixed in code. Follow moves aside on overlap and the legend wraps by entry. On overflowing desktop endings the actions stick above More while the text scrolls. An expanded airport preview can use the whole scroll area. Large tap targets retain their minimum height. |
| 7 · 215 and 121 | Fixed. Stage facts use the reading tiles' body face, weight and spacing. The values already contain single spaces. The remaining stage dial numbers use tabular body figures. The free-text timer in QA 121 already uses the body face and tabular figures in `anywhere.css`, outside this task. |
| 8 · 107 | Fixed in code. Airport alone sets the garage extrusion to ground level. The test point lies in all four overlapping garage fragments in the cached zoom 14 tiles. The original height expression remains for other features. |
| 9 · 205 | Fixed. The last word is a text link below the buttons on non-miss endings only. It keeps the trip ID in `#/closing?trip=<id>`. Reduced the space below the link to keep room for the airport disclosures. |

## Verification

From the project root on Node 22.23.5, all 18 tests passed. Syntax and whitespace checks passed.

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
git diff --check -- app/web/stage.js app/web/stage.css
```

Additional in-memory Node checks passed. I exercised the gap choice across 360 dial combinations, including missing and changed advertised distances. With simulated controls and half-second frames, all eight default trips held once for 3.5 seconds and focused the ending heading. I also checked both dialogs while running, paused and mid-hold, cleanup, a changed ending, a missed trip, pointer versus keyboard seeking, calm playback, simulated height cutoffs and Follow collision geometry.

## Browser checks remaining

The single preview attempt, `app/.venv/bin/python -B -m http.server 4196 --bind 127.0.0.1 --directory app/web`, failed on bind with `PermissionError`. I reviewed the existing QA captures. New pixels, native Tab order and WebGL rendering remain unverified.

Use the running app or start it with `(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)`. Reload before each check.

- At 1440 × 900 and 1280 × 720 open `http://127.0.0.1:4174/?r=6#/trip/clinic/play?t=0&go=1`. Check the transfer, hold at 21 and stable picture while paging long text. Repeat Whistle from 17, Airport from 44 and Market from 0. Check the garage, fact units, button spacing, both airport disclosures and The last word. Spot-check the stacked layout at 390 px.
- During Whistle playback open each dialog and close with Escape or Close. Repeat when paused. Let playback finish, then press Tab once for Get the card. Drag the timeline across the ending and back to check focus stays on the slider.
- At 1280 × 720 open `http://127.0.0.1:4174/?r=6&comfort=text-xl,contrast-high,motion-calm,map-plain,easy-taps,spacing#/trip/ferry/play?t=8`. Check Follow clears the traveler and all curb entries fit. With the same settings try `#/trip/whistle/play?t=44&go=1` and `#/trip/airport/play?t=55&go=1`. Check the actions are visible before pressing More and all text remains reachable.
