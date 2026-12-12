# Playable stage, round four

Changed `app/web/stage.js`, `app/web/stage.css`, `app/web/engine.js` and `app/web/engine.test.js`. The standalone preview already passes its query parameters to the stage. I left the preview, shared styles, router, cases and pictures alone.

## QA results

I reviewed the named stage screenshots in `tasks/_probe/qa2/`. The changes below are implemented. Pixel fit, real keyboard focus, screen reader output and WebGL still need a browser pass.

| QA | Change |
| --- | --- |
| 101 | The stage honors `go=1` after the map or its fallback renders. It waits one frame and 500 ms, honors `t` and dial values, and stays paused without the flag. Manual playback, seeking, adjusting guesses, opening a dialog or leaving the stage cancels a pending start. I checked the reading, text plan and card link builders for the flag. |
| 102 | The ending picture gives up height first. The portrait, text, actions and both airport summaries keep their space. If needed the card tightens spacing, then offers More. Opening a preview refits the card and brings the selected summary into view. Misses retain the small picture and complete fallback. |
| 103 | The verdict measures the wrapped content and tightens spacing on overflow. Evidence, verdict and ending cards all have a focusable scrolling region, edge fades and a separate More button that becomes Back to top if scrolling is needed. The phone keeps the map above the rail and cards. |
| A5, 104 | Each responsible owner gets a fixed number in case leg order, including alternatives. The visible numbers can skip. A striped stretch always says “No one” on the track or in a caption connected directly below a short segment. The scrubber and segment widths remain linear. |
| 105 | The ending action says “Get the card” and still opens the trip card. “Read this as text” still opens the plan. |
| 106 | Vehicle pills stay on one line and use the map's collision checks. The traveler pill has more room and uses the persona's name when the measured label is too wide. The full label remains accessible. Crowded departure flags give the last train extra width and balance wrapping. |
| 107 | With Follow on, the gap camera fits the full path below the measured banner, at a lower pitch with a zoom cap. Map labels, marker, vehicles and curb symbols step aside for the counter. Ordinary gap framing is also less steep. Follow off leaves the camera alone. |
| 108 | Play comes first in the stage DOM. The map, attribution and Follow remain keyboard accessible after the rail. |
| 109 | A miss keeps the traveler's position at the stop, labels the marker with the person's name and hides waiting vehicles at the ending. A successful boarding still shows the vehicle pulling away. |
| 110 | The announcement preserves punctuation already present in the closing line and adds sentence stops only where missing. |
| A28, 126 | The ferry rail uses the departure labels supplied by the case. The updated ferry case no longer contains the vessel names flagged in QA. The case owner supplies scene and source copy. |
| A39 | The updated whistle case supplies the seat switch. I exercised it in More guesses. Its default still gives 35 minutes to arrival and 10 to spare. |

## First minute and choices

The engine spends elapsed seconds at 3 trip-minutes per second on owned legs and 1 on unowned legs, including frames that cross a boundary. Frame steps are capped at one second. The first timed unowned leg gets one 3.5-second hold on entry, including when playback starts at its first minute. Seeking into the middle shows the scene immediately. Space or the play control continues during the hold. The side heading returns when the title clears. Calm motion uses a steady overview during playback, with no hold or counter.

The counter follows the measured path. It uses the leg's or case's rounded distance when within 1% of that path, otherwise the measured length rounded to meters. This gives 246 m for whistle, 625 m for the usual ferry walk, 760 m for its alternate route and 41 m for clinic's first transfer. Clinic's later 259 m walk plays at the slower pace without another hold. Section C's reading changes belong to the reading and case owners.

## Verification

Run from the project root.

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
git diff --check -- app/web/engine.js app/web/engine.test.js app/web/stage.js app/web/stage.css
```

All 18 tests passed, including new checks for exact stops and changes of pace within a frame. The suite covered all eight cases and 360 dial combinations. Syntax and whitespace checks passed.

I also ran temporary in-memory Node checks using the real stage, cases and map geometry helpers with simulated DOM dimensions, a map stand-in and a controlled frame clock. All eight default trips finished and held once for 3.5 seconds. Whistle held at minute 18 and reached its ending in 23.2 seconds after playback started with 100 ms frames. Checks included Space, manual cancellation, autoplay with and without a map, deep links, calm motion, replay, scrubbing, the clinic keys, airport disclosures, overflow controls, missed rides and unmount. A separate timing sweep checked 360 schedules against the sum of the per-leg playback times.

The single local preview attempt with `app/.venv/bin/python -B -m http.server 4194 --bind 127.0.0.1 --directory app/web` failed on bind with `PermissionError`. No new screenshots were written. For the browser pass, use the running app or start it with the following command.

```sh
(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)
```

Open each URL in a fresh page. Check 1440 × 900, 1280 × 720 and a 390 px phone.

- `http://127.0.0.1:4174/?r=4&comfort=text-xl,contrast-high#/trip/airport/play?t=48` — check the complete Back to the reading link, then navigate both cards by keyboard. Check More and Back to top if present.
- `http://127.0.0.1:4174/?r=4#/trip/airport/play?go=1&t=55` — check both closed summaries above the rail. Expand each and return to Play again.
- `http://127.0.0.1:4174/?r=4&comfort=motion-full#/trip/whistle/play?go=1` — check the first Tab, title, both stripe endpoints and counter. Let it finish, replay and press Space during the hold. Repeat with `comfort=motion-calm` and with `go` omitted.
- `http://127.0.0.1:4174/?r=4#/trip/clinic/play` — change the starting time and pace. Check stable keys, the first very short stripe and its caption. Also inspect the five show flags and the ferry success pill.
- `http://127.0.0.1:4174/?r=4#/trip/ferry/play?pace=careful&help=45&lift=false&t=68` and `http://127.0.0.1:4174/?r=4#/trip/whistle/play?pace=unhurried&detour=25&t=62` — check the miss copy and stationary marker, then the card and replay actions.
