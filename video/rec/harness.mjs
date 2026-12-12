// Records scenes of the app with headless Chrome: node video/rec/harness.mjs 02-home [...]  |  --card open|close
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import puppeteer from '../../tasks/_probe/a11y/pptr.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const clips = path.join(root, 'video/clips');
mkdirSync(clips, { recursive: true });
const BASE = 'http://localhost:4174/';
const W = 1280, H = 720, SCALE = 1.5, FPS = 30;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const CURSOR = () => {
  const start = () => {
    if (document.getElementById('rec-cursor')) return;
    const c = document.createElement('div');
    c.id = 'rec-cursor';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:26px;height:26px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);will-change:transform;filter:drop-shadow(0 2px 3px rgba(60,30,10,.45))';
    c.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2.5v17l4.6-4.2 3 6.4 2.9-1.3-3-6.3 6.3-.4z" fill="#fff" stroke="#3b2416" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const ring = document.createElement('div');
    ring.id = 'rec-ring';
    ring.style.cssText = 'position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #e2643a;z-index:2147483646;pointer-events:none;opacity:0;transform:translate(-100px,-100px) scale(.4)';
    document.documentElement.append(ring, c);
    let x = -100, y = -100;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; c.style.transform = `translate(${x - 3}px,${y - 2}px)`; }, true);
    addEventListener('mousedown', () => {
      ring.style.transition = 'none'; ring.style.opacity = '.9'; ring.style.transform = `translate(${x}px,${y}px) scale(.4)`;
      requestAnimationFrame(() => { ring.style.transition = 'transform .45s ease-out, opacity .45s ease-out'; ring.style.opacity = '0'; ring.style.transform = `translate(${x}px,${y}px) scale(1.25)`; });
    }, true);
    const last = window.__recLast;
    if (last) c.style.transform = `translate(${last[0] - 3}px,${last[1] - 2}px)`;
  };
  if (document.documentElement) start();
  document.addEventListener('DOMContentLoaded', start);
};

async function recorder(page, file) {
  const ff = spawn('/opt/homebrew/bin/ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', `scale=${W * SCALE}:${H * SCALE}:flags=lanczos`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const cdp = await page.createCDPSession();
  let latest = null, got = 0, written = 0, t0 = 0, timer;
  cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
    latest = Buffer.from(data, 'base64'); got++;
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
  while (!latest) await sleep(20);
  t0 = performance.now();
  timer = setInterval(() => {
    const due = Math.floor((performance.now() - t0) / 1000 * FPS);
    while (written < due) { ff.stdin.write(latest); written++; }
  }, 1000 / FPS / 2);
  return {
    now: () => (performance.now() - t0) / 1000,
    async stop() {
      clearInterval(timer);
      await cdp.send('Page.stopScreencast').catch(() => {});
      ff.stdin.end();
      await new Promise(r => ff.on('close', r));
      return { duration: written / FPS, frames: got };
    },
  };
}

async function run(id, loader) {
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 240000,
    args: ['--enable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio', `--window-size=${W},${H}`],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('after-the-whistle:intro', 'seen'); } catch {} });
  await page.evaluateOnNewDocument(CURSOR);
  page.on('pageerror', e => console.log(`[${id}] pageerror: ${e.message}`));
  const marks = [], speeds = [], cameras = [], says = [];
  const phraseFile = path.join(root, 'video/voice/phrases.json');
  const phrases = (existsSync(phraseFile) ? JSON.parse(readFileSync(phraseFile, 'utf8')) : {})[id.slice(0, 2)] || [];
  let factor = 1, spokenUntil = 0;
  let rec = null, mouse = [W * .5, H * .62], query = null;
  const t = () => rec ? +rec.now().toFixed(3) : 0;
  const visible = (selector, text) => page.evaluateHandle((selector, text) => {
    for (const el of document.querySelectorAll(selector)) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || getComputedStyle(el).visibility === 'hidden') continue;
      if (text && !el.textContent.includes(text)) continue;
      return el;
    }
    return null;
  }, selector, text ?? null);
  const h = {
    page,
    log: msg => console.log(`[${id}] ${t().toFixed(1)}s ${msg}`),
    wait: sleep,
    async go(hash, { comfort } = {}) {
      const q = '?comfort=motion-full' + (comfort ? ',' + comfort : '');
      const url = pathToFileURL(root).href && /^(file|https?):/.test(hash) ? hash : BASE + q + hash;
      if (query === q && !/^(file|https?):/.test(hash)) await page.evaluate(hash => { location.hash = hash; }, hash);
      else await page.goto(url, { waitUntil: 'domcontentloaded' });
      query = q;
      await page.mouse.move(...mouse);
      if (!rec) { await sleep(350); rec = await recorder(page, path.join(clips, id + '.mp4')); }
    },
    async find(selector, text) {
      const handle = (await visible(selector, text)).asElement();
      if (!handle) throw new Error(`No visible element for ${selector}${text ? ` with text "${text}"` : ''}`);
      return handle;
    },
    async waitFor(what, { timeout = 30000, text } = {}) {
      const end = Date.now() + timeout;
      for (;;) {
        if (typeof what === 'function') { if (await page.evaluate(what)) return true; }
        else { const handle = (await visible(what, text)).asElement(); if (handle) return handle; }
        if (Date.now() > end) throw new Error(`Timed out waiting for ${typeof what === 'function' ? 'condition' : what}${text ? ` "${text}"` : ''}`);
        await sleep(120);
      }
    },
    async point(target) {
      if (target && typeof target === 'object' && 'x' in target) return [target.x, target.y];
      const handle = typeof target === 'string' ? await h.find(target) : target;
      await handle.evaluate(el => { const r = el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'instant' }); });
      const box = await handle.boundingBox();
      if (!box) throw new Error('Target has no box');
      return [Math.min(W - 4, Math.max(4, box.x + box.width / 2)), Math.min(H - 4, Math.max(4, box.y + box.height / 2))];
    },
    async move(target, { ms = 700 } = {}) {
      const [x, y] = await h.point(target), [sx, sy] = mouse;
      const steps = Math.max(2, Math.round(ms / 16)), begun = performance.now();
      for (let i = 1; i <= steps; i++) {
        const k = ease(i / steps);
        await page.mouse.move(sx + (x - sx) * k, sy + (y - sy) * k);
        const wait = begun + ms * i / steps - performance.now();
        if (wait > 1) await sleep(wait);
      }
      mouse = [x, y];
      await page.evaluate(m => { window.__recLast = m; }, mouse);
    },
    async click(target, { ms = 700 } = {}) {
      await h.move(target, { ms });
      await sleep(180);
      await page.mouse.down(); await sleep(70); await page.mouse.up();
      await sleep(120);
    },
    async type(target, text, { cps = 28 } = {}) {
      await h.click(target);
      for (const ch of text) { await page.keyboard.type(ch); await sleep(1000 / cps * (.6 + Math.random() * .8)); }
    },
    key: name => page.keyboard.press(name),
    async scroll(target, dy, { ms = 900 } = {}) {
      const handle = target == null ? null : typeof target === 'string' ? await h.find(target) : target;
      const steps = Math.max(2, Math.round(ms / 16)); let done = 0;
      for (let i = 1; i <= steps; i++) {
        const next = Math.round(dy * ease(i / steps)), step = next - done; done = next;
        if (handle) await handle.evaluate((el, step) => { el.scrollTop += step; }, step);
        else await page.evaluate(step => { (document.scrollingElement || document.documentElement).scrollTop += step; }, step);
        await sleep(ms / steps);
      }
    },
    mark(title, sub = '') { marks.push({ t: t(), title, sub }); h.log(`mark: ${title}`); },
    speed(f) { speeds.push({ t: t(), factor: f }); factor = f; },
    // Sentence k of this scene's narration starts now. `said` waits until it has been spoken.
    say(k) {
      if (phrases[k] == null) throw new Error(`No narration sentence ${k} for ${id}`);
      says.push({ t: t(), k });
      spokenUntil = performance.now() + phrases[k] * 1000 * factor;
      h.log(`say ${k} (${phrases[k]}s)`);
    },
    async said(pad = 200) { const ms = spokenUntil + pad * factor - performance.now(); if (ms > 0) await sleep(ms); },
    async camera(target, scale = 1, { ms = 800 } = {}) {
      let x = .5, y = .5;
      if (target) { const [px, py] = await h.point(target); x = px / W; y = py / H; }
      cameras.push({ t: t(), ms, x: +x.toFixed(4), y: +y.toFixed(4), scale: target ? scale : 1 });
    },
  };
  let failed = null;
  try { await loader(h); }
  catch (error) {
    failed = error;
    console.log(`[${id}] FAILED at ${t().toFixed(1)}s: ${error.message}`);
    await page.screenshot({ path: path.join(clips, id + '-error.png') }).catch(() => {});
  }
  const result = rec ? await rec.stop() : { duration: 0, frames: 0 };
  writeFileSync(path.join(clips, id + '.json'), JSON.stringify({ id, duration: result.duration, marks, speeds, cameras, says, failed: failed?.message }, null, 1));
  console.log(`[${id}] ${failed ? 'FAILED' : 'ok'}: ${result.duration.toFixed(1)}s, ${result.frames} frames captured (${(result.frames / Math.max(1, result.duration)).toFixed(0)}/s), ${marks.length} marks`);
  await browser.close();
  return !failed;
}

const RATE = { open: 1.1, close: 1.25, intro: 1 };
const args = process.argv.slice(2);
let ok = true;
if (args[0] === '--card') {
  for (const name of args.slice(1)) {
    const id = { open: '01a-open', intro: '01b-intro', close: '08-close' }[name];
    ok = await run(id, async h => {
      const cdp = await h.page.createCDPSession();
      await cdp.send('Animation.enable');
      await cdp.send('Animation.setPlaybackRate', { playbackRate: RATE[name] });
      await h.go(pathToFileURL(path.join(root, 'video/cards', name + '.html')).href);
      await h.page.mouse.move(-50, -50).catch(() => {});
      await h.page.evaluate(() => document.getElementById('rec-cursor')?.remove());
      const ms = await h.page.evaluate(() => window.CARD_MS || 9000);
      await h.wait(ms / RATE[name] - 350);
    }) && ok;
  }
} else {
  for (const id of args) {
    const scene = await import(pathToFileURL(path.join(here, 'scenes', id + '.mjs')).href);
    ok = await run(id, scene.default) && ok;
  }
}
process.exit(ok ? 0 : 1);
