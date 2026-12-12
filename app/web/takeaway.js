import { element as el, initComfort, setReading, speak, stopSpeech } from './a11y.js';
import { cardForPlan, planLink } from './replan.js';

const languages = {
  en: 'English', es: 'Español', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文',
  vi: 'Tiếng Việt', ko: '한국어', tl: 'Tagalog', so: 'Soomaali', am: 'አማርኛ',
  ru: 'Русский', uk: 'Українська', ja: '日本語', ar: 'العربية', fr: 'Français',
  hi: 'हिन्दी', pa: 'ਪੰਜਾਬੀ',
};
const english = { lang: 'en', dir: 'ltr' };
const englishText = { lang: 'en', dir: 'auto' };
const notice = 'Translated by Claude. Official wording stays in English.';
const review = 'No native speaker has reviewed this translation.';
const fiction = 'The travelers are fictional.';
export const ownerLabel = owner => owner.kind === 'none' ? 'No one' : owner.label;
const div = (cls, ...children) => el('div', { class: cls }, ...children);
const button = (text, cls = 'chip') => el('button', { type: 'button', class: cls }, text);
const status = () => el('p', { role: 'status', class: 'take-note' });

// Shared with the stage. Only the saved plan's sources supply titles and dates.
export function showChanges(before, ctx, trip, refit) {
  const read = ctx?.lastRead?.(trip);
  const live = read && !read.replay && !read.summary.archived
    ? read.pages.filter(p => !p.result.archived) : [];
  const preview = new URLSearchParams(ctx?.query ?? location.hash.split('?')[1]).get('changed');
  const ids = live.length ? read.summary.changed ?? [] : [preview];
  const changes = [];
  for (const id of new Set(ids)) {
    // Only suppress the old-plan warning when this finding actually drives the route.
    if (id === trip.update?.source && trip.update.confirmed) continue;
    const source = trip.sources.find(s => s.id === id);
    const finding = live.length ? live.find(p => p.result.id === id)?.result.finding?.trim()
      : 'this page changed since the plan was made';
    if (!source || !finding) continue;
    changes.push({ source, text: source.title + ': ' + finding + (/[.?!]$/.test(finding) ? '' : '.') });
    if (changes.length === 2) break;
  }
  if (!changes.length) return;

  const date = new Date(changes[0].source.read).toLocaleDateString('en-US', {
    timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric',
  });
  const box = el('div', { class: 'trip-change', role: 'status', 'aria-atomic': 'true' });
  before.before(box);
  // Give the empty status a frame in the accessibility tree before one update.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!box.isConnected) return;
    box.append(el('span', { class: 'pill is-alert' }, 'Changed today'),
      div('trip-findings', changes.map(change => el('p', {}, change.text))),
      el('p', {}, 'The plan below was made on ' + date + '.'),
      el('a', { href: '#/trip/' + encodeURIComponent(trip.id) }, 'See what changed'));
    refit?.();
  }));
}

function fromSession(key, fallback) {
  try { return JSON.parse(sessionStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function save(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

const languageKey = 'care:language';
export const preferredLanguage = () => fromSession(languageKey, 'en');
export const translationNotice = notice + ' ' + review;
const direction = lang => /^ar(?:-|$)/i.test(lang) ? 'rtl' : 'ltr';
const fallbackLanguages = Object.entries(languages).map(([code, name]) => ({ code, name, dir: direction(code) }));

async function availableLanguages(signal, staticFiles) {
  if (staticFiles) return fallbackLanguages;
  try {
    const response = await fetch('/api/languages', { signal });
    if (!response.ok) return fallbackLanguages;
    const targets = await response.json();
    if (!Array.isArray(targets)) return fallbackLanguages;
    // The server lists translation targets. English is always available locally.
    const result = new Map([['en', { code: 'en', name: languages.en, dir: 'ltr' }]]);
    for (const item of targets) {
      if (!item || typeof item.code !== 'string' || !/^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(item.code) ||
          typeof item.name !== 'string' || !item.name.trim() || !['ltr', 'rtl'].includes(item.dir)) continue;
      if (!result.has(item.code)) result.set(item.code, item);
    }
    return result.size > 1 ? [...result.values()] : fallbackLanguages;
  } catch { return fallbackLanguages; }
}

export async function translatedTrip(id, lang, signal, message, label = languages[lang] ?? lang, dir) {
  const name = () => el('bdi', { lang, dir: dir ?? direction(lang) }, label);
  message.replaceChildren('Loading ', name(), '…');
  // A saved translation comes back at once. The server only takes longer when
  // it has to ask Claude for a new one, so say so while we wait.
  const slow = setTimeout(() => message.replaceChildren('Claude is translating into ', name(), '…'), 700);
  let response, view;
  try {
    response = await fetch('/api/cases/' + encodeURIComponent(id) + '/translate?' + new URLSearchParams({ lang }), { signal });
    if (!response.ok) throw new Error();
    view = await response.json();
  } finally { clearTimeout(slow); }
  if (view.lang !== lang) throw new Error();
  return { ...view, dir: dir ?? (['ltr', 'rtl'].includes(view.dir) ? view.dir : direction(lang)) };
}

function picture(person, field) {
  const box = div(field === 'hero' ? 'take-hero' : 'avatar avatar-initial take-portrait',
    Array.from(person.who || person.line || '')[0]);
  box.setAttribute('aria-hidden', 'true');
  if (person[field]) {
    const img = el('img', { alt: '' });
    img.onerror = () => img.remove();
    img.src = person[field];
    box.append(img);
  }
  return box;
}

function call(label, number) {
  return el('a', { class: 'btn take-call', href: 'tel:' + number }, label, el('bdi', { dir: 'ltr' }, number));
}

// Keep the main help button and include any other distinct contacts in the handout.
function contacts(data) {
  const seen = new Set();
  const result = [];
  function add(tel, label, primary = false) {
    if (!tel) return;
    const digits = tel.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (seen.has(digits)) return;
    seen.add(digits);
    result.push({ tel, label, digits, primary });
  }
  add(data.card.help?.tel, data.card.help?.label, true);
  add(data.script.tel, data.script.to, !result.length);
  for (const item of data.before ?? []) add(item.tel, item.title);
  return result;
}

function answerField(data, ask, index, signal) {
  const dial = data.dials?.find(d => d.id === ask.dial && d.type === 'range');
  const key = 'answers:' + data.id;
  const question = el('span');
  const input = dial
    ? el('input', { type: 'number', inputmode: 'numeric', dir: 'ltr', min: dial.min, max: dial.max, step: dial.step ?? 1 })
    : el('textarea', { rows: 2, dir: 'auto' });
  const note = status();
  Object.assign(note, englishText);
  note.id = 'take-answer-' + index;
  const prompt = el('span');
  const unit = dial?.unit && el('bdi');
  const hint = el('span', { class: 'take-hint', id: 'take-hint-' + index },
    prompt, dial && ' · ', dial && el('bdi', { dir: 'ltr' }, dial.min + '–' + dial.max), unit && ' ', unit);
  input.setAttribute('aria-describedby', note.id);
  const item = el('li', {}, el('label', {}, question, hint, input), note);
  if (dial) {
    function update() {
      const answers = fromSession(key, {});
      const valid = input.validity.valid && input.value !== '';
      if (valid) answers[dial.id] = input.valueAsNumber;
      else delete answers[dial.id];
      const saved = save(key, answers);
      input.setAttribute('aria-invalid', String(!input.validity.valid));
      note.replaceChildren();
      if (valid) {
        const query = new URLSearchParams({ go: '1', [dial.id]: input.value });
        note.append(saved ? 'Used in your plan' : 'Use this answer for this trip',
          el('a', { class: 'btn btn-quiet', href: planLink(data, 'play', query) }, 'Play the trip with this answer'));
      } else if (!input.validity.valid) {
        note.textContent = input.validationMessage;
      }
    }
    input.addEventListener('input', update, { signal });
    const saved = fromSession(key, {})[dial.id];
    if (Number.isFinite(saved)) {
      input.value = saved;
      update();
    }
  } else {
    // Keep private notes separate from the numeric values shared with the engine.
    const noteKey = 'care:note:' + data.id + ':' + index;
    input.value = fromSession(noteKey, '');
    input.addEventListener('input', () => {
      if (!save(noteKey, input.value)) note.textContent = 'This answer will last until you leave this page.';
    }, { signal });
  }
  return { item, question, input, prompt, unit, dial };
}

export function mount(container, ctx, data) {
  const life = new AbortController();
  const { signal } = life;
  const settings = initComfort();
  const { persona, owners, origin } = data;
  let current = { ...english, card: data.card, script: data.script };
  let choice, pending;
  const title = el('h2', { id: 'take-title', 'data-read-result': '' });
  const steps = el('ol', { role: 'list', class: 'take-steps' });
  const stepOwners = data.card.steps.map(() => el('b'));
  const station = el('section', { class: 'take-station', ...englishText, hidden: '' });
  const numbers = contacts(data);
  const help = el('span');
  const calls = numbers.map(({ tel, primary }) => primary ? call(help, tel)
    : el('a', { class: 'take-other', href: 'tel:' + tel }));
  const closing = el('p');
  const translation = el('p', { class: 'take-note take-print-only' });
  const cardFiction = el('p', { class: 'take-note' });
  const cardBody = div('screen-body', title, station, steps, calls,
    div('take-closing', picture(persona, 'portrait'), closing), translation, persona.fictional && cardFiction);
  const cardPanel = el('section', { class: 'phone take-card', 'aria-labelledby': title.id },
    div('screen', picture(persona, 'hero'), cardBody));

  const to = el('span', { class: 'owner-tag', 'data-owner': owners[data.script.owner]?.kind, ...englishText });
  const say = el('blockquote', { class: 'take-say' });
  const fields = (data.script.asks ?? []).map((ask, i) => answerField(data, ask, i, signal));
  for (const { input, question } of fields) {
    input.addEventListener('focus', event => {
      if (settings.readAloud && !event.relatedTarget?.closest?.('.comfort-player')) {
        speak(question.textContent, current.lang);
      }
    }, { signal });
  }
  const scriptRead = button('');
  scriptRead.setAttribute('aria-pressed', 'false');
  const scriptPrint = button('');
  const scriptFeedback = status();
  Object.assign(scriptFeedback, englishText);
  const scriptActions = div('care-actions', scriptRead, scriptPrint, scriptFeedback);
  const scriptNote = el('p', { class: 'take-note take-print-only' });
  const scriptFiction = el('p', { class: 'take-note take-print-only' });
  const scriptTitle = el('h2', { id: 'take-script-title' });
  const callNow = el('span');
  const scriptBody = div('screen-body', to, scriptTitle, scriptActions, say,
    el('ol', { role: 'list', class: 'take-asks' }, fields.map(f => f.item)),
    data.script.tel && call(callNow, data.script.tel), scriptNote, persona.fictional && scriptFiction);
  const scriptPanel = el('section', { class: 'phone take-script', tabindex: '-1', 'aria-labelledby': 'take-script-title' },
    div('screen', scriptBody));

  const feedback = status();
  const read = button('Read it to me');
  read.setAttribute('aria-pressed', 'false');
  const print = button('Print');
  const copy = button('Copy as text');
  const send = button('Copy for a text message');
  const skip = button('Go to the phone script', 'chip take-skip');
  skip.addEventListener('click', () => {
    scriptPanel.focus({ preventScroll: true });
    scriptPanel.scrollIntoView({ block: 'start' });
  }, { signal });
  const actions = div('care-actions', read, print, copy, send, skip);
  const manualCopy = el('textarea', { id: 'take-message', readonly: '', rows: 8 });
  const message = el('label', { class: 'take-message', hidden: '' }, 'Copy this card and paste it into a message.', manualCopy);
  send.setAttribute('aria-controls', manualCopy.id);
  send.setAttribute('aria-expanded', 'false');
  const langStatus = status();
  const pills = div('care-actions');
  const language = el('details', { class: 'take-languages' }, el('summary', {}, 'Card language'), pills);
  language.open = matchMedia('(min-width: 1150px)').matches && settings.text !== 'xl';
  const links = div('care-actions',
    el('a', { href: planLink(data, 'plan') }, 'Read the full plan as text'),
    el('a', { href: '#/closing?trip=' + encodeURIComponent(data.id) }, 'The last word'));
  const tools = div('take-tools', actions, feedback, message, language, links);
  tools.id = 'take-tools';
  const share = button('Share and listen', 'chip take-share');
  share.setAttribute('aria-controls', tools.id);
  share.setAttribute('aria-expanded', 'false');
  share.addEventListener('click', () => {
    share.setAttribute('aria-expanded', String(share.getAttribute('aria-expanded') !== 'true'));
  }, { signal });
  // Keep language feedback visible even while the phone controls are folded.
  const toolbox = div('take-toolbox', share, tools, langStatus);
  const originBox = el('fieldset', { class: 'take-origin' });
  const originNote = status();
  if (origin?.options?.length) {
    const originKey = 'care:origin:' + data.id;
    const savedChoice = fromSession(originKey, null);
    originBox.append(el('legend', {}, origin.question), origin.station && el('p', {}, origin.station));
    for (const option of origin.options) {
      const input = el('input', { type: 'radio', name: 'take-origin', value: option.id });
      function selectOrigin() {
        choice = option;
        station.hidden = false;
        const checks = option.checks ?? [];
        station.replaceChildren(el('h3', {}, origin.station || origin.question), el('b', {}, option.label),
          el('ul', {}, checks.map(check => el('li', {}, check))));
        originNote.textContent = checks.join(' ');
      }
      if (option.id === savedChoice) {
        input.checked = true;
        selectOrigin();
      }
      input.addEventListener('change', () => {
        selectOrigin();
        save(originKey, option.id);
        stopSpeech();
        if (settings.readAloud) speak(originNote.textContent);
        clearCopy();
      }, { signal });
      originBox.append(el('label', {}, input, option.label));
    }
    originBox.append(originNote);
  } else originBox.hidden = true;

  const page = div('takeaway', el('h1', { class: 'sr-only' }, 'Your card and phone script'),
    cardPanel, toolbox, originBox, scriptPanel);
  const surface = div('take-surface', page);
  container.replaceChildren(surface);
  showChanges(page, ctx, data);

  function clearCopy() {
    message.hidden = true;
    send.setAttribute('aria-expanded', 'false');
    manualCopy.value = '';
    feedback.textContent = '';
  }

  // Keep the same inputs alive across language changes, including unsaved notes.
  function render(view) {
    current = { ...view, card: cardForPlan(data, view.card) };
    const { card, script, lang, dir, labels } = current;
    // Older translations have no labels. Mark each fallback for English speech
    // and reading order, even when its enclosing panel is right-to-left.
    function localize(node, translated, fallback) {
      const useTranslation = typeof translated === 'string' && translated.trim().length > 0;
      Object.assign(node, useTranslation ? { lang, dir } : englishText);
      node.textContent = useTranslation ? translated : fallback;
    }
    for (const panel of [cardPanel, scriptPanel]) {
      panel.lang = lang;
      panel.dir = dir;
    }
    title.textContent = card.title || data.title;
    steps.replaceChildren(...card.steps.map((step, i) => {
      const key = data.card.steps[i].owner;
      const owner = owners[key];
      const translated = labels?.[key] || (owner.kind === 'none' ? labels?.noOne : null);
      localize(stepOwners[i], translated, ownerLabel(owner));
      return el('li', { 'data-owner': owner.kind },
        el('span', { 'aria-hidden': 'true' }, i + 1),
        div('take-step', stepOwners[i], el('p', step.lang === 'en' ? englishText : {}, step.text)));
    }));
    help.textContent = data.card.help?.tel ? card.help?.label || data.card.help.label : data.script.to;
    if (!data.card.help?.tel) Object.assign(help, englishText);
    numbers.forEach(({ primary, tel, label, digits }, i) => {
      if (primary) return;
      const link = calls[i];
      localize(link, i === 1 ? view.help2 : null, label);
      if (!link.textContent.replace(/\D/g, '').includes(digits)) {
        link.append(' ', el('bdi', { dir: 'ltr' }, tel));
      }
    });
    closing.textContent = card.closing;
    to.textContent = data.script.to;
    say.textContent = script.say;
    localize(scriptTitle, labels?.whatToSay, 'What to say on the phone');
    localize(scriptRead, labels?.readScript, 'Read the script');
    localize(scriptPrint, labels?.printScript, 'Print the script');
    localize(callNow, labels?.callNow, 'Call now');
    fields.forEach(({ question, prompt, unit, dial }, i) => {
      question.textContent = script.asks[i].q;
      localize(prompt, labels?.writeAnswer, 'Write the answer');
      if (unit) localize(unit, dial.unit === 'min' ? labels?.min : null, dial.unit);
    });
    for (const note of [cardFiction, scriptFiction]) localize(note, labels?.fictional, fiction);
    for (const note of [langStatus, translation, scriptNote]) {
      localize(note, labels?.machine, lang === 'en' ? '' : translationNotice);
    }
    for (const pill of pills.children) pill.setAttribute('aria-pressed', String(pill.lang === lang));
    scriptFeedback.textContent = '';
    clearCopy();
  }

  async function choose({ code: lang, name, dir }) {
    pending?.abort();
    stopSpeech();
    render({ ...english, card: data.card, script: data.script });
    if (lang === 'en') {
      save(languageKey, lang);
      return;
    }
    const request = pending = new AbortController();
    try {
      const view = await translatedTrip(data.id, lang, request.signal, langStatus, name, dir);
      if (request.signal.aborted) return;
      const { card, script } = view;
      const strings = [card.title, script.say, ...card.steps.map(s => s.text),
        ...(script.asks ?? []).map(a => a.q)];
      if (data.card.closing) strings.push(card.closing);
      if (data.card.help?.label) strings.push(card.help?.label);
      if (strings.some(s => typeof s !== 'string' || !s.trim()) ||
          card.steps.length !== data.card.steps.length || (script.asks?.length ?? 0) !== fields.length) throw new Error();
      render(view);
      save(languageKey, lang);
    } catch {
      if (request.signal.aborted) return;
      render({ ...english, card: data.card, script: data.script });
      save(languageKey, 'en');
      langStatus.textContent = 'We couldn’t load that translation. The card and script are in English. Please try again.';
    }
  }
  availableLanguages(signal, ctx?.staticFiles).then(list => {
    if (signal.aborted) return;
    for (const item of list) {
      const pill = button(item.name);
      pill.lang = item.code;
      pill.dir = item.dir;
      pill.setAttribute('aria-pressed', String(item.code === current.lang));
      pill.addEventListener('click', () => choose(item), { signal });
      pills.append(pill);
    }
    const saved = preferredLanguage();
    const selected = list.find(item => item.code === saved);
    if (selected && saved !== 'en') choose(selected);
  });

  function lines() {
    const { lang, card } = current;
    const result = [{ text: title.textContent, lang }];
    if (choice) {
      for (const text of [origin.station || origin.question, choice.label, ...(choice.checks ?? [])]) result.push({ text, lang: 'en' });
    }
    card.steps.forEach((step, i) => {
      const owner = stepOwners[i];
      result.push({ text: (i + 1) + '. ' + owner.textContent, lang: owner.lang }, { text: step.text, lang: step.lang ?? lang });
    });
    numbers.forEach(({ tel, primary }, i) => {
      if (primary) result.push({ text: help.textContent + ' ' + tel, lang: help.lang || lang });
      else result.push({ text: calls[i].textContent, lang: calls[i].lang });
    });
    if (card.closing) result.push({ text: card.closing, lang });
    if (lang !== 'en') result.push({ text: translation.textContent, lang: translation.lang });
    if (persona.fictional) result.push({ text: cardFiction.textContent, lang: cardFiction.lang });
    return result;
  }
  function showMessage(text) {
    message.hidden = false;
    send.setAttribute('aria-expanded', 'true');
    manualCopy.dir = current.dir;
    manualCopy.lang = current.lang;
    manualCopy.value = text;
    manualCopy.focus();
    manualCopy.select();
  }
  const plainText = () => lines().map(line => line.text).join('\n');
  send.addEventListener('click', () => {
    if (message.hidden) showMessage(plainText());
    else clearCopy();
  }, { signal });
  scriptRead.addEventListener('click', () => {
    const { lang, script } = current;
    speak([{ text: data.script.to, lang: 'en' }, { text: data.script.tel, lang: 'en' },
      { text: script.say, lang, section: say },
      ...fields.map(f => ({ text: f.question.textContent, lang, section: f.item }))], lang, scriptFeedback, scriptRead);
  }, { signal });
  scriptPrint.addEventListener('click', () => {
    page.classList.add('print-script');
    window.print();
  }, { signal });
  const resetPrint = () => page.classList.remove('print-script');
  window.addEventListener('afterprint', resetPrint, { signal });
  setReading(title, lines);
  read.addEventListener('click', () => speak(lines(), current.lang, feedback, read), { signal });
  print.addEventListener('click', () => { resetPrint(); window.print(); }, { signal });
  copy.addEventListener('click', async () => {
    const text = plainText();
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = 'Plan copied.';
    } catch {
      if (signal.aborted) return;
      feedback.textContent = 'Select Copy to keep this text.';
      showMessage(text);
    }
  }, { signal });
  render(current);
  return () => {
    life.abort();
    pending?.abort();
    stopSpeech();
    surface.remove();
  };
}
