import { node, pageLink, picture, readTime, mapComfort, mapLabels, fullMotion } from './main.js';

function drawRoute(map, trip, { FC, line, point, ownerColor, W, measure, at }) {
  const kind = owner => trip.owners[owner]?.kind || owner;
  const colors = () => ['match', ['get', 'kind'],
    ...['host', 'transit', 'city', 'none'].flatMap(k => [k, ownerColor(k)]), W.cocoa];
  const zones = (trip.map?.zones || []).map(({ polygon, owner }) => ({
    type: 'Feature', properties: { kind: kind(owner) },
    geometry: { type: 'Polygon', coordinates: [[...polygon, polygon[0]]] }
  }));
  const before = map.getStyle().layers.find(layer => layer.type === 'fill-extrusion')?.id;
  map.addSource('read-zones', { type: 'geojson', data: FC(zones) });
  map.addLayer({ id: 'read-area', type: 'fill', source: 'read-zones',
    paint: { 'fill-color': colors(), 'fill-opacity': .24 } }, before);
  map.addLayer({ id: 'read-outline', type: 'line', source: 'read-zones',
    paint: { 'line-color': colors(), 'line-width': 3 } });
  const values = Object.fromEntries(trip.dials.map(d => [d.id, d.default]));
  const paths = trip.legs.filter(leg => leg.path?.length > 1 &&
    Object.entries(leg.when || {}).every(([key, value]) => values[key] === value));
  const gaps = paths.filter(leg => kind(leg.owner) === 'none').map(leg => measure(leg.path))
    .sort((a, b) => b.len - a.len);
  const round = { 'line-cap': 'round', 'line-join': 'round' };
  for (const gap of [false, true]) {
    const id = gap ? 'read-gap' : 'read-route';
    const layout = gap ? { ...round, visibility: 'none' } : round;
    const features = paths.filter(leg => (trip.owners[leg.owner]?.kind === 'none') === gap)
      .map(leg => line(leg.path, { kind: kind(leg.owner) }));
    if (!features.length) continue;
    map.addSource(id, { type: 'geojson', data: FC(features) });
    map.addLayer({ id: id + '-case', type: 'line', source: id, layout,
      paint: { 'line-color': gap ? W.cocoa : W.cream, 'line-width': gap ? 13 : 10 } });
    map.addLayer({ id, type: 'line', source: id, layout,
      paint: { 'line-color': colors(), 'line-width': gap ? 8 : 6,
        ...(gap && { 'line-dasharray': [1.5, 2] }) } });
  }
  function recolor() {
    map.setPaintProperty('read-area', 'fill-color', colors());
    for (const id of ['read-outline', 'read-route', 'read-gap']) {
      if (map.getLayer(id)) map.setPaintProperty(id, 'line-color', colors());
    }
  }
  // One small dot walks the stretch nobody covers, slowly, then starts again.
  // It is the only thing that moves on this map, and the calm and plain-map settings stop it.
  let walker, walking = false, began = 0;
  if (gaps.length) {
    map.addSource('read-walker', { type: 'geojson', data: FC([]) });
    map.addLayer({ id: 'read-walker', type: 'circle', source: 'read-walker',
      paint: { 'circle-radius': 6.5, 'circle-color': W.cream, 'circle-stroke-color': W.cocoa,
        'circle-stroke-width': 3, 'circle-pitch-scale': 'viewport' } });
  }
  function step() {
    const source = map.getSource('read-walker');
    if (!source) return;
    const still = !walking || !fullMotion() || document.documentElement.classList.contains('map-plain');
    if (still) return source.setData(FC([]));
    const gap = gaps[0];
    const travel = Math.max(4.5, gap.len / 40), rest = 1.4;
    const t = ((performance.now() - began) / 1000) % (travel + rest);
    source.setData(FC(t > travel ? [] : [point(at(gap, gap.len * t / travel))]));
  }
  function reveal(show) {
    if (!gaps.length) return;
    for (const id of ['read-gap-case', 'read-gap']) {
      map.setLayoutProperty(id, 'visibility', show ? 'visible' : 'none');
    }
    walking = !!show;
    began = performance.now();
    clearInterval(walker);
    if (show) walker = setInterval(step, 45);
    step();
  }
  const stop = () => clearInterval(walker);
  const tags = gaps.map((gap, index) => {
    const main = trip.gap?.n || trip.findings[0]?.n;
    const length = !index && /^\d+ m$/.test(main) ? main : Math.round(gap.len) + ' m';
    const label = node('span', 'reading-pin reading-gap', length);
    label.append(node('small', '', 'No one'));
    return { at: at(gap, gap.len / 2), label, distance: length };
  });
  function nearGap(position) {
    return !gaps.length || measure([position, tags[0].at]).len < gaps[0].len * .7;
  }
  return { recolor, reveal, stop, tags, focus: gaps[0]?.line, nearGap };
}

// Group in screen pixels, including transitive neighbors. Keep the selected
// page's own label and fan out one dot per page under the shared caption.
function clusterPins(points, width, height, limit) {
  const groups = [];
  for (const pin of points) {
    const { x, y, label, stem } = pin;
    const outside = x < 0 || y < 0 || x > width || y > height;
    label.hidden = stem.hidden = outside;
    if (outside) continue;
    const group = [pin];
    if (pin.id) {
      for (let i = groups.length - 1; i >= 0; i--) {
        if (groups[i].some(p => p.id && Math.hypot(p.x - x, p.y - y) < 40)) {
          group.unshift(...groups.splice(i, 1)[0]);
        }
      }
    }
    groups.push(group);
  }
  // Merging two groups can change their order. Restore selection priority.
  const order = p => points.indexOf(p);
  for (const group of groups) group.sort((a, b) => order(a) - order(b));
  groups.sort((a, b) => order(a[0]) - order(b[0]));
  let shown = 0;
  return groups.map(([first, ...others]) => {
    for (const p of others) p.label.hidden = p.stem.hidden = true;
    const compact = first.distant || shown >= limit;
    first.label.classList.toggle('is-compact', compact);
    if (!compact) shown++;
    if (first.cluster) {
      const count = others.length + 1;
      if (first.cluster.childElementCount !== count) {
        first.cluster.replaceChildren(...Array.from({ length: count }, () => node('i')));
        first.cluster.dataset.count = count + ' pages here';
      }
    }
    return first;
  });
}

function readingMap(root, trip, signal) {
  const canvas = root.querySelector('.shell-map');
  const overlay = root.querySelector('.shell-marks');
  const view = { center: trip.place.center, zoom: 15, ...trip.place.view, pitch: 30 };
  let map, labels, observer, route, finished = false;
  const pins = [];
  let selected;
  // held: a hand has moved the map, so the camera waits for Recenter.
  let held = false, rest;
  const recenter = root.querySelector('.reading-recenter');
  function hold(on) {
    if (held === on) return;
    held = on;
    recenter.hidden = !on;
    labels?.loose(on);
    if (!on && map) {
      map.getCanvas().focus({ preventScroll: true });
      map.easeTo({ ...rest, duration: 0 });
      frame(600);
    }
  }
  recenter.addEventListener('click', () => hold(false), { signal });
  function arrange() {
    if (!labels) return;
    let entries = [...pins].reverse();
    if (finished) {
      // A source pin can already describe this same measured walk. Keep its
      // own caption when selected, and just one distance in the overview.
      const activeDistance = pins.find(p => p.id === selected)?.distance;
      entries = entries.filter(p => p.id === selected || !route.tags.some(tag => tag.distance === p.distance));
      entries.unshift(...route.tags.filter(tag => tag.distance !== activeDistance));
    }
    const index = selected && entries.findIndex(pin => pin.id === selected);
    if (index > 0) entries.unshift(...entries.splice(index, 1));
    for (const entry of entries) entry.distant = finished && !selected && !route.nearGap(entry.at);
    labels.set(entries);
  }
  function frame(duration = 0) {
    if (!map || held) return;
    const width = overlay.clientWidth, height = overlay.clientHeight;
    if (!width || !height) return;
    const pin = selected ? pins.find(p => p.id === selected) : !finished && pins.at(-1);
    const focus = finished && !selected && route.focus;
    let center = pin?.at || view.center;
    let zoom = view.zoom + (pin ? .35 : 0);
    if (focus) {
      const lng = focus.map(p => p[0]), lat = focus.map(p => p[1]);
      const bounds = [[Math.min(...lng), Math.min(...lat)], [Math.max(...lng), Math.max(...lat)]];
      const fit = map.cameraForBounds(bounds, {
        bearing: view.bearing || 0, maxZoom: 17,
        padding: { left: width * .18, right: width * .18, top: height * .2, bottom: height * .2 }
      });
      if (fit) ({ center, zoom } = fit);
    } else if (height < 350) zoom -= 1;
    map.easeTo({ center, zoom, duration: fullMotion() ? duration : 0 });
  }
  async function init() {
    const tools = await import('./map.js');
    if (signal.aborted) return;
    // A real map on wide screens: drag, zoom and turn it. On a phone the page scrolls instead.
    const hands = matchMedia('(min-width: 40.01rem)').matches;
    const loaded = await tools.createMap(canvas, { ...view, interactive: hands });
    if (signal.aborted) return loaded.remove();
    map = loaded;
    rest = { bearing: map.getBearing(), pitch: map.getPitch() };
    if (hands) {
      map.setMinZoom(11.5);
      map.setMaxZoom(18.5);
      // Once a hand has moved the map, the camera stops moving by itself until Recenter.
      for (const event of ['dragstart', 'rotatestart', 'pitchstart', 'zoomstart']) {
        map.on(event, e => { if (e.originalEvent) hold(true); });
      }
    }
    map.getCanvas().setAttribute('aria-label', 'Trip map. ' + trip.summary + '. See “Pages and exact quotes” for details.');
    map.getCanvas().setAttribute('aria-describedby', 'reading-pages');
    for (const layer of map.getStyle().layers) {
      if (layer.type === 'fill-extrusion') map.setPaintProperty(layer.id, 'fill-extrusion-opacity', .46);
    }
    route = drawRoute(map, trip, tools);
    route.reveal(finished);
    labels = mapLabels(map, overlay, (points, project, avoid) => {
      const w = overlay.clientWidth, h = overlay.clientHeight;
      const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      const limit = Math.max(1, Math.min(5, Math.floor(w * h / (70000 * scale))));
      if (finished && route.focus) avoid.push(...route.focus.map(project));
      return clusterPins(points, w, h, limit);
    });
    const resize = () => { map.resize(); arrange(); frame(); };
    observer = new ResizeObserver(resize);
    observer.observe(overlay);
    const adapt = () => { mapComfort(map); route.recolor(); resize(); };
    document.addEventListener('comfortchange', adapt, { signal });
    mapComfort(map);
    resize();
  }
  init().catch(() => root.classList.add('reading-no-map'));
  signal.addEventListener('abort', () => {
    observer?.disconnect();
    labels?.remove();
    route?.stop();
    map?.remove();
  });
  return {
    reset() {
      finished = false;
      route?.reveal(false);
      pins.length = 0;
      selected = undefined;
      labels?.set([]);
      frame();
    },
    select(id) {
      if (!finished || id === selected) return;
      selected = pins.some(pin => pin.id === id) ? id : undefined;
      arrange();
      frame(650);
    },
    done(instant) {
      finished = true;
      selected = undefined;
      route?.reveal(true);
      arrange();
      frame(instant ? 0 : 950);
    },
    add(source, result, instant) {
      const pin = source.pin;
      if (!pin) return;
      const label = node('span', 'reading-pin', pin.label);
      if (!instant && fullMotion()) label.classList.add('is-dropping');
      label.dataset.owner = trip.owners[pin.owner]?.kind || pin.owner;
      if (result.flag === 'alert' || result.flag === 'clash') label.classList.add('is-alert');
      if (pin.sub) label.append(node('small', '', pin.sub));
      const cluster = node('span', 'reading-cluster');
      label.append(cluster);
      const distance = /^\d+ m\b/.exec(pin.label)?.[0];
      pins.push({ at: pin.at, label, cluster, id: source.id, distance });
      if (!instant) { arrange(); frame(950); }
    }
  };
}

function disagreements(rows, summary) {
  // An explicit empty judgment means the earlier disagreement no longer holds.
  const pairs = summary.clashes ?? [...rows.values()].map(({ source, page }) =>
    [source.id, page.result.clashesWith || source.clashesWith]);
  let featured;
  for (const [a, b] of pairs) {
    const left = rows.get(a), right = rows.get(b);
    if (!left || !right || left === right) continue;
    if (!summary.clashes && [left, right].some(row =>
      row.page.result.changed || summary.changed?.includes(row.source.id))) continue;
    left.warning(right.source.title);
    right.warning(left.source.title);
    featured ||= right.page.result.flag === 'alert' ? [right, left] : [left, right];
  }
  return featured;
}

function glyph(symbol) {
  const span = node('span', '', symbol);
  span.setAttribute('aria-hidden', 'true');
  return span;
}

// The reader returns an archived finding if the quote fails verification.
function quoteChecked(result) {
  return !result?.archived && !!result?.quote?.trim();
}

function comparison(data, count) {
  const time = readTime(data.previousAt);
  if (!time) return `Claude Opus 5.5 weighed ${count} pages`;
  const date = new Date(data.previousAt).toLocaleDateString('en-US', {
    timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric'
  });
  const change = data.changed?.length ? 'changed since' : 'same as';
  return `Claude Opus 5.5 · ${change} our last reading, ${date}, ${time}`;
}

function enoughWords(text) {
  return text.split(' ').filter(word => /[\p{L}\p{N}]/u.test(word)).length >= 4;
}

// Measure both marks and any ellipses in the card's actual font and width.
function fitQuote(quote) {
  const text = quote.title;
  const fits = () => quote.scrollHeight <= quote.clientHeight + 1;
  if (quote.hidden || fits()) return;

  // Keep a number with its next word (15 minutes, 12:06 a.m.). Favor
  // the end that includes the disputed quantity or compass direction.
  const words = text.split(/(?<!\d) /);
  const focus = Math.max(0, words.findIndex(word => /\d|\b(?:north|south)(?:east|west)\b/i.test(word)));
  const fromEnd = focus >= words.length / 2;
  let low = 1, high = words.length - 1, best = '';
  while (low <= high) {
    const count = Math.floor((low + high) / 2);
    const start = fromEnd ? Math.min(focus, words.length - count) : Math.max(0, focus + 1 - count);
    const end = start + count;
    let excerpt = words.slice(start, end).join(' ');
    if (end < words.length) {
      // Drop an unfinished label or date, including “In effect: Dec.”
      excerpt = excerpt.replace(/\s+(?:in effect|[a-z]+):(?: [a-z]{1,3}\.?)?$/i, '')
        .replace(/(?:\s+(?:a|an|the|is|in|at|on|to|of|for|and|or|by|from|with|due|until))+$/i, '')
        .replace(/[\s.,:;!?…–—-]+$/, '');
    }
    quote.textContent = (start ? '“…' : '“') + excerpt + (end < words.length ? '…”' : '”');
    if (fits()) {
      if (enoughWords(excerpt)) best = quote.textContent;
      low = count + 1;
    } else high = count - 1;
  }
  quote.textContent = best;
  quote.hidden = !best;
}

// The watch bar and map have first claim on the available height. Try each
// reduction before paint, starting fresh so a taller window restores detail.
function fitPair(view, cards) {
  delete cards.dataset.fit;
  const quotes = cards.querySelectorAll('.reading-quote');
  const largest = document.documentElement.classList.contains('text-xl');
  for (const quote of quotes) {
    quote.textContent = '“' + quote.title + '”';
    // Preserve complete short originals like “Accessible: Yes” at default size.
    quote.hidden = largest && !enoughWords(quote.title);
  }
  for (const step of ['credit', 'excerpt', 'statement', 'hide']) {
    if (largest || view.scrollHeight <= view.clientHeight) break;
    cards.dataset.fit = step;
  }
  if (cards.dataset.fit !== 'hide') quotes.forEach(fitQuote);
}

function conclusion(view, rows, data, watchOnly, byline, signal) {
  const title = data.headline?.replace(/^\s*Nothing changed:\s*(.?)/i, (_, first) => first.toUpperCase());
  const headline = node('h2', 'reading-headline', title || 'What the pages tell us');
  view.replaceChildren(headline);
  if (byline) view.prepend(node('p', 'reading-byline', byline));
  if (data.note && !data.headline) view.append(node('p', '', data.note));
  view.hidden = false;
  const pair = disagreements(rows, data);
  if (pair) {
    const cards = node('div', 'reading-pair');
    const samePublisher = pair[0].source.publisher === pair[1].source.publisher;
    for (const { source, page: { result } } of pair) {
      const card = node('div', 'reading-side');
      if (samePublisher) card.append(node('b', '', source.title));
      // A short case finding can name the subject omitted by a live “Still
      // out…”. Never substitute for a change or a watch's newer baseline.
      const unchanged = !watchOnly && !result.archived && result.changed === false &&
        !data.changed?.includes(source.id) && source.flag === result.flag;
      const finding = unchanged && source.finding.length < result.finding.length
        ? source.finding : result.finding;
      const [stamp, date] = readTime(result.read, !!result.archived).split(/, (.+)/);
      const evidence = node('div', 'reading-proof');
      if (result.quote?.trim()) {
        const quote = node('span', 'reading-quote');
        quote.title = result.quote.trim().replace(/\s+/g, ' ');
        quote.setAttribute('aria-hidden', 'true');
        quote.textContent = '“' + quote.title + '”';
        evidence.append(quote, node('span', 'sr-only', quote.textContent));
      }
      const domain = new URL(source.url).hostname.replace(/^www\./, '');
      const verified = quoteChecked(result);
      if (verified) {
        const check = node('small', '', 'word for word on ' + domain);
        check.prepend(glyph('✓ '));
        evidence.append(check);
      }
      if (result.archived) {
        evidence.append(node('small', '', date ? 'Saved copy · ' + date : 'Saved copy'));
      }
      const credit = node('small', 'reading-credit');
      if (source.publisher && (!verified || source.publisher !== domain)) {
        const publisher = node('span', 'reading-publisher', source.publisher);
        publisher.title = source.publisher;
        credit.append(publisher);
      }
      if (stamp) {
        const time = node('time');
        time.dateTime = result.read;
        time.title = 'Read at ' + stamp;
        if (credit.childElementCount) time.append('\u00a0· ');
        time.append(node('span', '', 'Read at '), stamp);
        credit.append(time);
      }
      if (credit.childElementCount) evidence.append(credit);
      if (cards.childElementCount) {
        const mark = node('b', 'reading-disagree', 'Disagree');
        mark.prepend(glyph('≠'));
        cards.append(mark);
      }
      card.append(node('strong', '', finding), evidence);
      cards.append(card);
    }
    view.append(cards);
    const fit = () => fitPair(view, cards);
    // The initial notification runs before paint. The scene also resizes
    // when the watch bar adds a status line without a window resize.
    const observer = new ResizeObserver(fit);
    observer.observe(view.parentElement);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    document.addEventListener('comfortchange', fit, { signal });
    document.fonts.addEventListener('loadingdone', fit, { signal });
  }
}

function results(box, trip, data, signal, instant) {
  const facts = node('div', 'reading-facts');
  const counters = [];
  for (const { n, t } of data.findings || trip.findings) {
    const tile = node('div', 'fact');
    const number = node('strong', '', n);
    const match = /^(\d+)(\s.*)?$/.exec(n);
    if (match) counters.push({ number, value: Number(match[1]), unit: match[2] || '' });
    tile.append(number, node('span', '', t));
    facts.append(tile);
  }
  const base = '#/trip/' + trip.id;
  const nav = node('div', 'reading-actions');
  for (const [path, name] of [['play', 'Play the trip'],
    ['plan', 'Read the plan as text'], ['card', 'Get the card']]) {
    const link = node('a', path === 'play' ? 'btn' : '', name);
    link.href = base + '/' + path + (path === 'play' ? '?go=1' : '');
    nav.append(link);
  }
  const summary = node('div', 'reading-summary');
  summary.append(facts);
  box.replaceChildren(summary, nav);
  box.hidden = false;
  if (instant || !fullMotion()) return;
  let handle;
  const start = performance.now();
  function count(now) {
    const f = fullMotion() ? Math.min(1, (now - start) / 700) : 1;
    for (const { number, value, unit } of counters) {
      number.textContent = Math.round(value * (1 - (1 - f) ** 3)) + unit;
    }
    if (f < 1) handle = requestAnimationFrame(count);
  }
  count(start);
  signal.addEventListener('abort', () => cancelAnimationFrame(handle), { once: true });
}

// The backend distinguishes an older dated copy from a missing quote or
// a page it couldn't open. Older streams supplied just the comparison note.
function caught(check) {
  return check?.stale ?? /Tavily.*\bolder\b/i.test(check?.note || '');
}

function savedOnly(source) {
  return source.live === false || /^https?:\/\/(www\.)?openstreetmap\.org\/?$/.test(source.url);
}

function watched(source) {
  return !savedOnly(source) && (source.flag === 'alert' || source.watch === true);
}

function createRow(source) {
  const item = node('li', 'reading-row');
  item.dataset.source = source.id;
  const details = node('details');
  const summary = node('summary');
  const flag = node('b', 'reading-flag', 'Waiting');
  const title = node('strong', '', source.title);
  const status = node('span', 'reading-status');
  // Shown in the waiting line, so the list says from the start whose pages will be read.
  status.dataset.wait = source.publisher || '';
  const changed = node('p', 'reading-change');
  const note = node('p', 'reading-compare');
  const evidence = node('div', 'reading-evidence');
  const publisher = node('span', 'reading-publisher', source.publisher);
  const link = pageLink(source);
  link.replaceChildren('Open page', node('span', 'sr-only', ' in a new tab · ' + source.title));
  summary.append(flag, title, status);
  evidence.append(publisher, link);
  details.append(summary, evidence);
  item.append(details, changed, note);
  function step(words) {
    item.dataset.state = 'active';
    flag.textContent = 'Reading';
    status.textContent = words;
    // The row keeps its shape while it is read: nothing opens, nothing below it moves.
  }
  function compare(data, cached) {
    // A PDF or an unavailable site can leave us with only Tavily's copy.
    if (cached && (data.same || caught(data) || data.note?.endsWith('We read the page itself.'))) {
      status.textContent = 'Tavily Extract got the page · checked against the live site';
    }
    if (!caught(data)) return;
    const badge = node('b', 'reading-caught', 'Older copy caught');
    badge.prepend(glyph('✓ '));
    note.replaceChildren(badge, 'Two copies compared. The live page was newer, so we used it.');
  }
  function warning(other) {
    item.classList.add('is-alert');
    if (item.dataset.alert) return;
    flag.replaceChildren(glyph('≠ '), 'Clash');
    if (other) flag.append(node('span', 'reading-other', 'Disagrees with ' + other));
  }
  function finish(page, other) {
    const { result, failure } = page;
    item.dataset.state = 'read';
    status.textContent = result.finding;
    if (result.archived) flag.textContent = 'Saved copy';
    else if (quoteChecked(result)) flag.replaceChildren(glyph('✓ '), 'Quote checked');
    else flag.textContent = 'Read';
    details.open = false;
    if (result.flag === 'alert') {
      item.dataset.alert = 'true';
      flag.replaceChildren(glyph('⚠ '), 'Alert');
    }
    if (result.flag === 'alert' || result.flag === 'clash') warning(other);
    if (result.changed === true && !result.archived) changed.textContent = 'This page changed since the last reading.';
    const stamp = readTime(result.read, !!result.archived);
    const info = [result.archived && 'Saved copy', stamp && 'Read at ' + stamp,
      quoteChecked(result) && 'quote checked', !savedOnly(source) && failure && failure !== 'Showing the saved copy.' && failure];
    publisher.textContent = info.filter(Boolean).join(' · ');
    link.replaceChildren(source.publisher || 'Open page', node('span', 'sr-only', ' in a new tab · ' + source.title));
    link.title = source.title;
    for (const quote of [result.quote, result.quote2].filter(Boolean).reverse()) {
      const plate = node('figure', 'quote');
      plate.append(node('blockquote', '', quote));
      evidence.prepend(plate);
    }
  }
  return { source, item, details, compare, step, warning, finish, page: { url: source.url } };
}

const watchInterval = 10 * 60 * 1000;
const watches = new Map();

function watchTrip(root, trip, signal, check) {
  const toggle = root.querySelector('[role=switch]');
  const next = root.querySelector('.reading-next');
  const report = root.querySelector('.reading-report');
  const key = 'after-the-whistle:watch:' + trip.id;
  const ids = new Set(trip.sources.filter(watched).map(s => s.id));
  if (!ids.size) {
    toggle.hidden = true;
    root.querySelector('#watch-help').textContent = 'There are no alert pages to watch on this trip.';
    return { start() {}, finish() {} };
  }
  let state = watches.get(key), timer, checking = false, last;
  if (!state) {
    try { state = JSON.parse(sessionStorage.getItem(key)); } catch { /* Memory only. */ }
    if (!Number.isFinite(state?.next)) state = null;
  }
  function save() {
    watches.set(key, state);
    try {
      if (state) sessionStorage.setItem(key, JSON.stringify(state));
      else sessionStorage.removeItem(key);
    } catch { /* Memory only. */ }
  }
  function tick() {
    clearTimeout(timer);
    toggle.setAttribute('aria-checked', String(!!state));
    const message = state?.message || '';
    if (report.textContent !== message) report.textContent = message;
    next.textContent = '';
    if (!state || signal.aborted) return;
    if (checking) {
      next.textContent = 'Checking now…';
      return;
    }
    const remaining = state.next - Date.now();
    if (remaining <= 0) return check();
    next.textContent = 'Next check in ' + Math.ceil(remaining / 60000) + ' min';
    timer = setTimeout(tick, remaining % 60000 || 60000);
  }
  function record() {
    const { pages, summary, time } = last;
    const live = pages.filter(p => ids.has(p.result.id) && !p.result.archived);
    const changes = live.filter(p => summary.changed?.includes(p.result.id) ?? p.result.changed === true);
    const missing = live.length < ids.size;
    if (!live.length) {
      state.message = 'We couldn’t check the alerts this time.';
      state.since = null;
    } else {
      state.count++;
      const count = state.count === 1 ? 'Checked once' : 'Checked ' + state.count + ' times';
      if (changes.length) {
        state.message = count + ' · ' + changes[0].result.finding;
      } else if (missing) {
        state.message = count + ' · Some pages couldn’t be checked.';
      } else if (state.since) {
        state.message = count + ', alerts unchanged since ' + readTime(state.since);
      } else {
        state.message = count + (time ? ' · Last read at ' + readTime(time) : '');
      }
      state.since = missing || changes.length ? null : state.since || time;
    }
    save();
  }
  toggle.addEventListener('click', () => {
    state = state ? null : { count: 0, next: Date.now() + watchInterval };
    if (state && last) record();
    else save();
    tick();
  }, { signal });
  signal.addEventListener('abort', () => clearTimeout(timer));
  document.addEventListener('visibilitychange', tick, { signal });
  return {
    start() { checking = true; tick(); },
    finish(pages, summary, time, restored) {
      checking = false;
      last = { pages, summary, time };
      if (state && !restored) {
        state.next = Date.now() + watchInterval;
        record();
      }
      tick();
    }
  };
}

// Trips whose reading has already been shown, step by step, since the page loaded.
const shown = new Set();

export function mount(el, ctx, trip) {
  const life = new AbortController();
  const root = node('div', 'reading');
  root.innerHTML = `
    <section class="reading-panel card">
      <header>
        <div class="reading-person"><div><p></p><h1></h1></div>
          <button type="button" aria-haspopup="dialog">Trip details</button>
        </div>
        <div class="reading-steps" role="group" aria-label="How we check each page">
          <span></span><span></span><span></span>
        </div>
        <div class="reading-tally"><p class="reading-total"></p><span class="reading-stamp"></span></div>
        <p class="reading-saved"></p>
        <p class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p>
      </header>
      <ol id="reading-pages" role="list" tabindex="0" aria-label="Pages and exact quotes"></ol>
      <footer>
        <div class="reading-progress"><strong></strong><progress aria-label="Pages read"></progress></div>
        <section class="reading-results" hidden></section>
      </footer>
    </section>
    <div class="reading-scene">
      <section class="reading-work" aria-label="Who is working on this trip right now" hidden>
        <div class="reading-work-top">
          <strong></strong><span class="reading-work-mode"></span>
          <button type="button" class="chip reading-work-skip" hidden>Skip<span class="sr-only"> to the result</span></button>
          <button type="button" class="chip reading-work-again" hidden>Read again live</button>
        </div>
        <ol role="list">
          <li data-lane="tavily"><b>Tavily Extract</b><span></span><small></small></li>
          <li data-lane="reader"><b>Claude Sonnet 5.5</b><span></span><small></small></li>
          <li data-lane="quote"><b>Quote check</b><span></span><small></small></li>
          <li data-lane="judge"><b>Claude Opus 5.5</b><span></span><small></small></li>
        </ol>
        <p class="reading-work-count"></p>
      </section>
      <div class="reading-conclusion" hidden></div>
      <div class="reading-geography">
        <div class="shell-map"></div>
        <div class="shell-marks" aria-hidden="true"></div>
        <button class="chip reading-recenter" type="button" hidden>Recenter</button>
      </div>
    </div>
    <section class="reading-watch card" aria-label="Watch this trip">
      <div>
        <button type="button" role="switch" aria-checked="false" aria-describedby="watch-help">Keep watching until we leave</button>
        <button type="button" class="chip">Check now</button>
      </div>
      <p id="watch-help">We’ll check alerts every 10 minutes while this screen is open.</p>
      <p class="reading-next"></p>
      <p class="reading-report" role="status"></p>
    </section>
    <dialog class="shell-dialog reading-details" aria-labelledby="reading-details-title">
      <div class="shell-dialog-top">
        <h2 id="reading-details-title">Trip details</h2>
        <form method="dialog"><button class="btn btn-quiet" autofocus>Close</button></form>
      </div>
      <dl></dl>
      <p>Pages fetched with Tavily. Read by Claude. Every quote is checked against the page.</p>
    </dialog>`;
  const find = selector => root.querySelector(selector);
  find('h1').textContent = trip.title;
  find('.reading-person p').textContent = [trip.persona.line, trip.persona.fictional && 'Fictional trip',
    trip.status === 'draft' && 'Draft'].filter(Boolean).join(' · ');
  find('.reading-person').prepend(picture(trip.persona, 'portrait', 'avatar l'));
  for (const { k, v } of trip.trip) find('dl').append(node('dt', '', k), node('dd', '', v));
  el.replaceChildren(root);
  const map = readingMap(root, trip, life.signal);
  const list = find('ol'), box = find('.reading-results'), live = find('header [role=status]');
  const watch = watchTrip(root, trip, life.signal, () => connect(false, true));
  const verdict = find('.reading-conclusion');
  let watchOnly = false;
  const saved = find('.reading-saved'), progress = find('.reading-progress'), bar = find('progress');
  const [fetched, read, checked] = find('.reading-steps').children;
  const rows = new Map();
  let stream, run, watchdog, timer, following, history, replay, restored, currentItem;
  // showing: a saved reading is being played back step by step.
  let showing = false, skip = null;
  bar.max = trip.sources.length;

  // The work panel sits where the conclusion will appear. It names who is
  // working on the current page: Tavily fetching it, Claude reading it, the
  // quote check, then Claude comparing all the pages.
  const workBox = find('.reading-work');
  const lanes = Object.fromEntries([...workBox.querySelectorAll('[data-lane]')].map(li => [li.dataset.lane, li]));
  const pageName = source => {
    let host = '';
    try { host = new URL(source.url).hostname.replace(/^www\./, ''); } catch { /* Title only. */ }
    return [host, source.title].filter(Boolean).join(' · ');
  };
  const took = ms => Number.isFinite(ms) && ms > 0 ? (ms / 1000).toFixed(1) + ' s' : '';
  function lane(name, state, text, time = '') {
    const item = lanes[name];
    item.dataset.state = state;
    item.children[1].textContent = text;
    item.children[2].textContent = time;
  }
  function workCount() {
    const all = [...rows.values()];
    const counts = [
      [all.filter(row => row.page.fetch?.via === 'tavily').length, 'Tavily extracts'],
      [history.filter(p => !p.result.archived).length, 'pages read by Claude'],
      [history.reduce((sum, p) => sum + (quoteChecked(p.result) ? [p.result.quote, p.result.quote2].filter(Boolean).length : 0), 0),
        'quotes found word for word'],
      [all.filter(row => caught(row.page.crosscheck)).length, 'older copies caught']
    ];
    find('.reading-work-count').replaceChildren(...counts.map(([n, label]) => {
      const part = node('span');
      part.append(node('b', '', String(n)), ' ' + label);
      return part;
    }));
  }
  function workStart(mode, when = '') {
    workBox.hidden = false;
    workBox.dataset.mode = mode;
    workBox.querySelector('strong').textContent = watchOnly ? 'Checking the alert pages again'
      : 'Reading ' + trip.sources.length + ' official pages';
    find('.reading-work-mode').textContent = mode === 'live' ? 'Live' : when ? 'Saved reading from ' + when : 'Saved reading';
    find('.reading-work-again').hidden = mode === 'live';
    find('.reading-work-skip').hidden = !showing;
    lane('tavily', '', '');
    lane('reader', '', '');
    lane('quote', '', '');
    lane('judge', '', 'Waits for all the pages');
    workCount();
  }
  function workFetch(row, page) {
    const viaTavily = page.fetch?.via === 'tavily';
    lane('tavily', viaTavily ? 'done' : '', pageName(row.source), viaTavily ? took(page.fetch.ms) : 'saved copy');
    lane('reader', viaTavily && !replay ? 'now' : '', viaTavily && !replay ? 'Reading the page…' : '');
    lane('quote', '', '');
    workCount();
  }
  function workFinding(row, page) {
    const result = page.result;
    const viaTavily = page.fetch?.via === 'tavily';
    lane('tavily', viaTavily ? 'done' : '', pageName(row.source), viaTavily ? took(page.fetch.ms) : 'saved copy');
    lane('reader', result.archived ? '' : 'done', result.finding || '');
    lane('quote', quoteChecked(result) ? 'done' : '', quoteChecked(result) ? 'Found word for word in the page'
      : result.archived ? 'Saved copy, no live check' : 'No quote on this page');
    if (history.length === trip.sources.length) {
      lane('judge', 'now', 'Comparing ' + history.length + ' pages for clashes and gaps…');
    }
    workCount();
  }

  function stop() {
    stream?.close();
    clearTimeout(watchdog);
    clearTimeout(timer);
    timer = null;
    run?.abort();
  }
  function totals() {
    const copies = history.filter(p => p.result.archived).length;
    const fresh = history.length - copies;
    const catches = [...rows.values()].filter(row => caught(row.page.crosscheck)).length;
    const parts = [trip.sources.length + ' pages'];
    if (fresh) parts.push(fresh + (restored ? ' read live' : ' read live just now'));
    if (copies) parts.push(copies + ' saved');
    if (catches) parts.push(catches + (catches === 1 ? ' older copy caught' : ' older copies caught'));
    find('.reading-total').textContent = parts.join(', ');
    bar.value = history.length;
    progress.querySelector('strong').textContent = history.length === trip.sources.length
      ? 'Comparing the pages…' : 'Reading page ' + (history.length + 1) + ' of ' + trip.sources.length;
  }
  function steps(page = {}) {
    const { fetch, result, failure } = page;
    const verified = quoteChecked(result);
    const hasFetch = fetch?.via === 'tavily' && !fetch.archived && !replay;
    fetched.textContent = hasFetch ? 'Tavily fetched the page' : 'Tavily fetch';
    read.textContent = verified ? 'Claude read it' : hasFetch ? 'Claude is reading it' : 'Claude';
    checked.textContent = verified ? 'Quote checked against the page' : 'Quote check';
    fetched.dataset.state = hasFetch ? 'done' : !replay && !failure && !result ? 'now' : '';
    read.dataset.state = verified ? 'done' : !replay && hasFetch && !failure && !result ? 'now' : '';
    checked.dataset.state = verified ? 'done' : '';
    if (failure || result?.archived || replay) {
      read.textContent = 'Saved copy';
      checked.textContent = 'No live check';
    }
  }
  function reset(savedStream, instant = false) {
    stop();
    run = new AbortController();
    replay = savedStream;
    restored = instant;
    if (!instant) watch.start();
    verdict.hidden = true;
    verdict.replaceChildren();
    find('.reading-steps').hidden = false;
    history = [];
    following = true;
    rows.clear();
    map.reset();
    list.replaceChildren();
    list.scrollTop = 0;
    list.classList.add('is-reading');
    box.hidden = true;
    box.replaceChildren();
    progress.hidden = false;
    find('.reading-stamp').textContent = live.textContent = '';
    saved.textContent = replay ? 'Opening the saved copy…' : '';
    for (const source of trip.sources) {
      const row = createRow(source);
      rows.set(source.id, row);
      list.append(row.item);
    }
    steps();
    totals();
    if (instant && !showing) workBox.hidden = true;
    else workStart(replay || instant ? 'saved' : 'live');
  }
  function reveal(row) {
    currentItem?.classList.remove('is-current');
    currentItem = row.item;
    currentItem.classList.add('is-current');
    if (!following || list.scrollHeight <= list.clientHeight) return;
    const top = row.item.offsetTop - 5;
    const bottom = top + row.item.offsetHeight + 10;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      // Glide once, leaving the row before it in view, so the next few rows need no more scrolling.
      const before = row.item.previousElementSibling;
      list.scrollTo({ top: Math.max(0, (before ? before.offsetTop : top) - 5), behavior: fullMotion() ? 'smooth' : 'auto' });
    }
  }
  function finish(page) {
    const data = page.result;
    const row = rows.get(data.id);
    if (!row || row.finished) return;
    row.finished = true;
    row.page = page;
    history.push(page);
    const otherId = data.clashesWith || row.source.clashesWith;
    const other = rows.get(otherId);
    row.finish(page, other?.source.title || trip.more_sources?.find(s => s.id === otherId)?.title);
    if (page.crosscheck) row.compare(page.crosscheck);
    totals();
    const quiet = restored || savedOnly(row.source) || (watchOnly && !watched(row.source));
    map.add(row.source, data, quiet);
    if (!quiet) {
      steps(page);
      reveal(row);
      live.textContent = [row.source.title, data.archived && 'Saved copy', data.finding].filter(Boolean).join('. ');
    } else if (showing && !savedOnly(row.source)) reveal(row);
    if (!workBox.hidden && !savedOnly(row.source) && !(watchOnly && !watched(row.source))) workFinding(row, page);
    else if (!workBox.hidden) workCount();
  }
  function done(summary) {
    const fresh = history.filter(p => !p.result.archived);
    const official = history.filter(p => !savedOnly(rows.get(p.result.id).source));
    const times = fresh.length ? fresh : official.length ? official : history;
    const latest = times.map(p => p.result.read).filter(Boolean).sort((a, b) => Date.parse(b) - Date.parse(a))[0];
    if (latest) find('.reading-stamp').textContent = 'Read at ' + readTime(latest, !fresh.length || restored);
    if (!fresh.length) {
      find('.reading-total').textContent = 'Showing the saved copy of all ' + history.length + ' pages.';
      saved.textContent = '';
      // Avoid repeating the saved-copy notice in the watch headline.
      if (watchOnly) summary = { ...summary, headline: '' };
    }
    currentItem?.classList.remove('is-current');
    find('.reading-steps').hidden = true;
    for (const row of rows.values()) row.details.open = false;
    list.classList.remove('is-reading');
    list.scrollTop = 0;
    progress.hidden = true;
    workBox.hidden = true;
    showing = false;
    skip = null;
    shown.add(trip.id);
    results(box, trip, summary, run.signal, restored);
    const byline = fresh.length && !summary.archived && (summary.headline || !summary.note)
      ? comparison(summary, history.length) : '';
    conclusion(verdict, rows, summary, watchOnly, byline, run.signal);
    map.done(restored);
    live.textContent = [find('.reading-total').textContent, byline, find('.reading-headline').textContent,
      find('.reading-actions a').textContent].filter(Boolean).join(' · ');
    if (!restored) ctx.saveRead(trip.id, { pages: history, summary, replay, watchOnly });
    watch.finish(history, summary, latest, restored);
  }

  function connect(savedStream, alerts = false) {
    watchOnly = alerts;
    reset(savedStream);
    const current = run.signal;
    function fallback() {
      if (current.aborted) return;
      if (!savedStream) return connect(true, alerts);
      reset(true);
      for (const s of trip.sources) {
        const { id, finding, flag, quote, quote2, read } = s;
        finish({ url: s.url, result: { id, finding, flag, quote, quote2, read, archived: true } });
      }
      done({ findings: trip.findings });
    }
    const query = new URLSearchParams();
    if (alerts) query.set('only', 'alerts');
    if (savedStream) query.set('replay', '1');
    const url = '/api/cases/' + encodeURIComponent(trip.id) + '/read' + (query.size ? '?' + query : '');
    try { stream = new EventSource(url); } catch { return fallback(); }
    watchdog = setTimeout(fallback, 52000);
    stream.onerror = fallback;

    // The server groups events by source, but parallel reads can finish
    // together. Give each fetch and finding a brief turn in the strip.
    const queue = [];
    function drain() {
      timer = null;
      while (queue.length && !current.aborted) {
        const [type, data] = queue.shift();
        if (type === 'done') return history.length === rows.size ? done(data) : fallback();
        const row = rows.get(data.id);
        if (!row || row.finished) continue;
        const page = row.page;
        // Carried-forward pages didn't go through the live reader. Populate
        // those rows without stepping the camera or announcing a new check.
        if ((alerts && !watched(row.source)) || savedOnly(row.source)) {
          if (type === 'finding') {
            page.result = { ...data, archived: true, changed: false };
            finish(page);
          }
          continue;
        }
        if (type === 'fetch') {
          page.fetch = data;
          row.step(replay ? 'Opening the saved copy…' : data.cached ?
            'Tavily Extract got the page' : 'Claude is reading it');
          workFetch(row, page);
        } else if (type === 'crosscheck') {
          page.crosscheck = data;
          row.compare(data, !replay && page.fetch?.cached);
          totals();
        } else if (type === 'fetch_failed') {
          page.failure = replay || savedOnly(row.source) ? '' : data.reason;
          row.step('Opening the saved copy…');
          workFetch(row, page);
        } else if (type === 'finding') {
          page.result = data;
          finish(page);
        }
        if (!row.finished) { steps(page); reveal(row); }
        // A saved stream moves a little faster, but every step still gets its turn.
        const delay = type === 'finding' ? (replay ? 420 : row.source.pin && fullMotion() ? 1050 : 400)
          : type === 'crosscheck' ? 0 : 240;
        if (delay) {
          timer = setTimeout(drain, delay);
          return;
        }
      }
    }
    for (const type of ['start', 'fetch', 'fetch_failed', 'crosscheck', 'finding', 'done']) {
      stream.addEventListener(type, event => {
        if (current.aborted) return;
        let data;
        try { data = JSON.parse(event.data); } catch { return fallback(); }
        if (type === 'start') {
          if (data.archived) {
            replay = true;
            saved.textContent = 'Opening the saved copy…';
            workStart('saved');
          }
          return;
        }
        if (type === 'done') {
          stream.onerror = null;
          stream.close();
          clearTimeout(watchdog);
        }
        queue.push([type, data]);
        if (!timer) drain();
      });
    }
  }
  for (const type of ['pointerdown', 'wheel', 'focusin', 'keydown']) {
    list.addEventListener(type, () => { following = false; }, { signal: life.signal });
  }
  const select = event => {
    const item = event.target.closest('li');
    if (item) map.select(item.dataset.source);
  };
  list.addEventListener('focusin', select, { signal: life.signal });
  list.addEventListener('click', select, { signal: life.signal });
  list.addEventListener('focusout', event => {
    if (!list.contains(event.relatedTarget)) map.select();
  }, { signal: life.signal });
  find('.reading-person button').addEventListener('click', () => find('dialog').showModal(), { signal: life.signal });
  find('.reading-watch .chip').addEventListener('click', () => {
    connect(false, find('[role=switch]').getAttribute('aria-checked') === 'true');
  }, { signal: life.signal });
  // Consume the story's request once. Back and reload can restore the completed read.
  const fromStory = ctx.query.get('live') === '1';
  if (fromStory) window.history.replaceState(window.history.state, '', '#/trip/' + trip.id);
  const last = !fromStory && ctx.lastRead(trip);
  // A reading saved earlier is played back once, step by step and a little
  // faster than a live one, with the panel saying it is saved. After that,
  // and in the calm version, it simply opens.
  function playSaved(entry) {
    showing = true;
    reset(entry.replay, true);
    const times = entry.pages.map(p => p.result.read).filter(Boolean).sort((a, b) => Date.parse(b) - Date.parse(a));
    workStart('saved', readTime(times[0]));
    const current = run.signal;
    const pages = [...entry.pages];
    const end = () => { clearTimeout(timer); timer = null; pages.forEach(finish); done(entry.summary); };
    skip = end;
    let index = 0;
    const next = () => {
      if (current.aborted) return;
      if (index >= pages.length) { timer = setTimeout(() => { if (!current.aborted) end(); }, 700); return; }
      const page = pages[index++];
      const row = rows.get(page.result.id);
      if (!row || savedOnly(row.source)) { finish(page); return next(); }
      row.step('Opening the saved reading…');
      reveal(row);
      workFetch(row, page);
      timer = setTimeout(() => {
        if (current.aborted) return;
        finish(page);
        timer = setTimeout(next, 380);
      }, 300);
    };
    next();
  }
  find('.reading-work-skip').addEventListener('click', () => skip?.(), { signal: life.signal });
  find('.reading-work-again').addEventListener('click', () => { showing = false; connect(false); }, { signal: life.signal });
  if (last) {
    watchOnly = !!last.watchOnly;
    if (fullMotion() && !shown.has(trip.id) && !watchOnly) playSaved(last);
    else {
      reset(last.replay, true);
      last.pages.forEach(finish);
      done(last.summary);
    }
  } else connect(false);
  return () => { find('dialog').close(); life.abort(); stop(); };
}
