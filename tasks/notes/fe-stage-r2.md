# Playable stage, round two

Changed only the five assigned web files and this note. No case edits.

## Verification

Run from the project root.

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
git diff --check -- app/web/engine.js app/web/engine.test.js app/web/stage.js app/web/stage.css app/web/stage-dev.html
rg 'Lumen|Sounder|594|246' app/web/engine.js app/web/engine.test.js app/web/stage.js app/web/stage.css app/web/stage-dev.html
```

All 15 tests passed. The last command had no matches. The cases changed during this pass. The final run covered 306 combinations across eight files, plus the full 48-setting whistle sweep. The case tests check defaults, every choice and switch, each range at its minimum, default and maximum, finite positions, 80 m per quarter minute outside rides, continuous joins including boarding and alighting, and resolved verdict fields. Encore is ok at 40 minutes with 12 unowned and tight at 41.

I also ran an in-memory smoke check using DOM and camera stand-ins and the vendored MapLibre Style validator. All eight trips mounted on default and alternate settings. Checked the layer definitions, plain-map visibility, Follow off, dialog focus return, scrub, replay, the playback step cap, hash and context parameters, art request caching and unmount. This did not render pixels.

The one local preview attempt failed with a sandbox denial binding 127.0.0.1. I could not inspect live WebGL, CSS sizing, native Escape handling, touch input or a screen reader. The visual checks below are outstanding. If the app is not running, start it from the project root.

```sh
(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)
```

Print the standalone preview links with this command. The standalone page uses the API first and falls back to the local case file.

```sh
for id in whistle market encore clinic dimsum ferry show airport; do
  printf 'http://127.0.0.1:4174/stage-dev.html?id=%s\n' "$id"
done
```

## Browser checks for the lead

At 1440 × 900 and 1280 × 720 check that changing trips keeps the desktop rail at 152 px. Verify all three visible controls fit, including the long stroller choices. Check keyboard focus in More guesses, Escape back to the opener, and Before you leave near the bottom of the screen. Hover a narrow segment for the owner. Try Largest text, high contrast, calm motion and plain map in the shell. On plain map check that buildings, crowd and paused drift are gone. Try a 390 px phone in portrait, including the ending, and check vertical scrolling without sideways spill.

| Standalone query | What to inspect |
| --- | --- |
| `?id=whistle&t=21` | Yellow panel, glowing stripes, kerbs, 10 minutes spare and two crossed offsets. Play from +44 for boarding and the closing at +45. |
| `?id=market&t=13` | Change the garage lift and inspect the alternate walk. Inspect the two extra guesses. |
| `?id=encore&t=31` | Monorail waiting, moving at +32 and arriving at +34. Change the queue to 16. Try the backup with the lift off. |
| `?id=clinic&t=10` | Streetcar at +11 through +21, then walking to the desk. |
| `?id=dimsum&streetcar=true&t=15` | Streetcar departure at +16. Inspect flush kerbs and the short final walk. |
| `?id=ferry&t=8` | Check crossings without sound. At +34 check the boat and both clock labels. Raise help to 25 to see the boat leave without the passenger. |
| `?id=show&t=72` | Tight result, clock times and offsets, last train at +76. Turn off the lift to miss it. |
| `?id=airport&t=54` | Close view at the lift, then the last train at +56. Open the two onward previews under the ending. Turn off the lift for a miss. |

In the shell open `http://127.0.0.1:4174/#/trip/whistle/play?detour=14&pace=unhurried&t=21`. Expect +21 and a six-minute miss. Scrub to +51 for the fallback. Play again starts at zero. Drag the map, scrub, then turn Follow back on. Check that a successful ending also appears on a direct seek to the departure.

## Decisions and case observations

- The rail uses up to three main dials, falling back to the first three if none are marked. Its height is capped at 30% of the area below the shell. At large text sizes the individual rail sections can scroll. On phones the stacked map uses the round-two 70% floor during the journey. The ending replaces the phone map until a preview opens.
- Explicit context parameters override the hash, then saved phone answers and case defaults. Development previews ignore saved answers. Explicit scene art takes priority. Suggested art is checked once per URL per page lifetime, including misses. Reload after dropping in new files.
- The first reachable scheduled vehicle within the deadline is highlighted. The card appears at its departure, with a short pull-away during playback while the displayed clock stays put. Other trips finish at the end of the last timed leg, including any deadline wait. A missed departure leaves the person on the approach or platform according to the itinerary. The animation never moves a late traveller ahead just to stage a miss.
- The clinic, dimsum and encore movers have no departure times. Matching route endpoints identify timed rides. An unmatched unscheduled vehicle stays at its stop. Where stop pins and tracks differ, the animation blends across the join. The underlying evidence is unchanged. Only marks with coordinates can be drawn. Some supporting lists contain only OSM IDs.
- The airport ride and hotel walk both have zero clock minutes. The ride has a separate 39-minute description. Treating their endpoints as timed positions would jump the traveller across the city, even on a miss. They are separate map previews under the ending. The timed passenger stays at the airport until boarding. No onward duration is added to the verdict.
- MapLibre's within expression does not handle building polygons in this version. The tint uses zero polygon distance, so footprints touching the zone boundary can also take the tint. The glow, owner fills, chunky vehicles and leg-specific marks all use the shared palette.
- In the latest data the largest set is five dials. The earlier data had up to eight and also passed the combination sweep. The show portrait and scenes, plus ferry and airport scenes, were absent at the last art check. Initials are expected there until the art arrives. No missing plate sources or invalid read dates found.
