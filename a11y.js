// Shared by the shell and the two stand-alone care screens.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const key = 'comfort';
const standard = { text: 'standard', contrast: 'standard', motion: '', readAloud: false, pointRead: false, easierTaps: false, plainMap: false, spacing: false };
const settings = { ...standard };
const choices = {
  text: ['standard', 'lg', 'xl'],
  contrast: ['standard', 'high'],
  motion: ['full', 'calm'],
};
// A review link starts from the defaults, even on a shared browser. Keep
// changes made in its dialog local to this document as well.
const comfortQuery = new URLSearchParams(location.search).get('comfort');
if (comfortQuery !== null) {
  const presets = {
    'text-lg': { text: 'lg' }, 'text-xl': { text: 'xl' }, 'contrast-high': { contrast: 'high' },
    'motion-full': { motion: 'full' }, 'motion-calm': { motion: 'calm' },
    'map-plain': { plainMap: true }, 'easy-taps': { easierTaps: true },
    spacing: { spacing: true }, 'read-aloud': { readAloud: true }, 'point-read': { pointRead: true },
  };
  for (const token of comfortQuery.split(',')) {
    const name = token.trim();
    if (Object.hasOwn(presets, name)) Object.assign(settings, presets[name]);
  }
} else {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const name of Object.keys(settings)) {
      if (choices[name]?.includes(saved?.[name]) || (!choices[name] && typeof saved?.[name] === 'boolean')) {
        settings[name] = saved[name];
      }
    }
  } catch { /* Private browsing may disable storage. */ }
}
let followSystem = !settings.motion;

function apply() {
  const systemMotion = reduced.matches ? 'calm' : 'full';
  if (followSystem) settings.motion = systemMotion;
  const changed = Object.keys(standard).some(k => settings[k] !== (k === 'motion' ? systemMotion : standard[k]));
  const opener = document.querySelector('#shell-comfort');
  if (opener) {
    if (changed) opener.setAttribute('aria-description', 'Custom settings in use');
    else opener.removeAttribute('aria-description');
  }
  for (const [name, on] of Object.entries({
    'text-lg': settings.text === 'lg', 'text-xl': settings.text === 'xl',
    'contrast-high': settings.contrast === 'high',
    'motion-full': settings.motion === 'full', 'motion-calm': settings.motion === 'calm',
    'map-plain': settings.plainMap, 'easier-taps': settings.easierTaps, 'read-aloud': settings.readAloud, 'point-read': settings.pointRead,
    'comfort-custom': changed, 'dyslexia-spacing': settings.spacing,
  })) root.classList.toggle(name, on);
}
apply();

export function element(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  el.append(...children.flat().filter(child => child != null && child !== false));
  return el;
}

let dialog, player, pauseButton, speechNotice, observer, active, previousFocus;
let speechTrigger, triggerLabel;
let highlighted, paused = false, resumeNext;
let lastResult = '', lastStep = '', scheduled;
const synth = window.speechSynthesis;
const readings = new WeakMap();

// Multilingual cards supply their own sequence of text and voice changes.
export function setReading(node, lines) {
  readings.set(node, lines);
}

export function stopSpeech() {
  clearTimeout(scheduled);
  if (!active) return;
  active = null;
  synth.cancel();
  if (paused) synth.resume();
  hideStop();
}

function hideStop() {
  highlighted?.classList.remove('care-reading');
  highlighted = resumeNext = null;
  paused = false;
  pauseButton.textContent = 'Pause';
  if (speechTrigger) {
    speechTrigger.setAttribute('aria-pressed', 'false');
    speechTrigger.textContent = triggerLabel;
    speechTrigger = null;
  }
  if (player.contains(document.activeElement) && previousFocus?.isConnected) previousFocus.focus();
  player.hidden = true;
  player.classList.remove('at-top');
  root.classList.remove('comfort-speaking');
}

function togglePause() {
  if (!active) return;
  paused = !paused;
  pauseButton.textContent = paused ? 'Resume' : 'Pause';
  if (paused) synth.pause();
  else {
    synth.resume();
    const next = resumeNext;
    resumeNext = null;
    next?.();
  }
}

function makeRoomForStop() {
  const focus = document.activeElement;
  if (!active || !focus || player.contains(focus) || focus === document.body || focus.id === 'screen') return;
  const rect = focus.getBoundingClientRect();
  const stop = player.getBoundingClientRect();
  if (rect.right > stop.left - 8 && rect.bottom > stop.top - 8 && rect.top < stop.bottom + 8) {
    player.classList.toggle('at-top');
  }
}

function voiceFor(lang) {
  const voices = synth.getVoices();
  const code = lang.toLowerCase();
  const dialect = { 'zh-hant': 'zh-tw', 'zh-hans': 'zh-cn', tl: 'fil-ph' }[code];
  return voices.find(v => v.lang.toLowerCase() === code)
    || voices.find(v => v.lang.toLowerCase() === dialect)
    || voices.find(v => v.lang.split('-')[0] === lang.split('-')[0]);
}

// Queue one short utterance at a time. Cancelled voices can still send a late
// end/error event, so only the current utterance may advance the queue.
export function speak(text, lang = 'en', feedback = speechNotice, trigger) {
  initComfort();
  if (trigger && trigger === speechTrigger) return stopSpeech();
  stopSpeech();
  const failed = () => {
    (feedback || speechNotice).textContent = 'This device couldn’t read that aloud. Check your speech settings.';
  };
  if (!synth || !window.SpeechSynthesisUtterance) return failed();
  if (feedback) feedback.textContent = '';
  speechNotice.textContent = '';
  previousFocus = trigger || document.activeElement;
  const parts = Array.isArray(text) ? text : [{ text, lang }];
  const queue = parts.flatMap(part => {
    const sentences = part.text?.trim().split(/(?<=[.!?。！？])\s+|\n+/u) || [];
    return sentences.map(sentence => ({ ...part, text: sentence.trim(), lang: part.lang || lang }));
  }).filter(part => part.text);
  let lastTarget;
  function next() {
    if (paused) {
      resumeNext = next;
      return;
    }
    const part = queue.shift();
    if (!part) {
      active = null;
      hideStop();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(part.text);
    utterance.lang = part.lang;
    const voice = voiceFor(part.lang);
    if (voice) utterance.voice = voice;
    utterance.onend = () => { if (utterance === active) next(); };
    utterance.onerror = () => {
      if (utterance !== active) return;
      active = null;
      hideStop();
      failed();
    };
    active = utterance;
    const starting = player.hidden;
    player.hidden = false;
    root.classList.add('comfort-speaking');
    if (starting && trigger) {
      speechTrigger = trigger;
      triggerLabel = trigger.textContent;
      trigger.setAttribute('aria-pressed', 'true');
      trigger.replaceChildren(element('span', { lang: 'en', dir: 'auto' }, 'Stop reading'));
    }
    if (part.section && highlighted !== part.section) {
      highlighted?.classList.remove('care-reading');
      highlighted = part.section;
      highlighted.classList.add('care-reading');
    }
    const target = part.target || part.section;
    if (target && target !== lastTarget && !part.still) {
      lastTarget = target;
      const rect = target.getBoundingClientRect();
      const margin = player.offsetHeight + 24;
      if (rect.top < (player.classList.contains('at-top') ? margin : 0) || rect.bottom > innerHeight - margin) {
        target.scrollIntoView({ block: 'center' });
      }
    }
    makeRoomForStop();
    try { synth.speak(utterance); } catch { utterance.onerror(); }
  }
  next();
}

// What a sighted reader would get from this piece of the page: skips hidden
// parts and decoration, keeps text written for screen readers.
function wordsIn(node) {
  if (node.nodeType === 3) return node.nodeValue;
  if (node.nodeType !== 1 || node.hidden || node.getAttribute('aria-hidden') === 'true') return '';
  if (/^(SCRIPT|STYLE|SVG|CANVAS|TEXTAREA|SELECT)$/i.test(node.tagName)) return '';
  const style = getComputedStyle(node);
  if (style.display === 'none' || style.visibility === 'hidden') return '';
  const text = [...node.childNodes].map(wordsIn).join('');
  return /^(inline|contents)/.test(style.display) ? text : ' ' + text + ' ';
}

const POINTABLE = 'h1, h2, h3, h4, p, li, a, button, label, summary, figcaption, blockquote, dt, dd, td, th, legend, small, [role=status], .pill, .owner-tag';
let pointed, pointTimer;
function pointAt(target, wait) {
  if (!settings.pointRead || !synth) return;
  let el = target?.closest?.(POINTABLE);
  // A whole card or link reads as one thing, not word by word.
  el = el?.closest('a, button, label, summary') || el;
  if (!el || el === pointed || el.closest('.comfort-player')) return;
  clearTimeout(pointTimer);
  pointTimer = setTimeout(() => {
    if (!el.isConnected) return;
    const field = el.matches('label') ? el.control || el.querySelector('input') : null;
    let text = (el.getAttribute('aria-label') || wordsIn(el)).replace(/\s+/g, ' ').trim();
    if (field?.type === 'checkbox' || field?.type === 'radio') text += field.checked ? '. On.' : '. Off.';
    if (!text) return;
    pointed = el;
    speak([{ text: text.slice(0, 700), lang: el.closest('[lang]')?.lang || 'en', section: el, still: true }]);
  }, wait);
}

// A microphone button for a text box, where the browser can turn speech into text.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
export function voiceInput(input, status, signal) {
  if (!Recognition || input.closest('.voice-field')) return null;
  const button = element('button', { type: 'button', class: 'voice-input', 'aria-pressed': 'false',
    'aria-label': 'Speak your trip', title: 'Speak your trip' });
  button.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
  const field = element('span', { class: 'voice-field' });
  input.replaceWith(field);
  field.append(input, button);
  if (!status) {
    status = element('small', { class: 'voice-status', role: 'status' });
    field.after(status);
  }
  let listening, heard, failed;
  const say = text => { status.textContent = text; };
  button.addEventListener('click', () => {
    if (listening) return listening.stop();
    stopSpeech();
    const before = input.value.trim();
    const limit = input.maxLength > 0 ? input.maxLength : 500;
    const rec = new Recognition();
    rec.lang = /^en\b/i.test(navigator.language) ? navigator.language : 'en-US';
    rec.interimResults = true;
    heard = failed = false;
    rec.onresult = e => {
      const said = [...e.results].map(result => result[0].transcript).join(' ').replace(/\s+/g, ' ').trim();
      if (!said) return;
      heard = true;
      input.value = [before, said[0].toUpperCase() + said.slice(1)].filter(Boolean).join(' ').slice(0, limit);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    rec.onerror = e => {
      failed = true;
      say(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'The microphone is blocked. Allow it in your browser, or type your trip.'
        : e.error === 'no-speech' ? 'We didn’t hear anything. Try again, or type your trip.'
        : e.error === 'network' ? 'Voice input needs the internet. Type your trip instead.'
        : e.error === 'aborted' ? '' : 'Voice input didn’t work here. Type your trip instead.');
    };
    rec.onend = () => {
      listening = null;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Speak your trip');
      if (!failed) say(heard ? 'Got it. Check the words, then read the pages.' : 'We didn’t hear anything. Try again, or type your trip.');
      if (heard) input.focus();
    };
    try {
      rec.start();
    } catch {
      return say('Voice input didn’t work here. Type your trip instead.');
    }
    listening = rec;
    button.setAttribute('aria-pressed', 'true');
    button.setAttribute('aria-label', 'Stop listening');
    say('Listening… say where from, where to, and what is hard for you.');
  });
  signal?.addEventListener('abort', () => listening?.abort());
  return button;
}

function readScreen() {
  if (!settings.readAloud || document.querySelector('dialog[open]')) return;
  const main = document.querySelector('#screen, main');
  if (!main) return;
  const result = main.querySelector('[data-read-result], .reading-headline') || main.querySelector('h1');
  const step = main.querySelector('[data-read-step], .reading-panel [role=status], .city-check [role=status]');
  const words = node => (node?.innerText || '').trim();
  const current = words(result);
  const instruction = words(step);
  if (current === lastResult && instruction === lastStep) return;
  const parts = [];
  if (current && current !== lastResult) {
    const lines = readings.get(result);
    if (lines) parts.push(...lines());
    else parts.push({ text: current, lang: result.closest('[lang]')?.lang });
  }
  if (instruction && instruction !== lastStep) parts.push({ text: instruction, lang: step.closest('[lang]')?.lang });
  lastResult = current;
  lastStep = instruction;
  if (!parts.length) return;
  clearTimeout(scheduled);
  scheduled = setTimeout(() => speak(parts), 180);
}

function watchScreen() {
  observer.disconnect();
  lastResult = lastStep = '';
  if (!settings.readAloud) return;
  const main = document.querySelector('#screen, main');
  if (main) observer.observe(main, { subtree: true, childList: true, characterData: true });
  readScreen();
}

function syncFields() {
  if (dialog) {
    for (const field of dialog.querySelectorAll('input')) {
      const value = settings[field.name];
      field.checked = field.type === 'radio' ? value === field.value : value;
    }
  }
}

function update() {
  apply();
  syncFields();
  document.dispatchEvent(new CustomEvent('comfortchange', { detail: { ...settings } }));
}

let hintShown = false;
export function comfortHint(opener) {
  if (!opener || hintShown || document.querySelector('.comfort-hint')) return;
  const seen = 'comfort:hint-seen';
  try {
    if (sessionStorage.getItem(seen)) return;
    sessionStorage.setItem(seen, '1');
  } catch { /* Still show only once in this document. */ }
  hintShown = true;
  const message = element('span', { id: 'comfort-tip' }, 'Bigger text, calmer motion, read aloud: set it up here');
  const dismiss = element('button', { type: 'button', 'aria-label': 'Dismiss comfort tip' }, '×');
  const hint = element('span', { class: 'comfort-hint' }, message, dismiss);
  opener.after(hint);
  opener.setAttribute('aria-describedby', message.id);
  const timer = setTimeout(hide, 12000);
  function hide(event) {
    clearTimeout(timer);
    window.removeEventListener('hashchange', hide);
    opener.removeAttribute('aria-describedby');
    opener.removeEventListener('click', hide);
    if (event?.currentTarget === dismiss || document.activeElement === dismiss) opener.focus();
    hint.remove();
  }
  window.addEventListener('hashchange', hide);
  opener.addEventListener('click', hide);
  dismiss.addEventListener('click', hide);
}

export function initComfort() {
  if (observer || !document.body) return settings;
  comfortHint(document.querySelector('#shell-comfort'));
  const stopButton = element('button', { type: 'button', class: 'btn comfort-stop', 'aria-label': 'Stop reading aloud' }, 'Stop');
  pauseButton = element('button', { type: 'button', class: 'btn btn-quiet' }, 'Pause');
  pauseButton.addEventListener('click', togglePause);
  stopButton.addEventListener('click', stopSpeech);
  player = element('div', { class: 'comfort-player', hidden: '', role: 'group', 'aria-label': 'Read aloud' }, pauseButton, stopButton);
  speechNotice = element('p', { role: 'status', class: 'comfort-notice' });
  document.body.prepend(player, speechNotice);
  observer = new MutationObserver(records => {
    // Ignore the stage clock, moving map labels and animated counters.
    if (records.some(({ target }) => target.nodeType !== 1 ||
      !target.closest('.st-timeline, .st-world, .st-rail, .reading-facts, .shell-marks, .shell-map'))) readScreen();
  });
  watchScreen();
  reduced.addEventListener('change', () => { if (followSystem) update(); else apply(); });
  window.addEventListener('hashchange', () => {
    stopSpeech();
    lastResult = lastStep = '';
  });
  window.addEventListener('pagehide', stopSpeech);
  document.addEventListener('focusin', e => {
    if (!active) return;
    if (e.target.closest('dialog[open]')) stopSpeech();
    else makeRoomForStop();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && active) stopSpeech();
  });
  // Point to hear: rest the pointer on a piece of text, or tab to it.
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') pointAt(e.target, 320); });
  document.addEventListener('pointerout', e => {
    clearTimeout(pointTimer);
    if (pointed && !pointed.contains(e.relatedTarget)) pointed = null;
  });
  document.addEventListener('focusin', e => pointAt(e.target, 120));
  return settings;
}

function buildDialog() {
  const modal = element('dialog', { class: 'comfort', 'aria-labelledby': 'comfort-title' });
  modal.innerHTML = `
    <form method="dialog">
      <div class="comfort-top">
        <h2 id="comfort-title">Make this comfortable</h2>
        <button class="chip" autofocus>Close</button>
        <button type="button" class="chip comfort-reset" aria-label="Reset all comfort settings">Reset</button>
      </div>
      <div class="comfort-fields"></div>
      <p role="status"></p>
      <button class="btn">Done</button>
    </form>`;
  const fields = modal.querySelector('.comfort-fields');
  const preview = (name, sample = '') => element('span', { class: 'comfort-sample sample-' + name, 'aria-hidden': 'true' }, sample);
  for (const [name, title, labels] of [
    ['text', 'Text size', ['Standard', 'Large', 'Largest']],
    ['contrast', 'Contrast', ['Standard', 'High']],
    ['motion', 'Motion', ['Full', 'Calm']],
  ]) {
    const group = element('fieldset', {}, element('legend', {}, title));
    group.append(element('div', {}, choices[name].map((value, i) =>
      element('label', {}, element('input', { name, value, type: 'radio' }),
        preview(value, name === 'motion' ? '' : 'Aa'), labels[i]))));
    fields.append(group);
  }
  for (const [name, title, hint] of [
    ['readAloud', 'Read aloud', synth ? 'Hear the result and each new step.' : 'Speech is unavailable on this device.'],
    ['pointRead', 'Point to hear', synth ? 'Rest the pointer on any text, or tab to it, and hear it.' : 'Speech is unavailable on this device.'],
    ['easierTaps', 'Easier taps', 'Bigger buttons with more room between them.'],
    ['plainMap', 'Plain map', 'Hide tall buildings and moving decorations.'],
    ['spacing', 'Dyslexia-friendly spacing', 'More space between letters and lines. Text lines up on the left.'],
  ]) {
    const field = element('input', { name, type: 'checkbox', role: 'switch' });
    if ((name === 'readAloud' || name === 'pointRead') && !synth) field.disabled = true;
    fields.append(element('label', { class: 'comfort-toggle' }, field,
      element('span', {}, element('b', {}, title), element('small', {}, hint)),
      preview(name)));
  }
  function save() {
    if (comfortQuery === null) {
      try {
        localStorage.setItem(key, JSON.stringify({ ...settings, motion: followSystem ? undefined : settings.motion }));
      } catch {
        modal.querySelector('[role=status]').textContent = 'These settings will last until you reload the page.';
      }
    }
    update();
  }
  modal.querySelector('.comfort-reset').addEventListener('click', () => {
    Object.assign(settings, standard);
    followSystem = true;
    modal.querySelector('[role=status]').textContent = 'Comfort settings reset.';
    save();
  });
  function select(field) {
    if (field.name === 'motion') followSystem = false;
    settings[field.name] = field.type === 'radio' ? field.value : field.checked;
    modal.querySelector('[role=status]').textContent = '';
    save();
    field.closest('label').scrollIntoView({ block: 'nearest' });
  }
  modal.addEventListener('change', e => select(e.target));
  // Choosing the already selected system default is still an explicit choice.
  modal.addEventListener('click', e => {
    const field = e.target;
    if (followSystem && field.name === 'motion' && field.value === settings.motion) select(field);
  });
  // Keep Tab inside the native modal even in browsers that tab to browser chrome.
  modal.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const first = modal.querySelector('button');
    const last = modal.querySelector('button.btn');
    if (e.shiftKey && document.activeElement === first || !e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });
  return modal;
}

export function openComfort() {
  initComfort();
  if (dialog?.open) return;
  stopSpeech();
  const opener = document.activeElement;
  if (!dialog) {
    dialog = buildDialog();
    document.body.append(dialog);
    syncFields();
  }
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus();
    watchScreen();
  }, { once: true });
  dialog.showModal();
  dialog.scrollTop = 0;
}
