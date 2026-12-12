# J1 — opening and closing cards
Read `video/CONTRACT.md` first. Write only in `video/cards/`.

Make two self-contained animated pages, opened by file:// in Chrome at 1280x720 CSS px (device scale 1.5) and screen-recorded in real time:
`video/cards/open.html` (9.0 s) and `video/cards/close.html` (11.0 s). Each sets `window.CARD_MS` and starts by itself on load.
They must look like the product: take the palette (CSS custom properties such as cream, cocoa, sun, persimmon, leaf, sky), the
typefaces and the logo mark from `app/web` (read its CSS and `index.html`; reference font and picture files by relative path,
e.g. `../../app/web/...`). Warm, light, flat illustrated look; no dark control-room look, no gradients as decoration, no stock effects.
Motion: one orchestrated sequence per card, eased (no linear moves), nothing flashes; text is on screen long enough to read
(at least 2.2 s per line). No reduced-motion branch: always animate. No sound. No text other than what is listed here.

## open.html (9 s)
- Picture: `app/web/art/whistle/story.jpg` (look at it first; also `hero.jpg`, `portrait.jpg` in the same folder), slow push-in (scale 1.00 → 1.06 over the whole card).
- 0.4 s: line 1 appears: "He leaves every game early."
- 3.2 s: line 2 appears under it: "Nobody can tell him what happens after the final whistle."
- 6.4 s: product name with the logo mark: "After the Whistle"
- From the start, small and quiet in a corner: "The people are fictional. The pages are real."
- Text sits on a solid cream panel beside or below the picture; it never covers a face.

## close.html (11 s)
- Picture: `app/web/art/whistle/arrive.jpg` (look at it first), slow push-in.
- 0.5 s: "The people here are fictional."  2.6 s: "The pages, and the gaps, are real."
- 5.0 s (the big moment, largest type on the card): "Everyone deserves to stay until the final whistle."
- 8.0 s: logo mark + "After the Whistle", and under it "github.com/ashstarry/after-the-whistle", and a quiet line "Built with Claude and Tavily".
- Hold the final frame; nothing moves in the last 1.2 s.

Done means: both files exist, work from file:// with no network, fit 1280x720 without scrollbars, and your final message lists
any picture or font path you used and anything you could not check.
