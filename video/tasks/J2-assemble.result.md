Implemented J2 in `video/build/`, including the assembler, lower-third renderer, cached scene intermediates and repeatable smoke test.

**Tests passed.** FFprobe confirmed 1920×1080 H.264, 30 fps, stereo AAC and faststart. The synthetic video ran 7.9667 seconds, within one frame of the calculated 7.95 seconds. Camera motion, caption fades, speed labels, narration synchronization and missing-PNG handling also passed.

**Run on real clips from the project root**

```bash
export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:/opt/homebrew/bin:$PATH"

node video/build/lowerthirds.mjs
node video/build/assemble.mjs --out video/out/after-the-whistle.mp4
```

Outputs are `video/out/after-the-whistle.mp4` and `video/out/timeline.json`.

**Choices:** Zero-based PNG indices, absolute timeline timestamps, subpixel camera interpolation and frame-rounded transition boundaries.

**Limitation:** Chrome aborted in the sandbox. Automatic approval review rejected the unsandboxed retry with “approval request failed.” The renderer is implemented, but actual Chrome-generated PNGs remain unverified. Assembly passed with synthetic transparent PNGs and with missing PNGs.

Repeat the smoke test with `node video/build/_test/smoke.mjs`.