# Demo video: shared contract (read fully before writing anything)

Product: "After the Whistle" web app in `app/web` (plain ES modules, served at http://localhost:4174 by `app/server`).
We are making a 2:50 hackathon demo video, 1920x1080, 30 fps. Narration is recorded separately (text in `video/NARRATION.md`).
The lead has locked the storyboard, timing and all on-screen copy. Do not change copy, order or timing; do not invent product facts.
All on-screen text is English. No machine-written extra copy. Do not ask questions: choose, and note the choice in your final message.
Write only inside the paths your task file allows. Do not touch `app/`. No network installs (no npm install, no CDN, no remote fonts).
Node 22 is at `$HOME/.nvm/versions/node/v22.23.5/bin`. `ffmpeg`/`ffprobe` are at `/opt/homebrew/bin`.
`puppeteer-core` 26 is installed in `tasks/_probe/a11y/node_modules` (import it by relative path); Chrome is at
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. Your sandbox probably cannot reach localhost or start Chrome;
if so, write the code carefully from the app's source and say plainly what you could not run.

## Scenes (locked)
| id | what | target seconds | made by |
|---|---|---|---|
| 01-open | opening card | 9 | `video/cards/open.html` |
| 02-home | home map, hand-off labels, live lift alerts | 24 | scene script |
| 03-reading | Tavily + Claude read the hero trip | 30 | scene script |
| 04-play | play the trip, change a guess | 24 | scene script |
| 05-keep | card, translation, plan, How it works | 22 | scene script |
| 06-typed | typed trip, live API progress, result | 30 | scene script |
| 07-comfort | comfort (accessibility) settings | 20 | scene script |
| 08-close | closing card | 11 | `video/cards/close.html` |

## Recording harness (the lead writes `video/rec/harness.mjs`; scene scripts only use this API)
A scene script is `video/rec/scenes/<id>.mjs`:

```js
export const meta = { id: '02-home', target: 24 };
export default async function scene(h) { /* ... */ }
```

The harness opens the app at 1280x720 CSS pixels (device scale 1.5 → 1920x1080 video), full motion on
(`?comfort=motion-full` is already in the base URL, before the `#`), with a visible fake cursor, and records from the first `h.go`.
- `await h.go('#/route')` — load a route of the app (hash only, e.g. `'#/'`, `'#/trip/whistle'`). Extra comfort keys: `h.go('#/', { comfort: 'text-xl,contrast-high' })`.
- `await h.wait(ms)`
- `await h.waitFor(selectorOrFn, { timeout = 30000, text })` — waits for a visible element (optionally whose text includes `text`), or for a page function to return true.
- `await h.find(selector, text?)` — ElementHandle of the first visible match (optionally by text); throws with a clear message if none.
- `await h.move(target, { ms = 700 })` — glide the cursor to the centre of target (selector string, ElementHandle, or `{x, y}` CSS px). Real mouse move, so hover effects fire.
- `await h.click(target, { ms = 700 })` — glide, small pause, click (shows a click ripple).
- `await h.type(target, text, { cps = 28 })` — click the field and type visibly.
- `await h.key('Escape')`
- `await h.scroll(target, dy, { ms = 900 })` — smooth-scroll the element (or the page if target is null) by dy px.
- `h.mark(title, sub)` — lower-third caption from this moment (shown about 4 s in the final video). Use exactly the texts given in the task.
- `h.speed(factor)` — from this moment the final video plays at this speed (e.g. 4 while waiting); call `h.speed(1)` to end it.
- `h.camera(target, scale, { ms = 800 })` — the final video eases to a zoom centred on target (selector / handle / null for full frame, scale 1–1.6). `h.camera(null, 1)` returns to full frame.
- `h.page` — the raw Puppeteer page, for anything else (e.g. `h.page.evaluate`).
- `h.log(msg)`
Rules for scene scripts: find selectors and button texts by reading `app/web/*.js`; prefer stable class names and visible text;
never use fixed sleeps where a `waitFor` is possible; every pause where the viewer must read is at least 1.2 s; the scene's real
length (after speed-ups) should be within 2 s of its target; end each scene with `await h.wait(800)`.
Do not click the microphone button (it would raise a permission prompt). Do not make sound.

## Files the harness writes for each scene
`video/clips/<id>.mp4` (1920x1080) and `video/clips/<id>.json`:
`{ "id", "duration", "marks": [{ "t", "title", "sub" }], "speeds": [{ "t", "factor" }], "cameras": [{ "t", "ms", "x", "y", "scale" }] }`
(`t` in seconds of the raw clip; camera `x`,`y` are the zoom centre as fractions 0–1 of the frame).
