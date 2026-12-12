# J2 — lower thirds and final assembly
Read `video/CONTRACT.md` first. Write only in `video/build/` (and test output under `video/build/_test/`).

## A. `video/build/assemble.mjs` (Node 22, runs ffmpeg; no npm packages)
`node video/build/assemble.mjs [--out video/out/after-the-whistle.mp4] [--only 02-home,03-reading] [--no-camera]`
Input: for each scene id in the contract's order, `video/clips/<id>.mp4` + `video/clips/<id>.json` (format in the contract);
optional narration `video/voice/NN.mp3` (NN = the scene's two digits; also accept .wav/.m4a); optional lower-third pictures
`video/out/lt/<id>-<k>.png` (1920x1080, transparent; k = index of the mark) made by part B.
Output: one H.264 (yuv420p, CRF about 18, 30 fps, 1920x1080, +faststart) MP4 with an AAC stereo track (silence where there is no narration).
Per scene, in this order:
1. Speed: apply the clip's `speeds` segments (setpts per segment, then concat). While a segment plays faster than 1x, show a small
   label bottom-right: "sped up 4x" (the factor). Marks and cameras after a sped segment must be re-timed to the new timeline.
2. Camera: ease (smoothstep, `ms` long) between the `cameras` keyframes as a crop-and-scale zoom centred on (x, y), clamped to the frame.
   Must be smooth (no integer-rounding jitter: e.g. upscale before zoompan, or another method you verify). `--no-camera` skips it.
3. Lower thirds: overlay each mark's PNG from its (re-timed) `t` for 4.0 s (or until 0.2 s before the next mark), 0.25 s fade in and out.
   If the PNG is missing, skip that mark with a warning.
4. Length: scene length = max(clip length after speed, narration length + 0.9 s). If the clip is shorter, freeze its last frame.
   Narration starts 0.35 s after the scene starts.
Between scenes: ffmpeg `xfade`, 01→02 `circleopen` 0.6 s; between product scenes (02…07) `smoothleft` 0.45 s; 07→08 `fade` 0.8 s.
Audio must stay in sync with its scene after the overlaps (compute offsets; narration never overlaps the next scene's narration).
Also write `video/out/timeline.json` (final start/end of each scene, re-timed marks) and print total length.
Build it as per-scene intermediate files then one final pass, so a single scene can be redone quickly. Clear error messages.

## B. Lower thirds
`video/build/lowerthird.html` + `video/build/lowerthirds.mjs`: for every mark in every `video/clips/*.json`, render a transparent
1920x1080 PNG `video/out/lt/<id>-<k>.png` with headless Chrome (puppeteer-core by relative path, see the contract; `omitBackground`).
Look: bottom-left, inside a 96 px safe margin; a solid cream panel with the product's cocoa border and rounded corners, the product's
typeface (read `app/web` CSS for colours and fonts; load fonts by relative file path); `title` in bold, `sub` under it in regular weight;
a small colour chip at the left whose colour depends on the title: starts with "Tavily" → sky, starts with "Claude" → persimmon,
otherwise → leaf. Sentence case, no all-caps, no gradients, no emoji. Readable at 1080p (title about 40 px, sub about 28 px).

## Test
Make synthetic clips with ffmpeg (`testsrc2`, different lengths, with fake json including speeds, cameras and marks, and a sine-tone
"narration") under `video/build/_test/`, run the whole assembly on them, and check with ffprobe: resolution, fps, duration equals the
sum you computed, audio present. Fix until it passes. Part B may be impossible to run in your sandbox: then make sure assemble works
without the PNGs, and say so.

Done means: the test passes, and your final message gives the exact commands the lead should run on real clips.
