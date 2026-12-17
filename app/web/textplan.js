import { defaults, plan, tripTime } from './engine.js';
import { comparison, planLink } from './replan.js';
import { element as el, speak, stopSpeech } from './a11y.js';
import { ownerLabel, preferredLanguage, translatedTrip, translationNotice } from './takeaway.js';

const block = (cls, ...children) => el('div', { class: cls }, ...children);
const para = text => text ? el('p', {}, text) : null;
const list = items => el('ul', {}, items.map(text => el('li', {}, text)));
const section = (key, title, ...children) => el('section', { class: 'plan-section' },
  el('h2', { 'data-heading': key }, title), ...children);
const pacific = { timeZone: 'America/Los_Angeles' };
const timeFormat = new Intl.DateTimeFormat('en-US', { ...pacific, hour: 'numeric', minute: '2-digit' });
const liveDateFormat = new Intl.DateTimeFormat('en-US', { ...pacific, month: 'short', day: 'numeric' });
const dateFormat = new Intl.DateTimeFormat('en-US', { ...pacific, month: 'short', day: 'numeric', year: 'numeric' });

function planTime(clock, start, end = start) {
  const first = tripTime(clock, start);
  const range = end !== start;
  const offset = range ? start + ' to ' + end + ' min' : first.offset;
  if (first.primary === first.offset) return el('span', { class: 'plan-time' }, offset + ' ' + first.secondary);
  return el('span', { class: 'plan-time' },
    el('b', {}, range ? first.primary + ' to ' + tripTime(clock, end).primary : first.primary), ' ',
    el('small', {}, offset + ' after the start'));
}

function citation(source) {
  if (!source) return null;
  const { title, publisher, url, liveRead } = source;
  const read = liveRead ?? source.read;
  const link = /^https?:\/\//i.test(url) ? el('a', { href: url }, title) : el('b', {}, title);
  const when = new Date(read);
  return el('div', { class: 'plan-source' }, link, el('span', {}, publisher),
    Number.isFinite(Date.parse(read)) ? el('span', {}, 'Read ', el('time', { datetime: read },
      timeFormat.format(when).toLowerCase().replace(/\s+/g, ' '), ', ', (liveRead ? liveDateFormat : dateFormat).format(when))) : null);
}

// Select a sentence from the actual quotation. The finding helps locate it,
// but is never used as quoted text. Ties keep the earliest sentence.
function factSentence(quote, finding = '') {
  const termsIn = text => new Set(text.toLowerCase().match(/\d+(?::\d+)?|[a-z]{3,}/g));
  const terms = termsIn(finding);
  for (const word of ['the', 'and', 'for', 'with', 'from', 'that', 'this', 'are']) terms.delete(word);
  let best = '', score = -1;
  for (const { segment } of new Intl.Segmenter('en', { granularity: 'sentence' }).segment(quote)) {
    const words = termsIn(segment);
    let hits = 0;
    for (const term of terms) if (words.has(term)) hits += /^\d/.test(term) ? 3 : 1;
    if (hits > score) {
      best = segment.trim();
      score = hits;
    }
  }
  return best;
}

function readableQuote(quote) {
  if (!quote || /\bExpand\b.*\bCollapse\b.*\bLoading\b/is.test(quote)) return false;
  // A code, an unlabeled number or a row of stop times needs the finding
  // for context. Keep individual times such as “11:22 p.m.” intact.
  const text = quote.trim();
  return text.length >= 6 && !/^[\d\s:.,]+$/.test(text) &&
    !/^(?:\d{1,2}:\d{2}\s*[ap]\.?m\.?\s*){3,}$/i.test(text);
}

function quotations(source) {
  return [source.quote, source.quote2].filter(readableQuote).map(quote => {
    if (quote.length <= 240) return el('blockquote', {}, quote);
    const excerpt = factSentence(quote, source.finding);
    const text = el('blockquote', { 'aria-live': 'polite', 'aria-atomic': 'true' }, excerpt);
    const toggle = el('button', { type: 'button', class: 'chip', 'aria-expanded': 'false' }, 'Show the whole quote');
    toggle.addEventListener('click', () => {
      stopSpeech();
      const expand = toggle.getAttribute('aria-expanded') === 'false';
      toggle.setAttribute('aria-expanded', String(expand));
      toggle.textContent = expand ? 'Show the short quote' : 'Show the whole quote';
      text.textContent = expand ? quote : excerpt;
    });
    return block('plan-excerpt', text, toggle);
  });
}

function evidence(source, kind, findingShown = false) {
  if (!source) return null;
  const quotes = quotations(source);
  if (!quotes.length && (findingShown || !source.finding)) return citation(source);
  const label = { old: 'Older information', alert: 'Alert' }[kind];
  return el('figure', { class: 'quote', 'data-kind': kind },
    label && el('b', {}, label), quotes.length ? quotes : para(source.finding),
    el('figcaption', {}, citation(source)));
}

// Some cases encode all markers in kerbs, others supply separate OSM
// features. Numeric node IDs and coordinate pairs are never spoken.
const markLabels = {
  lowered: ['Lowered curb', 'lowered curbs'],
  flush: ['Flush curb', 'flush curbs'],
  raised: ['Raised curb', 'raised curbs'],
  unknown: ['Curb with no height recorded', 'curbs with no height recorded'],
  crossing: ['Crossing', 'crossings'],
  'crossing-no-sound': ['Crossing with no audible signal listed', 'crossings with no audible signal listed'],
  marked: ['Marked crossing', 'marked crossings'],
  unmarked: ['Unmarked crossing', 'unmarked crossings'],
  traffic_signals: ['Crossing with traffic lights', 'crossings with traffic lights'],
  unsignalled: ['Crossing without traffic lights', 'crossings without traffic lights'],
  unspecified: ['Crossing with no details recorded', 'crossings with no details recorded'],
  lift: ['Lift', 'lifts'], steps: ['Steps', 'sets of steps'], bollard: ['Bollard', 'bollards'],
};
function features(leg, alerts = []) {
  const entries = new Map();
  function count(kind, detail = '') {
    const key = kind + '/' + detail;
    if (!entries.has(key)) entries.set(key, { kind, detail, n: 0 });
    entries.get(key).n++;
  }
  const markers = leg.kerbs ?? [];
  const crossings = markers.filter(m => m.kind?.startsWith('crossing'));
  for (const mark of markers) {
    const tactile = { yes: 'With tactile paving', no: 'Without tactile paving' }[mark.tactile];
    count(mark.kind, mark.label || tactile);
  }
  const named = alerts.filter(a => a.at && leg.crossings?.some(p => String(p.p ?? p) === String(a.at)));
  for (const point of leg.crossings ?? []) {
    const position = point.p ?? (Array.isArray(point) ? point : null);
    if (position && crossings.some(m => String(m.p) === String(position))) continue;
    const alert = position && named.find(a => String(a.at) === String(position));
    if (alert) count('crossing', [alert.label, alert.sub].filter(Boolean).join(' · '));
    else if (point.signals === 'yes') count('traffic_signals');
    else if (point.signals === 'no') count('unsignalled');
    else if (point.kind === 'unknown' || point.signals === 'unknown') count('unspecified');
    else if (point.kind) count(point.kind, point.label);
    // Multiple raw points can describe one crossing. Use annotated markers
    // when present instead of counting the points as additional crossings.
    else if (!crossings.length && !named.length) count('crossing');
  }
  for (const [kind, items] of [['lift', leg.lifts], ['steps', leg.steps]]) {
    const shown = markers.filter(m => m.kind === kind).length;
    if (Array.isArray(items)) for (const item of items.slice(shown)) count(kind, item.label);
    else if (items && !shown) count(kind);
  }
  for (const item of leg.barriers ?? []) count(item.kind, item.label);
  if (!entries.size) return null;
  return block('plan-features', el('h4', {}, 'On the map'),
    el('ul', {}, [...entries.values()].map(({ kind, detail, n }) => {
      const [one, many] = markLabels[kind] ?? ['Barrier', 'barriers'];
      return el('li', {}, n === 1 ? one : n + ' ' + many, detail && ' · ' + detail);
    })));
}

function distance(leg, timing) {
  if (leg.kind !== 'move') return null;
  // Prefer the authored distance, including its rounding and qualifications.
  const sameDistance = value => value && (leg.metres == null ||
    Math.abs(Number(value.replaceAll(',', '')) - leg.metres) < 3);
  if (sameDistance(leg.scene?.title?.match(/([\d,.]+) meters?\b/)?.[1]) ||
      leg.scene?.facts?.some(({ n }) => sameDistance(String(n).match(/^(?:About )?([\d,.]+) m$/)?.[1]))) return null;
  let metres = leg.metres;
  // A vehicle route can have track geometry but no explicit length.
  if (metres == null && timing.riding && leg.path?.length && !leg.schematic && !leg.sketch) {
    metres = 0;
    for (let i = 1; i < leg.path.length; i++) {
      const [x, y] = leg.path[i - 1], [u, v] = leg.path[i];
      metres += Math.hypot((u - x) * Math.cos((y + v) * Math.PI / 360), v - y) * Math.PI * 6371000 / 180;
    }
  }
  return el('span', {}, metres == null ? 'Distance unknown' : 'About ' + Math.round(metres) + ' meters');
}

function stretch(timing, data, sources, number) {
  const leg = data.legs.find(item => item.id === timing.id);
  const { scene = {}, label, who } = leg;
  const owner = data.owners[timing.owner];
  const plates = new Map();
  for (const { source, kind } of scene.plates ?? []) {
    if (!plates.has(source) || kind === 'alert') plates.set(source, kind);
  }
  if (leg.source && !plates.has(leg.source)) plates.set(leg.source, 'normal');
  return el('section', { class: 'plan-leg card', 'data-owner': owner.kind },
    el('h3', { 'data-heading': 'leg.' + leg.id }, number + '. ', label),
    block('plan-meta', el('span', { class: 'owner-tag', 'data-owner': owner.kind },
      el('span', { class: 'sr-only' }, 'Who is responsible? '), ownerLabel(owner)),
      timing.preview ? el('strong', {}, 'Outside the trip clock') : [
        planTime(data.clock, timing.start, timing.end),
        el('strong', {}, timing.minutes + (timing.minutes === 1 ? ' minute' : ' minutes'))],
      distance(leg, timing)),
    owner.kind === 'none' && el('strong', { class: 'plan-gap' }, 'No one is responsible for this stretch.'),
    who && para(who), scene.title && el('p', {}, el('b', {}, scene.title)), para(scene.text),
    !!scene.facts?.length && el('ul', { class: 'plan-facts', role: 'list' },
      scene.facts.map(({ n, t }) => el('li', { class: 'fact' }, el('strong', {}, n), ' ', t))),
    features(leg, data.map?.alerts),
    [...plates].map(([id, kind]) => evidence(sources.get(id), kind)),
    scene.task && el('p', { class: 'plan-task' }, el('strong', {}, 'What to do'), ' ', scene.task));
}

function departures(result, data, sources) {
  if (!result.departures.length) return null;
  const event = result.departures.length === 1 && !data.map?.movers?.some(m => m.departures?.length);
  const states = { gone: 'Too late', yours: event ? 'In time' : 'Your departure', ahead: 'Still ahead' };
  const zero = tripTime(data.clock, 0);
  const table = el('table', {}, el('caption', {}, 'Trip starts at ', zero.primary === zero.offset ? data.clock.zero : zero.primary),
    el('thead', {}, el('tr', {}, ['Time', event ? 'Event' : 'Departure', 'On arrival'].map(label => el('th', { scope: 'col' }, label)))),
    el('tbody', {}, result.departures.map(({ t, label, state }) => {
      // The case label often starts with the same time as its row header.
      const { primary } = tripTime(data.clock, t);
      const detail = label.startsWith(primary) ? label.slice(primary.length).replace(/^,?\s*/, '') : label;
      return el('tr', { class: state === 'yours' ? 'plan-yours' : '' },
        el('th', { scope: 'row' }, planTime(data.clock, t)), el('td', {}, detail || label), el('td', {}, states[state]));
    })));
  return section('departures', event ? 'Start time' : 'Departures', table, citation(sources.get(data.deadline?.source)));
}

function startingValues(data, ctx) {
  const values = defaults(data);
  const params = ctx?.params ?? new URLSearchParams(location.hash.split('?')[1]);
  let answers;
  try { answers = JSON.parse(sessionStorage.getItem('answers:' + data.id)); } catch { /* Use case defaults. */ }
  for (const d of data.dials) {
    const value = params.get(d.id) ?? answers?.[d.id];
    if (value == null || value === '') continue;
    if (d.type === 'range' && +value >= d.min && +value <= d.max) values[d.id] = +value;
    if (d.type === 'choice' && d.options.some(o => o.id === value)) values[d.id] = value;
    if (d.type === 'switch' && ['true', 'false', '0', '1'].includes(value)) values[d.id] = ['true', '1'].includes(value);
  }
  return values;
}

function dialControl(d, values, refresh, signal) {
  let input;
  if (d.type === 'choice') {
    // Native select boxes truncate long option text at large sizes.
    const group = el('fieldset', { class: 'plan-control plan-choices' }, el('legend', {}, d.label),
      d.unknown ? el('span', { class: 'pill is-alert' }, 'Your guess') : null);
    for (const option of d.options) {
      const radio = el('input', { type: 'radio', name: d.id, value: option.id });
      radio.checked = option.id === values[d.id];
      radio.addEventListener('change', () => {
        values[d.id] = option.id;
        refresh();
      }, { signal });
      group.append(el('label', {}, radio, option.label));
    }
    return group;
  } else if (d.type === 'switch') {
    input = el('input', { type: 'checkbox' });
    input.checked = values[d.id];
  } else {
    input = el('input', { type: 'number', required: '', inputmode: 'numeric', min: d.min, max: d.max,
      step: d.step ?? 1, value: values[d.id] });
  }
  input.name = d.id;
  const error = el('span', { id: 'plan-error-' + d.id, class: 'plan-error' });
  input.setAttribute('aria-describedby', error.id);
  const label = el('label', { class: 'plan-control' }, el('b', {}, d.label),
    d.type === 'range' ? el('span', {}, d.min + '–' + d.max, ' ', d.unit) : null,
    d.unknown ? el('span', { class: 'pill is-alert' }, 'Your guess') : null, input, error);
  input.addEventListener('input', () => {
    error.textContent = input.validationMessage;
    input.setAttribute('aria-invalid', String(!input.validity.valid));
    if (input.validity.valid) {
      values[d.id] = d.type === 'range' ? input.valueAsNumber : d.type === 'switch' ? input.checked : input.value;
    }
    refresh();
  }, { signal });
  return label;
}

function settingsList(dials, values) {
  return dials.map(d => {
    const v = values[d.id];
    const text = d.type === 'range' ? [v, d.unit].join(' ') : d.type === 'switch' ? (v ? 'Yes' : 'No')
      : d.options.find(o => o.id === v)?.label;
    return el('li', {}, el('b', {}, d.label), ' · ', text, d.unknown ? ' (your guess)' : '');
  });
}

// Traverse the document in reading order, using the print summary for dial
// values. Keep the voice and highlight attached to the text being read.
function narration(page) {
  const parts = [];
  function visit(node, section) {
    if (node.matches('nav, .plan-controls, [role=status]')) return;
    if (node.matches('header, section, .plan-detail, .plan-entry, .plan-outcome, .plan-ending, .plan-sources li, tr')) {
      section = node;
    }
    if (node.matches('h1, h2, h3, h4, dt, dd, p, blockquote, caption, th, td, .plan-meta > *, .plan-source > *, .quote > b, .plan-gap, .plan-outcome > strong, li:not(.plan-sources li, .plan-alert)')) {
      const text = Array.from(node.childNodes, child => child.textContent.trim()).filter(Boolean).join(' ');
      parts.push({ text, lang: node.lang || 'en', section, target: node.closest('.plan-paper') ? null : node });
      return;
    }
    for (const child of node.children) visit(child, section);
  }
  visit(page);
  return parts;
}

function considerations(data, sources) {
  const clashes = new Set();
  for (const source of sources.values()) {
    if (source.clashesWith || source.flag === 'clash') clashes.add(source);
    if (sources.has(source.clashesWith)) clashes.add(sources.get(source.clashesWith));
  }
  const groups = [];
  const alerts = data.map?.alerts?.filter(a =>
    !data.legs.some(leg => leg.crossings?.some(p => String(p.p ?? p) === String(a.at))));
  if (alerts?.length) {
    groups.push(section('alerts', 'Things to check', el('ul', {}, alerts.map(a =>
      el('li', { class: 'plan-alert' }, el('p', {}, el('strong', {}, a.label)), para(a.sub))))));
  }
  if (clashes.size) {
    groups.push(section('clashes', 'Pages that disagree', [...clashes].map(source =>
      block('plan-entry', el('h3', {}, source.finding),
        evidence(source, source.flag, true)))));
  }
  if (data.unknowns?.length) {
    groups.push(section('unknowns', 'Numbers nobody publishes and other open questions',
      el('ul', {}, data.unknowns.map(({ q, how }) => el('li', {}, el('strong', {}, q), ' ', how)))));
  }
  if (data.before?.length) {
    groups.push(section('before', 'Before you leave', el('ol', {}, data.before.map(item =>
      el('li', {}, item.tel ? el('a', { href: 'tel:' + item.tel }, item.title) : el('b', {}, item.title), para(item.text))))));
  }
  const origin = data.origin;
  if (origin?.options?.length) {
    groups.push(section('origin', origin.question, origin.station && el('p', {}, el('strong', {}, origin.station)),
      origin.options.map(o => block('plan-entry', el('h3', {}, o.label), list(o.checks ?? []))),
      origin.notes?.length ? block('plan-entry', el('h3', {}, 'Other things to check'), list(origin.notes)) : null));
  }
  return groups;
}

export function mount(container, ctx, data) {
  const life = new AbortController();
  const { signal } = life;
  const sources = new Map(data.sources.map(s => [s.id, s]));
  const last = ctx?.lastRead?.(data);
  if (last && !last.replay) {
    for (const { result } of last.pages) {
      const source = sources.get(result.id);
      if (source && !result.archived && Number.isFinite(Date.parse(result.read))) {
        sources.set(result.id, { ...source, liveRead: result.read });
      }
    }
  }
  const values = startingValues(data, ctx);
  const listen = el('button', { type: 'button', class: 'btn', 'aria-pressed': 'false' }, 'Listen to the plan');
  const speechStatus = el('p', { role: 'status', class: 'plan-note no-print' });
  const languageStatus = el('p', { role: 'status', class: 'plan-note' });
  const play = el('a', { class: 'btn btn-quiet' }, 'Play the trip');
  const print = el('button', { type: 'button', class: 'btn btn-quiet' }, 'Print');
  print.addEventListener('click', () => window.print(), { signal });
  const controls = el('fieldset', { class: 'plan-controls' }, el('legend', {}, 'Change the trip'),
    block('plan-inputs', data.dials.map(d => dialControl(d, values, refresh, signal))));
  const paper = el('ul', { class: 'plan-paper' });
  const outcome = el('div', { class: 'plan-outcome card', 'aria-live': 'polite', 'aria-atomic': 'true', 'data-read-result': '' });
  const journey = block('plan-journey');
  const page = el('article', { class: 'textplan', 'aria-labelledby': 'plan-question' },
    el('header', {}, el('h1', { id: 'plan-question', 'data-heading': 'title' }, data.title),
      para(data.persona.line),
      data.persona.fictional && el('p', { class: 'plan-note' }, 'The travelers are fictional.'),
      el('nav', { class: 'care-actions', 'aria-label': 'Trip options' },
        listen, el('a', { class: 'btn btn-quiet', href: planLink(data, 'card') }, 'Get the card and phone script'), play, print),
      speechStatus, languageStatus,
      el('dl', {}, data.trip.map(item => block('plan-detail', el('dt', {}, item.k), el('dd', {}, item.v))))),
    section('trip', 'Your trip', data.dials.length ? controls : null, paper, outcome),
    journey, considerations(data, sources),
    section('sources', 'All sources', el('ul', { class: 'plan-sources', role: 'list' },
      Array.from(sources.values(), s => el('li', {}, citation(s), para(s.finding), quotations(s))))),
    data.card?.closing && el('p', { class: 'plan-ending' }, data.card.closing));
  listen.addEventListener('click', () => speak(narration(page), 'en', speechStatus, listen), { signal });
  let translation;
  function translateHeadings(parent) {
    if (!translation) return;
    const { headings, lang, dir } = translation;
    for (const heading of parent.querySelectorAll('[data-heading]')) {
      const key = heading.dataset.heading;
      const value = headings[key] ?? headings[heading.textContent];
      if (typeof value !== 'string' || !value.trim()) continue;
      heading.textContent = value;
      heading.lang = lang;
      heading.dir = dir;
      if (languageStatus.textContent !== translationNotice) languageStatus.textContent = translationNotice;
    }
  }
  function refresh() {
    stopSpeech();
    if (controls.querySelector(':invalid')) {
      outcome.replaceChildren('Check the highlighted value to update your trip.');
      outcome.removeAttribute('data-state');
      journey.replaceChildren();
      play.removeAttribute('href');
      play.hidden = print.hidden = listen.hidden = true;
      paper.replaceChildren();
      return;
    }
    const result = plan(data, values);
    const { state, k, n, s } = result.verdict;
    outcome.dataset.state = state;
    outcome.replaceChildren(el('h3', {}, k), el('strong', {}, n),
      el('p', { class: 'plan-arrival' }, 'Arrival ', planTime(data.clock, result.arrive)), el('p', {}, s));
    if (data.update) {
      const { hint, rows } = comparison(data, values, result);
      outcome.append(para((data.update.demo ? 'Demo · ' : '') + hint),
        ...rows.map(row => para(row.label + ' · ' + row.value)));
    }
    play.hidden = print.hidden = listen.hidden = false;
    const params = new URLSearchParams({ go: '1', ...values });
    play.href = planLink(data, 'play', params);
    paper.replaceChildren(...settingsList(data.dials, values));
    const stretches = section('journey', 'Along the way', el('p', {}, 'Start · ', data.clock.zero),
      result.legs.map((timing, i) => stretch(timing, data, sources, i + 1)));
    journey.replaceChildren(stretches);
    const table = departures(result, data, sources);
    if (table) journey.append(table);
    translateHeadings(journey);
  }
  refresh();
  container.replaceChildren(page);
  const lang = preferredLanguage();
  if (lang !== 'en') {
    translatedTrip(data.id, lang, signal, languageStatus).then(view => {
      if (signal.aborted) return;
      languageStatus.textContent = '';
      const headings = view.headings ?? view.planHeadings ?? view.plan?.headings ?? view.textplan?.headings;
      if (!headings) return;
      translation = { ...view, headings };
      translateHeadings(page);
    }).catch(() => {
      if (!signal.aborted) languageStatus.textContent = 'We couldn’t translate the headings. The plan is in English.';
    });
  }
  return () => {
    life.abort();
    stopSpeech();
    page.remove();
  };
}
