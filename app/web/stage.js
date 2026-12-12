import { defaults, plan, decidingGuess, whereAt, moverOffset, rideLeg, rideProgress, tripTime, advancePlayback, playbackRate } from './engine.js';
import * as mapHelpers from './map.js';
import { showChanges } from './takeaway.js';
import { comparison as routeComparison, planLink } from './replan.js';

const clamp = (v, max, min = 0) => Math.min(max, Math.max(min, v));
const percent = f => clamp(f * 100, 100) + '%';
const gapSeconds = 3.5;
const fullMotion = () => document.documentElement.matches('.motion-full:not(.motion-calm)');
const spoken = parts => parts.filter(Boolean).map(s => /[.?!]$/.test(s) ? s : s + '.').join(' ');
const spokenVerdict = (k, n) => n.startsWith('by ') ? [k + ' ' + n] : [k, n];
function ownerLabel(data, id) {
  const owner = data.owners[id];
  return owner?.kind === 'none' ? 'No one' : owner?.label;
}

function playbackGap(data, legs) {
  const advertised = Number(/^(?:About )?(\d+) m$/i.exec(data.gap?.n)?.[1]);
  let longest, length = 0;
  for (const leg of legs) {
    if (leg.minutes <= 0 || data.owners[leg.owner].kind !== 'none') continue;
    const path = data.legs.find(step => step.id === leg.id).path;
    if (!path) continue;
    const { len } = mapHelpers.measure(path);
    if (Math.round(len) === advertised) return leg;
    if (len > length) {
      longest = leg;
      length = len;
    }
  }
  return longest;
}

const readTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function link(href, text, cls) {
  const a = node('a', cls, text);
  a.href = href;
  return a;
}

function picture(person, url, cls) {
  const box = node('div', 'st-picture ' + cls, Array.from(person.who || person.line)[0]);
  box.setAttribute('aria-hidden', 'true');
  if (url) {
    const img = node('img');
    img.alt = '';
    img.onerror = () => img.remove();
    img.src = url;
    box.append(img);
  }
  return box;
}

// Cache both hits and misses across scene changes and remounts.
const artChecks = new Map();
function scenePicture(data, leg, active) {
  const box = picture(data.persona, leg.scene.art, 'st-art');
  if (leg.scene.art) return box;
  const base = 'art/' + encodeURIComponent(data.id) + '/';
  const index = active.findIndex(step => step.id === leg.id);
  const lastGap = active.findLastIndex(step => !step.preview && data.owners[step.owner].kind === 'none');
  const pastGap = lastGap >= 0 && index > lastGap;
  const url = data.owners[leg.owner].kind === 'none' ? base + 'gap.jpg'
    : pastGap || (index > 0 && index === active.length - 1) ? base + 'arrive.jpg' : data.persona.hero;
  if (!url) return box;
  if (!artChecks.has(url)) {
    artChecks.set(url, fetch(url, { method: 'HEAD' }).then(r => r.ok).catch(() => false));
  }
  artChecks.get(url).then(ok => {
    if (ok && box.isConnected) box.replaceWith(picture(data.persona, url, 'st-art'));
  });
  return box;
}

function initialValues(data, params, standalone) {
  const state = defaults(data);
  let saved;
  if (!standalone) {
    try { saved = JSON.parse(sessionStorage.getItem('answers:' + data.id)); }
    catch { /* Storage is optional. */ }
  }
  for (const d of data.dials) {
    const raw = params.get(d.id) ?? saved?.[d.id];
    if (raw == null || raw === '') continue;
    if (d.type === 'choice' && d.options.some(o => o.id === raw)) state[d.id] = raw;
    if (d.type === 'range' && +raw >= d.min && +raw <= d.max) state[d.id] = +raw;
    if (d.type === 'switch' && /^(true|false|0|1)$/.test(raw)) state[d.id] = /^(true|1)$/.test(raw);
  }
  return state;
}

function guessLabel(dial, value) {
  return dial.type === 'choice' ? dial.options.find(o => o.id === value).label : value + ' ' + dial.unit;
}

function guessSentence(data, dial, value, miss) {
  const label = dial.label.replace(/^./, c => c.toLowerCase());
  const subject = {
    help: 'getting from the booth to the boat with help',
    desk: 'getting from the Terrace stop to the clinic desk',
    garageTime: 'waiting for and riding the garage elevator',
    pavilionTime: 'finding and riding the Ocean Pavilion elevator',
    end: 'the rest of the show from ' + data.clock.zeroClock,
    down: 'reaching the platform, including waits,',
  }[dial.id] ?? 'the ' + label;
  const time = dial.type === 'choice' ? dial.options.find(o => o.id === value).minutes + ' min' : guessLabel(dial, value);
  const condition = `${subject} takes ${time}.`;
  if (miss) return 'If ' + condition;
  const sentence = 'That is if ' + condition;
  // unknown marks a guess, even for published ranges. These case unknowns
  // concern the duration itself and have no dial IDs in the case files.
  const unpublished = { whistle: 'detour', show: 'end', market: 'garageTime', ferry: 'help', clinic: 'desk', airport: 'chair' };
  if (unpublished[data.id] !== dial.id) return sentence;
  const leg = data.legs.find(l => (l.minutes.dial ?? l.minutes.by) === dial.id);
  const source = data.sources.find(s => s.id === leg?.source);
  // The sidewalk map and the chair-return regulation don't name a provider.
  let publisher = source?.publisher?.replace(/ \(.*\)$/, '');
  if (source?.id === 'osm' || source?.id === 'ecfr-chair') publisher = null;
  if (publisher === 'soundtransit.org') publisher = data.owners[leg.owner].label.replace(/ staff$/, '');
  const credit = publisher ? publisher + ' doesn’t publish' : 'Nobody publishes';
  return `${sentence} ${credit} that number.`;
}

function makeDial(d, values, change) {
  const row = node('div', 'st-dial');
  row.dataset.type = d.type;
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', d.label);
  const caption = node('span', '', d.label);
  if (d.unknown) caption.append(node('small', 'st-guess', 'Your guess'));
  row.append(caption);
  const set = val => {
    values[d.id] = val;
    change(d);
  };
  if (d.type === 'choice') {
    const choices = node('div', 'st-choices');
    for (const option of d.options) {
      const button = node('button', '', option.label);
      button.setAttribute('aria-pressed', option.id === values[d.id]);
      button.onclick = () => {
        for (const child of choices.children) child.setAttribute('aria-pressed', child === button);
        set(option.id);
      };
      choices.append(button);
    }
    row.append(choices);
  } else if (d.type === 'range') {
    const output = node('b', d.unknown ? 'st-unknown' : '');
    const input = node('input');
    Object.assign(input, { type: 'range', min: d.min, max: d.max, step: d.step ?? 1, value: values[d.id] });
    input.setAttribute('aria-label', d.label);
    const update = () => {
      output.textContent = [input.value, d.unit].filter(Boolean).join(' ');
      input.setAttribute('aria-valuetext', output.textContent);
      input.style.setProperty('--fill', percent((input.value - d.min) / (d.max - d.min)));
    };
    input.oninput = () => { update(); set(input.valueAsNumber); };
    update();
    row.append(output, input);
  } else {
    const button = node('button', 'st-switch');
    button.setAttribute('role', 'switch');
    button.setAttribute('aria-label', d.label);
    const update = () => {
      button.setAttribute('aria-checked', values[d.id]);
      button.textContent = values[d.id] ? 'On' : 'Off';
    };
    button.onclick = () => { set(!values[d.id]); update(); };
    update();
    row.append(button);
  }
  return row;
}

function sceneContent(data, leg, openSources, active) {
  const { scene, owner } = leg;
  const content = node('div', 'st-content');
  const tag = node('span', 'owner-tag', ownerLabel(data, owner));
  tag.dataset.owner = data.owners[owner].kind;
  content.append(tag, node('h2', '', scene.title || leg.label));
  if (scene.text) content.append(node('p', '', scene.text));
  if (scene.facts?.length) {
    const grid = node('div', 'st-facts');
    for (const fact of scene.facts) {
      const cell = node('div', 'fact');
      cell.append(node('b', '', fact.n), node('span', '', fact.t));
      grid.append(cell);
    }
    content.append(grid);
  }
  for (const plate of scene.plates ?? []) {
    const source = data.sources.find(s => s.id === plate.source);
    const button = node('button', 'quote st-plate');
    button.dataset.kind = plate.kind;
    button.setAttribute('aria-haspopup', 'dialog');
    const kind = { old: 'Older page', alert: 'Alert' }[plate.kind];
    if (kind) button.append(node('strong', '', kind));
    const meta = node('span', 'st-meta');
    const stamp = readTime.format(new Date(source.read)).replace(/AM|PM/, s => s.toLowerCase());
    meta.append(node('u', '', source.publisher), node('span', '', 'Read ' + stamp));
    button.append(node('span', 'st-words', '“' + plate.quote + '”'), meta, node('span', 'sr-only', 'Open sources'));
    button.onclick = () => openSources(source);
    content.append(button);
  }
  if (scene.task) content.append(node('p', 'st-task', scene.task));
  return [scenePicture(data, leg, active), content];
}

function renderResult(box, verdict) {
  const { state, k, n, s } = verdict;
  const icon = node('span', 'st-icon', { ok: '✓', tight: '◷', miss: '×', open: '◷' }[state]);
  icon.setAttribute('aria-hidden', 'true');
  const title = node('h2');
  title.append(icon, k);
  box.closest('.st-outcome').dataset.state = state;
  box.dataset.speech = spoken([...spokenVerdict(k, n), s]);
  box.replaceChildren(title, node('p', 'st-number' + (n.length > 16 ? ' st-long' : ''), n), node('p', '', s));
}

function routeChecks(data, ctx, values, signal, pause, time) {
  const { update } = data;
  const panel = node('section', 'st-checks');
  const summary = node('div', 'st-summary');
  summary.setAttribute('role', 'status');
  const controls = node('div', 'st-check-controls');
  const mode = node('select');
  mode.setAttribute('aria-label', 'Preview a service change');
  mode.add(new Option(update.demo ? 'Exit demo' : 'Try a change', ''));
  for (const [key, label] of Object.entries(update.options)) {
    mode.add(new Option('Demo · ' + label, key));
  }
  mode.value = update.demo ?? '';
  function apply(demo) {
    const params = new URLSearchParams(values);
    // Re-evaluate the route from the new check; keep the other personal estimates.
    params.delete('lift');
    if (demo) params.set('demo', demo);
    params.set('t', String(time()));
    ctx.go('#/trip/' + data.id + '/play?' + params);
  }
  mode.onchange = () => apply(mode.value);
  const check = node('button', 'chip', 'Check now');
  const status = node('p', 'st-check-note');
  status.setAttribute('role', 'status');
  const source = data.sources.find(s => s.id === update.source);
  const citation = link(source.url, source.title);
  citation.target = '_blank';
  citation.rel = 'noopener noreferrer';
  if (update.demo) status.textContent = data.id === 'whistle'
    ? 'Simulated departure after the final whistle.' : 'Simulated status for the south elevator.';
  else if (update.error) status.append(update.error, ' ', citation);
  else if (update.checked) status.append(citation, ' · Checked ' + readTime.format(new Date(update.checked)));
  else status.append(citation, ' · Saved plan');
  check.onclick = async () => {
    pause();
    check.disabled = mode.disabled = true;
    status.textContent = 'Checking Sound Transit with Tavily and Claude…';
    let result;
    try {
      const response = await fetch('/api/cases/' + data.id + '/recheck', { method: 'POST', signal });
      if (response.status === 503) result = { error: 'Live checks are off. Try a demo scenario.' };
      else if (response.ok) result = await response.json();
      else throw new Error('Check failed');
    } catch {
      result = { error: 'Couldn’t verify the update. Check the official page.' };
    }
    if (signal.aborted) return;
    ctx.rechecks.set(data.id, result);
    apply('');
  };
  controls.append(mode, check);
  panel.append(summary, controls, status);
  return {
    panel,
    render(result) {
      const { rows, hint } = routeComparison(data, values, result);
      summary.replaceChildren();
      for (const row of rows) {
        const line = node('div', 'st-check-row');
        line.classList.toggle('is-selected', row.active);
        line.append(node('span', '', row.label), node('b', '', row.value));
        summary.append(line);
      }
      summary.append(node('p', '', hint));
    },
  };
}

// A native dialog supplies focus containment, Escape and inert background.
// Prefer the space above the rail, and flip short disclosures near the edge.
function popover(root, trigger, body, suspend, anchor = trigger) {
  let resume;
  const dialog = node('dialog', 'card st-popover');
  const title = trigger.textContent;
  dialog.setAttribute('aria-label', title);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  const head = node('div', 'st-pop-head');
  const close = node('button', 'chip', 'Close');
  close.onclick = () => dialog.close();
  head.append(node('h2', '', title), close);
  dialog.append(head, body);
  root.append(dialog);
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  };
  dialog.onclose = () => {
    if (!root.isConnected || dialog.open) return;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus({ preventScroll: true });
    resume?.();
  };
  const position = () => {
    dialog.style.maxHeight = '';
    const rect = anchor.getBoundingClientRect();
    const above = rect.top - 12, below = innerHeight - rect.bottom - 12;
    const up = anchor !== trigger || dialog.offsetHeight > below;
    if (up && above > 190) dialog.style.maxHeight = Math.min(dialog.offsetHeight, above - 10) + 'px';
    const edge = up ? above - dialog.offsetHeight : rect.bottom + 12;
    dialog.style.top = clamp(edge, innerHeight - dialog.offsetHeight - 10, 10) + 'px';
    const x = anchor === trigger ? rect.right - dialog.offsetWidth : trigger.getBoundingClientRect().left;
    dialog.style.left = clamp(x, innerWidth - dialog.offsetWidth - 12, 12) + 'px';
  };
  trigger.onclick = () => {
    resume = suspend();
    head.firstChild.textContent = trigger.textContent;
    dialog.setAttribute('aria-label', trigger.textContent);
    trigger.setAttribute('aria-expanded', 'true');
    dialog.showModal();
    position();
    dialog.scrollTop = 0;
    close.focus({ preventScroll: true });
  };
}

// All three cards share a visible, keyboard-operable overflow control.
// Keep the scene picture outside the scrolling text and its fade.
function fitPanel(panel, children, pause, type) {
  const body = node('div', 'st-scroll st-' + type);
  body.id = 'st-' + type;
  body.setAttribute('role', 'group');
  body.setAttribute('aria-label', panel.getAttribute('aria-label'));
  const evidence = type === 'evidence';
  const finale = type === 'ending' && children[0];
  body.append(...(evidence ? children.slice(1) : children));
  const condition = finale && panel.classList.contains('st-success') && body.querySelector('.st-condition');
  const more = node('button', 'chip st-read-more');
  const subject = type === 'evidence' ? 'this stretch' : 'the trip outcome';
  more.setAttribute('aria-controls', body.id);
  panel.replaceChildren(body, more);
  if (evidence) panel.prepend(children[0]);
  const edges = () => {
    const below = body.scrollHeight - body.clientHeight - body.scrollTop > 1;
    body.classList.toggle('st-above', body.scrollTop > 1);
    body.classList.toggle('st-below', below);
    const label = below ? 'More' : 'Back to top';
    if (more.textContent !== label) {
      more.textContent = label;
      more.setAttribute('aria-label', (below ? 'Show more of ' : 'Back to top of ') + subject);
    }
  };
  body.onscroll = edges;
  more.onclick = () => {
    pause();
    const pinned = finale && !body.querySelector('.st-preview[open]') ? body.querySelector('.st-end-links').offsetHeight : 0;
    const step = Math.max(44, body.clientHeight - 104 - pinned);
    body.scrollTop = body.classList.contains('st-below') ? body.scrollTop + step : 0;
    edges();
  };
  return () => {
    if (!panel.clientWidth) return;
    const previous = body.scrollTop;
    body.removeAttribute('tabindex');
    body.classList.remove('st-compact');
    panel.classList.remove('st-no-art');
    if (evidence) {
      // Test the panel's full capacity with More reserved, even on a
      // short scene. The words in this scene must not decide the crop.
      more.hidden = false;
      body.style.flexBasis = '100dvh';
      panel.classList.toggle('st-no-art', body.clientHeight < 120);
      body.style.flexBasis = '';
    }
    more.hidden = true;
    if (finale) finale.hidden = false;
    if (condition) condition.hidden = false;
    const excess = () => body.scrollHeight - body.clientHeight;
    if (excess() > 1) body.classList.add('st-compact');
    if (condition && excess() > 1) condition.hidden = true;
    if (finale && finale.getBoundingClientRect().height < 110) finale.hidden = true;
    if (excess() > 1) {
      more.hidden = false;
      body.tabIndex = 0;
    }
    body.scrollTop = previous;
    edges();
  };
}

function beforeLeaving(data) {
  const box = node('div', 'st-before');
  for (const step of data.before) {
    const item = node('div');
    item.dataset.owner = data.owners[step.owner].kind;
    item.append(step.tel ? link('tel:' + step.tel, step.title) : node('strong', '', step.title),
      node('p', '', step.text));
    box.append(item);
  }
  return box;
}

// Share a label across adjacent legs with the same owner, retaining every seam.
// The transparent scrubber receives pointer events above the colored bars.
function layoutTrack(root, data, p, max) {
  const track = root.querySelector('.st-segments');
  const stretches = root.querySelector('.st-stretches');
  stretches.replaceChildren();
  const scrub = root.querySelector('.st-scrub');
  const flags = root.querySelector('.st-flags');
  const key = root.querySelector('.st-key');
  const captions = root.querySelector('.st-captions');
  // Reserve numbers across all alternatives, including currently absent legs.
  const owners = [...new Set(data.legs.map(l => l.owner).filter(id => data.owners[id].kind !== 'none'))];
  const groups = [];
  for (const leg of p.legs) {
    if (leg.minutes <= 0) continue;
    const step = data.legs.find(l => l.id === leg.id);
    stretches.append(node('li', '', [tripTime(data.clock, leg.start).primary, step.label, ownerLabel(data, leg.owner)].join(' · ')));
    if (groups.at(-1)?.owner !== leg.owner) groups.push({ owner: leg.owner, legs: [] });
    groups.at(-1).legs.push(leg);
  }
  track.replaceChildren();

  flags.replaceChildren();
  for (const { owner, legs } of groups) {
    const label = ownerLabel(data, owner);
    const { kind } = data.owners[owner];
    const group = node('span', 'st-group');
    group.dataset.owner = kind;
    if (kind !== 'none') group.dataset.index = owners.indexOf(owner) + 1;
    group.title = label;
    group.setAttribute('role', 'img');
    group.setAttribute('aria-label', label);
    const duration = legs.at(-1).end - legs[0].start;
    group.style.width = percent(duration / max);
    for (const leg of legs) {
      const section = node('i');
      section.style.width = percent(leg.minutes / duration);
      group.append(section);
    }
    group.append(node('b', '', label));
    track.append(group);
  }
  scrub.onpointermove = event => {
    const rect = scrub.getBoundingClientRect();
    const time = (event.clientX - rect.left) / rect.width * max;
    const leg = p.legs.find(l => time >= l.start && time < l.end);
    scrub.title = leg ? ownerLabel(data, leg.owner) : '';
  };

  const flagsList = data.departures?.length ? data.departures : data.deadline ? [data.deadline] : [];
  for (const d of flagsList) {
    const flag = node('span', 'st-flag');
    flag.dataset.time = d.t;
    flag.classList.toggle('st-last', !!d.last || d.t === p.deadline);
    const { primary, offset } = tripTime(data.clock, d.t);
    const title = node('b', '', primary);
    const scheduled = data.map?.movers?.some(m => m.departures?.includes(d.t));
    if (scheduled && p.departures.some(dep => dep.state === 'yours' && dep.t === d.t)) {
      flag.classList.add('st-yours');
      title.append(node('span', 'sr-only', ' Your departure'));
    }
    // The same clock can be embedded in the label or supplied separately.
    const timed = primary !== offset;
    const labelText = timed ? (d.label ?? '').replace(primary, '').trim()
      .replace(/^,\s*|\s+at$/g, '').replace(/\s{2,}/g, ' ') : d.label;
    const label = [timed ? offset : d.clock, labelText].filter(Boolean).join(' · ');
    flag.append(title, node('span', '', label), node('small', 'sr-only'));
    flags.append(flag);
  }
  // A compact list avoids overlapping flags near the edges or close together.
  return () => {
    root.classList.remove('st-list');
    const width = track.clientWidth;
    key.replaceChildren();
    captions.replaceChildren();
    const numbers = new Set();
    let lastCaptionRight = 0;
    for (const group of track.children) {
      const gap = group.dataset.owner === 'none';
      const narrow = group.querySelector('b').offsetWidth + (gap ? 4 : 12) > group.clientWidth;
      group.classList.toggle('st-narrow', narrow);
      if (!narrow) continue;
      if (gap) {
        // Preserve linear time even for a one-minute gap at the very edge.
        const caption = node('span', '', group.title);
        captions.append(caption);
        const center = group.offsetLeft + group.offsetWidth / 2;
        const x = clamp(center - caption.offsetWidth / 2, width - caption.offsetWidth, lastCaptionRight);
        lastCaptionRight = x + caption.offsetWidth + 4;
        caption.style.left = x + 'px';
        caption.style.setProperty('--stem', (center - x) + 'px');
      } else if (!numbers.has(group.dataset.index)) {
        const entry = node('span', '', group.title);
        entry.dataset.owner = group.dataset.owner;
        entry.dataset.index = group.dataset.index;
        numbers.add(group.dataset.index);
        key.append(entry);
      }
    }
    let right = 0, flow = 0;
    let crowded = false;
    for (const flag of flags.children) {
      const center = Number(flag.dataset.time) / max * width;
      const half = flag.offsetWidth / 2;
      const x = clamp(center - half, width - 2 * half);
      if (x < right || flag.offsetWidth > width) crowded = true;
      flag.style.left = (x - flow) + 'px';
      flow += flag.offsetWidth;
      right = x + half * 2 + 5;
    }
    root.classList.toggle('st-list', crowded);
  };
}

export function mount(el, ctx, data) {
  const root = node('section', 'st-stage');
  root.innerHTML = `
    <h1 class="sr-only"></h1>
    <section class="st-rail" aria-label="Play the trip">
      <div class="st-clock">
        <button class="btn st-play" aria-label="Play" aria-keyshortcuts="Space" aria-describedby="st-play-hint">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
            <path d="M6 3v18l15-9z"/><path d="M5 4h5v16H5zM14 4h5v16h-5z"/>
          </svg>
        </button>
        <span id="st-play-hint" hidden>Press Space to play. The current stretch is described after the timeline.</span>
        <div><b></b><small></small></div>
      </div>
      <div class="st-timeline">
        <div class="st-flags"></div>
        <div class="st-track">
          <div class="st-segments"></div>
          <div class="st-needle"></div>
          <input type="range" class="st-scrub" min="0" step="any" aria-describedby="st-hint">
        </div>
        <div class="st-captions" aria-hidden="true"></div>
        <span id="st-hint" class="sr-only">Use Left or Right to move one minute. Hold Shift for five.</span>
        <ol id="st-stretches" class="sr-only st-stretches" aria-label="Stretches and owners"></ol>
        <div class="st-foot"><div class="st-key" aria-hidden="true"></div><p class="st-notes"></p></div>
      </div>
      <div class="st-dials"></div>
    </section>
    <div class="st-world">
      <div class="st-map"></div>
      <button class="chip st-follow" aria-pressed="true" hidden>Follow</button>
      <div class="st-legend" role="list" aria-label="On this stretch"></div>
    </div>
    <div class="st-beat" aria-hidden="true"></div>
    <aside class="card st-outcome" aria-label="Trip outcome">
      <div class="st-verdict" aria-live="polite" aria-atomic="true" data-read-result></div>
      <nav aria-label="Trip details"></nav>
    </aside>
    <article class="card st-panel" aria-label="Current stretch"></article>
    <div class="sr-only st-announcement" aria-live="polite" aria-atomic="true" data-read-step></div>
  `;
  el.replaceChildren(root);
  const $ = selector => root.querySelector(selector);
  const base = '#/trip/' + encodeURIComponent(data.id);
  const params = new URLSearchParams(location.hash.split('?')[1]);
  for (const source of [ctx?.query, ctx?.params]) {
    for (const [key, value] of new URLSearchParams(source)) params.set(key, value);
  }
  const values = initialValues(data, params, ctx?.standalone);
  const abort = new AbortController();
  const { signal } = abort;
  const panel = $('.st-panel'), play = $('.st-play'), scrub = $('.st-scrub');
  const beat = $('.st-beat');
  const timeline = $('.st-timeline'), verdict = $('.st-verdict');
  const clock = $('.st-clock b'), follow = $('.st-follow');
  let p, max, end, mapView, fitTrack, fitScene, frame, last, current;
  let gapLeg, hold, autoTimer, gapShown = false;
  let autoplay = params.get('go') === '1';
  let t = 0, departure, roll = 0;
  let playing = false, dragging = false;
  $('h1').textContent = data.title;
  let minute;
  scrub.setAttribute('aria-label', 'Minutes after ' + data.clock.zero);
  if (data.persona.fictional) $('.st-notes').append(node('span', '', 'The travelers are fictional.'));
  if (data.map?.crowd?.n) $('.st-notes').append(node('span', 'st-crowd-note', 'The crowd is an illustration.'));
  const textPlan = link(base + '/plan', 'Read this as text');
  const nav = $('nav');
  nav.append(textPlan, link(base, 'Back to the reading'));
  if (data.before?.length) {
    const before = node('button', 'st-disclose', 'Before you leave');
    nav.before(before);
    popover(root, before, beforeLeaving(data), suspend);
  }
  const outcome = $('.st-outcome');
  const checks = data.update && routeChecks(data, ctx, values, signal, pause, () => t);
  if (checks) {
    verdict.after(checks.panel);
    if (data.update.demo) verdict.before(node('b', 'pill is-alert', 'Demo scenario'));
  }
  const fitOutcome = fitPanel(outcome, [...outcome.children], pause, 'result');
  showChanges(verdict, ctx, data, fitOutcome);
  const main = data.dials.filter(d => d.main === true);
  const visible = (main.length ? main : data.dials).slice(0, 3);
  const inline = $('.st-dials'), more = node('div', 'st-dials');
  let comparison;
  const dials = data.dials.map(d => makeDial(d, values, editDial));
  function setDial(dial, value) {
    values[dial.id] = value;
    const i = data.dials.indexOf(dial);
    const row = makeDial(dial, values, editDial);
    dials[i].replaceWith(row);
    dials[i] = row;
  }
  function editDial(edited) {
    if (comparison && comparison.dial !== edited) setDial(comparison.dial, comparison.previous);
    comparison = null;
    replan();
  }
  const trigger = node('button', 'chip st-more', 'More guesses');
  $('.st-clock').append(trigger);
  popover(root, trigger, more, suspend, $('.st-rail'));
  let folded;
  function fitDials() {
    const desktop = root.clientWidth > 980;
    const fold = desktop && (root.clientWidth < 1180 ||
      document.documentElement.matches('.text-lg, .text-xl, .dyslexia-spacing'));
    if (fold === folded) return;
    folded = fold;
    root.classList.toggle('st-fold', fold);
    dials.forEach((row, i) => {
      const target = !fold && visible.includes(data.dials[i]) ? inline : more;
      target.append(row);
    });
    trigger.hidden = !more.childElementCount;
    trigger.textContent = 'More guesses (' + more.childElementCount + ')';
  }
  fitDials();

  function openSources(selected) {
    pause();
    const shell = document.getElementById('shell-sources');
    if (shell) return shell.click();
    const dialog = node('dialog', 'card st-sources');
    dialog.setAttribute('aria-label', 'Sources');
    const close = node('button', 'btn btn-quiet', 'Close');
    close.onclick = () => dialog.close();
    dialog.append(close, node('h2', '', 'Sources'));
    for (const source of data.sources) {
      const item = node('p');
      const title = /^https?:\/\//i.test(source.url) ? link(source.url, source.title) : node('b', '', source.title);
      if (source === selected) item.className = 'st-selected';
      item.append(title, node('small', '', source.publisher + ' · ' + readTime.format(new Date(source.read))));
      dialog.append(item);
    }
    root.append(dialog);
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  }

  function showLegend(leg) {
    const legend = $('.st-legend');
    legend.replaceChildren();
    if (!leg) return;
    for (const kind of new Set(marksFor(leg).map(m => m.kind))) {
      const entry = node('span');
      entry.setAttribute('role', 'listitem');
      entry.append(markIcon(kind), marks[kind][0]);
      legend.append(entry);
    }
  }

  function showScene(legId) {
    const finished = t >= end;
    const key = finished ? p.verdict : legId;
    if (current === key) return;
    const enteringEnd = finished && !panel.classList.contains('st-end');
    current = key;
    const leg = data.legs.find(l => l.id === legId);
    root.classList.toggle('st-finished', finished);
    panel.classList.toggle('st-end', finished);
    panel.classList.toggle('st-success', finished && p.verdict.state !== 'miss');
    panel.setAttribute('aria-label', finished ? 'Trip outcome' : 'Current stretch');
    showLegend(finished ? null : leg);
    panel.dataset.owner = finished ? '' : data.owners[leg.owner].kind;
    if (finished) {
      const { state, k, n, s } = p.verdict;
      const miss = state === 'miss';
      const replay = node('button', 'btn btn-quiet', 'Play again');
      replay.onclick = () => { play.focus(); start(); };
      const content = node('div', 'st-content');
      const actions = node('div', 'st-actions');
      actions.append(link(planLink(data, 'card'), 'Get the card', 'btn'), replay);
      const links = node('div', 'st-end-links');
      links.append(actions);
      const title = miss ? k : data.card?.closing || k;
      const heading = node('h2', '', title);
      heading.tabIndex = -1;
      const sentence = miss ? s : s.match(/^.*?[.?!](?=\s|$)/)?.[0] ?? s;
      content.append(heading, node('strong', '', title === k ? n : [k, n].join(' · ')));
      const detail = node('p', '', sentence);
      content.append(detail);
      if (checks) {
        const prefix = data.update.demo ? 'Demo · ' : '';
        content.append(node('p', 'st-route-note', prefix + routeComparison(data, values, p).hint));
        const review = node('button', 'chip', 'Review changes');
        review.onclick = () => {
          seek(0);
          checks.panel.querySelector('select').focus();
        };
        actions.append(review);
      }
      const guess = miss ? comparison : decidingGuess(data, values);
      let condition;
      if (guess) {
        const { dial } = guess;
        const previous = values[dial.id];
        const target = miss ? guess.previous : guess.worst;
        const label = guessLabel(dial, target);
        condition = guessSentence(data, dial, previous, miss);
        const assumption = node('p', 'st-condition', condition);
        if (miss) detail.before(assumption);
        else content.append(assumption);
        const toggle = node('button', 'chip st-what-if', miss ? 'Back to ' + label : 'What if it takes ' + label + '?');
        toggle.onclick = () => {
          comparison = miss ? null : { dial, previous };
          setDial(dial, target);
          replan(true);
          panel.querySelector('.st-what-if').focus({ preventScroll: true });
          panel.querySelector('.st-ending').scrollTop = 0;
        };
        links.append(toggle);
      }
      if (!miss) links.append(link('#/closing?trip=' + encodeURIComponent(data.id), 'The last word'));
      content.append(links);
      const art = 'art/' + encodeURIComponent(data.id) + (miss ? '/gap.jpg' : '/arrive.jpg');
      const children = [picture(data.persona, art, 'st-finale')];
      if (!miss) children.push(picture(data.persona, data.persona.portrait, 'avatar'));
      children.push(content);
      $('.st-announcement').textContent = spoken([title === k ? '' : title, ...spokenVerdict(k, n),
        miss && condition, sentence, !miss && condition]);
      // Optional, untimed onward paths stay available without advancing the clock.
      for (const step of p.legs.filter(l => !miss && l.preview)) {
        const preview = data.legs.find(l => l.id === step.id);
        const details = node('details', 'st-preview');
        details.append(node('summary', '', preview.label), ...sceneContent(data, preview, openSources, p.legs));
        details.ontoggle = () => {
          if (!details.isConnected || (!details.open && panel.querySelector('details[open]'))) return;
          if (details.open) {
            for (const other of panel.querySelectorAll('details')) if (other !== details) other.open = false;
          }
          fitScene();
          if (details.open) details.querySelector('summary').scrollIntoView({ block: 'start' });
          showLegend(details.open ? preview : null);
          mapView?.preview(details.open ? preview : null);
        };
        children.push(details);
      }
      fitScene = fitPanel(panel, children, pause, 'ending');
      // Let the shell finish its initial focus, including on direct ending URLs.
      if (enteringEnd && !dragging) requestAnimationFrame(() => {
        if (heading.isConnected && !dragging) heading.focus({ preventScroll: true });
      });
    } else {
      fitScene = fitPanel(panel, sceneContent(data, leg, openSources, p.legs), pause, 'evidence');
      const title = panel.querySelector('h2').textContent;
      $('.st-announcement').textContent = title;
      if (outcome.dataset.state !== p.verdict.state) renderResult(verdict, p.verdict);
      fitOutcome();
    }
    fitScene();
  }

  function updateClock(force) {
    if (!force && minute === Math.floor(t)) return;
    minute = Math.floor(t);
    const { primary, secondary } = tripTime(data.clock, t);
    clock.textContent = primary;
    $('.st-clock small').textContent = secondary;
    if (force || !playing) scrub.setAttribute('aria-valuetext', primary + ' ' + secondary);
  }

  function draw() {
    const w = whereAt(data, p, t);
    const previous = current;
    showScene(w.legId);
    updateClock(current !== previous);
    scrub.value = t;
    $('.st-needle').style.left = percent(t / max);
    for (const flag of $('.st-flags').children) {
      const gone = t > +flag.dataset.time;
      if (gone !== flag.classList.contains('st-gone')) {
        flag.classList.toggle('st-gone', gone);
        flag.lastChild.textContent = gone ? 'Time passed' : '';
      }
    }
    mapView?.draw(roll ? whereAt(data, p, t + roll) : w, t + roll, playing, t >= end, hold);
  }

  function replan(comparing = false) {
    const first = !p;
    if (!first) {
      cancelAutoplay();
      clearHold();
    }
    p = plan(data, values);
    checks?.render(p);
    gapLeg = playbackGap(data, p.legs);
    // A long estimate may extend past the original clock. Keep the playhead
    // where it is even if a later edit shortens the trip again.
    max = Math.max(data.clock.max, p.legs.at(-1).end, comparing ? 0 : t);
    roll = 0;
    departure = p.departures.find(d => d.state === 'yours');
    const hasRide = departure && data.map?.movers?.some(m => m.departures?.includes(departure.t));
    if (!hasRide) departure = null;
    end = departure?.t ?? p.legs.at(-1).end;
    max = Math.max(end, max);
    if (first) t = clamp(Number(params.get('t')) || 0, max);
    if (comparing) t = end;
    if (t >= end) pause();
    else setPlaying(playing);
    scrub.max = max;
    fitTrack = layoutTrack(timeline, data, p, max);
    fitTrack();
    // Only the ending announces a comparison. Refresh the side result on replay.
    if (!comparing) renderResult(verdict, p.verdict);
    fitOutcome();
    textPlan.href = planLink(data, 'plan', values);
    mapView?.route(p);
    draw();
  }

  function setPlaying(on) {
    playing = on;
    play.classList.toggle('st-playing', on && hold == null);
    play.setAttribute('aria-label', hold != null ? 'Continue' : on ? 'Pause' : t >= end ? 'Play again' : 'Play');
    if (on || t >= end) play.removeAttribute('aria-describedby');
    else play.setAttribute('aria-describedby', 'st-play-hint');
  }
  function cancelAutoplay() {
    autoplay = false;
    clearTimeout(autoTimer);
  }
  function beginHold(elapsed = 0) {
    gapShown = true;
    hold = elapsed;
    const leg = data.legs.find(l => l.id === gapLeg.id);
    beat.append(node('strong', '', leg.scene.title || leg.label));
    root.classList.add('st-holding');
    setPlaying(true);
    if (current === gapLeg.id) fitScene();
  }
  function clearHold() {
    if (hold == null) return;
    hold = null;
    beat.replaceChildren();
    root.classList.remove('st-holding');
    fitScene();
    setPlaying(playing);
  }
  function pause() {
    cancelAutoplay();
    cancelAnimationFrame(frame);
    const settling = hold != null;
    clearHold();
    // The ending scene refreshes the value in draw().
    if (playing && t < end) updateClock(true);
    setPlaying(false);
    mapView?.paused(settling);
  }
  function suspend() {
    const running = playing;
    const elapsed = hold;
    const wasFinished = t >= end;
    pause();
    return () => {
      if (signal.aborted) return;
      // A changed guess may have moved the ending behind the playhead.
      if (!wasFinished && t >= end) panel.querySelector('h2').focus({ preventScroll: true });
      else if (running && t < end) start(elapsed);
    };
  }
  function tick(now) {
    const dt = clamp((now - last) / 1000, 1);
    last = now;
    if (hold != null) {
      hold += dt;
      if (hold >= gapSeconds || !fullMotion()) {
        clearHold();
        draw();
      } else mapView?.count(hold);
      frame = requestAnimationFrame(tick);
      return;
    }
    const stopAtGap = gapLeg && t < gapLeg.start && gapLeg.start < end && fullMotion();
    t = advancePlayback(data, p, t, dt, stopAtGap ? gapLeg.start : end);
    if (stopAtGap && t === gapLeg.start) beginHold();
    if (t >= end) {
      pause();
      // The card appears at departure. Let the boarded vehicle pull away
      // behind it without adding fictitious minutes to the journey clock.
      if (departure) frame = requestAnimationFrame(pullAway);
    } else frame = requestAnimationFrame(tick);
    draw();
  }
  function pullAway(now) {
    roll = Math.min(1, roll + clamp((now - last) / 1000, 1) / 3.6);
    last = now;
    draw();
    if (roll < 1) frame = requestAnimationFrame(pullAway);
  }
  function start(resumeHold) {
    cancelAutoplay();
    cancelAnimationFrame(frame);
    roll = 0;
    if (t >= end) {
      t = 0;
      gapShown = false;
      if (comparison) editDial();
    }
    if ((!gapShown || resumeHold != null) && t === gapLeg?.start && fullMotion()) beginHold(resumeHold ?? 0);
    else setPlaying(true);
    draw();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function seek(value) {
    roll = 0;
    t = clamp(value, max);
    gapShown = t > gapLeg?.start;
    pause();
    draw();
  }
  play.onclick = () => {
    if (hold != null) {
      clearHold();
      last = performance.now();
      draw();
    } else if (playing) pause();
    else start();
  };
  scrub.onpointerdown = () => { dragging = true; pause(); };
  for (const event of ['pointerup', 'pointercancel']) {
    document.addEventListener(event, () => { dragging = false; }, { signal, capture: true });
  }
  scrub.oninput = () => seek(scrub.valueAsNumber);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.target !== scrub && event.target !== play && event.target.closest('button,a,input,textarea,select,dialog,summary,[contenteditable],.maplibregl-canvas')) return;
    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) play.click();
    } else if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      seek(t + (event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 5 : 1));
    }
  }, { signal });
  root.addEventListener('focusin', e => {
    if (e.target.closest('.st-panel, .st-before') && !e.target.matches('.st-end h2')) pause();
  }, { signal });
  document.addEventListener('click', e => {
    if (e.target.closest('#shell-sources, #shell-comfort')) pause();
  }, { signal });
  replan();
  function layout() {
    if (signal.aborted) return;
    fitDials();
    fitTrack();
    fitScene?.();
    fitOutcome();
    mapView?.resize();
  }
  const resize = new ResizeObserver(layout);
  resize.observe(root);
  document.fonts.ready.then(layout);
  resize.observe($('.st-world'));
  document.addEventListener('comfortchange', () => {
    if (!fullMotion()) clearHold();
    layout();
    mapView?.comfort();
    draw();
  }, { signal });
  async function loadMap() {
    if (signal.aborted) return;
    const view = { ...data.place.view, interactive: true };
    if (data.place.far) view.center = whereAt(data, p, t).position;
    if (document.documentElement.classList.contains('map-plain')) view.pitch = 0;
    const map = await mapHelpers.createMap($('.st-map'), view);
    if (signal.aborted) return map.remove();
    signal.addEventListener('abort', () => map.remove(), { once: true });
    const canvas = map.getCanvas();
    canvas.setAttribute('aria-label', 'Map of the trip: ' + data.summary + '. The same plan is under "Read this as text".');
    canvas.setAttribute('aria-describedby', 'st-stretches');
    mapView = buildMap(root, map, data, mapHelpers, signal);
    follow.hidden = false;
    follow.onclick = () => mapView.follow(follow.getAttribute('aria-pressed') !== 'true');
    mapView.route(p);
    draw();
  }
  loadMap().catch(error => {
    if (signal.aborted) return;
    console.warn('Trip map unavailable', error);
    root.classList.add('st-offline');
    $('.st-world').prepend(picture(data.persona, data.persona.hero, 'st-backdrop'));
    $('.st-notes').append(node('span', '', 'The map is unavailable.'));
  }).then(() => {
    // Wait for the first mapped frame (or the offline fallback). A manual
    // play, seek, edit, dialog or navigation always wins over the timer.
    if (!autoplay || signal.aborted || t >= end) return;
    frame = requestAnimationFrame(() => {
      if (autoplay) autoTimer = setTimeout(start, 500);
    });
  });
  return () => {
    pause();
    resize.disconnect();
    abort.abort();
    for (const dialog of root.querySelectorAll('dialog[open]')) dialog.close();
    root.remove();
  };
}

// Stable positions let the crowd run backwards when the clock is scrubbed.
function crowdAtTime(crowd, { measure, at, point }) {
  if (!crowd?.paths?.length) return () => [];
  const paths = crowd.paths.map(path => measure(path));
  let seed = 701;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const people = Array.from({ length: crowd.n }, () => ({
    path: paths[Math.floor(random() * paths.length)],
    start: 24 * random() ** 1.7,
    speed: 52 + 30 * random(),
    dx: (random() - 0.5) * 0.00009, dy: (random() - 0.5) * 0.00006,
  }));
  return t => {
    const dots = [];
    for (const person of people) {
      const d = (t - person.start) * person.speed;
      if (d <= 0 || d >= person.path.len) continue;
      const [x, y] = at(person.path, d);
      dots.push(point([x + person.dx, y + person.dy]));
    }
    return dots;
  };
}

const marks = {
  lowered: ['Lowered curb', 'M3 6h5l8 11h5'],
  flush: ['Flush curb', 'M3 12h18M6 16h12'],
  raised: ['Raised curb', 'M3 17h9V7h9'],
  unknown: ['Unknown curb', 'M8 8a4 4 0 1 1 6 3.5Q12 13 12 15M12 19v.1'],
  crossing: ['Crossing', 'M5 6v12M10 6v12M15 6v12M20 6v12'],
  'crossing-no-sound': ['Crossing without sound', 'M4 10h4l5-4v12l-5-4H4zM16 10l5 5m0-5-5 5'],
  lift: ['Lift', 'M7 19V5L3 9m4-4 4 4m6-4v14l-4-4m4 4 4-4'],
  steps: ['Steps', 'M3 19h6v-5h5V9h5V4'],
};

function marksFor(leg) {
  const result = [];
  for (const [items, fallback] of [[leg.kerbs, 'unknown'], [leg.crossings, 'crossing'], [leg.lifts, 'lift'], [leg.steps, 'steps']]) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      const p = item.p ?? item;
      // Some supporting OSM lists contain only node or way IDs.
      if (!Array.isArray(p) || !p.every(Number.isFinite)) continue;
      const kind = Object.hasOwn(marks, item.kind) ? item.kind : fallback;
      if (!result.some(m => String(m.p) === String(p) && m.kind.startsWith(kind))) result.push({ p, kind });
    }
  }
  return result;
}

function markIcon(kind) {
  const icon = node('i', 'st-mark');
  icon.dataset.kind = kind;
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + marks[kind][1] + '"/></svg>';
  return icon;
}

// Work in meters along the camera's horizontal and vertical axes. At a
// pitch, the near edge of a leg needs more room than the far edge.
function framing(points, bearing, pitch, width, height, canvasHeight) {
  const [lng, lat] = points[0];
  const rad = Math.PI / 180, cos = Math.cos(bearing * rad), sin = Math.sin(bearing * rad);
  const lonScale = Math.cos(lat * rad);
  const projected = points.map(([x, y]) => {
    const east = (x - lng) * lonScale * 111320, north = (y - lat) * 111320;
    return [east * cos - north * sin, north * cos + east * sin];
  });
  const mid = axis => {
    const values = projected.map(p => p[axis]);
    return (Math.min(...values) + Math.max(...values)) / 2;
  };
  const cx = mid(0), cy = mid(1);
  const center = [lng + (cx * cos + cy * sin) / (111320 * lonScale), lat + (cy * cos - cx * sin) / 111320];
  let metersPerPixel = 0;
  for (const [x, y] of projected) {
    const near = (cy - y) * Math.sin(pitch * rad) / (canvasHeight * 1.5);
    metersPerPixel = Math.max(metersPerPixel, 2 * Math.abs(x - cx) / width + near,
      2 * Math.abs(y - cy) * Math.cos(pitch * rad) / height + near);
  }
  const zoom = Math.min(18.35, Math.log2(40075017 * lonScale / (512 * metersPerPixel)));
  return { center, zoom, pitch, bearing };
}

function buildMap(root, map, data, helpers, signal) {
  const { measure, at, slice, FC, point, line, ownerColor, W, addPerson } = helpers;
  const { zones = [], alerts = [], movers = [], crowd } = data.map ?? {};
  const container = map.getContainer();
  const followButton = root.querySelector('.st-follow');
  const classes = document.documentElement.classList;
  const white = getComputedStyle(root).getPropertyValue('--white').trim();
  const kind = id => data.owners[id]?.kind ?? id;
  const round = { 'line-cap': 'round', 'line-join': 'round' };
  const source = (id, features = []) => map.addSource(id, { type: 'geojson', data: FC(features) });
  const update = (id, features) => map.getSource(id).setData(FC(features));
  const layer = (id, type, source, paint, extra, before) =>
    map.addLayer({ id, type, source, paint, ...extra }, before);
  const color = () => ['match', ['get', 'kind'], 'host', ownerColor('host'),
    'transit', ownerColor('transit'), 'city', ownerColor('city'), 'none', ownerColor('none'), W.cocoa];
  const unowned = ['==', ['get', 'kind'], 'none'];
  const soft = { host: W.leafSoft, transit: W.skySoft, city: W.plumSoft, none: W.sunSoft };

  const areas = zones.map(z => ({
    type: 'Feature', properties: { kind: kind(z.owner) },
    geometry: { type: 'Polygon', coordinates: [String(z.polygon[0]) === String(z.polygon.at(-1))
      ? z.polygon : [...z.polygon, z.polygon[0]]] },
  }));
  source('st-zones', areas);
  // MapLibre's 'within' supports points and lines only. Zero distance
  // also catches building footprints that intersect the zone boundary.
  if (areas.length && map.getLayer('building-3d')) {
    const original = map.getPaintProperty('building-3d', 'fill-extrusion-color') ?? W.sand;
    const tint = ['case'];
    for (const { geometry, properties } of areas) {
      tint.push(['==', ['distance', geometry], 0],
        ['interpolate', ['linear'], 0.56, 0, original, 1, soft[properties.kind] ?? W.sand]);
    }
    map.setPaintProperty('building-3d', 'fill-extrusion-color', [...tint, original]);
    if (data.id === 'airport') {
      // The four tile fragments of the garage overlap here. Keep its
      // circular ramps at ground level without flattening the terminal.
      const garage = ['==', ['distance', point([-122.2998, 47.443]).geometry], 0];
      const height = map.getPaintProperty('building-3d', 'fill-extrusion-height');
      map.setPaintProperty('building-3d', 'fill-extrusion-height', ['case', garage, 0, height]);
    }
  }
  layer('st-tint', 'fill', 'st-zones', {
    'fill-color': ['match', ['get', 'kind'], ...Object.entries(soft).flat(), W.sand], 'fill-opacity': 0.42 },
    {}, map.getLayer('building-3d') ? 'building-3d' : undefined);
  layer('st-edge', 'line', 'st-zones', { 'line-color': color(), 'line-width': 3 });
  source('st-crowd');
  layer('st-dots', 'circle', 'st-crowd', {
    'circle-radius': ['interpolate', ['linear'], ['zoom'], 15, 2, 18, 4],
    'circle-color': W.cream, 'circle-stroke-color': W.cocoaSoft, 'circle-stroke-width': 1.2,
  });
  source('st-paths');
  layer('st-glow', 'line', 'st-paths', {
    'line-width': 31, 'line-blur': 16, 'line-color': W.sun, 'line-opacity': 0.75,
  }, { layout: round, filter: unowned });
  layer('st-casing', 'line', 'st-paths', {
    'line-width': 13, 'line-color': ['case', unowned, W.cocoa, white],
  }, { layout: round });
  layer('st-legs', 'line', 'st-paths', { 'line-width': 7, 'line-color': color() },
    { layout: round, filter: ['!', unowned] });
  layer('st-gap', 'line', 'st-paths', {
    'line-width': 8, 'line-color': W.sun, 'line-dasharray': [3, 3],
    'line-dasharray-transition': { duration: 0 },
  }, { filter: unowned });
  const pins = data.sources.flatMap(s => s.pin ? [s.pin] : []);
  source('st-places', [...pins, ...alerts].map(pin => point(pin.at, { kind: kind(pin.owner ?? 'none') })));
  layer('st-pin', 'circle', 'st-places', {
    'circle-color': color(), 'circle-radius': 7, 'circle-stroke-width': 3,
    'circle-stroke-color': ['case', unowned, W.cocoa, white],
  });
  const traveler = addPerson(map, {
    at: data.place.center, img: data.persona.portrait, label: data.persona.who, hero: true,
  });
  const marker = traveler.getElement();
  const name = marker.querySelector('.pill');
  const labels = [];
  function tag(pos, title, sub, owner, extra = '') {
    const el = node('div', 'st-tag ' + extra, title);
    if (sub) el.append(node('small', '', sub));
    el.dataset.owner = kind(owner);
    container.append(el);
    const item = { el, pos };
    labels.push(item);
    return item;
  }
  const vehicles = movers.map(m => {
    const leg = rideLeg(data, m);
    const owner = m.owner ?? leg?.owner ?? 'transit';
    const body = node('div', 'st-vehicle');
    body.dataset.owner = kind(owner);
    body.dataset.kind = m.kind;
    body.setAttribute('aria-hidden', 'true');
    const count = { train: 3, tram: 2, monorail: 3 }[m.kind] ?? 1;
    for (let i = 0; i < count; i++) body.append(node('i'));
    container.append(body);
    return { ...m, body, leg, route: measure(m.path), badge: tag(null, '', '', owner, 'st-badge') };
  });
  for (const alert of alerts) tag(alert.at, alert.label, alert.sub, 'none');
  for (const z of zones) if (z.tagAt) tag(z.tagAt, z.label, z.sub ?? ownerLabel(data, z.owner), z.owner);
  for (const pin of pins) {
    if (!alerts.some(a => a.label === pin.label && String(a.at) === String(pin.at))) {
      tag(pin.at, pin.label, pin.sub, pin.owner);
    }
  }

  let left = 0, right = 0, state, following = true, plain, timer, lastCrowd;
  let active, journey, playing, finished, previewLeg, time, lastCamera = '', nextUpdate = 0;
  let symbols = [], symbolLeg;
  const outcome = root.querySelector('.st-outcome');
  const panel = root.querySelector('.st-panel');
  const beat = root.querySelector('.st-beat');
  const counter = node('span', 'st-distance');
  counter.setAttribute('aria-hidden', 'true');
  counter.hidden = true;
  container.append(counter);
  let counting, meters, beatTime;
  function count(seconds) {
    if (!counting) return;
    beatTime = seconds;
    // Give the camera a moment to settle and leave the final number up.
    const progress = clamp((seconds - .5) / (gapSeconds - .9), 1);
    const label = Math.round(progress * meters) + ' m';
    if (counter.textContent !== label) counter.textContent = label;
    const pt = map.project(at(counting, progress * counting.len));
    counter.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px) translate(-50%,-100%)';
  }
  const legend = root.querySelector('.st-legend');
  function showMarks(leg) {
    if (symbolLeg === leg) return;
    symbolLeg = leg;
    for (const item of symbols) item.icon.remove();
    symbols = marksFor(leg).map(({ p, kind }) => {
      const icon = markIcon(kind);
      container.append(icon);
      return { p, icon };
    });
  }

  // Use screen-sized vehicles and marks so they remain legible at every
  // zoom. Project two nearby points for the heading, including perspective.
  function placeLabels() {
    if (!state) return;
    if (counting) {
      count(beatTime);
      return;
    }
    const width = container.clientWidth, height = container.clientHeight;
    const { x, y } = map.project(state.position);
    const half = marker.offsetWidth / 2 + 6;
    // In a shallow map the traveler's name can reach the Follow button.
    // Shift it to the roomier side only while the centered button overlaps.
    const chipWidth = followButton.offsetWidth;
    const nameTop = y - marker.offsetHeight;
    const overlap = left && nameTop < followButton.offsetTop + followButton.offsetHeight + 6 && y > 0 &&
      Math.abs(x - width / 2) < half + chipWidth / 2;
    const chipX = overlap ? (x - left > width - right - x
      ? left + chipWidth / 2 : width - right - chipWidth / 2) : null;
    followButton.style.left = overlap ? chipX + 'px' : '';
    // A particularly wide name may need the chip beside the avatar.
    const drop = overlap && Math.abs(x - chipX) < half + chipWidth / 2
      ? Math.max(0, nameTop + name.offsetHeight + 6 - followButton.offsetTop) : 0;
    followButton.style.translate = drop ? '0 ' + drop + 'px' : '';
    const chipLeft = followButton.offsetLeft;
    const bottom = height - (legend.childElementCount ? legend.offsetHeight + 32 : 26);
    const taken = [[x - half, y - marker.offsetHeight - 6, x + half, y + 12],
      [0, 0, left, height], [width - right, 0, width, outcome.offsetHeight + 36],
      [chipLeft - chipWidth / 2, 0, chipLeft + chipWidth, followButton.offsetHeight + 28 + drop]];
    for (const { p, icon } of symbols) {
      const pt = map.project(p);
      icon.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px) translate(-50%,-50%)';
      taken.push([pt.x - 12, pt.y - 12, pt.x + 12, pt.y + 12]);
    }
    for (const { badge, body, distance, route } of vehicles) {
      if (!badge.pos) continue;
      const pt = map.project(badge.pos);
      const a = map.project(at(route, distance - 6)), b = map.project(at(route, distance + 6));
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      body.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px) translate(-50%,-50%) rotate(' + angle + 'rad)';
      const w = body.offsetWidth / 2, h = body.offsetHeight / 2;
      const dx = w * Math.abs(Math.cos(angle)) + h, dy = w * Math.abs(Math.sin(angle)) + h;
      taken.push([pt.x - dx, pt.y - dy, pt.x + dx, pt.y + dy]);
    }
    for (const { pos, el } of labels) {
      let visible = false;
      if (pos) {
        const pt = map.project(pos);
        const w = el.offsetWidth, h = el.offsetHeight;
        const gap = el.classList.contains('st-badge') ? 64 : 16;
        const sides = pt.x < x ? [-w - gap, gap] : [gap, -w - gap];
        for (const [dx, dy] of [[sides[0], -h / 2], [-w / 2, -h - gap], [-w / 2, gap], [sides[1], -h / 2]]) {
          const a = Math.round(pt.x + dx), b = Math.round(pt.y + dy);
          if (a < 8 || a + w > width - 8 || b < 8 || b + h > bottom) continue;
          if (taken.some(([l, t, r, d]) => a < r + 6 && a + w > l - 6 && b < d + 6 && b + h > t - 6)) continue;
          taken.push([a, b, a + w, b + h]);
          el.style.transform = 'translate(' + a + 'px,' + b + 'px)';
          visible = true;
          break;
        }
      }
      el.style.visibility = visible ? 'visible' : 'hidden';
    }
  }
  map.on('move', placeLabels);

  const crowdAt = crowdAtTime(crowd, helpers);
  function drawVehicles(t) {
    for (const m of vehicles) {
      const { badge, body, route, timing } = m;
      const scheduled = m.departures?.length;
      const departure = m.departures?.find(d => moverOffset(t - d) < route.len);
      const stop = data.departures?.find(d => d.t === departure);
      const yours = scheduled ? journey.departures.some(d => d.t === departure && d.state === 'yours') : !!timing;
      // A later sailing waiting at the same stop isn't the missed ride.
      const missed = finished && journey.verdict.state === 'miss';
      const visible = !missed && (scheduled ? departure != null : !timing || t <= timing.end);
      body.hidden = !visible;
      if (!visible) {
        badge.pos = null;
        continue;
      }
      m.distance = scheduled ? moverOffset(t - departure) : timing ? rideProgress(timing, t) * route.len : 0;
      badge.pos = at(route, m.distance);
      const label = stop?.clock ?? stop?.label ?? m.label ?? m.kind;
      if (badge.el.textContent !== label) badge.el.textContent = label;
      badge.el.classList.toggle('st-own', yours);
      body.classList.toggle('st-own', yours);
    }
  }

  function route(p) {
    journey = p;
    active = p.legs.map(l => data.legs.find(item => item.id === l.id));
    for (const m of vehicles) m.timing = p.legs.find(l => l.id === m.leg?.id);
    update('st-paths', active.filter(l => l.path).map(l => line(l.path, { kind: kind(l.owner) })));
    previewLeg = null;
    lastCamera = '';
  }

  function framePath(leg, opening, holding) {
    if (previewLeg) return previewLeg.path;
    if (holding) return leg.path ?? [leg.at];
    if (opening) {
      // Untimed onward previews may be in a different part of the city.
      return active.flatMap((step, i) => journey.legs[i].preview ? [] : step.path ?? [step.at]);
    }
    const boarded = journey.departures.find(d => d.state === 'yours');
    if (finished) {
      const leaving = vehicles.find(m => m.departures?.includes(boarded?.t));
      if (leaving) return [state.position, ...slice(leaving.route, 0, moverOffset(1))];
    }
    const vehicle = vehicles.find(m => m.timing?.id === leg.id ||
      (state.riding && m.departures?.includes(boarded?.t)));
    if (state.riding && vehicle) {
      // Use a moving window on long rides. Include enough track to let
      // the camera glide ahead of a fast vehicle on a throttled screen.
      const { route, timing } = vehicle;
      // After a departure clears the map, the same vehicle element may
      // already represent the next one waiting back at the stop.
      const distance = timing ? vehicle.distance : Math.min(route.len, moverOffset(time - boarded.t));
      const span = timing ? Math.max(160, route.len * playbackRate(data, leg) * 1.4 / timing.minutes) : 220;
      return [state.position, ...slice(route, distance - span, distance + span)];
    }
    const points = leg.path ? [...leg.path] : [leg.at];
    let remaining = 80;
    for (const next of active.slice(active.indexOf(leg) + 1)) {
      if (!next.path || next.minutes.fixed === 0) continue;
      const path = measure(next.path);
      points.push(...slice(path, 0, remaining));
      remaining -= path.len;
      if (remaining <= 0) break;
    }
    // The start of the departure track may be offset from the stop pin.
    for (const m of vehicles) {
      if (remaining <= 0 || !m.departures?.length) continue;
      if (measure([points.at(-1), m.path[0]]).len < 80) points.push(...slice(m.route, 0, remaining));
    }
    return points;
  }

  function camera(force = false) {
    if (!following || !state || !container.clientHeight) return;
    const leg = previewLeg ?? active.find(l => l.id === state.legId);
    const holding = !!beat.childElementCount;
    const calm = classes.contains('motion-calm');
    const opening = !finished && !holding && (calm || leg.id === journey.legs.find(l => l.minutes > 0)?.id);
    const key = opening ? 'overview' : [leg.id, state.riding && !finished, finished, holding].join('/');
    const tracking = state.riding && !previewLeg && !finished && !calm;
    const now = performance.now();
    if (!force && key === lastCamera && (!tracking || (playing && now < nextUpdate))) return;
    const glide = tracking && lastCamera && !force && (key === lastCamera || playing);
    nextUpdate = now + 100;
    lastCamera = key;
    const h = container.clientHeight, w = container.clientWidth;
    const wide = getComputedStyle(root).display === 'grid' && w > 980;
    // At the ending leave a window alongside the centered card for the
    // departing vehicle. The verdict no longer occupies the right edge.
    left = wide ? panel.offsetWidth + panel.offsetLeft + 10 : 0;
    right = wide && !finished ? w - outcome.offsetLeft + 10 : 0;
    const margin = Math.min(Math.max(48, marker.offsetWidth / 2 + 10), (w - left - right) * .3);
    const padding = {
      left: left + margin, right: right + margin,
      top: Math.min(marker.offsetHeight + followButton.offsetHeight + 46, h * .48),
      bottom: Math.min(legend.offsetHeight + 64, h * .29),
    };
    if (holding) {
      // Keep both endpoints and the moving distance below the actual
      // wrapped title, including at the larger comfort sizes.
      const titleBottom = beat.getBoundingClientRect().bottom - container.getBoundingClientRect().top;
      padding.top = Math.max(0, Math.min(titleBottom + counter.offsetHeight + 20, h - padding.bottom - 40));
    }
    const gap = kind(leg.owner) === 'none';
    const pitch = plain ? 0 : holding ? 16 : opening || gap ? 36 : clamp(data.place.view.pitch, 56, 48);
    const points = framePath(leg, opening, holding);
    const bearing = data.place.view.bearing;
    const view = framing(points, bearing, pitch,
      Math.max(40, w - padding.left - padding.right), Math.max(40, h - padding.top - padding.bottom), h);
    if (opening) view.zoom = Math.min(16.1, view.zoom - .14);
    else if (holding) view.zoom = Math.min(16.55, view.zoom - .12);
    else view.zoom = Math.min(gap ? 16.9 : 17.55, view.zoom);
    if (finished && journey.verdict.state !== 'miss' && !previewLeg) view.zoom -= 0.72;
    map.easeTo({ ...view, padding, duration: calm ? 0 : holding ? 750 : glide ? 190 : 1200, essential: true,
      easeId: 'stage', ...(glide ? { easing: x => x } : {}) });
  }

  function follow(on) {
    following = on;
    followButton.setAttribute('aria-pressed', on);
    if (on) camera(true);
    else map.stop();
  }
  for (const event of ['dragstart', 'rotatestart', 'pitchstart', 'zoomstart']) {
    map.on(event, e => { if (following && e.originalEvent) follow(false); });
  }
  map.scrollZoom.disable();

  function resize() {
    if (!container.clientHeight) return;
    map.resize();
    camera(true);
    placeLabels();
  }

  function comfort() {
    plain = classes.contains('map-plain');
    if (map.getLayer('building-3d')) map.setLayoutProperty('building-3d', 'visibility', plain ? 'none' : 'visible');
    map.setLayoutProperty('st-dots', 'visibility', plain ? 'none' : 'visible');
    for (const [id, property] of [['st-edge', 'line-color'], ['st-legs', 'line-color'], ['st-pin', 'circle-color']]) {
      map.setPaintProperty(id, property, color());
    }
    clearInterval(timer);
    map.setPaintProperty('st-gap', 'line-dasharray', [3, 3]);
    if (!plain && classes.contains('motion-full')) {
      let direction = 1;
      const gap = data.legs.some(l => kind(l.owner) === 'none');
      timer = setInterval(() => {
        if (gap) {
          const d = Math.floor(performance.now() / 90) % 12 / 2;
          map.setPaintProperty('st-gap', 'line-dasharray', d <= 3 ? [d, 3, 3 - d] : [0, d - 3, 3, 6 - d]);
        }
        if (following && !playing && !finished && !map.isMoving() && !document.hidden) {
          map.easeTo({ bearing: data.place.view.bearing + 3 * direction, duration: 16000, essential: true });
          direction *= -1;
        }
      }, 90);
    }
    resize();
  }
  signal.addEventListener('abort', () => clearInterval(timer), { once: true });
  comfort();
  function draw(w, t, running, done, elapsed) {
    if (running && !playing && !classes.contains('motion-calm')) lastCamera = '';
    playing = running;
    finished = done;
    time = t;
    if (!finished) previewLeg = null;
    state = w;
    const leg = previewLeg ?? active.find(l => l.id === w.legId);
    showMarks(leg);
    counting = elapsed != null && leg.path ? measure(leg.path) : null;
    counter.hidden = !counting;
    if (counting) {
      // Use the published rounding only when it matches this path. A
      // different transfer or an alternate route can be much shorter.
      const distances = [...(leg.scene.facts ?? []), data.gap].map(f =>
        Number(/^(?:About )?(\d+) m$/i.exec(f?.n)?.[1]));
      meters = distances.find(n => Math.abs(n - counting.len) <= counting.len * .01) ?? Math.round(counting.len);
      count(elapsed);
    }
    traveler.setLngLat(w.position);
    const label = done && journey.verdict.state === 'miss' ? data.persona.who : w.label;
    if (name && marker.getAttribute('aria-label') !== label) {
      name.textContent = label;
      marker.setAttribute('aria-label', label);
      if (name.scrollWidth > name.clientWidth) name.textContent = data.persona.who;
    }
    if (!plain && crowd && Math.floor(t * 16) !== lastCrowd) {
      update('st-crowd', crowdAt(t));
      lastCrowd = Math.floor(t * 16);
    }
    drawVehicles(t);
    camera();
    placeLabels();
  }
  function preview(leg) {
    previewLeg = leg;
    draw(state, time, playing, finished);
    camera(true);
  }
  function paused(settling) {
    playing = false;
    if (settling) draw(state, time, false, finished);
  }
  return { draw, route, comfort, resize, follow, preview, paused, count };
}
