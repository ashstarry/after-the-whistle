# Stage accessibility, round five

Changed only `app/web/stage.js`, `app/web/stage.css` and this note. The engine needed no change. I checked the final “Flat artwork” block against HEAD and it is unchanged.

| Audit | Status and decision |
| --- | --- |
| 5 | Fixed. The focusable MapLibre canvas names the trip, points to “Read this as text” and references the existing list of timed stretches and owners. Removed the label from the generic wrapper. |
| 6 | Fixed. During playback the scrubber updates its value text on scene changes. Pause and seek give the current minute, including pauses within a leg. The visible clock, slider position and scene announcements keep their timing. |
| 7 | Fixed. The accessible names for More and Back to top identify “this stretch” on evidence and “the trip outcome” on verdict and ending cards. Kept the visible labels to preserve fit. |
| 8 | Fixed. The three inner scroll areas are named groups. They remain keyboard focusable when they overflow. |
| 9 | Fixed. Both Follow symbols, the vehicle check and the departure check have empty CSS alternative text. Follow retains its pressed state and the departure retains its spoken label. |
| 10 | Fixed. The finished map keeps its Tab stop and draws the focus outline 6 px inside the canvas. |
| 11 | Fixed. The existing playhead already has two ticks. Shortening them as text grows widens the center gap without moving the labels or changing the stripes. Raising the transparent “No one” label alone would still show the line through it. |
| 12 | Fixed with the suggested Play hint. Play stays first and describes the Space shortcut and where to find the current stretch. The hint is removed for Pause, Continue and Play again. |

## Verification

Run from the project root with Node 22 on PATH.

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
git diff --check -- app/web/stage.js app/web/stage.css
```

All 18 tests passed on Node 22.23.5. Syntax and whitespace checks passed. In-memory Node checks with simulated controls exercised the panel labels, map attributes and playback functions across the eight default cases. With the hold omitted, uninterrupted Whistle wrote the scrubber text at minutes 0, 10, 18, 25, 35 and 45. Pause, seek and replay also passed.

## Browser checks still needed

The single preview attempt with `app/.venv/bin/python -B -m http.server 4195 --bind 127.0.0.1 --directory app/web` failed on bind with `PermissionError`. I reviewed the existing audit capture and measurements. I could not verify the updated pixels, accessibility tree or speech in a browser. I did not rerun the audit script because it writes outside the allowed files.

Use the running app or start it with `(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)`. Open fresh pages at 1440 × 900, 1280 × 720 and 390 px wide.

- `http://127.0.0.1:4174/?r=5#/trip/whistle/play?t=0` — Tab to Play and check the hint. Focus the scrubber, press Space, pause partway through a leg, then seek with arrows. Check the canvas name and description, Follow in both states and the departure label. Listen for scene changes without a stream of minutes or spoken check marks.
- `http://127.0.0.1:4174/?r=5&comfort=text-xl,contrast-high#/trip/whistle/play?t=21` — Check both ticks clear “No one” and the slider still drags. Check the landmark list and both overflow button names as the panel scrolls.
- `http://127.0.0.1:4174/?r=5#/trip/whistle/play?t=44` — Press Space, wait for the ending, then Tab to the canvas. Check the inset ring around the map and the centered picture without a round portrait. Replay and check the normal map focus returns.
