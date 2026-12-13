import { HERO, node, picture, readTime, pageLink, mapLabels, mapComfort, fullMotion } from './main.js';

// What the site opens on. false: straight to All trips. true: Dad's story first, once per visit.
// Either way the story stays at #/story (or Option-click the logo).
const OPEN_WITH_STORY = false;
const sessionKey = 'after-the-whistle:intro';
let seen = false;
const home = { center: [-122.3358, 47.6048], pitch: 53, bearing: 19, zoom: 13.65 };

function introduction(el, trip, skip) {
  seen = true;
  try { sessionStorage.setItem(sessionKey, 'seen'); } catch { /* In-memory fallback. */ }
  const panel = node('section', 'city-story');
  const copy = node('div', 'city-story-copy');
  const story = node('h1');
  trip.persona.story.forEach((line, index) => {
    const part = node('span', 'city-line', line);
    part.style.setProperty('--order', index);
    story.append(part);
  });
  const actions = node('div', 'city-actions');
  const enter = node('button', 'btn btn-lg', 'See if they can');
  enter.type = 'button';
  enter.addEventListener('click', () => { location.hash = '#/trip/' + trip.id + '?live=1'; });
  const all = node('button', 'city-skip', 'Skip to all trips');
  all.addEventListener('click', skip, { once: true });
  actions.append(enter, all);
  copy.append(story, actions, node('p', 'city-note', 'The people are fictional. The pages are real.'));
  panel.append(picture(trip.persona, trip.persona.opening ? 'opening' : 'hero', 'city-backdrop'), copy);
  el.replaceChildren(panel);
}

function closing(el, ctx) {
  // A direct visit should lead back to the overview without replaying the introduction.
  seen = true;
  const id = ctx.query.get('trip');
  const selected = ctx.cases.find(trip => trip.id === id);
  const trips = selected ? [selected, ...ctx.cases.filter(trip => trip !== selected)] : ctx.cases;
  const panel = node('section', 'city-closing');
  const people = node('nav', 'city-travelers');
  people.setAttribute('aria-label', 'Trips');
  trips.forEach((trip, index) => {
    const link = node('a');
    link.href = '#/trip/' + trip.id;
    link.setAttribute('aria-label', trip.title);
    link.style.setProperty('--order', index);
    link.append(picture(trip.persona, 'portrait', trip === selected ? 'avatar is-hero' : 'avatar'));
    people.append(link);
  });
  const line = node('h1', '', selected?.closing || 'Everyone deserves to stay until the final whistle.');
  if (trips.length) {
    line.style.setProperty('--order', trips.length - 1);
    panel.append(people);
  }
  const actions = node('div', 'city-actions');
  const all = node('a', 'btn btn-lg', 'See all trips');
  all.href = '#/';
  const sources = node('a', 'btn btn-lg btn-quiet', 'How it works');
  sources.href = '#/sources';
  const own = node('a', 'btn btn-lg btn-quiet', 'Try your own trip');
  own.href = '#/?anywhere';
  actions.append(all, sources, own);
  panel.append(line,
    node('p', 'city-closing-copy', 'After the Whistle reads the official pages before you leave home, and tells you what to settle.'),
    node('p', 'city-credit', 'Built in Seattle with Tavily and Claude.'), actions);
  if (trips.length) panel.append(node('p', 'city-note', 'The people are fictional. The pages are real.'));
  el.replaceChildren(panel);
  return () => panel.remove();
}

function tripChoice(trip, isPin) {
  const hero = trip.id === HERO;
  const link = node('a', isPin ? 'city-person' : 'city-card card');
  link.href = '#/trip/' + trip.id;
  link.dataset.trip = trip.id;
  if (hero) link.classList.add('is-hero');
  if (isPin) {
    link.tabIndex = -1; // The same trip is keyboard reachable in the strip.
    link.append(picture(trip.persona, 'portrait', 'avatar ' + (hero ? 'l is-hero' : 'm')),
      node('span', 'city-place pill', trip.place.label),
      node('span', 'sr-only', '. ' + trip.title));
    link.title = trip.place.label;
  } else {
    const portrait = node('span', 'city-portrait');
    portrait.append(picture(trip.persona, 'portrait', 'city-photo'));
    const body = node('span', 'city-card-body');
    body.append(node('span', 'city-who', trip.persona.line || trip.persona.who),
      node('strong', '', trip.title));
    link.append(portrait, body, node('span', 'city-summary', trip.summary));
    if (trip.status === 'draft') link.append(node('span', 'pill city-draft', 'Draft'));
  }
  return link;
}

// Who looks after each stretch of a trip, in order. Consecutive legs with one
// owner become one run; the run that holds the trip's named gap is marked.
function handoff(trip) {
  const runs = [];
  for (const leg of trip.legs || []) {
    const owner = trip.owners?.[leg.owner];
    if (!owner) continue;
    const last = runs.at(-1);
    if (last?.id === leg.owner) last.main ||= leg.id === 'gap';
    else runs.push({ id: leg.owner, kind: owner.kind, label: owner.label, main: leg.id === 'gap' });
  }
  const gaps = runs.filter(run => run.kind === 'none');
  if (gaps.length && !gaps.some(run => run.main)) gaps[0].main = true;
  return gaps.length ? runs : [];
}

// The first unowned path is always drawn. A trip can also have a short
// transfer before the walk named in its gap (for example, the clinic).
function gapPaths(trip) {
  const walks = trip.legs.filter(l => trip.owners[l.owner]?.kind === 'none' && l.path?.length > 1);
  return walks.filter((l, index) => !index || l.id === 'gap').map(l => l.path);
}

function drawGaps(map, paths, { FC, line, W }) {
  if (!paths.length) return;
  map.addSource('city-gaps', { type: 'geojson', data: FC(paths.map(path => line(path))) });
  const layer = { type: 'line', source: 'city-gaps', layout: { 'line-join': 'round', 'line-cap': 'round' } };
  map.addLayer({ ...layer, id: 'city-gap-edge', paint: { 'line-color': W.cream, 'line-width': 13 } });
  map.addLayer({ ...layer, id: 'city-gap-base', paint: { 'line-color': W.cocoa, 'line-width': 10 } });
  map.addLayer({ ...layer, id: 'city-gap-stripes', layout: { 'line-join': 'round' },
    paint: { 'line-color': W.sun, 'line-width': 6, 'line-dasharray': [1, .7] } });
}

// For an outlying walk, keep the portrait at the downtown end of the trip
// and include a miniature of the real path inside its distance tag.
function insetPath(path) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const scale = Math.cos(path[0][1] * Math.PI / 180);
  const points = path.map(([x, y]) => [(x - path[0][0]) * scale, path[0][1] - y]);
  const x = points.map(p => p[0]), y = points.map(p => p[1]);
  const left = Math.min(...x), top = Math.min(...y);
  const w = Math.max(...x) - left, h = Math.max(...y) - top;
  const k = Math.min(70 / w, 20 / h);
  svg.setAttribute('viewBox', '0 0 80 30');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(svg.namespaceURI, 'polyline');
  line.setAttribute('points', points.map(([a, b]) =>
    [40 + (a - left - w / 2) * k, 15 + (b - top - h / 2) * k].join(',')).join(' '));
  svg.append(line, line.cloneNode());
  return svg;
}

function transit(map, city, tools, signal, canDrift) {
  const { W, FC, line, point, measure, at } = tools;
  const round = { 'line-cap': 'round', 'line-join': 'round' };
  const source = (id, features) => map.addSource(id, { type: 'geojson', data: FC(features) });
  const boat = getComputedStyle(map.getContainer()).getPropertyValue('--city-ferry').trim();
  const rail = [...city.link, ...city.monorail].map(path => line(path));
  source('city-rail', rail.concat(city.tram.map(path => line(path, { tram: true }))));
  for (const [id, color, width] of [['border', W.cream, 8], ['line', W.sky, 4]]) {
    map.addLayer({ id: 'city-rail-' + id, source: 'city-rail', type: 'line', layout: round,
      paint: { 'line-color': color, 'line-width': ['case', ['has', 'tram'], width * .6, width] } });
  }
  source('city-boats', city.ferry.map(f => line(f.path)));
  map.addLayer({ id: 'city-ferries', source: 'city-boats', type: 'line',
    paint: { 'line-color': boat, 'line-width': 3, 'line-dasharray': [2, 2.5] } });
  source('city-lifts', city.lifts.map(p => point(p)));
  map.addLayer({ id: 'city-lift', source: 'city-lifts', type: 'circle',
    paint: { 'circle-radius': 3, 'circle-color': W.cream, 'circle-stroke-color': W.cocoa, 'circle-stroke-width': 1.5 } });
  source('city-dots', []);
  map.addLayer({ id: 'city-traffic', source: 'city-dots', type: 'circle',
    paint: { 'circle-radius': ['case', ['has', 'boat'], 7, 5], 'circle-color': W.cream,
      'circle-pitch-scale': 'viewport', 'circle-stroke-width': 3,
      'circle-stroke-color': ['case', ['has', 'boat'], boat, W.sky] } });
  const paths = [
    ...[...city.link, ...city.tram, ...city.monorail].filter(path => path.length > 30)
      .map(path => ({ route: measure(path) })),
    ...city.ferry.slice(0, 3).map(f => ({ route: measure(f.path), boat: true }))
  ];
  let timer, last, seconds = 0, resting = true, base = home.bearing, since = 0;
  function tick() {
    const now = performance.now();
    seconds += Math.min(1, (now - last) / 1000);
    last = now;
    if (canDrift() && !map.isMoving()) {
      // Sway around wherever the map was left, so a hand on the map is never undone.
      if (resting) { resting = false; base = map.getBearing(); since = seconds; }
      map.jumpTo({ bearing: base + Math.sin((seconds - since) / 19) * 5 });
    } else resting = true;
    map.getSource('city-dots').setData(FC(paths.map(({ route, boat }, index) => {
      // Keep boats in the part of the bay visible from downtown.
      const length = boat ? Math.min(1550, route.len) : route.len;
      const cycle = (seconds * (boat ? 42 : 72) / length + index * .63) % 2;
      return point(at(route, length * (1 - Math.abs(1 - cycle))), boat ? { boat } : {});
    })));
  }
  function update() {
    clearInterval(timer);
    if (fullMotion() && !document.documentElement.classList.contains('map-plain')) {
      last = performance.now();
      tick();
      timer = setInterval(tick, 50);
    } else map.getSource('city-dots').setData(FC([]));
  }
  document.addEventListener('comfortchange', update, { signal });
  signal.addEventListener('abort', () => clearInterval(timer));
  update();
}

function liftTags(stations, alerts, sources) {
  const normal = text => text.toLowerCase().replace(/\s+station\b/g, '').replace(/[^a-z0-9]/g, '');
  const tags = [];
  for (const alert of alerts) {
    const name = alert.stop;
    const p = alert.at || stations.find(s => normal(s.name) === normal(name))?.p ||
      sources.find(s => s.pin && s.quote === alert.header)?.pin.at ||
      sources.find(s => s.pin && normal(s.title.replace(/ listing$/i, '')) === normal(name))?.pin.at;
    if (!p) continue;
    const label = node('span', 'city-lift pill is-alert', name.replace(/ Station$/i, '') + ' · Lift alert');
    label.title = alert.header;
    tags.push({ at: p, label });
  }
  return tags;
}

function tripForm(form, ctx, signal) {
  const input = form.querySelector('textarea');
  const status = form.querySelector('[role=status]');
  const button = form.querySelector('button');
  import('./a11y.js').then(({ voiceInput }) => { if (!signal.aborted) voiceInput(input, status, signal); });
  async function open(query) {
    if (button.getAttribute('aria-disabled') === 'true') return;
    button.setAttribute('aria-disabled', 'true');
    status.textContent = 'Opening your trip…';
    try {
      // Use the dialog's query API without putting a personal trip in browser
      // history. Only its unavailable message belongs on the overview.
      const { addCard } = await import('./anywhere.js');
      if (signal.aborted) return;
      const slot = node('div');
      await addCard(slot, { ...ctx, query }, signal);
      if (signal.aborted) return;
      status.textContent = slot.querySelector('button') ? '' :
        slot.querySelector('span')?.textContent || 'We couldn’t open your trip.';
    } catch {
      status.textContent = 'We couldn’t open your trip. Please try again.';
    } finally {
      button.removeAttribute('aria-disabled');
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    const query = new URLSearchParams({ anywhere: text });
    if (text) query.set('go', '');
    open(query);
  }, { signal });
  if (ctx.query?.has('anywhere')) {
    input.value = ctx.query.get('anywhere');
    open(ctx.query);
  }
}

function overview(el, ctx, signal) {
  const trips = ctx.cases;
  const city = node('div', 'city');
  city.innerHTML = `
    <div class="city-scene">
      <section class="city-copy">
        <p class="city-location">Seattle</p>
        <h1>Every trip has a stretch nobody is responsible for.</h1>
        <p>Pick a trip. We read the official pages and find out what you need to settle before you leave home.</p>
        <form class="city-trip">
          <label for="city-trip-text">Or type your own trip: from where, to where, and what is hard for you</label>
          <textarea id="city-trip-text" rows="2" maxlength="500"></textarea>
          <button type="submit" class="btn" aria-haspopup="dialog">Read the official pages</button>
          <p role="status"></p>
        </form>
        <div class="city-key">
          <h2>Who’s responsible?</h2>
          <span class="owner-tag host">Host</span>
          <span class="owner-tag transit">Transit</span>
          <span class="owner-tag city-owner owner-city">City</span>
          <span class="owner-tag none">No one</span>
        </div>
      </section>
      <div class="shell-marks"></div>
      <div class="city-check">
        <span role="status" aria-live="polite">Checking lift alerts…</span>
        <button class="city-alert-list" type="button" aria-haspopup="dialog" hidden></button>
        <button class="chip" type="button">Check again</button>
      </div>
      <section class="city-strip" aria-label="All trips">
        <ol id="city-trips" role="list"></ol>
        <div class="city-caption">
          <span class="city-note">The people are fictional. The pages are real.</span>
          <span class="city-symbols"><span>Rail</span><span>Ferries</span><span>Mapped lifts</span></span>
          <span class="city-note city-illustration">Moving dots are an illustration.</span>
        </div>
      </section>
      <div class="shell-map"></div>
    </div>
    <dialog class="shell-dialog" aria-labelledby="city-alert-heading">
      <div class="shell-dialog-top">
        <h2 id="city-alert-heading">Lift alerts</h2>
        <form method="dialog"><button class="btn btn-quiet" autofocus>Close</button></form>
      </div>
      <ul role="list"></ul>
    </dialog>`;
  const find = selector => city.querySelector(selector);
  const strip = find('ol'), overlay = find('.shell-marks'), canvas = find('.shell-map');
  const status = find('.city-check [role=status]'), check = find('.city-check .chip');
  const alertList = find('.city-alert-list'), dialog = find('dialog');
  alertList.addEventListener('click', () => {
    find('ul').replaceChildren(...alerts.map(alert => {
      const row = node('li');
      const issue = alert.header.startsWith(alert.stop) ?
        alert.header.slice(alert.stop.length).replace(/^[\s:–—-]+/, '') : alert.header;
      const since = readTime(alert.since, true);
      row.append(node('h3', '', alert.stop), node('p', '', issue || alert.text),
        node('small', '', [since ? 'Since ' + since : 'No start time listed',
          'Read at ' + readTime(alert.read || alertRead, true)].join(' · ')));
      if (alert.url) row.append(pageLink({ title: 'Open alert', url: alert.url }));
      return row;
    }));
    dialog.showModal();
  }, { signal });
  let map, labels, data, active, observer, alertRead, moved = false, alerts = [], sources = [];
  const people = trips.map(trip => ({ at: trip.place.center, label: tripChoice(trip, true) }));
  const paths = [];
  const cases = Promise.all(trips.map(t => ctx.getCase(t.id).catch(() => null)));
  function refresh() {
    if (!labels) return;
    const tags = liftTags(data?.stations || [], alerts, sources);
    labels.set([...tags, ...people]);
  }
  // Pressing "Check again" asks Sound Transit's live alert feed again and shows
  // each step for long enough to read. The page's own first check stays quiet.
  async function checkAlerts(event) {
    if (check.getAttribute('aria-disabled') === 'true') return;
    check.setAttribute('aria-disabled', 'true');
    const byHand = !!event;
    const box = check.parentElement;
    const beat = ms => byHand && fullMotion() && !signal.aborted ? new Promise(done => setTimeout(done, ms)) : null;
    box.classList.remove('is-fresh');
    box.classList.add('is-checking');
    status.textContent = byHand ? 'Asking Sound Transit’s live alert feed…' : 'Checking lift alerts…';
    try {
      const started = performance.now();
      const result = await ctx.api('/api/alerts' + (byHand ? '?fresh=1' : ''), { signal });
      if (signal.aborted) return;
      if (byHand) {
        await beat(Math.max(0, 700 - (performance.now() - started)));
        if (!result.archived && result.total) {
          status.textContent = `${result.total} alerts in the feed. Looking for lifts and elevators…`;
          await beat(850);
        }
        if (signal.aborted) return;
      }
      alerts = result.alerts;
      alertRead = result.read;
      status.textContent = (result.archived ? 'Saved lift alerts · ' : 'Lift alerts, live from Sound Transit · ')
        + readTime(result.read, result.archived);
      alertList.hidden = !alerts.length;
      alertList.textContent = alerts.length === 1 ? '1 alert' : alerts.length + ' alerts';
      refresh();
      if (byHand) {
        box.classList.add('is-fresh');
        setTimeout(() => box.classList.remove('is-fresh'), 1600);
      }
    } catch {
      status.textContent = 'We couldn’t check lift alerts.';
    } finally {
      box.classList.remove('is-checking');
      check.removeAttribute('aria-disabled');
    }
  }
  const frame = (duration = 0) => {
    if (!map) return;
    const ratio = Math.min(1.22, overlay.clientHeight / 420, overlay.clientWidth / 850);
    const zoom = Math.max(12.25, home.zoom + Math.log2(ratio));
    // One home view for every trip: pointing at a card lights its person up, it does not move the map.
    const glide = fullMotion() && duration > 0;
    moved = false;
    // On the way home the labels ride with the map and are sorted out once, on arrival.
    // The floating place name is fitted again where its person ends up.
    const land = () => { labels?.loose(false); for (const label of overlay.querySelectorAll('.city-person.is-on')) fitPlace(label); };
    if (glide) map.once('moveend', land);
    map.easeTo({ center: home.center, zoom, bearing: home.bearing, pitch: home.pitch,
      duration: glide ? duration : 0,
      padding: { left: overlay.offsetLeft - canvas.offsetLeft, right: 0, top: overlay.offsetTop - canvas.offsetTop,
        bottom: Math.max(0, canvas.clientHeight - (overlay.offsetTop - canvas.offsetTop) - overlay.clientHeight) } },
    glide ? { glide: true } : undefined);
    if (!glide) land();
  };
  // The place name of a pointed-at person floats above the portrait, so the
  // label keeps its size and no other label has to move. Keep it in view.
  function fitPlace(label) {
    if (label.classList.contains('is-hero')) return;
    const chip = label.querySelector('.city-place');
    label.classList.remove('is-low');
    chip.style.removeProperty('--nudge');
    // Work from where the label has been placed, not from where a transition has got to.
    const [left, top] = (/translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(label.style.transform) || []).slice(1).map(Number);
    if (left === undefined) return;
    const width = chip.offsetWidth;
    if (top - chip.offsetHeight + 3 < 4) label.classList.add('is-low');
    const start = left + (label.offsetWidth - width) / 2;
    const nudge = Math.max(6 - start, 0) + Math.min(overlay.clientWidth - 6 - width - start, 0);
    if (nudge) chip.style.setProperty('--nudge', nudge + 'px');
  }
  function highlight(id, move = true, pointing = false) {
    active = id;
    // Dad's trip is the suggested one only while nobody else is pointed at.
    city.classList.toggle('is-picking', !!id && id !== HERO);
    for (const link of city.querySelectorAll('[data-trip]')) {
      // Don't resize the link under the pointer. Its native title supplies
      // the place name. Card hover and keyboard focus show it on the map.
      const show = !pointing || link.classList.contains('city-card');
      const on = show && link.dataset.trip === id;
      link.classList.toggle('is-on', on);
      if (on && link.classList.contains('city-person')) fitPlace(link);
    }
    // Only a map that a hand has moved is brought home.
    if (move && moved) frame(550);
  }
  for (const { label } of people) {
    const on = () => highlight(label.dataset.trip, false, !label.matches(':focus-visible'));
    const off = () => highlight(city.querySelector('[data-trip]:focus')?.dataset.trip, false);
    label.addEventListener('pointerenter', () => highlight(label.dataset.trip, false, true), { signal });
    label.addEventListener('pointerleave', off, { signal });
    label.addEventListener('focus', on, { signal });
    label.addEventListener('blur', () => highlight(undefined, false), { signal });
  }
  for (const trip of trips) {
    const row = node('li');
    const card = tripChoice(trip, false);
    row.append(card);
    strip.append(row);
    card.addEventListener('pointerenter', () => highlight(trip.id), { signal });
    card.addEventListener('pointerleave', () => highlight(strip.querySelector(':focus')?.dataset.trip), { signal });
    card.addEventListener('focus', () => highlight(trip.id), { signal });
    card.addEventListener('blur', () => highlight(), { signal });
  }
  if (!trips.length) {
    const retry = node('button', 'btn btn-quiet', 'Reload trips');
    retry.addEventListener('click', () => location.reload(), { signal });
    const row = node('li', 'card');
    row.append(node('p', '', 'We couldn’t find the trips.'), retry);
    strip.append(row);
  }
  el.replaceChildren(city);
  tripForm(find('.city-trip'), ctx, signal);
  cases.then(details => {
    if (signal.aborted) return;
    sources = details.flatMap(t => [...(t?.sources || []), ...(t?.more_sources || [])]);
    details.forEach((trip, index) => {
      if (!trip) return;
      const walks = gapPaths(trip);
      paths.push(...walks);
      if (!trip.gap?.n) return;
      const person = people[index].label;
      const card = strip.children[index].querySelector('.city-card');
      const runs = handoff(trip);
      if (!runs.length) {
        const tag = node('span', 'city-gap', trip.gap.n);
        tag.append(node('span', '', ' · No one'));
        tag.title = [trip.gap.n, trip.gap.t].filter(Boolean).join(' · ');
        person.querySelector('.sr-only').before(tag);
        return;
      }
      // On the map, kept to three things: who has you before the gap, the gap in
      // metres, who has you after it. The full chain is in the title and for screen readers.
      const main = runs.findIndex(run => run.main);
      const before = runs.slice(0, main).findLast(run => run.kind !== 'none');
      const after = runs.slice(main + 1).find(run => run.kind !== 'none');
      const words = runs.map(run => run.kind !== 'none' ? run.label
        : run.main ? trip.gap.n + ' with no one responsible' : 'a stretch with no one responsible');
      const tag = node('span', 'city-gap city-handoff');
      tag.setAttribute('aria-hidden', 'true');
      const bars = node('span', 'city-runs');
      for (const run of [before, runs[main], after].filter(Boolean)) {
        const bar = node(run.main ? 'b' : 'i', '', run.main ? trip.gap.n : '');
        bar.dataset.owner = run.kind;
        bars.append(bar);
      }
      tag.append(bars);
      if (trip.place.far && walks.length) tag.prepend(insetPath(walks[0]));
      person.title = [trip.place.label, words.join(' → ')].join(' · ');
      const spoken = person.querySelector('.sr-only');
      spoken.before(tag);
      spoken.textContent += '. ' + words.join(', then ');
      // On the card: who hands the traveller to whom across that gap.
      const line = node('span', 'city-handoff-line');
      for (const run of [before, runs[main], after].filter(Boolean)) {
        if (line.childElementCount) line.append(node('span', 'sr-only', ', then '));
        const part = node('span', 'city-run', run.main ? trip.gap.n + ' no one' : run.label.replace(/ staff$/, ''));
        part.dataset.owner = run.kind;
        line.append(part);
      }
      line.title = words.join(' → ');
      card.append(line);
    });
    refresh();
  });
  check.addEventListener('click', checkAlerts, { signal });
  checkAlerts();
  const geography = ctx.api('/api/city', { signal }).catch(() =>
    ctx.api('../data/city.json', { signal })).catch(() => null);
  async function draw() {
    const tools = await import('./map.js');
    if (signal.aborted) return;
    // A real map on wide screens: drag, zoom and turn it. On a phone the page scrolls instead.
    const hands = matchMedia('(min-width: 40.01rem)').matches;
    const loaded = await tools.createMap(canvas, { ...home, interactive: hands });
    if (signal.aborted) return loaded.remove();
    map = loaded;
    if (hands) {
      for (const event of ['dragstart', 'rotatestart', 'pitchstart', 'zoomstart']) {
        map.on(event, e => { if (e.originalEvent) { moved = true; labels?.loose(true); } });
      }
      // A wheel or trackpad zoom does not always name the hand behind it.
      canvas.addEventListener('wheel', () => { moved = true; labels?.loose(true); }, { signal, passive: true });
      map.setMinZoom(11.4);
      map.setMaxZoom(17.2);
      map.setMaxBounds([[-122.52, 47.48], [-122.18, 47.72]]);
    }
    map.getCanvas().setAttribute('aria-label', 'Map of Seattle trips. The same trips are listed under All trips.');
    map.getCanvas().setAttribute('aria-describedby', 'city-trips');
    for (const layer of map.getStyle().layers) {
      if (layer.type === 'symbol' && layer.id.startsWith('label_')) {
        map.setLayoutProperty(layer.id, 'visibility', 'none');
      }
    }
    labels = mapLabels(map, overlay, (points, project, avoid) => {
      for (const path of paths) {
        for (let i = 0; i < path.length; i += Math.ceil(path.length / 6)) avoid.push(project(path[i]));
      }
      for (const p of points) p.area = p.label.offsetWidth * p.label.offsetHeight;
      return points.sort((a, b) => b.area - a.area);
    });
    const resize = () => { map.resize(); refresh(); frame(); };
    observer = new ResizeObserver(resize);
    observer.observe(overlay);
    const adapt = () => { mapComfort(map); resize(); };
    document.addEventListener('comfortchange', adapt, { signal });
    adapt();
    data = await geography;
    if (signal.aborted) return;
    refresh();
    if (data) transit(map, data, tools, signal, () => !active && !dialog.open);
    await cases;
    if (!signal.aborted) drawGaps(map, paths, tools);
  }
  draw().catch(() => {
    if (!signal.aborted) city.classList.add('city-no-map');
  });
  signal.addEventListener('abort', () => {
    dialog.close();
    observer?.disconnect();
    labels?.remove();
    map?.remove();
  });
}

export function mount(el, ctx) {
  if (ctx.route === 'closing') return closing(el, ctx);
  const controller = new AbortController();
  const { signal } = controller;
  try { seen ||= !!sessionStorage.getItem(sessionKey); } catch { /* Storage is optional. */ }
  const show = () => { if (!signal.aborted) overview(el, ctx, signal); };
  if (ctx.route !== 'story' && (!OPEN_WITH_STORY || seen || ctx.query?.has('anywhere') || !ctx.cases.some(t => t.id === HERO))) show();
  else ctx.getCase(HERO).then(trip => {
    if (signal.aborted) return;
    if (!trip.persona.story?.length) return show();
    introduction(el, trip, () => {
      if (ctx.route === 'story') return ctx.go('#/');
      show();
      window.scrollTo(0, 0);
      el.focus({ preventScroll: true });
    });
  }, show);
  return () => controller.abort();
}
