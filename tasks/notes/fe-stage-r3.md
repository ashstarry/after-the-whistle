# Playable stage, round three

Changed `app/web/stage.js`, `app/web/stage.css`, `app/web/engine.js` and `app/web/engine.test.js`. The standalone preview needed no changes. No case files or art were edited.

## QA disposition

I opened the screenshots named in the stage section and item 27. “Fixed” below describes the implementation. Browser verification is still outstanding.

| QA | Status | Change |
| --- | --- | --- |
| 1 | Fixed | The panel measures the wrapped evidence after scene, size, font and comfort changes. It crops the picture, tightens spacing and can omit a sliver of art to fit the entire scene. Longer scenes keep a small image, fade only at edges with more content and show a separate More button. More scrolls with overlap and becomes Back to top. The scrolling area accepts keyboard focus. |
| 2 | Fixed | The rail takes the height its content needs, starting at 152 px. The map uses the remaining height. At Larger, Largest, expanded spacing and narrower laptop widths, all dials move into More guesses. The clock and button stack in two rows, flags wrap, and the scrub target stays 44 px tall. The phone keeps a stacked, scrolling layout. |
| 3 | Fixed | The clock and flags use completed minutes from the case's local zeroClock, including noon and midnight rollover. Elapsed minutes stay visible. Absent or invalid start times use minutes and the named starting event. A clock already present in a flag label appears once. Only scheduled vehicles get the “Your departure” label. |
| 4 | Fixed | The playhead has top and bottom ticks with a clear space for the label. |
| 5 | Fixed | Short groups get numbers keyed to full owner names below the track. Adjacent legs of one owner share a label. The hover title, accessible group name and ordered leg list retain the full text. |
| 6 | Fixed | The first timed leg opens with the active timed route in view at a gentler pitch and a capped zoom, with room for both cards. Untimed onward previews stay out of the fit. Follow off still leaves the camera alone. |
| 7 | Fixed | Explicit scene art wins. Otherwise unowned legs use gap art and owned legs after the last timed gap or at the end use arrival art. This keeps the early streetcar transfer from triggering arrival art for the whole clinic trip. |
| 8 | Fixed | A centered card up to 720 px wide replaces the verdict and evidence over a dimmed map. It shows the upper part of the arrival picture, an overlapping portrait, the closing line, verdict and first outcome sentence, then the plan link and replay. Misses show a small gap picture and the entire fallback. |
| 9 | Fixed | More guesses aligns with the button horizontally and the top of the rail vertically, clamped to the viewport. |
| 10 | Fixed | All four curb labels use American spelling. The case key remains `kerbs`. |
| 11 | Fixed | The traveler pill uses one capped line. Long labels fall back to the case's short persona name. The marker keeps the full accessible label. |
| 12 | Fixed | Numeric fact values keep mono. Phrases, mixed labels and the verdict use the body face. Long verdict values have a smaller display size. |
| 13 | Fixed | Unused rail time has a solid sand fill. Stripes mark only unowned stretches. |
| 27 | Fixed in stage | American spelling throughout stage copy. Owner labels, keys, hover titles and accessible names consistently say “No one” for kind none, including older cases. Case quotes and other screens stay with their owners. |
| Top three, 2 | Fixed | During playback the title of each newly entered unowned stretch appears on a striped yellow surface for about 2.5 seconds. Follow pitches lower and looks along the path, then returns to leg framing. The heading is already in the panel and announced once. The overlay ignores pointer events. Calm skips the effect, and plain map keeps a flat camera. |

## Choices

- Seeking directly shows the scene or ending immediately. The title beat runs on playback, ends early on short legs and clears on pause or seek. Real clock times come only from the case, never from the device clock or parsing story text.
- At a successful scheduled boarding, playback lets the vehicle and passenger pull away for 3.6 seconds with the displayed clock held at departure. Trips without a scheduled departure finish at the last timed leg. No extra trip time or vehicle is invented. The airport's onward map previews are available on success only.
- The ending uses the verdict heading and resolved number together, followed by the first complete sentence of the verdict. A miss preserves all the fallback instructions. Art failures retain the initial block.

## Verification

Run from the project root.

```sh
node --test app/web/engine.test.js
node --check app/web/stage.js
git diff --check -- app/web/engine.js app/web/engine.test.js app/web/stage.js app/web/stage.css
```

All 16 tests passed across the eight current cases, including the 306 dial combinations, the separate whistle sweep and new clock tests. Syntax and whitespace checks passed.

I also ran temporary in-memory Node checks with stand-ins for the DOM, layout measurements, frames and camera, using the real cases, stage logic and map geometry helpers. These covered every default trip, the QA evidence times below, simulated overflow and More, dial placement at 1440, 1280 and 390 widths, Largest text, replan and seek, fallback art with explicit overrides removed, scheduled pull-away, replay, airport previews, calm motion, whistle and airport misses and unmount. I inspected crops of all eight arrival images. These checks do not measure browser layout or render WebGL.

The one local preview attempt failed with a sandbox permission error binding 127.0.0.1. No new screenshots were written. For browser verification use the running app, or start it locally.

```sh
(cd app && .venv/bin/python -B -m uvicorn server.main:app --host 127.0.0.1 --port 4174)
```

Open a fresh page to reload the modules. These commands print the panel checks and opening views.

```sh
for item in market:0 market:14 encore:12 encore:35 clinic:28 dimsum:9 airport:48 whistle:21 whistle:30 ferry:20 show:76; do
  printf 'http://127.0.0.1:4174/?r=3#/trip/%s/play?t=%s\n' "${item%:*}" "${item#*:}"
done
for id in whistle market encore clinic dimsum ferry show airport; do
  printf 'http://127.0.0.1:4174/?r=3#/trip/%s/play\n' "$id"
done
```

Check 1440 × 900, 1280 × 720 and a 390 px phone. Look for complete text or the fade and More button, including the last source line. Check Largest plus high contrast on whistle and the five show flags. Verify native tab focus, Escape and focus return, touch scrubbing, screen reader announcements, and map labels around the avatar.

Play whistle from minute 17 through the gap with full motion and again with calm. Play from 44 for the train and closing card. Open `http://127.0.0.1:4174/?r=3#/trip/whistle/play?pace=unhurried&detour=14&t=51` for the miss. Check the fallback and Play again. At airport minute 56 check 12:06 am, the vehicle beside the card and both onward previews. Actual pixel fit, camera movement and assistive technology behavior need this browser pass.
