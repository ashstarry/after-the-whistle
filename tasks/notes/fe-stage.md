# Playable stage

The five web files are ready. The engine has no browser dependency. The stage uses the shared map factory, base components, shell Sources dialog, comfort events and read-aloud hooks. Only this note and the five assigned web files were written.

## Verify from the project root

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
app/.venv/bin/python -B tools/check_case.py app/data/cases/whistle
```

All five tests passed against the actual case. The default arrival is +35 with 10 minutes left. Unhurried with 14 minutes arrives at +51, six minutes late. The continuity test covers all 48 pace and detour combinations at quarter-minute intervals. The largest walking step was 9.2 m. The trip-specific string check was clean.

I also exercised the stage with in-memory DOM and map stand-ins. Mount, both dial types in the case, a switch on a total-time example, seeking, the playback step cap, both endings, replay, the local sources dialog and cleanup passed. The vendored MapLibre Style accepted all 12 stage layers.

## Visual checks for the lead

The single local preview attempt failed when the sandbox denied binding the loopback port. I could not verify the live WebGL rendering, visual fit, touch gestures or screen reader output in a browser. On a machine with loopback available, start the app if needed.

```sh
cd app
.venv/bin/python -m uvicorn server.main:app --host 127.0.0.1 --port 4174
```

- Open `http://127.0.0.1:4174/stage-dev.html?t=21` at 1440 × 900. Compare with frame 3. Look for the yellow illustrated panel, four facts, clear portrait and alert, mixed owner track, two crossed departure times and green-topped result.
- Open `/stage-dev.html?t=21&pace=unhurried&detour=14`. The slower traveller is still with the escort at this time. Select Steady and drag the estimate through 18 and 21. The result should move through tight and missed while the clock stays at +21.
- Open `/stage-dev.html?t=30` to inspect the conflicting plates and their source list. Check the phone link under Before you leave. Try `?t=44` to see the final departure and closing, then `?t=60&pace=unhurried&detour=14` for the fallback. Play again should restart at zero.
- In `/#/trip/whistle/play?t=21`, try Space, dragging, Left and Right, Shift with those keys, dragging the map, and Follow. Verify the shell Sources and Comfort settings dialogs, read aloud, the text plan with edited dials, back to reading and the closing card link. The standalone page has no router.
- Repeat at 1280 × 720 and 390 px wide, including largest text and high contrast. Check scroll access to long evidence and that the rail fits. On a phone the map, rail and cards flow vertically. Calm stops ambient motion. Plain map hides buildings and crowd.

## Choices

- Open paused. Use the clock and dial query in the development page for reproducible screenshots. In the shell, explicit dial parameters take precedence over saved phone answers, then case defaults. The text plan receives current dials.
- A final deadline wait never reduces slack. The first reachable departure is yours. A total-time trip uses the open verdict. Playback follows the prototype’s brief departure or missed-arrival ending. The full rail remains scrubbable and extends when an estimate runs beyond the case clock.
- Neighbouring legs with one owner share a label and retain their seams. Narrow rails move the labels to a key. At crowded map locations, keep pins and give the traveller and alerts priority over overlapping captions.
- Scenes without art use the persona hero. Missing pictures use an initial. If the map cannot load, the hero remains behind the working controls and evidence. The closing replaces the scene on desktop and the map area on phones.
- No changes requested from other owners.
