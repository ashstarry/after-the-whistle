# Task: foundation (shared look, map factory, city data)
Read `tasks/_common.md` first.

You may write: `app/web/base.css`, `app/web/map.js`, `app/web/warm.js`, `app/data/city.json`, `app/web/styleguide.html`, `tasks/notes/foundation.md`.

1. `app/web/base.css`: turn the approved look in `prototype/look.css` into the shared base for the whole product.
   - `@font-face` for Atkinson Hyperlegible Next and Mono from `vendor/fonts/` (see how `prototype/look.css` / `prototype/style.css` load them; keep relative URLs valid from `app/web/`).
   - CSS variables for every token in BUILD-PLAN "Warm look tokens" (surfaces, text, line, owners with soft variants, persimmon, radii, shadows, spacing scale, type scale in rem).
   - Reset and base typography (body 18 px equivalent, generous line height), headings, links.
   - Components used on several screens: `.btn` (primary persimmon, quiet, large), `.chip`, `.card`, `.pill` status, `.owner-tag` for the four owner kinds (`host`, `transit`, `city`, `none`) each with colour + a text label slot + for `none` the cocoa hazard stripes, `.quote` plate (normal / old / alert), `.avatar` (circular picture with white ring, sizes s/m/l, `.is-hero` persimmon ring), `.fact` (big number + short label), `.sr-only`, focus ring (3 px, clearly visible on cream and on colour), `.phone` frame from frame 4.
   - Comfort classes on `<html>`: `.text-lg` (125 %), `.text-xl` (150 %) by scaling the root font size; `.contrast-high` (pure white surfaces, near-black text, darker owner colours, 2 px borders instead of shadows); `.motion-calm` (no ambient animation, transitions under 120 ms). All ambient keyframe animations must be scoped under `html.motion-full`.
   - Print basics (white background, hide chrome).
2. `app/web/map.js` per SPEC: `createMap(container, opts)` creates a MapLibre map with the warm style. Style URL: try `/tiles/style.json` first (local cache server); if that request fails, use `https://tiles.openfreemap.org/styles/liberty`. Apply `sunny()` and `SKY_WARM` from `warm.js` (copy of `prototype/warm.js`, improve only if needed), add 3D buildings as in `prototype/look.js`. Export `W`, `FC`, `line`, `point`, `measure`, `at`, `slice` (port the geometry helpers from `prototype/app.js`), `ownerColor(kind)`, and `addPerson(map, {at, img, label, hero}) -> marker` and `addPin(map, {at, label, sub, owner}) -> marker` using the avatar and pill styles (HTML markers with accessible names).
3. `app/data/city.json`: the data in `prototype/city.js` as JSON (`link`, `tram`, `monorail`, `ferry`, `lifts`, `stations`) plus `"source": "OpenStreetMap contributors"`.
4. `app/web/styleguide.html`: one page that shows every token and component above in normal, large text and high contrast (three columns or a switcher), plus one small live map from `createMap` with one person and one pin. This page is how the lead reviews your work.

Done means: `styleguide.html` opens from a static server rooted at `app/web/` with no console errors (reason about it carefully; you cannot open a browser), every class above exists, contrast of text on each owner colour and soft variant is at least 4.5:1 (compute it in a small node script and put the table in your notes).
