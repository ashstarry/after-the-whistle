import { tripForPlan } from './replan.js';

const screen = document.querySelector('#screen');
const bar = document.querySelector('.shell-bar');
const pages = document.querySelector('#shell-pages');
const comfort = document.querySelector('#shell-comfort');
export const HERO = 'whistle';
const routes = {
  city: ['All trips', () => import('./city.js')],
  story: ['The story', () => import('./city.js')],
  closing: ['The last word', () => import('./city.js')],
  sources: ['How it works', () => ({ mount: showSources })],
  read: ['Reading the pages', () => import('./reading.js')],
  play: ['Play the trip', () => import('./stage.js')],
  plan: ['Text plan', () => import('./textplan.js')],
  card: ['Trip card', () => import('./takeaway.js')]
};

// Case data and streamed text always enter the document as text.
export function node(tag, cls, value) {
  const element = document.createElement(tag);
  if (cls) element.className = cls;
  if (value != null) element.textContent = value;
  return element;
}

// The map, cards and reading panel share the first attempt, including failures.
const pictures = new Map();
export function picture(person, field, cls) {
  const box = node('span', 'shell-picture ' + cls);
  box.setAttribute('aria-hidden', 'true');
  box.append(node('span', '', Array.from(person.who || person.line || '')[0]));
  const path = person[field];
  if (path) {
    if (!pictures.has(path)) {
      const image = node('img');
      image.alt = '';
      pictures.set(path, new Promise(resolve => {
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = path;
      }));
    }
    pictures.get(path).then(image => {
      if (!image) return;
      const copy = image.parentNode ? image.cloneNode() : image;
      copy.onerror = () => copy.remove();
      box.append(copy);
    });
  }
  return box;
}

export function readTime(value, date = false) {
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  const when = new Date(value);
  const timeZone = 'America/Los_Angeles';
  const time = when.toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit' })
    .toLowerCase().replace(/\s+/g, ' ');
  return date ? time + ', ' + when.toLocaleDateString('en-US', {
    timeZone, month: 'short', day: 'numeric', year: 'numeric'
  }) : time;
}

export function pageLink(source) {
  const link = node('a', 'shell-page', source.title || source.publisher || source.url);
  if (/^https?:\/\//i.test(source.url)) {
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(node('span', 'sr-only', ' (opens in a new tab)'));
  }
  return link;
}

async function api(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) throw new Error('Page unavailable');
  return response.json();
}

const details = new Map();
function getCase(id) {
  if (!details.has(id)) {
    details.set(id, api('/api/cases/' + encodeURIComponent(id)).catch(error => {
      details.delete(id);
      throw error;
    }));
  }
  return details.get(id);
}

function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

// Only complete reads survive navigation. Keep the in-memory copy even
// when sessionStorage is unavailable or full.
const reads = new Map();
const readKey = id => 'after-the-whistle:read:' + id;
function lastRead(trip) {
  if (!reads.has(trip.id)) {
    try {
      const entry = JSON.parse(sessionStorage.getItem(readKey(trip.id)));
      if (entry?.pages?.length === trip.sources.length && entry.summary &&
          trip.sources.every(s => entry.pages.some(p => p.result.id === s.id && p.url === s.url))) {
        reads.set(trip.id, entry);
      }
    } catch { /* Start a fresh read. */ }
  }
  return reads.get(trip.id);
}
function saveRead(id, entry) {
  ctx.rechecks.delete(id);
  reads.set(id, entry);
  try { sessionStorage.setItem(readKey(id), JSON.stringify(entry)); } catch { /* Memory only. */ }
}
const ctx = { cases: [], settings: {}, api, getCase, go, lastRead, saveRead, rechecks: new Map() };
let unmount, generation = 0;

function message(title, ...content) {
  pages.querySelector('h2').textContent = title;
  const list = pages.querySelector('.shell-page-list');
  list.replaceChildren(...content);
  if (!pages.open) pages.showModal();
  return list;
}

function sourceGroups(list, trips) {
  list.replaceChildren();
  for (const trip of trips) {
    const group = node('details', 'card');
    group.open = trip.id === HERO;
    group.append(node('summary', '', trip.title));
    const previous = lastRead(trip);
    for (const source of [...trip.sources, ...(trip.more_sources || [])]) {
      const result = previous?.pages.find(p => p.result.id === source.id)?.result;
      const time = readTime(result?.read || source.read, true);
      const entry = node('p');
      entry.append(pageLink(source), node('small', '', [source.publisher, time && 'Read at ' + time].filter(Boolean).join(' · ')));
      group.append(entry);
    }
    list.append(group);
  }
  if (!list.childElementCount) list.textContent = 'The list of pages is unavailable right now.';
}

function activity(view, signal) {
  const counts = view.querySelector('.shell-counts');
  const status = view.querySelector('[role=status]');
  const metrics = [
    ['Tavily searches', s => s.tavily.search],
    ['Tavily fetches', s => s.tavily.extract],
    ['Pages we fetched ourselves', s => s.fetches],
    ['Older copies caught', s => s.caught],
    ['Pages Claude read', s => s.pages],
    ['Claude judgments', s => s.claude.judge.calls],
    ['Quotes checked', s => s.quotes.checked],
    ['Quotes rejected', s => s.quotes.rejected],
    ['Lift alert checks', s => s.alerts]
  ].map(([label, value]) => {
    const group = node('div');
    group.setAttribute('aria-atomic', 'true');
    const total = node('strong', '', '—');
    const session = node('small');
    const numbers = node('dd');
    numbers.append(total, session);
    group.append(node('dt', '', label), numbers);
    counts.append(group);
    return { value, session, total };
  });
  let busy = false;
  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      const stats = await api('/api/stats', { signal });
      if (signal.aborted) return;
      const date = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric'
      });
      const since = date.format(new Date(stats.total.since));
      counts.parentElement.querySelector('h2').textContent = since === date.format() ? 'Today' : 'Since ' + since;
      for (const { value, session, total } of metrics) {
        const current = value(stats).toLocaleString('en-US') + ' this session';
        const cumulative = value(stats.total).toLocaleString('en-US');
        if (session.textContent !== current) session.textContent = current;
        if (total.textContent !== cumulative) total.textContent = cumulative;
      }
      status.textContent = '';
    } catch {
      if (!signal.aborted) status.textContent = 'We couldn’t update the counts. We’ll try again shortly.';
    } finally { busy = false; }
  }
  refresh();
  const timer = setInterval(refresh, 5000);
  signal.addEventListener('abort', () => clearInterval(timer));
}

function showSources(el) {
  const controller = new AbortController();
  const { signal } = controller;
  const view = node('article', 'shell-sources');
  view.innerHTML = `
    <h1>How it works</h1>
    <ol class="shell-method" aria-label="How we read a trip">
      <li><b>Tavily Search</b> finds the official pages when you type your own trip. The eight trips keep the list we chose.</li>
      <li><b>Tavily Extract</b> fetches each page.</li>
      <li><b>We fetch the page ourselves</b> and compare the two copies.</li>
      <li><b data-model="reader">Claude</b> reads each page and must quote it exactly.</li>
      <li><b>Our code</b> checks every quote word for word against the page.</li>
      <li><b data-model="judge">Claude</b> weighs the whole trip. Who’s responsible where? Which pages disagree? What does nobody publish?</li>
    </ol>
    <p class="shell-closing">Why we built it <a class="btn btn-lg" href="#/closing">The last word</a></p>
    <section>
      <h2>Today</h2>
      <p>These counts update every five seconds. They include retries.</p>
      <p role="status"></p>
      <dl class="shell-counts" aria-live="polite" aria-relevant="text"></dl>
    </section>
    <section>
      <h2>How sure can we be?</h2>
      <dl class="shell-certainty">
        <div><dt>Official and dated</dt><dd>We show the exact words, the publisher and when we read them. We point out missing dates.</dd></div>
        <div><dt>Mapped but not walked</dt><dd>We can trace the route on a map. We haven’t checked it in person.</dd></div>
        <div><dt>Nobody publishes it</dt><dd>When the pages leave out a number, we suggest what to ask or give you a guess you can change.</dd></div>
      </dl>
    </section>
    <section>
      <h2>Pages for each trip</h2>
      <div class="shell-page-list">Opening the list…</div>
    </section>
    <p class="shell-closing"><a class="btn btn-lg" href="#/closing">The last word</a></p>`;
  el.replaceChildren(view);
  activity(view, signal);
  api('/api/health', { signal }).then(({ models }) => {
    if (signal.aborted) return;
    for (const name of view.querySelectorAll('[data-model]')) {
      const model = models?.[name.dataset.model];
      if (model) name.textContent = model.replace(/^claude-(\w+)-(\d+)-(\d+)$/i,
        (_, family, major, minor) => 'Claude ' + family[0].toUpperCase() + family.slice(1) + ' ' + major + '.' + minor);
    }
  }).catch(() => { /* Keep the role descriptions if model names are unavailable. */ });
  const list = view.querySelector('.shell-page-list');
  api('/a11y-report.json', { signal }).then(({ date, tool, screens, clean, notes }) => {
    if (signal.aborted || typeof date !== 'string' || !date.trim() || typeof tool !== 'string' || !tool.trim() ||
        !Number.isSafeInteger(screens) || screens < 0 || !Number.isSafeInteger(clean) || clean < 0 || clean > screens ||
        !Array.isArray(notes) || !notes.every(note => typeof note === 'string')) return;
    const section = node('section');
    section.append(node('h2', '', 'Checked for access'),
      node('p', '', `${clean} of ${screens} screens with no automated findings`),
      node('p', '', tool + ' · ' + date));
    if (notes.length) {
      const items = node('ul');
      for (const note of notes) items.append(node('li', '', note));
      section.append(items);
    }
    list.parentElement.before(section);
  }).catch(() => { /* The audit report is optional. */ });
  api('/api/sources', { signal }).then(trips => {
    if (!signal.aborted) sourceGroups(list, trips);
  }).catch(() => {
    if (!signal.aborted) list.textContent = 'The list of pages is unavailable right now.';
  });
  return () => controller.abort();
}

function parseRoute() {
  const path = (location.hash || '#/').split('?')[0];
  if (path === '#/') return ['city'];
  if (path === '#/story' || path === '#/sources' || path === '#/closing') return [path.slice(2)];
  const match = /^#\/trip\/([\w-]+)(?:\/(play|plan|card))?\/?$/.exec(path);
  if (!match) throw new Error('Unknown trip');
  return [match[2] || 'read', match[1]];
}

async function render() {
  const version = ++generation;
  pages.close();
  const dispose = unmount;
  unmount = null;
  try {
    dispose?.();
    screen.replaceChildren();
    screen.setAttribute('aria-busy', 'true');
    const [route, id] = parseRoute();
    if (id && ctx.cases.length && !ctx.cases.some(t => t.id === id)) throw new Error('Unknown trip');
    const [title, load] = routes[route];
    const [module, trip] = await Promise.all([load(), id && getCase(id)]);
    if (generation !== version) return;
    ctx.route = route;
    ctx.query = new URLSearchParams(location.hash.split('?')[1]);
    document.title = [title, trip?.title, 'After the Whistle'].filter(Boolean).join(' · ');
    const data = trip && route !== 'read' ? tripForPlan(trip, ctx) : trip;
    const cleanup = await module.mount(screen, ctx, data);
    if (generation !== version) cleanup?.();
    else unmount = cleanup;
  } catch {
    if (generation !== version) return;
    document.title = 'Page unavailable · After the Whistle';
    const panel = node('section', 'card shell-missing');
    const back = node('a', 'btn btn-primary', 'All trips');
    back.href = '#/';
    if (location.hash === '#/') back.addEventListener('click', () => location.reload());
    panel.append(node('h1', '', 'We couldn’t open this page.'), back);
    screen.replaceChildren(panel);
  } finally {
    if (generation === version) {
      screen.removeAttribute('aria-busy');
      window.scrollTo(0, 0);
      screen.focus({ preventScroll: true });
    }
  }
}

async function start() {
  const resize = () => document.documentElement.style.setProperty('--shell-height', bar.offsetHeight + 'px');
  resize();
  new ResizeObserver(resize).observe(bar);
  document.querySelector('.shell-skip').addEventListener('click', event => {
    event.preventDefault();
    screen.focus();
  });
  bar.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link?.hash === '#/' && (!location.hash || location.hash === '#/')) {
      event.preventDefault();
      go(event.altKey && link.matches('.shell-brand') ? '#/story' : '#/');
    }
  });
  const settings = import('./a11y.js').catch(() => null);
  comfort.addEventListener('click', async () => {
    const module = await settings;
    if (module?.openComfort) module.openComfort();
    else message('Comfort settings', 'These settings are unavailable right now.');
  });
  const cases = api('/api/cases').catch(() => []);
  try { ctx.settings = (await settings)?.initComfort?.() || {}; } catch { /* Keep browser defaults. */ }
  if (!document.documentElement.matches('.motion-full, .motion-calm')) {
    document.documentElement.classList.add(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'motion-calm' : 'motion-full');
  }
  // Keep one order for the map, cards and source groups.
  ctx.cases = (await cases).sort((a, b) => Number(b.id === HERO) - Number(a.id === HERO));
  window.addEventListener('hashchange', render);
  render();
}

start();

// Project again during camera motion. A screen can group nearby points or
// reserve space for the route before we fit the measured labels around it.
export function mapLabels(map, overlay, prepare = points => points) {
  let items = [];
  // Where each label sat relative to its own point when it was last arranged.
  let settled = [];
  // loose: a hand has moved the map, so a label whose point has left the
  // view goes with it instead of being held at the edge.
  let loose = false;
  const arrange = () => {
    const width = overlay.clientWidth;
    const height = overlay.clientHeight;
    const canvas = map.getContainer();
    const insetX = overlay.offsetLeft - canvas.offsetLeft;
    const insetY = overlay.offsetTop - canvas.offsetTop;
    const project = at => {
      const p = map.project(at);
      return { x: p.x - insetX, y: p.y - insetY };
    };
    const avoid = [];
    const all = prepare(items.map(item => ({ ...item, ...project(item.at) })), project, avoid);
    const away = p => loose && (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20);
    const points = all.filter(p => !away(p));
    for (const p of all) {
      const gone = away(p);
      p.label.style.visibility = gone ? 'hidden' : '';
      if (gone) p.stem.hidden = true;
    }
    for (const p of points) {
      p.w = p.label.offsetWidth;
      p.h = p.label.offsetHeight;
    }
    const placed = [];
    function place({ label, x, y, w, h }) {
      const compact = label.classList.contains('is-compact');
      const candidates = [[x - w / 2, y - h - 14], [x - w / 2, y + 14],
        [x + 16, y - h / 2], [x - w - 16, y - h / 2]];
      if (compact) candidates.unshift([x - w / 2, y - h / 2]);
      for (const rect of placed) {
        const left = rect.left - w - 10, right = rect.right + 10;
        const top = rect.top - h - 10, bottom = rect.bottom + 10;
        candidates.push([left, y - h / 2], [right, y - h / 2], [x - w / 2, top], [x - w / 2, bottom],
          [left, top], [right, top], [left, bottom], [right, bottom]);
      }
      let best;
      function consider(a, b) {
        // Once a hand has moved the map a label stays beside its point, even if
        // the edge of the map cuts it, instead of being held inside the view.
        const left = loose ? a : Math.max(8, Math.min(width - w - 8, a));
        const top = loose ? b : Math.max(8, Math.min(height - h - 8, b));
        const right = left + w, bottom = top + h;
        const overlap = placed.some(r => left < r.right + 7 && right + 7 > r.left && top < r.bottom + 7 && bottom + 7 > r.top);
        const dx = left + w / 2 - x, dy = top + h / 2 - y;
        const obscured = avoid.some(p => p.x > left - 6 && p.x < right + 6 && p.y > top - 6 && p.y < bottom + 6);
        const score = Math.hypot(dx, dy) + (overlap ? 10000 : 0) + (obscured ? 100 : 0) + (dy > 0 ? 8 : 0);
        if (!best || score < best.score) best = { left, top, right, bottom, dx, dy, score };
      }
      for (const [a, b] of candidates) consider(a, b);
      // A free rectangle can also lie between two different neighbors.
      if (best.score >= 10000) {
        for (const left of [8, ...placed.map(r => r.right + 8)]) {
          for (const top of [8, ...placed.map(r => r.bottom + 8)]) consider(left, top);
        }
      }
      // On a hand-moved map a label that only fits far from its point is left
      // out until the map is brought home, so no long guide line crosses the map.
      if (loose && (best.score >= 10000 || Math.hypot(best.dx, best.dy) > Math.max(w, h) / 2 + 150)) {
        return { left: -1e6, top: -1e6, right: -1e6, bottom: -1e6, dx: 0, dy: 0, score: 0, gone: true };
      }
      return best;
    }
    // If an unusually wide tag won't fit between its neighbors, give it
    // first choice and refit the smaller ones. DOM and tab order stay put.
    for (let attempt = 0; attempt < 4; attempt++) {
      placed.length = 0;
      for (const p of points) placed.push(place(p));
      const blocked = placed.findIndex(rect => rect.score >= 10000);
      if (blocked < 0 || attempt === 3) break;
      points.unshift(...points.splice(blocked, 1));
    }
    points.forEach(({ label, stem, x, y }, i) => {
      const best = placed[i];
      if (best.gone) {
        label.style.visibility = 'hidden';
        stem.hidden = true;
        return;
      }
      const compact = label.classList.contains('is-compact');
      stem.hidden = compact && Math.hypot(best.dx, best.dy) < 8;
      label.style.transform = `translate(${best.left}px, ${best.top}px)`;
      stem.style.transform = `translate(${x}px, ${y}px) rotate(${Math.atan2(best.dy, best.dx)}rad)`;
      stem.style.width = Math.hypot(best.dx, best.dy) + 'px';
    });
    settled = points.map(({ label, stem, at, x, y }, i) => ({ label, stem, at,
      left: placed[i].gone ? 0 : placed[i].left - x, top: placed[i].gone ? 0 : placed[i].top - y }));
  };
  // While a hand moves the map, every label rides along with its own point
  // and keeps its place beside it. Labels are sorted out again once, when
  // the map comes to rest, so nothing hops around under the pointer.
  const follow = () => {
    const canvas = map.getContainer();
    const insetX = overlay.offsetLeft - canvas.offsetLeft;
    const insetY = overlay.offsetTop - canvas.offsetTop;
    for (const { label, stem, at, left, top } of settled) {
      const p = map.project(at);
      const x = p.x - insetX, y = p.y - insetY;
      label.style.transform = `translate(${x + left}px, ${y + top}px)`;
      stem.style.transform = stem.style.transform.replace(/translate\([^)]*\)/, `translate(${x}px, ${y}px)`);
    }
  };
  let settling;
  const onMove = event => {
    if ((event?.originalEvent || event?.glide || loose) && settled.length && settled.every(item => item.at)) follow();
    else arrange();
  };
  const onRest = event => {
    if (!event?.originalEvent && !event?.glide && !loose) return;
    overlay.classList.add('is-settling');
    arrange();
    clearTimeout(settling);
    settling = setTimeout(() => overlay.classList.remove('is-settling'), 320);
  };
  const observer = new ResizeObserver(arrange);
  map.on('move', onMove);
  map.on('moveend', onRest);
  return {
    set(entries) {
      observer.disconnect();
      const keep = new Set(entries.map(entry => entry.label));
      for (const item of items) {
        item.stem.remove();
        if (!keep.has(item.label)) item.label.remove();
      }
      items = entries.map(entry => ({ ...entry, stem: node('span', 'shell-stem') }));
      overlay.prepend(...items.map(item => item.stem));
      for (const { label } of items) {
        label.classList.add('shell-mark');
        if (label.parentNode !== overlay) overlay.append(label);
        observer.observe(label);
      }
      arrange();
    },
    loose(on) {
      if (loose === !!on) return;
      loose = !!on;
      if (!on) arrange();
    },
    remove() {
      observer.disconnect();
      clearTimeout(settling);
      map.off('move', onMove);
      map.off('moveend', onRest);
    }
  };
}

export const fullMotion = () => document.documentElement.classList.contains('motion-full');

export function mapComfort(map) {
  const plain = document.documentElement.classList.contains('map-plain');
  for (const layer of map.getStyle().layers) {
    if (layer.type === 'fill-extrusion') map.setLayoutProperty(layer.id, 'visibility', plain ? 'none' : 'visible');
  }
  if (!fullMotion()) map.stop();
}
