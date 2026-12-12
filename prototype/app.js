// After the Whistle — interactive prototype.
// Notices are a dated snapshot (Fri Dec 11, 2026). Walking geometry is from OpenStreetMap. Paces and the detour time are the user's guesses.
import * as maplibregl from './vendor/maplibre/maplibre-gl.mjs';
import { GEO } from './geo.js';

const $ = (id) => document.getElementById(id);
// Ambient motion (orbit, pulses, entrances) follows the system setting and can be switched in the page.
// Playback itself is started by the person, like a video, and always animates.
const motion = { full: !matchMedia('(prefers-reduced-motion: reduce)').matches };
function applyMotion() {
  document.documentElement.classList.toggle('motion-full', motion.full);
  document.documentElement.classList.toggle('motion-calm', !motion.full);
  const b = document.getElementById('motion');
  b.textContent = motion.full ? 'Motion: full' : 'Motion: calm';
  b.setAttribute('aria-pressed', String(motion.full));
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, f) => a + (b - a) * f;

/* ---------- geometry ---------- */
const RAD = Math.PI / 180;
function metres(a, b) {
  const x = (b[0] - a[0]) * RAD * Math.cos(((a[1] + b[1]) / 2) * RAD);
  const y = (b[1] - a[1]) * RAD;
  return 6371000 * Math.hypot(x, y);
}
function measure(line) {
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + metres(line[i - 1], line[i]));
  return { line, cum, len: cum[cum.length - 1] };
}
function at(m, d) {
  d = clamp(d, 0, m.len);
  let i = 1;
  while (i < m.cum.length - 1 && m.cum[i] < d) i++;
  const span = m.cum[i] - m.cum[i - 1] || 1;
  const f = (d - m.cum[i - 1]) / span;
  return [lerp(m.line[i - 1][0], m.line[i][0], f), lerp(m.line[i - 1][1], m.line[i][1], f)];
}
function slice(m, d0, d1) {
  d0 = clamp(d0, 0, m.len); d1 = clamp(d1, 0, m.len);
  const pts = [at(m, d0)];
  for (let i = 0; i < m.line.length; i++) if (m.cum[i] > d0 && m.cum[i] < d1) pts.push(m.line[i]);
  pts.push(at(m, d1));
  return pts;
}
const lineF = (coords, props) => ({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: coords } });
const FC = (features) => ({ type: 'FeatureCollection', features });

const mid = [lerp(GEO.seat[0], GEO.gate[0], 0.55) + 0.00016, lerp(GEO.seat[1], GEO.gate[1], 0.55)];
const LEG = {
  escort: measure([GEO.seat, mid, GEO.gate]),
  gap: measure(GEO.gap),
  detour: measure([GEO.depot, GEO.platform]),
  rail: measure(GEO.rail),
};
const stationCentre = GEO.stationPoly.reduce((a, p) => [a[0] + p[0] / GEO.stationPoly.length, a[1] + p[1] / GEO.stationPoly.length], [0, 0]);

/* ---------- the model: 60 minutes you can drag ---------- */
const DEPS = [10, 20, 45];
const LAST = 45;
const TMAX = 60;
const SPEED = 1.15; // timeline minutes per real second
const PACES = { steady: { wait: 10, escort: 8, gap: 7 }, unhurried: { wait: 15, escort: 12, gap: 10 } };
const state = { t: 0, playing: false, started: false, pace: 'steady', detour: 10, follow: true };

function plan() {
  const p = PACES[state.pace];
  const a = p.wait, b = a + p.escort, c = b + p.gap, T = c + state.detour;
  const dep = DEPS.find((d) => d >= T) ?? null;
  return { a, b, c, T, dep, end: dep !== null ? Math.min(TMAX, dep + 3.2) : Math.min(TMAX, Math.max(T, LAST) + 3) };
}
function sceneAt(t, p) {
  if (!state.started) return 'intro';
  if (t < p.a) return 'wait';
  if (t < p.b) return 'escort';
  if (t < p.c) return 'gap';
  if (t < p.T) return 'depot';
  return 'platform';
}
const trainOffset = (dt) => (dt <= 0 ? 0 : Math.min(LEG.rail.len, 240 * dt * dt));
function whereAt(t, p) {
  if (t < p.a) return { pos: GEO.seat, label: 'Dad and me' };
  if (t < p.b) return { pos: at(LEG.escort, ((t - p.a) / (p.b - p.a)) * LEG.escort.len), label: 'With the escort' };
  if (t < p.c) return { pos: at(LEG.gap, ((t - p.b) / (p.c - p.b)) * LEG.gap.len), label: 'On our own' };
  if (t < p.T) return { pos: at(LEG.detour, ((t - p.c) / (p.T - p.c)) * LEG.detour.len), label: 'With station staff' };
  if (p.dep !== null && t > p.dep) {
    const s = trainOffset(t - p.dep);
    return { pos: at(LEG.rail, s + 60), label: 'On the train', riding: true, gone: s >= LEG.rail.len - 200 };
  }
  return { pos: GEO.platform, label: p.dep === null ? 'Missed the last train' : 'On the platform' };
}

/* ---------- DOM ---------- */
const stage = $('stage'), panel = $('panel'), scrub = $('scrub'), needle = $('needle'), track = $('track');
const scenes = [...panel.querySelectorAll('.scene')];
const flags = [...document.querySelectorAll('.flag')];
const segs = Object.fromEntries([...track.querySelectorAll('.seg')].map((s) => [s.dataset.k, s]));
let scene = 'intro';

function setScene(name) {
  if (name === scene) return;
  scene = name;
  stage.dataset.scene = name;
  for (const s of scenes) s.classList.toggle('is-active', s.dataset.scene === name);
  panel.scrollTop = 0;
}
const mmss = (min) => {
  const s = Math.max(0, Math.round(min * 60));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

function layoutTrack() {
  const p = plan();
  const pc = (v) => `${clamp((v / TMAX) * 100, 0, 100)}%`;
  const put = (k, from, to) => { segs[k].style.setProperty('--l', pc(from)); segs[k].style.setProperty('--w', pc(Math.max(0, Math.min(to, TMAX) - from))); };
  put('wait', 0, p.a); put('escort', p.a, p.b); put('gap', p.b, p.c); put('detour', p.c, p.T);
  put('platform', p.T, p.dep ?? p.T);
  for (const f of flags) f.classList.toggle('is-yours', Number(f.dataset.dep) === p.dep);
  $('detour-out').textContent = `${state.detour} min`;

  const v = $('verdict');
  const before = $('verdict-n').textContent;
  if (p.T <= LAST) {
    const spare = LAST - p.T;
    $('verdict-k').textContent = 'Makes the last train';
    $('verdict-n').textContent = `${spare} min to spare`;
    $('verdict-s').textContent = spare < 5
      ? 'That is tight. One slow crossing and it is gone. Ask the station how long the detour really takes.'
      : `On the platform ${p.T} minutes after the whistle.${p.T <= 20 ? ' You might even catch the +20, if it is not full.' : ' The two earlier trains will have left.'}`;
    v.classList.toggle('is-tight', spare < 5); v.classList.remove('is-miss');
    $('platform-title').textContent = `On the platform with ${spare} ${spare === 1 ? 'minute' : 'minutes'} to spare.`;
    $('platform-text').textContent = 'You board the last train to Tacoma. This holds only if the staff detour takes what you guessed.';
  } else {
    $('verdict-k').textContent = 'Misses the last train';
    $('verdict-n').textContent = `by ${p.T - LAST} min`;
    $('verdict-s').textContent = 'Bus 594 leaves 2nd Ave Ext S & S Jackson St every 30 minutes until 11:22 pm.';
    v.classList.remove('is-tight'); v.classList.add('is-miss');
    $('platform-title').textContent = 'The last train has gone.';
    $('platform-text').textContent = 'Bus 594 leaves 2nd Ave Ext S & S Jackson St every 30 minutes on Sunday evenings until 11:22 pm, and reaches Tacoma Dome Station about 45 minutes later.';
  }
  if (before && before !== $('verdict-n').textContent) { v.classList.remove('bump'); void v.offsetWidth; v.classList.add('bump'); }
  dirty = true;
}

let trackW = 0;
function sizeUp() { trackW = track.clientWidth; dirty = true; applyPadding(); }
function drawRail(t) {
  needle.style.setProperty('--x', `${(t / TMAX) * trackW - 1.5}px`);
  $('clock').textContent = `+${mmss(t)}`;
  const sub = $('clock-sub');
  if (!state.started) { sub.textContent = 'after the final whistle'; sub.classList.remove('is-gone'); }
  else if (t < LAST) { sub.textContent = `last train in ${mmss(LAST - t)}`; sub.classList.remove('is-gone'); }
  else { sub.textContent = 'the last train has left'; sub.classList.add('is-gone'); }
  for (const f of flags) f.classList.toggle('is-gone', t > Number(f.dataset.dep));
  if (document.activeElement !== scrub) scrub.value = t;
  scrub.setAttribute('aria-valuetext', `${Math.round(t)} minutes after the final whistle`);
}

/* ---------- controls ---------- */
function setPlaying(on) {
  state.playing = on;
  $('play').classList.toggle('is-playing', on);
  $('play').setAttribute('aria-label', on ? 'Pause' : 'Play');
}
function begin(from = 0) {
  state.started = true; state.t = from; state.follow = true; $('follow').hidden = true;
  dirty = true; setPlaying(true);
}
$('start').addEventListener('click', () => begin(0));
$('replay').addEventListener('click', () => begin(0));
$('play').addEventListener('click', () => {
  if (!state.playing && state.t >= plan().end - 0.05) return begin(0);
  state.started = true; setPlaying(!state.playing);
});
scrub.addEventListener('input', () => { state.started = true; state.t = Number(scrub.value); setPlaying(false); dirty = true; });
for (const input of document.querySelectorAll('input[name="pace"]')) {
  input.addEventListener('change', () => { state.pace = input.value; layoutTrack(); });
}
$('detour').addEventListener('input', (e) => { state.detour = Number(e.target.value); layoutTrack(); });
$('follow').addEventListener('click', () => { state.follow = true; $('follow').hidden = true; });
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || !state.started) return;
  if (e.target.closest('button, a, input, dialog, summary')) return;
  e.preventDefault(); setPlaying(!state.playing);
});
for (const [btn, dlg] of [['open-card', 'card'], ['open-sources', 'sources']]) {
  $(btn).addEventListener('click', () => { setPlaying(false); $(dlg).showModal(); });
  $(dlg).addEventListener('click', (e) => { if (e.target === $(dlg)) $(dlg).close(); });
}
addEventListener('resize', sizeUp);
let orbitFrom = performance.now();
$('motion').addEventListener('click', () => { motion.full = !motion.full; orbitFrom = performance.now(); applyMotion(); });
applyMotion();

/* ---------- map: a dusk city built from the open style ---------- */
const C = { night: '#0b1730', venue: '#56c07a', rail: '#6aa5ff', amber: '#f2a93b', ink: '#14274a' };

function dusk(style) {
  delete style.sources.ne2_shaded;
  const keep = [];
  for (const l of style.layers) {
    const id = l.id, t = l.type, paint = l.paint || {};
    l.layout = l.layout || {};
    if (t === 'raster' || /^(boundary|poi|aeroway|airport)/.test(id) || /one_way|shield/.test(id) || id === 'road_area_pattern' || id === 'park_outline' || id === 'building') continue;
    if (t === 'background') l.paint = { 'background-color': C.night };
    else if (t === 'fill') {
      if (id === 'water') l.paint = { 'fill-color': '#070f22' };
      else if (id === 'landuse_pitch') l.paint = { 'fill-color': '#1f6a43', 'fill-opacity': 0.9 };
      else if (/^(park|landcover)/.test(id)) l.paint = { 'fill-color': '#11302a', 'fill-opacity': 0.7 };
      else l.paint = { 'fill-color': '#122447', 'fill-opacity': 0.6 };
    } else if (t === 'line') {
      let color = '#2a3f6b';
      if (/casing/.test(id)) color = C.night;
      else if (/rail/.test(id)) color = /hatching/.test(id) ? '#3d5078' : '#51648f';
      else if (/motorway|trunk_primary/.test(id)) color = '#3d5590';
      else if (/secondary_tertiary/.test(id)) color = '#34497c';
      else if (/path_pedestrian/.test(id)) color = '#42578a';
      else if (/^waterway/.test(id)) color = '#070f22';
      const next = { 'line-color': color };
      for (const k of ['line-width', 'line-dasharray', 'line-gap-width']) if (paint[k] !== undefined) next[k] = paint[k];
      l.paint = next;
    } else if (t === 'fill-extrusion') {
      const h = ['coalesce', ['get', 'render_height'], 6];
      l.paint = {
        'fill-extrusion-color': ['interpolate', ['linear'], h, 0, '#1f335c', 40, '#2c4373', 160, '#3e5892'],
        'fill-extrusion-height': h,
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.95,
      };
      l.minzoom = 13;
    } else if (t === 'symbol') {
      delete l.layout['icon-image'];
      l.paint = {
        'text-color': /^highway-name/.test(id) ? '#8091b8' : /^water/.test(id) ? '#42547e' : '#c9d2e6',
        'text-halo-color': C.night, 'text-halo-width': 1.3,
      };
    }
    keep.push(l);
  }
  style.layers = keep;
  style.light = { anchor: 'viewport', color: '#ffd9a6', intensity: 0.45, position: [1.3, 215, 35] };
  return style;
}

const OVERVIEW = { center: [-122.3307, 47.5968], zoom: 15.55, pitch: 56, bearing: -24 };
const cam = { ...OVERVIEW, center: [...OVERVIEW.center] };
let map = null, ready = false, dirty = true;
let who = null, whoLabel = null;

function applyPadding() {
  if (!map) return;
  const wide = innerWidth > 820;
  map.setPadding(wide ? { left: innerWidth > 1100 ? 430 : 380, right: 20, top: 70, bottom: innerWidth > 1100 ? 190 : 260 } : { left: 0, right: 0, top: 0, bottom: 0 });
}

async function boot() {
  let style;
  try {
    style = dusk(await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json());
  } catch (err) {
    $('map').classList.add('is-offline');
    console.warn('Map style could not be loaded', err);
    return;
  }
  map = new maplibregl.Map({
    container: 'map', style, ...OVERVIEW, maxPitch: 70, scrollZoom: false, attributionControl: { compact: true },
    fadeDuration: 0,
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  applyPadding();
  for (const ev of ['dragstart', 'rotatestart', 'pitchstart', 'zoomstart']) {
    map.on(ev, (e) => { if (e.originalEvent && state.started) { state.follow = false; $('follow').hidden = false; } });
  }

  map.on('load', () => {
    try {
      map.setSky({ 'sky-color': '#0a1429', 'horizon-color': '#2b4170', 'fog-color': '#14274a', 'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.8, 'fog-ground-blend': 0.55 });
    } catch (err) { /* sky is decoration */ }

    const ring = (poly, kind) => ({ type: 'Feature', properties: { kind }, geometry: { type: 'Polygon', coordinates: [poly] } });
    map.addSource('zones', { type: 'geojson', data: FC([ring(GEO.stadium, 'venue'), ring(GEO.stationPoly, 'rail'), ring(GEO.platformPoly, 'rail')]) });
    const byKind = ['match', ['get', 'kind'], 'venue', C.venue, 'gap', C.amber, C.rail];
    map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', paint: { 'fill-color': byKind, 'fill-opacity': 0.16 } }, 'building-3d');
    map.addLayer({ id: 'zone-glow', type: 'line', source: 'zones', paint: { 'line-color': byKind, 'line-width': 12, 'line-blur': 10, 'line-opacity': 0.5 } });
    map.addLayer({ id: 'zone-line', type: 'line', source: 'zones', paint: { 'line-color': byKind, 'line-width': 2.5 } });

    // the plan, drawn faintly from the start
    map.addSource('plan', { type: 'geojson', data: FC([lineF(LEG.escort.line, { kind: 'venue' }), lineF(LEG.gap.line, { kind: 'gap' }), lineF(LEG.detour.line, { kind: 'rail' })]) });
    map.addLayer({ id: 'plan-line', type: 'line', source: 'plan', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': byKind, 'line-width': 4, 'line-opacity': 0.42, 'line-dasharray': [0.6, 1.8] } });

    // the crowd leaving (illustration)
    map.addSource('crowd', { type: 'geojson', data: FC([]) });
    map.addLayer({ id: 'crowd', type: 'circle', source: 'crowd', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 15, 2, 18, 5], 'circle-color': '#f6e3bd', 'circle-opacity': 0.7, 'circle-stroke-width': 1, 'circle-stroke-color': '#0b1730' } });

    // what has been travelled
    map.addSource('done', { type: 'geojson', data: FC([]) });
    const round = { 'line-cap': 'round', 'line-join': 'round' };
    map.addLayer({ id: 'done-case', type: 'line', source: 'done', layout: round, paint: { 'line-color': C.night, 'line-width': 12 } });
    map.addLayer({ id: 'done-line', type: 'line', source: 'done', layout: round, filter: ['!=', ['get', 'kind'], 'gap'], paint: { 'line-color': byKind, 'line-width': 6.5 } });
    map.addLayer({ id: 'done-gap', type: 'line', source: 'done', filter: ['==', ['get', 'kind'], 'gap'], paint: { 'line-color': C.amber, 'line-width': 8, 'line-dasharray': [0, 4, 3] } });

    map.addSource('kerbs', { type: 'geojson', data: FC(GEO.kerbs.map((k) => ({ type: 'Feature', properties: { kind: k.kind }, geometry: { type: 'Point', coordinates: k.p } }))) });
    map.addLayer({ id: 'kerbs', type: 'circle', source: 'kerbs', minzoom: 16.2, paint: {
      'circle-radius': 5.5,
      'circle-color': ['match', ['get', 'kind'], 'lowered', '#ffffff', C.night],
      'circle-stroke-width': 2.5,
      'circle-stroke-color': ['match', ['get', 'kind'], 'lowered', C.venue, C.amber],
    } });

    map.addSource('trains', { type: 'geojson', data: FC([]) });
    map.addLayer({ id: 'train-body', type: 'line', source: 'trains', layout: round, paint: { 'line-color': '#dfe8fb', 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 5, 18, 16] } });
    map.addLayer({ id: 'train-stripe', type: 'line', source: 'trains', paint: { 'line-color': C.rail, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 2.5, 18, 8] } });
    map.addLayer({ id: 'train-windows', type: 'line', source: 'trains', paint: { 'line-color': C.amber, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1, 18, 3], 'line-dasharray': [1.2, 1.2] } });

    const tag = (html, cls, lngLat, anchor, colour) => {
      const wrap = document.createElement('div');
      const el = wrap.appendChild(document.createElement('div'));
      el.className = `tag ${cls}`; el.innerHTML = html; if (colour) el.style.setProperty('--c', colour);
      return new maplibregl.Marker({ element: wrap, anchor }).setLngLat(lngLat).addTo(map);
    };
    tag('Lumen Field<small>stadium staff</small>', '', [-122.3327, 47.5949], 'right', C.venue);
    tag('Elevator 1 out<small>since Fri 6:59 pm</small>', 'tag-alert', stationCentre, 'bottom', null).setOffset([0, -26]);
    tag('S Line platform<small>station staff</small>', '', [-122.3295, 47.5969], 'left', C.rail).setOffset([10, 0]);

    const whoWrap = document.createElement('div');
    whoWrap.innerHTML = '<div class="who"><i></i><span>Dad and me</span></div>';
    whoLabel = whoWrap.querySelector('span');
    who = new maplibregl.Marker({ element: whoWrap }).setLngLat(GEO.seat).addTo(map);

    ready = true; dirty = true;
  });
}

/* crowd: deterministic, tied to the clock so it scrubs both ways */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const crowdPaths = GEO.crowd.map((c) => measure(c.path));
const rand = rng(20261213);
const people = Array.from({ length: 320 }, () => ({
  path: crowdPaths[Math.floor(rand() * crowdPaths.length)],
  delay: 0.4 + 24 * rand() ** 1.7,
  speed: 52 + 30 * rand(),
  dx: (rand() - 0.5) * 0.00007, dy: (rand() - 0.5) * 0.00005,
}));
function crowdAt(t) {
  const out = [];
  if (!state.started) return out;
  for (const p of people) {
    const d = (t - p.delay) * p.speed;
    if (d <= 0 || d >= p.path.len) continue;
    const [x, y] = at(p.path, d);
    out.push({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [x + p.dx, y + p.dy] } });
  }
  return out;
}

const ANTS = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];
let antStep = -1;

function drawMap(t, p, w) {
  who.setLngLat(w.pos);
  whoLabel.textContent = w.label;
  who.getElement().style.visibility = w.gone ? 'hidden' : 'visible';

  const done = [];
  if (t > p.a) done.push(lineF(slice(LEG.escort, 0, clamp((t - p.a) / (p.b - p.a), 0, 1) * LEG.escort.len), { kind: 'venue' }));
  if (t > p.b) done.push(lineF(slice(LEG.gap, 0, clamp((t - p.b) / (p.c - p.b), 0, 1) * LEG.gap.len), { kind: 'gap' }));
  if (t > p.c) done.push(lineF(slice(LEG.detour, 0, clamp((t - p.c) / (p.T - p.c), 0, 1) * LEG.detour.len), { kind: 'rail' }));
  map.getSource('done').setData(FC(done));

  const trains = [];
  for (const dep of DEPS) {
    if (t < dep - 9) continue;
    const s = trainOffset(t - dep);
    if (s < LEG.rail.len - 180) trains.push(lineF(slice(LEG.rail, s, s + 175), {}));
  }
  map.getSource('trains').setData(FC(trains));
  map.getSource('crowd').setData(FC(crowdAt(t)));
}

function cameraFor(now, p, w) {
  if (!state.started) return { ...OVERVIEW, bearing: motion.full ? OVERVIEW.bearing + (now - orbitFrom) * 0.0022 : OVERVIEW.bearing };
  const t = state.t;
  if (t < p.a) return { center: GEO.seat, zoom: 16.75, pitch: 60, bearing: -28 };
  if (t < p.b) return { center: w.pos, zoom: 17.05, pitch: 60, bearing: -14 };
  if (t < p.c) return { center: w.pos, zoom: 17.5, pitch: 64, bearing: 12 };
  if (t < p.T) return { center: w.pos, zoom: 17.45, pitch: 60, bearing: 40 };
  if (w.riding && !w.gone) return { center: w.pos, zoom: 15.5, pitch: 52, bearing: 14 };
  if (w.gone) return { ...OVERVIEW, zoom: 15.2 };
  return { center: GEO.platform, zoom: 16.7, pitch: 57, bearing: 26 };
}

let last = performance.now();
let lastT = -1;
function frame(now) {
  const dt = Math.min(1, (now - last) / 1000); last = now;
  const p = plan();
  if (state.playing) {
    state.t = Math.min(p.end, state.t + dt * SPEED);
    if (state.t >= p.end) setPlaying(false);
  }
  const t = state.t;
  const w = whereAt(t, p);
  setScene(sceneAt(t, p));
  if (t !== lastT || dirty) drawRail(t);

  if (ready) {
    if (t !== lastT || dirty) drawMap(t, p, w);
    {
      const step = scene === 'gap' && motion.full ? Math.floor(now / 85) % ANTS.length : 0;
      if (step !== antStep) { antStep = step; map.setPaintProperty('done-gap', 'line-dasharray', ANTS[step]); }
    }
    if (state.follow) {
      const target = cameraFor(now, p, w);
      const k = 1 - Math.exp(-dt * (state.started ? 2.4 : 1.2));
      cam.center[0] = lerp(cam.center[0], target.center[0], k);
      cam.center[1] = lerp(cam.center[1], target.center[1], k);
      cam.zoom = lerp(cam.zoom, target.zoom, k);
      cam.pitch = lerp(cam.pitch, target.pitch, k);
      cam.bearing += ((((target.bearing - cam.bearing) % 360) + 540) % 360 - 180) * k;
      map.jumpTo({ center: cam.center, zoom: cam.zoom, pitch: cam.pitch, bearing: cam.bearing });
    } else {
      const c = map.getCenter();
      cam.center = [c.lng, c.lat]; cam.zoom = map.getZoom(); cam.pitch = map.getPitch(); cam.bearing = map.getBearing();
    }
  }
  lastT = t; dirty = false;
  requestAnimationFrame(frame);
}

layoutTrack();
sizeUp();
boot();
requestAnimationFrame(frame);
