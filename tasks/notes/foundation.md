# Foundation

## What shipped

- `app/web/base.css` has the shared warm palette, local fonts, type and spacing scales, controls, plates, frame, markers, comfort settings, focus and print rules. `app/web/styleguide.html` shows the components and all 65 root variables with controls for text size, contrast and motion. The guide uses the whistle case and its local pictures. The travellers are identified as fictional. No crowd is shown.
- `app/web/map.js` and `warm.js` provide the map factory, marker helpers, GeoJSON helpers and metre-based path functions. `app/data/city.json` contains the six unchanged collections from `prototype/city.js` and the source credit. The collections hold 12 Link lines, 8 tram lines, 13 monorail lines, 6 ferry entries, 50 lifts and 7 station entries.
- No changes requested from other builders.

## Choices for screen owners

- Body type is 1.125rem, or 18 px at the default browser size. Root scaling preserves the browser preference. The guide starts with the system motion preference. The phone uses the frame 4 widths and corners and grows vertically with its content.
- Use `.btn` or `.btn.btn-primary`, `.btn.btn-quiet` and `.btn.btn-lg`. Status pills use `.is-ready` or `.is-alert`. Use `<span class="owner-tag" data-owner="host"><span>Stadium staff</span></span>` with the case label. Add `.is-solid` for a saturated tag. The other kinds are `transit`, `city` and `none`. The stripe sample stays clear of the text. Descendants of a `data-owner` element can use `--owner`, `--owner-soft` and `--on-owner`.
- Keep the approved fills. White on leaf and persimmon failed at 4.04 and 3.75 respectively, so both use deep brown ink in normal mode. Use `--on-host`, `--on-transit`, `--on-city`, `--on-none`, `--on-persimmon` and `--on-soft` for the corresponding text. High contrast keeps the solid owner accents and uses white soft surfaces. The focus indicator has a white band and a 3 px dark outline.
- A `.quote` accepts a blockquote and figcaption, and `data-kind="old"` or `data-kind="alert"`. Avatars accept `s`, `m`, `l` and `is-hero`. A `.fact` pairs a strong or b element with a span. A `.phone` wraps `.screen` with an optional image and `.screen-body`.
- Pass raw paths or `measure(path)` to `at` and `slice`. Reuse the measured object on animation frames. Reverse slices keep intermediate points. Map markers default to labelled images. An optional `onClick` creates a native button for interactive markers. The factory defaults to the prototype city camera with interaction enabled. It keeps Liberty’s `building-3d` layer, rebuilding it from footprints when missing, and darkens water labels for readability. `ownerColor(kind)` picks up high contrast when called. Reapply paint properties on comfort changes for existing route layers.
- The guide uses a switcher so settings can be combined. On narrow maps the camera turns to keep both labels in view. The sample copy, quotes, call link, seat and alert coordinates are a static snapshot of the whistle case.

## Verification

Run from the repository root. The checks below passed with Node 22. I also exercised the guide controls in a mock DOM, used the vendored Marker with a simulated map, and tested the factory with local success, 404, 500, invalid JSON and rejected fetches. All fallback cases requested Liberty second.

```sh
node --check app/web/map.js
node --check app/web/warm.js
sed -n '/<script type="module">/,/<\/script>/{/<script/d; /<\/script/d; p;}' app/web/styleguide.html | node --input-type=module --check
awk '/^```js$/{emit=1;next} /^```$/{emit=0} emit' tasks/notes/foundation.md | node --input-type=module
```

For visual review, serve the static files on a machine with WebGL and network access. This command uses the saved upstream style as a static alias at the local style path, with the document root at `app/web/`.

```sh
app/.venv/bin/python -B - <<'PY'
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory="app/web", **kwargs)
    def translate_path(self, path):
        if path == "/tiles/style.json":
            return str(Path("app/data/tiles/style_liberty.upstream.json"))
        return super().translate_path(path)
ThreadingHTTPServer(("127.0.0.1", 4186), Preview).serve_forever()
PY
```

Open [the guide](http://127.0.0.1:4186/styleguide.html). Tab through the controls, check both markers over the warm buildings, combine 150% text with high contrast at 390 px and desktop widths, switch motion off and check print preview. For the fallback path, use `app/.venv/bin/python -B -m http.server 4186 --bind 127.0.0.1 --directory app/web` instead. A plain file server lacks `/tiles/style.json`, so developer tools may report the first request as a 404 even though the code handles it. The app server provides the cache route.

**Still unverified** — the task excludes browser and network use. I could not inspect rendering, live tiles or the browser console. The offline check below invokes the vendored style validator and stops before GPU initialization.

## Text contrast

Ratios use relative luminance of the foreground and background in sRGB. All comparisons pass 4.5 before rounding.

| Mode | Fill | Background | Text | Ratio |
| --- | --- | --- | --- | ---: |
| Normal | host | #2f8f5b | #160d08 | 4.75:1 |
| Normal | host-soft | #d3ecd9 | #3a2a22 | 10.93:1 |
| Normal | transit | #2f74d0 | #fff | 4.64:1 |
| Normal | transit-soft | #d8e7fb | #3a2a22 | 10.91:1 |
| Normal | city | #7b5cc9 | #fff | 4.98:1 |
| Normal | city-soft | #e6defa | #3a2a22 | 10.56:1 |
| Normal | none | #ffc233 | #3a2a22 | 8.48:1 |
| Normal | none-soft | #ffeaa6 | #3a2a22 | 11.45:1 |
| Normal | persimmon | #e2562f | #160d08 | 5.12:1 |
| High | host | #095533 | #fff | 8.90:1 |
| High | host-soft | #fff | #090705 | 20.11:1 |
| High | transit | #123f88 | #fff | 10.04:1 |
| High | transit-soft | #fff | #090705 | 20.11:1 |
| High | city | #492581 | #fff | 11.26:1 |
| High | city-soft | #fff | #090705 | 20.11:1 |
| High | none | #edaa00 | #090705 | 9.91:1 |
| High | none-soft | #fff | #090705 | 20.11:1 |
| High | persimmon | #972c0b | #fff | 7.83:1 |

<details>
<summary>Repeat the data, style and contrast checks</summary>

```js
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {CITY} from './prototype/city.js';
import {GEO} from './prototype/geo.js';
import {FC, line, point, measure, at, slice, ownerColor, W} from './app/web/map.js';
import {sunny, SKY_WARM} from './app/web/warm.js';
import {Style} from './app/web/vendor/maplibre/maplibre-gl.mjs';
const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const city = json('app/data/city.json');
assert.deepEqual(city, {...CITY, source:'OpenStreetMap contributors'});
const m = measure(GEO.gap);
assert.equal(Math.round(m.len), 246);
assert.deepEqual(at(m, -2), GEO.gap[0]);
assert.deepEqual(at(GEO.gap, m.len+2), GEO.gap.at(-1));
assert.deepEqual(slice(m, 0, m.len), GEO.gap);
assert.deepEqual(slice(GEO.gap, m.len, 0), GEO.gap.toReversed());
assert.deepEqual(at([[1,0],[1,0],[3,0]],measure([[1,0],[3,0]]).len/2),[2,0]);
assert.deepEqual(slice([[1,2]],0,0),[[1,2],[1,2]]);
assert.deepEqual(FC([line(GEO.gap),point(GEO.seat)]).features.map(f => f.geometry.type),['LineString','Point']);
assert.deepEqual(['host','transit','city','none'].map(ownerColor),[W.leaf,W.sky,W.plum,W.sun]);
console.log('City data, geometry and owners passed');
const html = read('app/web/styleguide.html'), css = read('app/web/base.css');
for (const [,url] of (html+css).matchAll(/(?:href="|src="|url\(")([^"]+)"/g)) {
  if (url.startsWith('#')) assert(html.includes('id="'+url.slice(1)+'"'),url);
  else if(!url.includes(':')) assert(existsSync('app/web/'+url),url);
}
for (const [,ref] of html.matchAll(/byId\('([^']+)'\)/g)) assert(html.includes('id="'+ref+'"'),ref);
for (const [,ref] of (html+css).matchAll(/var\((--[\w-]+)/g)) assert(css.includes(ref+':'),ref);
const trip = json('app/data/cases/whistle/case.json');
for (const [,quote] of html.matchAll(/<blockquote>(.*?)<\/blockquote>/g)) assert(trip.sources.some(s=>s.quote===quote),quote);
for (const step of trip.card.steps) assert(html.includes(step.text),step.text);
console.log('Style guide references, quotes and phone steps passed');
const data = json('app/data/tiles/style_liberty.upstream.json');
for (const fallback of [false,true]) {
  const style = structuredClone(data);
  if (fallback) style.layers = style.layers.filter(l => l.id !== 'building-3d');
  const errors = [], stop = Symbol('stop before WebGL');
  const context = {fire(e){ errors.push(e.error?.message || String(e)) }, setGlobalState(){throw stop}};
  try {Style.prototype._load.call(context, {...sunny(style),sky:SKY_WARM}, {validate:true})}
  catch(e){if(e !== stop) throw e}
  assert.deepEqual(errors, []);
  assert(context._loaded);
  console.log('MapLibre style and sky passed, rebuilt buildings:', fallback);
}

const vars = selector => Object.fromEntries(
  [...css.split(selector + ' {')[1].split('}')[0].matchAll(/--([\w-]+): ([^;]+);/g)]
    .map(([, key, value]) => [key, value]));
function luminance(hex) {
  let digits = hex.slice(1);
  if (digits.length === 3) digits = [...digits].map(x => x+x).join('');
  const [r, g, b] = digits.match(/../g).map(x => parseInt(x, 16)/255)
    .map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
  return .2126*r + .7152*g + .0722*b;
}
for (const mode of ['Normal', 'High']) {
  const v = {...vars(':root'), ...(mode === 'High' ? vars('html.contrast-high') : {})};
  const color = key => v[key].replace(/var\(--([\w-]+)\)/g, (_, k) => color(k));
  function check(bg, fg, print = true) {
    const a = luminance(color(bg)), b = luminance(color(fg));
    const ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if (print) console.log('| '+[mode, bg, color(bg), color(fg), ratio.toFixed(2)+':1'].join(' | ')+' |');
    assert(ratio >= 4.5, mode+' '+bg+' / '+fg);
  }
  for (const kind of ['host', 'transit', 'city', 'none']) {
    check(kind, 'on-'+kind);
    check(kind+'-soft', 'on-soft');
  }
  check('persimmon','on-persimmon');
  for (const bg of ['cream','sand','white','peach','bay']) check(bg, 'cocoa', false);
  for (const bg of ['cream','sand','white']) check(bg, 'cocoa-soft', false);
  check('line', 'on-line', false);
}
```

</details>

