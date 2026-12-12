// The look board, warm version. Real map, placeholder trips (only the first one is researched).
import * as maplibregl from './vendor/maplibre/maplibre-gl.mjs';
import { sunny, SKY_WARM, W } from './warm.js';
import { CITY } from './city.js';
import { GEO } from './geo.js';

const TRIPS = [
  { id: 'whistle', p: [-122.3316, 47.5952], label: 'Lumen Field', who: 'Dad uses a wheelchair', q: 'Can Dad and I stay until the final whistle?', ready: true },
  { id: 'encore', p: [-122.3540, 47.6221], label: 'Climate Pledge Arena', who: 'Grandma uses a walker', q: 'Can Grandma stay for the encore and still get home?' },
  { id: 'market', p: [-122.3422, 47.6094], label: 'Pike Place Market', who: 'Mei pushes a double stroller', q: 'Can we get from the Market down to the water without stairs?' },
  { id: 'ferry', p: [-122.3385, 47.6027], label: 'Colman Dock', who: 'Sam is blind and travels with a guide dog', q: 'Which way to the boat if the bridge lift is out?' },
  { id: 'airport', p: [-122.3368, 47.6114], label: 'Westlake', who: 'Priya uses a power chair', q: 'Can I get from the airport train to my hotel on my own?' },
  { id: 'show', p: [-122.3315, 47.6134], label: 'Paramount Theatre', who: 'Tom is on crutches', q: 'Can we see the whole show and catch the last train?' },
  { id: 'dimsum', p: [-122.3229, 47.5983], label: 'Chinatown-ID', who: 'Grandpa walks with a cane', q: 'Is there a way to dim sum without the hill?' },
  { id: 'clinic', p: [-122.3237, 47.6040], label: 'First Hill', who: 'Rosa has a hospital appointment', q: 'Can Rosa reach the clinic door on time?' },
];

const FC = (features) => ({ type: 'FeatureCollection', features });
const line = (coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'LineString', coordinates } });
const point = (coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates } });
const round = { 'line-cap': 'round', 'line-join': 'round' };

function fit() {
  for (const f of document.querySelectorAll('.frame')) f.querySelector('.canvas').style.setProperty('--s', f.clientWidth / 1440);
}
addEventListener('resize', fit); fit();

const strip = document.getElementById('tcards');
for (const t of TRIPS) {
  const li = document.createElement('li');
  li.className = `tcard${t.ready ? ' is-ready is-on' : ''}`; li.dataset.id = t.id;
  li.innerHTML = `<img src="art/w/${t.id}.jpg" alt=""><div class="tcard-body"><span class="tcard-who">${t.who}</span><span class="tcard-q">${t.q}</span><span class="tcard-state">${t.ready ? 'Ready to play' : 'Being researched'}</span></div>`;
  strip.append(li);
}
strip.insertAdjacentHTML('beforeend', '<li class="tcard tcard-any"><b>Going somewhere else?</b><span>Type a place and a time</span></li>');
document.getElementById('arts').innerHTML = '<img class="wide" src="art/w/hero.jpg" alt=""><img class="wide" src="art/w/gap.jpg" alt="">' + TRIPS.map((t) => `<img src="art/w/${t.id}.jpg" alt="">`).join('');

const styleJson = await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json();
const fresh = () => sunny(structuredClone(styleJson));
const sky = (map) => { try { map.setSky(SKY_WARM); } catch { /* decoration */ } };

function along(coords, f) {
  let total = 0; const seg = [];
  for (let i = 1; i < coords.length; i++) { const d = Math.hypot((coords[i][0] - coords[i - 1][0]) * 0.675, coords[i][1] - coords[i - 1][1]); seg.push(d); total += d; }
  let d = f * total;
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = seg[i] ? d / seg[i] : 0; return [coords[i][0] + (coords[i + 1][0] - coords[i][0]) * k, coords[i][1] + (coords[i + 1][1] - coords[i][1]) * k]; } d -= seg[i]; }
  return coords[coords.length - 1];
}

function zones(map) {
  const ring = (poly, kind) => ({ type: 'Feature', properties: { kind }, geometry: { type: 'Polygon', coordinates: [poly] } });
  const byKind = ['match', ['get', 'kind'], 'host', W.leaf, W.sky];
  map.addSource('zones', { type: 'geojson', data: FC([ring(GEO.stadium, 'host'), ring(GEO.stationPoly, 'transit'), ring(GEO.platformPoly, 'transit')]) });
  map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', paint: { 'fill-color': byKind, 'fill-opacity': 0.2 } }, 'building-3d');
  map.addLayer({ id: 'zone-line', type: 'line', source: 'zones', paint: { 'line-color': byKind, 'line-width': 4 } });
}
function hazard(map, id, coords) {
  map.addSource(id, { type: 'geojson', data: line(coords) });
  map.addLayer({ id: `${id}-case`, type: 'line', source: id, layout: round, paint: { 'line-color': W.cocoa, 'line-width': 13 } });
  map.addLayer({ id: `${id}-line`, type: 'line', source: id, paint: { 'line-color': W.sun, 'line-width': 8, 'line-dasharray': [0, 4, 3] } });
  const steps = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];
  setInterval(() => map.setPaintProperty(`${id}-line`, 'line-dasharray', steps[Math.floor(performance.now() / 85) % steps.length]), 85);
}
function pin(map, html, cls, p, anchor, colour, offset = [0, 0]) {
  const wrap = document.createElement('div');
  const el = wrap.appendChild(document.createElement('div'));
  el.className = `pin ${cls}`; el.innerHTML = html; if (colour) el.style.setProperty('--c', colour);
  new maplibregl.Marker({ element: wrap, anchor, offset }).setLngLat(p).addTo(map);
}

/* ---------- screen one: the city ---------- */
{
  const view = { center: [-122.3368, 47.6075], zoom: 13.62, pitch: 60, bearing: -32 };
  const map = new maplibregl.Map({ container: 'map-city', style: fresh(), ...view, interactive: false, fadeDuration: 0, attributionControl: { compact: true } });
  map.setPadding({ left: 300, right: 0, top: 0, bottom: 200 });
  const people = new Map();
  map.on('load', () => {
    sky(map);
    const transit = [...CITY.link.map((c) => line(c, { k: 'link' })), ...CITY.tram.map((c) => line(c, { k: 'tram' })), ...CITY.monorail.map((c) => line(c, { k: 'link' }))];
    map.addSource('transit', { type: 'geojson', data: FC(transit) });
    map.addLayer({ id: 't-case', type: 'line', source: 'transit', layout: round, paint: { 'line-color': '#ffffff', 'line-width': ['match', ['get', 'k'], 'tram', 5, 8] } });
    map.addLayer({ id: 't-line', type: 'line', source: 'transit', layout: round, paint: { 'line-color': W.sky, 'line-width': ['match', ['get', 'k'], 'tram', 2.2, 4] } });
    map.addSource('ferry', { type: 'geojson', data: FC(CITY.ferry.map((f) => line(f.path))) });
    map.addLayer({ id: 'f-line', type: 'line', source: 'ferry', paint: { 'line-color': '#3f8f9b', 'line-width': 2, 'line-dasharray': [2, 2.5] } });
    map.addSource('lifts', { type: 'geojson', data: FC(CITY.lifts.map((p) => point(p))) });
    map.addLayer({ id: 'lifts', type: 'circle', source: 'lifts', paint: { 'circle-radius': 3, 'circle-color': '#ffffff', 'circle-stroke-width': 1.5, 'circle-stroke-color': W.cocoa } });
    map.addSource('movers', { type: 'geojson', data: FC([]) });
    map.addLayer({ id: 'movers', type: 'circle', source: 'movers', paint: { 'circle-radius': ['match', ['get', 'k'], 'boat', 6, 5], 'circle-color': '#ffffff', 'circle-stroke-width': 3, 'circle-stroke-color': ['match', ['get', 'k'], 'boat', '#3f8f9b', W.sky] } });

    for (const t of TRIPS) {
      const el = document.createElement('div');
      el.className = `person${t.ready ? ' is-on' : ''}`;
      el.innerHTML = `<i></i><img src="art/w/${t.id}.jpg" alt=""><span>${t.label}</span>`;
      new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(t.p).addTo(map);
      people.set(t.id, el);
    }
    const out = document.createElement('div'); out.className = 'liftout';
    new maplibregl.Marker({ element: out }).setLngLat([-122.32946, 47.59757]).addTo(map);

    const linkPaths = CITY.link.filter((c) => c.length > 6);
    const boats = CITY.ferry.filter((f) => f.path.length > 2 || /Water Taxi/.test(f.name));
    const t0 = performance.now();
    const tick = (now) => {
      const s = (now - t0) / 1000;
      const feats = [];
      linkPaths.forEach((c, i) => { const f = ((s / 26) + i * 0.37) % 1; feats.push(point(along(c, i % 2 ? f : 1 - f), { k: 'train' })); });
      boats.forEach((b, i) => { const f = ((s / 90) + i * 0.29) % 1; feats.push(point(along(b.path, i % 2 ? f : 1 - f), { k: 'boat' })); });
      map.getSource('movers').setData(FC(feats));
      map.jumpTo({ bearing: view.bearing + Math.sin(s / 14) * 9 });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  strip.addEventListener('pointerover', (e) => {
    const li = e.target.closest('.tcard[data-id]'); if (!li) return;
    for (const x of strip.querySelectorAll('.tcard')) x.classList.toggle('is-on', x === li);
    for (const [id, el] of people) el.classList.toggle('is-on', id === li.dataset.id);
  });
}

/* ---------- screen two: the reading ---------- */
{
  const map = new maplibregl.Map({ container: 'map-read', style: fresh(), center: [-122.3307, 47.5968], zoom: 16.05, pitch: 58, bearing: -24, interactive: false, fadeDuration: 0, attributionControl: { compact: true } });
  map.setPadding({ left: 520, right: 0, top: 40, bottom: 0 });
  map.on('load', () => {
    sky(map); zones(map); hazard(map, 'gap', GEO.gap);
    pin(map, 'Escort ends at the exit<small>Seahawks guide</small>', '', GEO.gate, 'top-right', W.leaf, [-8, 8]);
    pin(map, '246 m, nobody’s<small>no page covers it</small>', 'pin-none', GEO.gap[Math.floor(GEO.gap.length / 2)], 'right', null, [-18, 0]);
    pin(map, 'Elevator 1 out<small>alert, Fri 6:59 pm</small>', 'pin-none', [-122.32946, 47.59757], 'bottom-left', null, [14, -22]);
    pin(map, '“Accessible: Yes”<small>station listing, no date</small>', '', [-122.33014, 47.59838], 'bottom-right', '#c9b79a', [-10, -6]);
    pin(map, 'Last train at +45<small>game-day schedule</small>', '', GEO.platform, 'top-left', W.sky, [22, 26]);
  });
}

/* ---------- screen three: the stage, paused in the gap ---------- */
{
  const map = new maplibregl.Map({ container: 'map-stage', style: fresh(), center: [-122.3304, 47.5972], zoom: 16.9, pitch: 60, bearing: -30, interactive: false, fadeDuration: 0, attributionControl: { compact: true } });
  map.setPadding({ left: 400, right: 0, top: 60, bottom: 180 });
  map.on('load', () => {
    sky(map); zones(map);
    const half = Math.floor(GEO.gap.length * 0.48);
    map.addSource('rest', { type: 'geojson', data: line([...GEO.gap.slice(half), GEO.depot, GEO.platform]) });
    map.addLayer({ id: 'rest', type: 'line', source: 'rest', layout: round, paint: { 'line-color': W.cocoa, 'line-width': 4, 'line-opacity': 0.5, 'line-dasharray': [0.4, 2] } });
    map.addSource('escort', { type: 'geojson', data: line([GEO.seat, GEO.gate]) });
    map.addLayer({ id: 'escort-case', type: 'line', source: 'escort', layout: round, paint: { 'line-color': '#ffffff', 'line-width': 12 } });
    map.addLayer({ id: 'escort', type: 'line', source: 'escort', layout: round, paint: { 'line-color': W.leaf, 'line-width': 7 } });
    hazard(map, 'gap', GEO.gap.slice(0, half + 1));
    map.addSource('kerbs', { type: 'geojson', data: FC(GEO.kerbs.map((k) => point(k.p, { kind: k.kind }))) });
    map.addLayer({ id: 'kerbs', type: 'circle', source: 'kerbs', paint: { 'circle-radius': 7, 'circle-color': ['match', ['get', 'kind'], 'lowered', '#ffffff', W.sun], 'circle-stroke-width': 3.5, 'circle-stroke-color': ['match', ['get', 'kind'], 'lowered', W.leaf, W.cocoa] } });
    const who = document.createElement('div');
    who.innerHTML = '<div class="who"><i></i><b></b><span>On our own</span></div>';
    new maplibregl.Marker({ element: who }).setLngLat(GEO.gap[half]).addTo(map);
    pin(map, 'Elevator 1 out<small>since Fri 6:59 pm</small>', 'pin-none', [-122.32946, 47.59757], 'bottom', null, [0, -18]);
    pin(map, 'S Line platform<small>station staff</small>', '', GEO.platform, 'top-left', W.sky, [20, 22]);
  });
}
