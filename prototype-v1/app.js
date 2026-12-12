// After the Whistle — visual prototype. All trip data here is a dated snapshot, not a live check.
import * as maplibregl from './vendor/maplibre/maplibre-gl.mjs';

/* ---------- time budget board ---------- */
const LAST_TRAIN = 45; // minutes after the game ends (Sound Transit game-day schedule)
const PACES = {
  steady: { wait: 10, out: 8, gap: 7 },
  unhurried: { wait: 15, out: 12, gap: 10 },
};
const journey = document.getElementById('journey');
const result = document.getElementById('board-result');
const key = document.getElementById('journey-key');

function setPace(name) {
  const p = PACES[name];
  const used = p.wait + p.out + p.gap;
  const left = LAST_TRAIN - used;
  const values = { ...p, left };
  for (const seg of journey.querySelectorAll('.seg')) {
    const v = values[seg.dataset.k];
    seg.style.flexBasis = `${(v / LAST_TRAIN) * 100}%`;
    seg.querySelector('span').innerHTML = `${v}<i> min</i>`;
    seg.title = `${seg.querySelector('b').textContent}: ${v} min`;
  }
  // small screens: the labels move out of the bar into a key below it
  key.replaceChildren(...[...journey.querySelectorAll('.seg')].map((seg) => {
    const li = document.createElement('li');
    li.className = seg.className.replace('seg ', 'key-');
    li.textContent = `${seg.querySelector('b').textContent}, ${values[seg.dataset.k]} min`;
    return li;
  }));
  journey.querySelector('.seg-left').classList.toggle('is-tight', left < 12);
  result.textContent = left >= 12
    ? `You reach the station’s assistance point ${used} minutes after the whistle. That leaves ${left} minutes for the staff detour and boarding.`
    : `You reach the station’s assistance point ${used} minutes after the whistle. Only ${left} minutes are left for the staff detour and boarding. Ask the station how long it takes before you decide.`;
}
for (const input of document.querySelectorAll('input[name="pace"]')) {
  input.addEventListener('change', () => setPace(input.value));
}
setPace('steady');

/* ---------- the line draws in once ---------- */
const line = document.querySelector('.line');
new IntersectionObserver((entries, io) => {
  if (entries.some((e) => e.isIntersecting)) { line.classList.add('is-in'); io.disconnect(); }
}, { threshold: 0.05 }).observe(line);

/* ---------- card for Dad ---------- */
const card = document.getElementById('card');
document.getElementById('open-card').addEventListener('click', () => card.showModal());
card.addEventListener('click', (e) => { if (e.target === card) card.close(); });

document.getElementById('recheck').addEventListener('click', (e) => {
  e.currentTarget.textContent = 'Prototype: live check not wired yet';
});

/* ---------- map ---------- */
// Points are approximate and the walking line is a sketch, as the page says.
const P = {
  a: [-122.33164, 47.59535], // seats (stadium centre)
  b: [-122.33150, 47.59672], // an exit on the north side
  c: [-122.33022, 47.59822], // southwest corner of the depot
  d: [-122.32965, 47.59760], // platform
};
const C = { venue: '#2f6b45', rail: '#2558b3', amber: '#f2a93b', ink: '#14274a' };
const legs = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', properties: { kind: 'venue' }, geometry: { type: 'LineString', coordinates: [P.a, [-122.33160, 47.59610], P.b] } },
    { type: 'Feature', properties: { kind: 'gap' }, geometry: { type: 'LineString', coordinates: [P.b, [-122.33105, 47.59735], [-122.33040, 47.59795], P.c] } },
    { type: 'Feature', properties: { kind: 'rail' }, geometry: { type: 'LineString', coordinates: [P.c, [-122.32990, 47.59800], P.d] } },
    { type: 'Feature', properties: { kind: 'train' }, geometry: { type: 'LineString', coordinates: [P.d, [-122.32935, 47.59600], [-122.32905, 47.59380]] } },
  ],
};

const map = new maplibregl.Map({
  container: 'map',
  style: 'https://tiles.openfreemap.org/styles/positron',
  center: [-122.3308, 47.5967],
  zoom: 15.6,
  bearing: -8,
  scrollZoom: false,
  attributionControl: { compact: true },
});
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

map.on('load', () => {
  map.addSource('legs', { type: 'geojson', data: legs });
  const cap = { 'line-cap': 'round', 'line-join': 'round' };
  map.addLayer({ id: 'legs-case', type: 'line', source: 'legs', layout: cap, paint: { 'line-color': '#ffffff', 'line-width': 11 } });
  map.addLayer({ id: 'leg-venue', type: 'line', source: 'legs', filter: ['==', ['get', 'kind'], 'venue'], layout: cap, paint: { 'line-color': C.venue, 'line-width': 6 } });
  map.addLayer({ id: 'leg-rail', type: 'line', source: 'legs', filter: ['in', ['get', 'kind'], ['literal', ['rail', 'train']]], layout: cap, paint: { 'line-color': C.rail, 'line-width': 6 } });
  map.addLayer({ id: 'leg-gap-under', type: 'line', source: 'legs', filter: ['==', ['get', 'kind'], 'gap'], paint: { 'line-color': C.ink, 'line-width': 9 } });
  map.addLayer({ id: 'leg-gap', type: 'line', source: 'legs', filter: ['==', ['get', 'kind'], 'gap'], paint: { 'line-color': C.amber, 'line-width': 9, 'line-dasharray': [1.1, 0.9] } });

  const owners = { a: C.venue, b: C.venue, c: C.rail, d: C.rail };
  for (const [id, lngLat] of Object.entries(P)) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'pin';
    el.style.setProperty('--c', owners[id]);
    el.textContent = id.toUpperCase();
    el.setAttribute('aria-label', `Stop ${id.toUpperCase()} on the list`);
    el.addEventListener('click', () => document.querySelector(`.stop[data-stop="${id}"]`).scrollIntoView({ block: 'center' }));
    el.addEventListener('mouseenter', () => light(id, true));
    el.addEventListener('mouseleave', () => light(id, false));
    new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(map);
    pins[id] = el;
  }
  map.fitBounds([[-122.3338, 47.5942], [-122.3282, 47.5991]], { padding: 36, bearing: -8, duration: 0 });
});

const pins = {};
function light(id, on) {
  pins[id]?.classList.toggle('is-lit', on);
  document.querySelector(`.stop[data-stop="${id}"]`)?.classList.toggle('is-lit', on);
}
for (const stop of document.querySelectorAll('.stop[data-stop]')) {
  const id = stop.dataset.stop;
  stop.addEventListener('mouseenter', () => light(id, true));
  stop.addEventListener('mouseleave', () => light(id, false));
}
