import { node, pageLink, readTime } from './main.js';

// "Going somewhere else?": a person types any trip; the server reads the official pages
// for it live (POST /api/plan, server-sent events) and drafts a first read.

const EXAMPLES = [
  ['Capitol Hill to the art museum, with a walker',
    'From Capitol Hill Station to the Seattle Art Museum for the Sunday afternoon tour. My mother uses a walker.'],
  ['Northgate to a Mariners game, in a wheelchair',
    'Northgate Station to a Mariners game at T-Mobile Park. I use a wheelchair.'],
  ['Westlake to the Space Needle, blind with a cane',
    'Westlake Station to the Space Needle. I am blind and use a white cane.']
];
const OWNER_WORDS = { host: 'Venue staff', transit: 'Transit staff', city: 'City', none: 'No one' };
const STAGES = [
  ['understand', 'Claude reads your trip'],
  ['search', 'Tavily searches official sites'],
  ['read', 'Tavily fetches pages. Claude reads them.'],
  ['draft', 'Claude drafts your trip']
];
const CLOSING = 'Everyone deserves to know before they leave home.';
const PHONE = /(?<!\w)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}\b/;
const NAV = /\b(?:skip to (?:main )?(?:content|navigation)|back to top|(?:open|close|main) menu|toggle navigation|privacy policy|cookie settings|all rights reserved)\b|^home\s*[/›»>]/i;
const EMPTY_LABEL = /^(?:a phone number this page gives|home|menu|search|sign in|subscribe|next|previous|read more|learn more|share|navigation|follow us)\W*$/i;
const ENTITIES = { amp: '&', nbsp: ' ', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };
const US = { towards: 'toward', traveller: 'traveler', travellers: 'travelers', travelling: 'traveling',
  travelled: 'traveled', kerb: 'curb', kerbs: 'curbs', metre: 'meter', metres: 'meters',
  colour: 'color', colours: 'colors', favourite: 'favorite', organisation: 'organization',
  organisations: 'organizations', centre: 'center', centres: 'centers' };

// Consecutive stretches with one owner become one run.
function handoff(trip) {
  const runs = [];
  for (const stretch of trip.stretches || []) {
    const who = stretch.owner === 'none' ? 'No one' : (stretch.who || '').replace(/ staff( and security)?$/, '') || 'Someone';
    const last = runs.at(-1);
    if (last && last.owner === stretch.owner && (stretch.owner === 'none' || last.who === who)) continue;
    runs.push({ owner: stretch.owner, who });
  }
  return runs.some(run => run.owner === 'none') ? runs : [];
}

// Also handle older streams and copied drafts. Only put text in the DOM, never page HTML.
function plain(value, quote = false) {
  const lines = String(value || '').split(/\r?\n|\\n/).filter(s => s.trim()).map(raw => {
    let line = raw.replace(/&(amp|nbsp|lt|gt|quot|apos|#39);/g, (_, key) => ENTITIES[key])
      .replace(/\\([\\`*_{}\[\]()#+.!|>~-])/g, '$1').trim();
    const link = /(!?)\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g;
    if (line.includes('|') || /\s[›»>]\s|(?:\b[YN]\s+){4}|\t.*\t/.test(line)) return '';
    if (line.match(link)?.length > 1 && !/\w/.test(line.replace(link, '')) && !/mailto:|tel:/i.test(line)) return '';
    line = line.replace(link, (_, image, label) => image ? '' : label)
      .replace(/<[^>]+>|https?:\/\/\S+|www\.\S+/gi, ' ')
      .replace(/^(?:[-+>]\s+)+|\*+|`+|~~|(?<!\w)_+|_+(?!\w)|#+/g, '')
      .replace(/\b(\d{3})\.(\d{3})\.(\d{4})\b/g, '$1-$2-$3')
      .replace(/\s+/g, ' ').trim().replace(/[,;]+$/, '');
    if (!/[\p{L}\p{N}]/u.test(line) || /[\[\]]|\b(?:mailto|tel):\S/i.test(line)
        || NAV.test(line) || EMPTY_LABEL.test(line)) return '';
    return line;
  });
  if (quote && lines.some(line => !line)) return '';
  const text = lines.filter(Boolean).join(' ');
  if (quote) return text;
  return text.replace(/\b[a-z]+\b/gi, word => {
    const replacement = US[word.toLowerCase()];
    if (typeof replacement !== 'string') return word;
    return /^[A-Z]/.test(word) ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
  });
}

function cleanSource(source) {
  const publisher = plain(source.publisher);
  const title = (source.title || '').split('|').map(s => plain(s)).filter(Boolean).join(' · ');
  return { ...source, publisher, title: title || publisher, why: plain(source.why) };
}

function cleanFact(fact) {
  const quote = plain(fact.quote, true);
  let says = plain(fact.says);
  if (fact.kind === 'contact' && !PHONE.test(says) && PHONE.test(quote)) says = quote;
  return { ...fact, quote, says: says || quote };
}

function cleanDraft(data) {
  const facts = {};
  for (const [id, raw] of Object.entries(data.facts || {})) {
    const fact = cleanFact(raw);
    if (fact.quote || (fact.source === 'feed' && fact.says)) facts[id] = { ...fact, id };
  }
  const strings = list => (list || []).map(s => plain(s)).filter(Boolean);
  const items = list => (list || []).map(s => ({ ...s, text: plain(s.text), facts: s.facts || [] }));
  return { ...data, title: plain(data.title) || 'Your trip', summary: plain(data.summary),
    region_note: plain(data.region_note), gap: plain(data.gap), facts,
    sources: (data.sources || []).map(cleanSource).filter(s => s.title),
    stretches: items(data.stretches).map(s => ({ ...s, label: plain(s.label), who: plain(s.who) })).filter(s => s.label),
    disagree: items(data.disagree).filter(d => d.text),
    before: items(data.before).map(a => {
      const tel = plain(a.tel).match(PHONE)?.[0] || '';
      const dial = '+1' + tel.replace(/\D/g, '').slice(-10);
      return { ...a, title: plain(a.title), tel: tel && dial === a.dial ? tel : '' };
    }).filter(a => a.title),
    unpublished: strings(data.unpublished), not_found: strings(data.not_found) };
}

function readingSummary(trip) {
  const counts = trip.counts || {};
  const pages = trip.sources.filter(s => s.kind !== 'feed');
  const read = counts.read ?? pages.length;
  const fetched = counts.fetched ?? pages.length;
  const found = counts.found_fetched ?? pages.filter(s => s.kind !== 'station').length;
  const checked = counts.quotes ?? Object.values(trip.facts).filter(f => f.source !== 'feed' && f.quote).length;
  const nPages = n => n + (n === 1 ? ' page' : ' pages');
  const parts = [];
  if (!read) {
    parts.push('Tavily searched official sites. Claude had only the station alerts to review');
  } else if (read === found) {
    parts.push(nPages(read) + ' found and fetched by Tavily', 'read by Claude');
  } else if (read === fetched && found) {
    parts.push(`Tavily found ${nPages(found)} and fetched ${read} including station pages. Claude read all ${read}`);
  } else {
    parts.push('Tavily searched official sites and fetched ' + nPages(fetched) + '. ' +
      (read > fetched ? 'We opened ' + (read - fetched) + ' directly. ' : '') + 'Claude read ' + nPages(read));
  }
  if (read) parts.push(checked + (checked === 1 ? ' quote' : ' quotes') + ' checked word for word');
  if (Number.isFinite(trip.timing?.total)) parts.push('in ' + Math.round(trip.timing.total) + ' s');
  return parts.join(', ') + '.';
}

function loadStyles() {
  if (document.querySelector('link[data-anywhere]')) return;
  const link = node('link');
  link.rel = 'stylesheet';
  link.href = new URL('./anywhere.css', import.meta.url).href;
  link.dataset.anywhere = '';
  document.head.append(link);
}

// POST streams cannot use EventSource. Decode before splitting so a chunk
// boundary inside a character or between CR and LF leaves the quote intact.
export async function readEvents(body, receive) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '', type = '', lines = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error('Incomplete draft');
      buffer += value;
      let end;
      while ((end = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, end).replace(/\r$/, '');
        buffer = buffer.slice(end + 1);
        if (line.startsWith('event:')) type = line.slice(6).trim();
        else if (line.startsWith('data:')) lines.push(line.slice(5).trimStart());
        else if (line === '' && lines.length) {
          receive(type, JSON.parse(lines.join('\n')));
          if (type === 'done' || type === 'error') return;
          type = '';
          lines = [];
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

function ownerTag(owner, words) {
  const tag = node('span', 'owner-tag', words || OWNER_WORDS[owner] || OWNER_WORDS.none);
  tag.dataset.owner = OWNER_WORDS[owner] ? owner : 'none';
  return tag;
}

function section(title, cls) {
  const box = node('section', 'anywhere-part ' + (cls || ''));
  box.append(node('h4', '', title));
  return box;
}

function quoteFigure(fact, source) {
  const figure = node('figure', 'quote anywhere-quote');
  figure.append(node('blockquote', '', fact.quote));
  const caption = node('figcaption');
  if (source) caption.append(pageLink(source));
  const check = fact.on_page === true ? 'Checked against the page'
    : fact.on_page === false ? 'We found these words only in the copy Tavily fetched.'
      : 'Checked against the copy Tavily fetched';
  caption.append(node('small', '', [source?.publisher, check].filter(Boolean).join(' · ')));
  figure.append(caption);
  return figure;
}

function draftView(trip, run) {
  const view = node('article', 'anywhere-draft');
  const sources = new Map(trip.sources.map(s => [s.id, s]));
  const fact = id => trip.facts[id];
  // Two quotes show; more open on request. A quote already shown in the same part
  // is not repeated.
  const evidence = (ids, box, shown = new Set()) => {
    const items = [...new Set(ids)].map(fact).filter(item => item && !shown.has(item.id));
    let more = null;
    items.forEach((item, i) => {
      shown.add(item.id);
      const piece = item.quote ? quoteFigure(item, sources.get(item.source))
        : node('p', 'anywhere-feed-note', item.says + ', when we read it.');
      if (i < 2) return box.append(piece);
      if (!more) {
        more = node('details', 'anywhere-more');
        more.append(node('summary', '', `${items.length - 2} more ${items.length - 2 === 1 ? 'quote' : 'quotes'}`));
        box.append(more);
      }
      more.append(piece);
    });
  };

  const head = node('header', 'anywhere-draft-head');
  const badge = node('p', 'pill anywhere-badge', 'First read, not a checked plan');
  const title = node('h3', '', trip.title);
  title.tabIndex = -1;
  head.append(badge, title);
  if (trip.summary) head.append(node('p', 'anywhere-summary', trip.summary));
  if (trip.region_note) head.append(node('p', 'anywhere-region', trip.region_note));
  // The same hand-off strip as the ready-made trips: who looks after you, in
  // order, with the stretches nobody covers marked.
  const runs = handoff(trip);
  if (runs.length > 1) {
    const strip = node('p', 'anywhere-handoff');
    strip.append(node('span', 'sr-only', 'Who is responsible, in order: '));
    for (const run of runs) {
      if (strip.childElementCount > 1) strip.append(node('span', 'sr-only', ', then '));
      const chip = node('span', 'anywhere-run', run.who);
      chip.dataset.owner = run.owner;
      strip.append(chip);
    }
    head.append(strip);
  }
  view.append(head);
  if (trip.gap) {
    const part = section('Where help stops', 'anywhere-gap');
    part.append(node('p', '', trip.gap));
    view.append(part);
  }

  if (trip.stretches.length) {
    const part = section('Stretch by stretch');
    const list = node('ol', 'anywhere-stretches');
    list.setAttribute('role', 'list');
    for (const stretch of trip.stretches) {
      const item = node('li', 'anywhere-stretch');
      item.dataset.owner = stretch.owner;
      const top = node('div', 'anywhere-stretch-top');
      top.append(ownerTag(stretch.owner, stretch.who), node('h5', '', stretch.label));
      item.append(top);
      if (stretch.text) item.append(node('p', '', stretch.text));
      if (stretch.owner !== 'none' && !stretch.confirmed) {
        item.append(node('p', 'anywhere-unsure', 'No page we read confirms who helps here.'));
      }
      evidence(stretch.facts, item);
      list.append(item);
    }
    part.append(list);
    view.append(part);
  }
  if (trip.disagree.length) {
    const part = section('Pages that disagree or have no date', 'anywhere-disagree');
    const shown = new Set();
    for (const item of trip.disagree) {
      const box = node('div', 'anywhere-item');
      box.append(node('p', '', item.text));
      evidence(item.facts.slice(0, 2), box, shown);
      part.append(box);
    }
    view.append(part);
  }
  if (trip.unpublished.length) {
    const part = section('Numbers nobody publishes', 'anywhere-unpublished');
    const list = node('ul');
    list.setAttribute('role', 'list');
    for (const text of trip.unpublished) list.append(node('li', 'fact', text));
    part.append(list);
    view.append(part);
  }
  if (trip.before.length) {
    const part = section('Before you leave', 'anywhere-before');
    const list = node('ol');
    list.setAttribute('role', 'list');
    for (const action of trip.before) {
      const item = node('li', 'card');
      item.dataset.owner = action.owner;
      item.append(ownerTag(action.owner), node('h5', '', action.title));
      if (action.text) item.append(node('p', '', action.text));
      if (action.tel && action.dial) {
        const call = node('a', 'btn btn-quiet anywhere-call', 'Call ' + action.tel);
        call.href = 'tel:' + action.dial;
        item.append(call);
      }
      const digits = (action.tel || '').replace(/\D/g, '').slice(-10);
      const cited = action.facts.map(fact).filter(f => f && f.quote && sources.has(f.source));
      const first = digits ? [...cited, ...Object.values(trip.facts)].find(f =>
        sources.has(f.source) && f.quote.match(new RegExp(PHONE, 'g'))?.some(number =>
          number.replace(/\D/g, '').slice(-10) === digits)) : cited[0];
      if (first) {
        const from = node('p', 'anywhere-from');
        from.append('From ', pageLink(sources.get(first.source)));
        item.append(from);
      }
      list.append(item);
    }
    part.append(list);
    view.append(part);
  }
  if (trip.not_found.length) {
    const part = section('What we could not find', 'anywhere-missing');
    const list = node('ul');
    for (const text of trip.not_found) list.append(node('li', '', text));
    part.append(list);
    view.append(part);
  }
  const details = node('details', 'anywhere-method');
  details.open = !!trip.partial;
  details.append(node('summary', '', 'How we read it'), run);
  view.append(details, node('p', 'anywhere-meta', readingSummary(trip)), node('p', 'anywhere-closing', CLOSING));
  return view;
}

export function draftText(data) {
  const trip = cleanDraft(data);
  const lines = [trip.title, 'First read, not a checked plan. ' + trip.summary, ''];
  if (trip.request) lines.splice(1, 0, 'Trip: ' + trip.request);
  if (trip.region_note) lines.push(trip.region_note, '');
  const sources = new Map(trip.sources.map(s => [s.id, s]));
  const cite = ids => (ids || []).map(id => trip.facts[id]).filter(f => f?.quote)
    .map(f => `   “${f.quote.replace(/\s+/g, ' ')}” (${sources.get(f.source)?.url || ''})`);
  const runs = handoff(trip);
  if (runs.length > 1) lines.push('Who is responsible, in order: ' + runs.map(run => run.who).join(' → '), '');
  if (trip.gap) lines.push('Where help stops', trip.gap, '');
  if (trip.stretches.length) lines.push('Stretch by stretch');
  trip.stretches.forEach((s, i) => {
    lines.push(`${i + 1}. ${s.label} · ${s.who || OWNER_WORDS[s.owner]}`);
    if (s.text) lines.push('   ' + s.text);
    lines.push(...cite(s.facts));
  });
  if (trip.disagree.length) lines.push('', 'Pages that disagree or have no date', ...trip.disagree.map(d => '- ' + d.text));
  if (trip.unpublished.length) lines.push('', 'Numbers nobody publishes', ...trip.unpublished.map(t => '- ' + t));
  if (trip.before.length) {
    lines.push('', 'Before you leave', ...trip.before.map(a =>
      `- ${a.title}${a.tel ? ' (' + a.tel + ')' : ''}${a.text ? ': ' + a.text : ''}`));
  }
  if (trip.not_found.length) lines.push('', 'What we could not find', ...trip.not_found.map(t => '- ' + t));
  if (trip.partial) lines.push(...cite(Object.keys(trip.facts)));
  if (trip.sources.length) lines.push('', 'Pages read', ...trip.sources.map(s => `- ${s.title}: ${s.url}`));
  lines.push('', readingSummary(trip), '', CLOSING);
  return lines.join('\n');
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = node('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'sr-only';
    const previous = document.activeElement;
    (previous?.closest('dialog') || document.body).append(area);
    try {
      area.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      area.remove();
      previous?.focus({ preventScroll: true });
    }
  }
}

function pageRow(raw) {
  const page = cleanSource(raw);
  const item = node('li', 'anywhere-page');
  item.dataset.kind = page.kind || 'search';
  const top = node('div', 'anywhere-page-top');
  if (page.title) top.append(pageLink(page));
  const where = [page.publisher !== page.title && page.publisher, page.why].filter(Boolean).join(' · ');
  if (where) top.append(node('small', '', where));
  const steps = node('div', 'anywhere-steps');
  const names = page.kind === 'feed'
    ? [page.live ? 'Live alerts checked' : 'Saved alerts checked', 'Stations matched']
    : [page.kind === 'station' ? 'Station page' : 'Tavily found it', 'Tavily is fetching it', 'Claude will read it', 'Check quotes'];
  const chips = names.filter(Boolean).map((words, i) => {
    const chip = node('span', '', words);
    chip.dataset.state = i === 0 ? 'done' : i === 1 ? 'now' : '';
    steps.append(chip);
    return chip;
  });
  const said = node('ul', 'anywhere-said');
  said.setAttribute('role', 'list');
  const note = node('p', 'anywhere-note');
  item.append(top, steps, note, said);
  const set = (i, state, words) => {
    if (!chips[i]) return;
    chips[i].dataset.state = state;
    if (words) chips[i].textContent = words;
  };
  function showFacts(data) {
    const facts = (data.facts || []).map(cleanFact).filter(f => f.says && (f.quote || page.kind === 'feed'));
    if (facts.some(f => f.flag === 'alert')) item.classList.add('is-alert');
    said.replaceChildren(...facts.map(f => node('li', f.flag === 'alert' ? 'is-alert' : '', f.says)));
    return facts.length;
  }
  return {
    item,
    fetched(data) {
      set(1, 'done', data.via === 'page' ? 'We opened it directly' : 'Tavily fetched it');
      set(2, 'now', 'Claude is reading it');
      item.dataset.state = 'reading';
    },
    compared(data) {
      if (data.same) return;
      if (data.used === 'tavily') note.textContent = 'We could only check the copy Tavily fetched.';
      else if (/older/.test(data.note)) note.textContent = 'Tavily’s copy was older. Claude read the newer page.';
      else if (/short/.test(data.note)) note.textContent = 'Claude read the full page.';
      else note.textContent = 'Tavily couldn’t fetch this page. Claude read it directly.';
    },
    read(data) {
      const count = showFacts(data);
      set(2, 'done', 'Claude read it');
      set(3, count ? 'done' : 'skip', count ? count + (count === 1 ? ' quote checked' : ' quotes checked')
        : 'No quotes for this trip');
      item.dataset.state = count ? 'read' : 'empty';
    },
    feed(data) {
      set(1, 'done', data.alerts.length ? `${data.alerts.length} alert${data.alerts.length > 1 ? 's' : ''} at your stations` : 'No alerts at your stations');
      item.dataset.state = 'read';
      if (data.alerts.length) item.classList.add('is-alert');
      note.textContent = data.live ? (readTime(data.read) ? 'Read at ' + readTime(data.read) : '')
        : 'We couldn’t reach the live alerts. These are the last ones we saved.';
      showFacts(data);
    },
    failed(reason) {
      for (const chip of chips.slice(1)) if (chip.dataset.state !== 'done') chip.remove();
      item.dataset.state = 'failed';
      note.textContent = plain(reason) || 'We couldn’t finish reading this page.';
    }
  };
}

function openPlanner(card, signal, preset = '', autostart = false) {
  loadStyles();
  const dialog = node('dialog', 'shell-dialog anywhere');
  dialog.setAttribute('aria-labelledby', 'anywhere-title');
  dialog.innerHTML = `
    <div class="shell-dialog-top">
      <h2 id="anywhere-title">Going somewhere else?</h2>
      <form method="dialog"><button class="btn btn-quiet">Close</button></form>
    </div>
    <form class="anywhere-ask">
      <p class="anywhere-intro">Tell us where you’re starting, where you’re going, when, and what’s hard for you.</p>
      <label for="anywhere-trip">Your trip</label>
      <textarea id="anywhere-trip" required maxlength="500" rows="3"
        placeholder="From Northgate Station to Woodland Park Zoo on Saturday morning. I use a power chair."></textarea>
      <div class="anywhere-examples" role="group" aria-labelledby="anywhere-examples-label">
        <span id="anywhere-examples-label">Or try an example</span>
      </div>
      <div class="anywhere-go">
        <button class="btn btn-lg" type="submit">Read the official pages</button>
        <small>Takes about half a minute. Tavily finds and fetches the pages. Claude reads them and quotes them exactly.</small>
      </div>
    </form>
    <section class="anywhere-run" hidden aria-labelledby="anywhere-run-title">
      <div class="anywhere-run-head">
        <h3 id="anywhere-run-title" tabindex="-1" aria-describedby="anywhere-status">Reading the official pages</h3>
        <span class="anywhere-clock" aria-hidden="true"></span>
      </div>
      <blockquote class="anywhere-request"></blockquote>
      <ol class="anywhere-stages" role="list"></ol>
      <p id="anywhere-status" class="anywhere-status" role="status" aria-live="polite" aria-atomic="true"></p>
      <dl class="anywhere-understood" hidden></dl>
      <div class="anywhere-pages" hidden><h4>Official pages</h4><ol role="list"></ol></div>
      <div class="anywhere-queries" hidden><h4>Tavily searches</h4><ul role="list"></ul></div>
    </section>
    <div class="anywhere-problem" role="alert" hidden></div>
    <div class="anywhere-result"></div>
    <div class="anywhere-actions" hidden>
      <button class="btn" type="button" data-act="copy">Copy as text</button>
      <button class="btn btn-quiet" type="button" data-act="again">Try another trip</button>
      <span class="anywhere-copied" role="status" aria-live="polite"></span>
    </div>`;
  const $ = selector => dialog.querySelector(selector);
  const form = $('.anywhere-ask'), input = $('textarea'), submit = form.querySelector('[type=submit]');
  import('./a11y.js').then(({ voiceInput }) => voiceInput(input, null, signal));
  const run = $('.anywhere-run'), stages = $('.anywhere-stages'), status = $('.anywhere-status');
  const understood = $('.anywhere-understood'), queries = $('.anywhere-queries'), pagesBox = $('.anywhere-pages');
  const problem = $('.anywhere-problem'), result = $('.anywhere-result'), actions = $('.anywhere-actions');
  const clock = $('.anywhere-clock');
  for (const [label, text] of EXAMPLES) {
    const chip = node('button', 'chip', label);
    chip.type = 'button';
    chip.addEventListener('click', () => {
      input.value = text;
      submit.focus();
    });
    $('.anywhere-examples').append(chip);
  }
  const stageItems = new Map(STAGES.map(([id, words]) => {
    const item = node('li', '', words);
    stages.append(item);
    return [id, item];
  }));
  let controller, timer, trip, rows;

  function stage(id) {
    let past = true;
    for (const [key, item] of stageItems) {
      if (key === id) { item.dataset.state = 'now'; past = false; } else item.dataset.state = past ? 'done' : '';
      if (key === id) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    }
  }
  function say(words) { status.textContent = words; }
  function showUnderstood(data) {
    const rowsOut = [['From', data.origin], ['To', [data.destination, data.event].filter(Boolean).join(', ')],
      ['When', data.when], ['Getting there', data.travel], ['What is hard', data.needs.join(', ')],
      ['Stations we check', data.stations.join(', ')]];
    understood.replaceChildren();
    for (const [k, v] of rowsOut) {
      const value = plain(v);
      if (value) understood.append(node('dt', '', k), node('dd', '', value));
    }
    understood.hidden = !understood.childElementCount;
    if (plain(data.region_note)) understood.after(node('p', 'anywhere-region', plain(data.region_note)));
  }
  function receive(type, data) {
    if (type === 'stage') {
      stage(data.step);
      say(plain(data.note));
    } else if (type === 'understood') {
      showUnderstood(data);
      say(data.fallback ? 'We couldn’t work out the trip, so Tavily searches your own words.'
        : 'Claude has read your trip.');
    } else if (type === 'searching') {
      const list = queries.querySelector('ul');
      list.replaceChildren(...data.queries.filter(q => plain(q.query)).map(q => {
        const item = node('li');
        item.append(node('span', 'anywhere-domain', q.domain || 'any official site'), node('span', '', plain(q.query)));
        return item;
      }));
      queries.hidden = !list.childElementCount;
    } else if (type === 'searched') {
      say(`Tavily found ${data.results} results. We kept ${data.kept} official pages` +
        (data.set_aside ? ` and set aside ${data.set_aside} from blogs, guides and other sites.` : '.'));
    } else if (type === 'found' || type === 'alerts') {
      const row = pageRow({ ...data, kind: type === 'alerts' ? 'feed' : data.kind });
      rows.set(data.id, row);
      pagesBox.querySelector('ol')[type === 'alerts' ? 'prepend' : 'append'](row.item);
      pagesBox.hidden = false;
      if (type === 'alerts') row.feed(data);
    } else if (type === 'error') {
      fail(data.kind, data.note);
    } else if (type === 'done') {
      finish(data);
    } else if (rows.has(data.id)) {
      const row = rows.get(data.id);
      if (type === 'fetch') row.fetched(data);
      else if (type === 'crosscheck') row.compared(data);
      else if (type === 'read') row.read(data);
      else if (type === 'fetch_failed' || type === 'skipped') row.failed(data.reason);
      const pages = [...rows.values()].filter(r => r.item.dataset.kind !== 'feed');
      const done = pages.filter(r => ['read', 'empty'].includes(r.item.dataset.state)).length;
      if (type === 'read') say(`Claude has read ${done} of ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}.`);
      if (type === 'fetch_failed' || type === 'skipped') say(plain(data.reason));
    }
  }
  function stopClock() { clearInterval(timer); timer = null; }
  function fail(kind, note) {
    stopClock();
    const words = {
      keys: 'Live checks are switched off on this computer, so we can’t read pages for a new trip right now.',
      network: 'We couldn’t reach the services that find and read the pages. Check the connection and try again.',
      nothing: note
    }[kind] || note || 'We couldn’t finish this check.';
    problem.replaceChildren(node('p', '', words), node('p', '', 'The eight built-in trips were read in advance and still work.'));
    const buttons = node('div', 'anywhere-problem-actions');
    const again = node('button', 'btn', 'Try again');
    again.type = 'button';
    again.addEventListener('click', () => start(input.value));
    const back = node('button', 'btn btn-quiet', 'See the built-in trips');
    back.type = 'button';
    back.addEventListener('click', () => dialog.close());
    if (kind !== 'keys') buttons.append(again);
    buttons.append(back);
    problem.append(buttons);
    problem.hidden = false;
    form.hidden = false;
    submit.disabled = input.readOnly = false;
    (kind === 'keys' ? back : again).focus();
  }
  function finish(data) {
    stopClock();
    trip = cleanDraft(data);
    stage('done');
    if (trip.partial) stageItems.get('draft').dataset.state = 'skip';
    if (Number.isFinite(trip.timing?.total)) clock.textContent = Math.round(trip.timing.total) + ' s';
    $('#anywhere-run-title').textContent = 'Official pages for your trip';
    say(trip.partial ? 'The pages are ready. Claude couldn’t finish the draft.' : 'Claude finished your draft.');
    result.replaceChildren(draftView(trip, run));
    actions.hidden = false;
    dialog.scrollTop = 0;
    result.querySelector('h3').focus({ preventScroll: true });
  }
  async function start(text) {
    text = text.trim();
    if (!text) return input.focus();
    controller?.abort();
    controller = new AbortController();
    rows = new Map();
    trip = null;
    form.hidden = true;
    problem.hidden = true;
    actions.hidden = true;
    problem.before(run);
    result.replaceChildren();
    run.hidden = false;
    run.querySelectorAll('.anywhere-region').forEach(n => n.remove());
    understood.hidden = queries.hidden = pagesBox.hidden = true;
    pagesBox.querySelector('ol').replaceChildren();
    $('#anywhere-run-title').textContent = 'Reading the official pages';
    $('.anywhere-request').textContent = text;
    stage('understand');
    say('Claude is reading your trip.');
    dialog.scrollTop = 0;
    $('#anywhere-run-title').focus({ preventScroll: true });
    const began = performance.now();
    clock.textContent = '0 s';
    stopClock();
    timer = setInterval(() => { clock.textContent = Math.round((performance.now() - began) / 1000) + ' s'; }, 1000);
    try {
      const response = await fetch('/api/plan', {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ text })
      });
      if (response.status === 503) return fail('keys');
      if (!response.ok) throw new Error('Draft unavailable');
      await readEvents(response.body, receive);
    } catch {
      if (!controller.signal.aborted && !trip) fail('network');
    } finally {
      stopClock();
    }
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!submit.disabled) start(input.value);
  });
  actions.addEventListener('click', async event => {
    const act = event.target.closest('button')?.dataset.act;
    if (act === 'copy' && trip) {
      const ok = await copyText(draftText(trip));
      $('.anywhere-copied').textContent = ok ? 'Copied.' : 'Copying didn’t work here. Select the text instead.';
    } else if (act === 'again') {
      controller?.abort();
      run.hidden = actions.hidden = true;
      problem.before(run);
      result.replaceChildren();
      form.hidden = false;
      $('.anywhere-copied').textContent = '';
      input.select();
      input.focus();
    }
  });
  const close = () => dialog.close();
  signal.addEventListener('abort', close, { once: true });
  dialog.addEventListener('close', () => {
    controller?.abort();
    stopClock();
    signal.removeEventListener('abort', close);
    dialog.remove();
    if (!signal.aborted) {
      const target = card.isConnected ? card : document.getElementById('city-trip-text');
      (target || document.getElementById('screen'))?.focus();
    }
  }, { once: true });
  document.body.append(dialog);
  input.value = preset;
  const go = autostart && preset.trim();
  if (go) {
    form.hidden = true;
    run.hidden = false;
    say('Claude is reading your trip.');
    $('#anywhere-run-title').autofocus = true;
  } else input.autofocus = true;
  dialog.showModal();
  if (go) start(preset);
  else input.focus();
}

export async function addCard(container, ctx, signal) {
  loadStyles();
  // FastAPI publishes the route table, so no speculative trip has to be sent.
  const [schema, health] = await Promise.all([
    ctx.api('/openapi.json', { signal }).catch(() => null),
    ctx.api('/api/health', { signal }).catch(() => null)
  ]);
  if (signal.aborted) return;
  const available = !!schema?.paths?.['/api/plan']?.post;
  const live = available && health?.claude && health?.tavily;
  const card = node(live ? 'button' : 'div', 'city-card city-any');
  container.replaceChildren(card);
  card.append(node('b', '', 'Going somewhere else?'), node('span', '',
    live ? 'Type your trip. We read the official pages for it.' : health?.saved
      ? 'This is a saved copy of the demo, so it can’t read the pages for a new trip. The eight trips here still work.' : available
      ? 'Live checks are switched off on this computer. The built-in trips still work.' : 'Coming soon'));
  if (live) {
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', () => openPlanner(card, signal), { signal });
    // #/?anywhere opens it; #/?anywhere=<trip>&go starts reading (demos, screenshots).
    const query = ctx.query || new URLSearchParams(location.hash.split('?')[1]);
    if (query.has('anywhere')) openPlanner(card, signal, query.get('anywhere') || '', query.has('go'));
  }
}
