// The look board. Real map, placeholder trips (only the first one is researched).
import * as maplibregl from './vendor/maplibre/maplibre-gl.mjs';
import { dusk, SKY, C } from './dusk.js';
import { CITY } from './city.js';
import { GEO } from './geo.js';

const TRIPS = [
  { id: 'whistle', p: [-122.3316, 47.5952], label: 'Lumen Field', who: 'Dad uses a wheelchair', q: 'Can Dad and I stay until the final whistle?', where: 'Lumen Field to the Sounder train', art: 'hero.jpg', ready: true },
  { id: 'encore', p: [-122.3540, 47.6221], label: 'Climate Pledge Arena', who: 'Grandma uses a walker', q: 'Can Grandma stay for the encore and still get home?', where: 'Arena to Monorail to light rail', art: 'gate.jpg' },
  { id: 'market', p: [-122.3422, 47.6094], label: 'Pike Place Market', who: 'Mei pushes a double stroller', q: 'Can we get from the Market down to the water without stairs?', where: 'Market to the waterfront', art: 'gap.jpg' },
  { id: 'ferry', p: [-122.3385, 47.6027], label: 'Colman Dock', who: 'Sam is blind and travels with a guide dog', q: 'Which way to the boat if the bridge lift is out?', where: 'Pioneer Square to the ferry', art: 'station.jpg' },
  { id: 'airport', p: [-122.3368, 47.6114], label: 'Westlake', who: 'Priya uses a power chair', q: 'Can I get from the airport train to my hotel on my own?', where: 'Sea-Tac to Westlake by light rail', art: 'train.jpg' },
  { id: 'show', p: [-122.3315, 47.6134], label: 'Paramount Theatre', who: 'Tom is on crutches', q: 'Can we see the whole show and catch the last train?', where: 'Theatre to light rail', art: 'gate.jpg' },
  { id: 'dimsum', p: [-122.3229, 47.5983], label: 'Chinatown-ID', who: 'Grandpa walks with a cane', q: 'Is there a way to dim sum without the hill?', where: 'Streetcar to King Street', art: 'gap.jpg' },
  { id: 'clinic', p: [-122.3237, 47.6040], label: 'First Hill', who: 'Rosa has a hospital appointment', q: 'Can Rosa reach the clinic door on time?', where: 'Streetcar to First Hill', art: 'station.jpg' },
];

const FC = (features) => ({ type: 'FeatureCollection', features });
const line = (coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'LineString', coordinates } });
const point = (coordinates, properties = {}) => ({ type: 'Feature', properties, geometry: { type: 'Point', coordinates } });

// fit each 1440 x 900 canvas to its frame
function fit() {
  for (const f of document.querySelectorAll('.frame')) f.querySelector('.canvas').style.setProperty('--s', f.clientWidth / 1440);
}
addEventListener('resize', fit); fit();

// trips strip
const strip = document.getElementById('tcards');
for (const t of TRIPS) {
  const li = document.createElement('li');
  li.className = `tcard${t.ready ? ' is-ready is-on' : ''}`; li.dataset.id = t.id;
  li.innerHTML = `<img src="art/${t.art}" alt=""><div class="tcard-body"><span class="tcard-who">${t.who}</span><span class="tcard-q">${t.q}</span><span class="tcard-where">${t.where}</span><span class="tcard-state">${t.ready ? 'Ready to play' : 'Being researched'}</span></div>`;
  strip.append(li);
}
strip.insertAdjacentHTML('beforeend', '<li class="tcard tcard-any"><b>Going somewhere else?</b><span>Type a place and a time</span></li>');

const styleJson = await (await fetch('https://tiles.openfreemap.org/styles/liberty')).json();
const fresh = () => dusk(structuredClone(styleJson));

function along(coords, f) {
  let total = 0; const seg = [];
  for (let i = 1; i < coords.length; i++) { const d = Math.hypot((coords[i][0] - coords[i - 1][0]) * 0.675, coords[i][1] - coords[i - 1][1]); seg.push(d); total += d; }
  let d = f * total;
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = seg[i] ? d / seg[i] : 0; return [coords[i][0] + (coords[i + 1][0] - coords[i][0]) * k, coords[i][1] + (coords[i + 1][1] - coords[i][1]) * k]; } d -= seg[i]; }
  return coords[coords.length - 1];
}

/* ---------- screen one: the city ---------- */
{
  const view = { center: [-122.3368, 47.6075], zoom: 13.62, pitch: 60, bearing: -32 };
  const map = new maplibregl.Map({ container: 'map-city', style: fresh(), ...view, interactive: false, fadeDuration: 0, attributionControl: { compact: true } });
  map.setPadding({ left: 300, right: 0, top: 0, bottom: 200 });
  const beacons = new Map();
  map.on('load', () => {
    try { map.setSky(SKY); } catch { /* decoration */ }
    const transit = [...CITY.link.map((c) => line(c, { k: 'link' })), ...CITY.tram.map((c) => line(c, { k: 'tram' })), ...CITY.monorail.map((c) => line(c, { k: 'link' }))];
    map.addSource('transit', { type: 'geojson', data: FC(transit) });
    const round = { 'line-cap': 'round', 'line-join': 'round' };
    map.addLayer({ id: 't-glow', type: 'line', source: 'transit', layout: round, paint: { 'line-color': C.rail, 'line-width': 14, 'line-blur': 12, 'line-opacity': 0.55 } });
    map.addLayer({ id: 't-line', type: 'line', source: 'transit', layout: round, paint: { 'line-color': ['match', ['get', 'k'], 'tram', '#8fbaff', '#cfe0ff'], 'line-width': ['match', ['get', 'k'], 'tram', 1.6, 3] } });
    map.addSource('ferry', { type: 'geojson', data: FC(CITY.ferry.map((f) => line(f.path))) });
    map.addLayer({ id: 'f-line', type: 'line', source: 'ferry', paint: { 'line-color': '#cfe0ff', 'line-width': 1.6, 'line-opacity': 0.6, 'line-dasharray': [2, 3] } });
    map.addSource('lifts', { type: 'geojson', data: FC(CITY.lifts.map((p) => point(p))) });
    map.addLayer({ id: 'lifts', type: 'circle', source: 'lifts', paint: { 'circle-radius': 2.6, 'circle-color': '#dfe8fb', 'circle-opacity': 0.85 } });
    map.addSource('movers', { type: 'geojson', data: FC([]) });
    map.addLayer({ id: 'movers-glow', type: 'circle', source: 'movers', paint: { 'circle-radius': 11, 'circle-blur': 1, 'circle-color': ['match', ['get', 'k'], 'boat', '#fff3d6', C.rail], 'circle-opacity': 0.7 } });
    map.addLayer({ id: 'movers', type: 'circle', source: 'movers', paint: { 'circle-radius': ['match', ['get', 'k'], 'boat', 4.5, 3.2], 'circle-color': '#ffffff' } });

    for (const t of TRIPS) {
      const el = document.createElement('div');
      el.className = `beacon${t.ready ? ' is-on' : ''}`;
      el.innerHTML = `<i class="beacon-stalk"></i><i class="beacon-ring"></i><span class="beacon-label">${t.label}</span>`;
      new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(t.p).addTo(map);
      beacons.set(t.id, el);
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
    for (const [id, el] of beacons) el.classList.toggle('is-on', id === li.dataset.id);
  });
}

/* ---------- screen two: the reading ---------- */
{
  const map = new maplibregl.Map({ container: 'map-read', style: fresh(), center: [-122.3307, 47.5968], zoom: 16.05, pitch: 58, bearing: -24, interactive: false, fadeDuration: 0, attributionControl: { compact: true } });
  map.setPadding({ left: 520, right: 0, top: 40, bottom: 0 });
  map.on('load', () => {
    try { map.setSky(SKY); } catch { /* decoration */ }
    const ring = (poly, kind) => ({ type: 'Feature', properties: { kind }, geometry: { type: 'Polygon', coordinates: [poly] } });
    const byKind = ['match', ['get', 'kind'], 'venue', C.venue, 'gap', C.amber, C.rail];
    map.addSource('zones', { type: 'geojson', data: FC([ring(GEO.stadium, 'venue'), ring(GEO.stationPoly, 'rail'), ring(GEO.platformPoly, 'rail')]) });
    map.addLayer({ id: 'zone-fill', type: 'fill', source: 'zones', paint: { 'fill-color': byKind, 'fill-opacity': 0.16 } }, 'building-3d');
    map.addLayer({ id: 'zone-glow', type: 'line', source: 'zones', paint: { 'line-color': byKind, 'line-width': 12, 'line-blur': 10, 'line-opacity': 0.5 } });
    map.addLayer({ id: 'zone-line', type: 'line', source: 'zones', paint: { 'line-color': byKind, 'line-width': 2.5 } });
    map.addSource('gap', { type: 'geojson', data: line(GEO.gap) });
    map.addLayer({ id: 'gap-case', type: 'line', source: 'gap', layout: { 'line-cap': 'round' }, paint: { 'line-color': C.night, 'line-width': 13 } });
    map.addLayer({ id: 'gap-line', type: 'line', source: 'gap', paint: { 'line-color': C.amber, 'line-width': 8, 'line-dasharray': [0, 4, 3] } });
    const steps = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];
    setInterval(() => map.setPaintProperty('gap-line', 'line-dasharray', steps[Math.floor(performance.now() / 85) % steps.length]), 85);
    const pin = (html, cls, p, anchor, colour, offset = [0, 0]) => {
      const wrap = document.createElement('div');
      const el = wrap.appendChild(document.createElement('div'));
      el.className = `pin ${cls}`; el.innerHTML = html; if (colour) el.style.setProperty('--c', colour);
      new maplibregl.Marker({ element: wrap, anchor, offset }).setLngLat(p).addTo(map);
    };
    pin('Escort ends at the exit<small>Seahawks guide</small>', '', GEO.gate, 'top-right', '#2f6b45', [-8, 8]);
    pin('246 m, nobody’s<small>no page covers it</small>', 'pin-gap', GEO.gap[Math.floor(GEO.gap.length / 2)], 'right', null, [-18, 0]);
    pin('Elevator 1 out<small>alert, Fri 6:59 pm</small>', 'pin-gap', [-122.32946, 47.59757], 'bottom-left', null, [14, -22]);
    pin('“Accessible: Yes”<small>station listing, no date</small>', '', [-122.33014, 47.59838], 'bottom-right', '#c3cad6', [-10, -6]);
    pin('Last train at +45<small>game-day schedule</small>', '', GEO.platform, 'top-left', '#2558b3', [22, 26]);
  });
}
