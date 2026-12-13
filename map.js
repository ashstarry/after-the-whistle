import { Map as LibreMap, Marker } from './vendor/maplibre/maplibre-gl.mjs';
import { sunny, SKY_WARM, W } from './warm.js';

export { W };

export const FC = (features = []) => ({ type: 'FeatureCollection', features });
export const line = (coordinates, properties = {}) => ({
  type: 'Feature', properties, geometry: { type: 'LineString', coordinates },
});
export const point = (coordinates, properties = {}) => ({
  type: 'Feature', properties, geometry: { type: 'Point', coordinates },
});

// Local distances in metres, with longitude scaled at the segment midpoint.
const RAD = Math.PI / 180;
function metres(a, b) {
  const x = (b[0] - a[0]) * RAD * Math.cos(((a[1] + b[1]) / 2) * RAD);
  const y = (b[1] - a[1]) * RAD;
  return 6371000 * Math.hypot(x, y);
}

export function measure(line) {
  const cum = [0];
  for (let i = 1; i < line.length; i++) {
    cum.push(cum[i - 1] + metres(line[i - 1], line[i]));
  }
  return { line, cum, len: cum[cum.length - 1] };
}

// Pass measure(path) on animation frames to reuse the cumulative distances.
const measured = path => Array.isArray(path) ? measure(path) : path;
const clamp = (d, len) => Math.max(0, Math.min(d, len));

export function at(path, metresAlong) {
  const { line, cum, len } = measured(path);
  const d = clamp(metresAlong, len);
  if (d === 0) return line[0];
  if (d === len) return line[line.length - 1];
  let i = 1;
  while (i < cum.length - 1 && cum[i] < d) i++;
  const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
  const a = line[i - 1], b = line[i];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export function slice(path, start, end) {
  const m = measured(path);
  if (!m.line.length) return [];
  const a = clamp(start, m.len), b = clamp(end, m.len);
  if (b < a) return slice(m, b, a).reverse();
  const points = [at(m, a)];
  for (let i = 1; i < m.line.length - 1; i++) {
    if (m.cum[i] > a && m.cum[i] < b) points.push(m.line[i]);
  }
  points.push(at(m, b));
  return points;
}

const owners = { host: W.leaf, transit: W.sky, city: W.plum, none: W.sun };
export function ownerColor(kind) {
  if (!Object.hasOwn(owners, kind)) return W.cocoa;
  const root = globalThis.document?.documentElement;
  if (root?.classList.contains('contrast-high')) {
    return getComputedStyle(root).getPropertyValue('--' + kind).trim() || owners[kind];
  }
  return owners[kind];
}

async function readStyle(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Map style unavailable (' + response.status + ')');
  const style = await response.json();
  if (!style.sources || !Array.isArray(style.layers)) throw new Error('Invalid map style');
  return sunny(style);
}

export async function createMap(container, {
  center = [-122.3368, 47.6075], zoom = 13.62, pitch = 60, bearing = -32,
  interactive = true,
} = {}) {
  // Each map gets its own style object. sunny() modifies it in place.
  const style = await readStyle('/tiles/style.json')
    .catch(() => readStyle('https://tiles.openfreemap.org/styles/liberty'));
  const map = new LibreMap({
    container, style, center, zoom, pitch, bearing, interactive,
    fadeDuration: 0, attributionControl: { compact: true },
  });
  try {
    await new Promise((resolve, reject) => {
      const onError = event => {
        // Individual missing tiles need not prevent the rest of the map loading.
        if (!event.tile) reject(event.error);
      };
      map.on('error', onError);
      map.once('load', () => {
        map.off('error', onError);
        resolve();
      });
    });
    map.setSky(SKY_WARM);
    // MapLibre opens the compact attribution at first; keep it folded to its (i) button
    // so it never covers the trip. It still opens on tap.
    const attrib = container.querySelector('.maplibregl-ctrl-attrib');
    if (attrib) { attrib.classList.remove('maplibregl-compact-show'); attrib.removeAttribute('open'); }
    return map;
  } catch (error) {
    map.remove();
    throw error;
  }
}

// These are labelled images. Screens that navigate from a marker can supply
// an onClick handler to get a native keyboard-operable button instead.
function markerElement(className, name, onClick) {
  const el = document.createElement(onClick ? 'button' : 'div');
  if (onClick) {
    el.type = 'button';
    el.addEventListener('click', onClick);
  } else {
    el.setAttribute('role', 'img');
  }
  el.className = className;
  el.setAttribute('aria-label', name);
  return el;
}

export function addPerson(map, { at, img, label, hero = false, onClick }) {
  const el = markerElement(hero ? 'map-person is-hero' : 'map-person', label, onClick);
  const name = document.createElement('span');
  name.className = 'pill';
  name.textContent = label;
  const face = document.createElement('img');
  face.className = hero ? 'avatar l is-hero' : 'avatar m';
  face.alt = '';
  face.addEventListener('error', () => {
    const initial = document.createElement('span');
    initial.className = face.className + ' avatar-initial';
    initial.textContent = Array.from(label.trim())[0] || '';
    initial.setAttribute('aria-hidden', 'true');
    face.replaceWith(initial);
  }, { once: true });
  face.src = img;
  el.append(name, face);
  return new Marker({ element: el, anchor: 'bottom' }).setLngLat(at).addTo(map);
}

export function addPin(map, { at, label, sub, owner, onClick }) {
  const name = [label, sub].filter(Boolean).join(', ');
  const el = markerElement('map-pin pill', name, onClick);
  if (Object.hasOwn(owners, owner)) el.dataset.owner = owner;
  const title = document.createElement('span');
  title.textContent = label;
  el.append(title);
  if (sub) {
    const detail = document.createElement('small');
    detail.textContent = sub;
    el.append(detail);
  }
  return new Marker({ element: el, anchor: 'bottom', offset: [0, -10] }).setLngLat(at).addTo(map);
}
