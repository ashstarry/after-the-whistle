import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { cameraFilter } from './camera.mjs';
import { writeSpeedBadge } from './speed-badge.mjs';

const ORDER = ['01-open', '02-home', '03-reading', '04-play', '05-keep', '06-typed', '07-comfort', '08-close'];
const FPS = 30;
const RATE = 48000;
// Seconds from the start of a scene to its narration (the lead sets these to match the picture).
const LEADS = { '02-home': 0, '03-reading': 0, '04-play': 1.3, '05-keep': 0, '06-typed': 0, '07-comfort': 0 };
const lead = id => LEADS[id] ?? 0.35;
const frame = seconds => Math.round(seconds * FPS + 1e-8);
const seconds = n => +(n / FPS).toFixed(9);
const round = n => +n.toFixed(6);
const isPositive = n => Number.isFinite(n) && n > 0;

function run(name, args) {
  const path = '/opt/homebrew/bin/' + name;
  const result = spawnSync(existsSync(path) ? path : name, args, { encoding: 'utf8' });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${name} failed (${result.signal ?? result.status}): ${result.stderr.trim()}`);
  }
  return result.stdout;
}

function encode(args) {
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', ...args]);
}

function probe(file, type) {
  const { streams } = JSON.parse(run('ffprobe', [
    '-v', 'error', '-select_streams', type + ':0', '-show_entries',
    'stream=duration,nb_frames', '-of', 'json', file,
  ]));
  const stream = streams[0];
  if (!isPositive(+stream?.duration)) throw new Error(`No usable ${type === 'v' ? 'video' : 'audio'} stream in ${file}`);
  return stream;
}

function options() {
  const { values } = parseArgs({ options: {
    out: { type: 'string' }, only: { type: 'string' }, 'no-camera': { type: 'boolean' },
    root: { type: 'string' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('node video/build/assemble.mjs [--out video/out/after-the-whistle.mp4] [--only 02-home,03-reading] [--no-camera] [--root video]');
    return;
  }
  const selected = values.only?.split(',').map(s => s.trim()) ?? ORDER;
  for (const id of selected) {
    if (!ORDER.includes(id)) throw new Error(`Unknown scene "${id}". Choose from ${ORDER.join(', ')}.`);
  }
  const root = resolve(values.root ?? join(import.meta.dirname, '..'));
  const out = resolve(values.out ?? join(root, 'out', 'after-the-whistle.mp4'));
  if (!out.toLowerCase().endsWith('.mp4')) throw new Error('--out must be an MP4 path');
  const cache = join(root, 'build', '.scenes');
  if (ORDER.some(id => [join(root, 'clips', id + '.mp4'), join(cache, id + '.mp4')].includes(out))) {
    throw new Error('Choose a different output path to avoid overwriting a clip.');
  }
  return { root, out, cache, ids: ORDER.filter(id => selected.includes(id)), camera: !values['no-camera'] };
}

function metadata(file, id) {
  const text = readFileSync(file, 'utf8');
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
  if (data.id !== id || !isPositive(data.duration)) throw new Error(`Expected id "${id}" and a positive duration in ${file}`);
  if (data.failed) console.warn(`Warning: ${id} harness reported ${data.failed}`);
  const checks = {
    marks: m => typeof m.title === 'string' && typeof m.sub === 'string',
    speeds: s => isPositive(s.factor),
    cameras: c => [c.x, c.y, c.scale, c.ms].every(Number.isFinite)
      && c.scale >= 1 && c.scale <= 1.6 && c.ms >= 0,
  };
  for (const [name, valid] of Object.entries(checks)) {
    const items = data[name] ??= [];
    if (!Array.isArray(items)) throw new Error(`Expected an array for ${name} in ${file}`);
    items.forEach((item, i) => {
      if (!Number.isFinite(item?.t) || item.t < (items[i - 1]?.t ?? 0) || !valid(item)) {
        throw new Error(`Invalid or out-of-order ${name}[${i}] in ${file}`);
      }
    });
  }
  return data;
}

// Integrate 1/factor once. Frame boundaries, overlays and camera cues all use
// this same piecewise-linear mapping, including cues inside a fast interval.
function speedPlan(raw, speeds) {
  const changes = [{ t: 0, factor: 1 }, ...speeds.filter(s => s.t < raw), { t: raw }];
  const segments = [];
  let duration = 0;
  for (let i = 0; i < changes.length - 1; i++) {
    const { t, factor } = changes[i];
    const end = changes[i + 1].t;
    if (end === t) continue;
    const start = duration;
    duration += (end - t) / factor;
    segments.push({ t, end, factor, start, first: frame(start), last: frame(duration) });
  }
  function retime(t) {
    const s = segments.find(s => t < s.end);
    return s ? s.start + (t - s.t) / s.factor : duration;
  }
  return { duration, segments: segments.filter(s => s.last > s.first), retime };
}

function transition(previous, id) {
  if (!previous) return { duration: 0 };
  if (previous === '01-open' && id === '02-home') return { name: 'circleopen', duration: 0.6 };
  if (id === '08-close') return { name: 'fade', duration: 0.8 };
  return { name: 'smoothleft', duration: 0.45 };
}

function plan({ root, ids, camera }) {
  let cursor = 0;
  return ids.map((id, i) => {
    const base = join(root, 'clips', id);
    const file = base + '.mp4';
    for (const path of [file, base + '.json']) {
      if (!existsSync(path)) throw new Error(`Missing ${relative(process.cwd(), path)}. Record ${id} or select available scenes with --only.`);
    }
    const data = metadata(base + '.json', id);
    const video = probe(file, 'v');
    const raw = +video.duration;
    if (Math.abs(raw - data.duration) > 1 / FPS) {
      console.warn(`Warning: ${id} duration mismatch. Using ${raw}s from the MP4, JSON says ${data.duration}s.`);
    }
    const speed = speedPlan(raw, data.speeds);
    if (!speed.segments.length) throw new Error(`${id} is shorter than one frame after speed changes.`);
    const voiceFile = ['mp3', 'wav', 'm4a'].map(ext => join(root, 'voice', id.slice(0, 2) + '.' + ext)).find(existsSync);
    const voice = voiceFile && { file: voiceFile, duration: +probe(voiceFile, 'a').duration };
    const length = Math.max(speed.duration, voice ? voice.duration + lead(id) + 0.55 : 0);
    const fade = transition(ids[i - 1], id);
    // Round absolute boundaries, never the individual 13.5-frame overlaps.
    cursor -= fade.duration;
    const start = frame(cursor);
    cursor += length;
    const end = frame(cursor);
    const frames = end - start;
    if (length <= fade.duration || (i + 1 < ids.length && length <= transition(id, ids[i + 1]).duration)) {
      throw new Error(`${id} (${round(length)}s) is too short for its transition.`);
    }
    const cameras = camera ? data.cameras.map(c => ({ ...c, t: speed.retime(c.t) })) : [];
    const marks = data.marks.map(({ t, title, sub }, k) => {
      const png = join(root, 'out', 'lt', `${id}-${k}.png`);
      const exists = existsSync(png);
      if (!exists) console.warn(`Warning: missing ${relative(process.cwd(), png)}, skipping this overlay.`);
      const local = speed.retime(t);
      const next = data.marks[k + 1];
      const until = Math.min(local + 4, next ? speed.retime(next.t) - 0.2 : Infinity, frames / FPS);
      return { t: local, title, sub, first: frame(local), last: frame(until), png: exists ? png : null };
    });
    return { id, file, raw, voice, fade, start, end, frames, segments: speed.segments, cameras, marks };
  });
}

// Use accurate input seeks for each segment. This avoids queuing all of a
// long 1080p recording in the unused branches of a split/trim graph.
function renderScene(scene, cache) {
  const { id, file, frames, segments, cameras, marks } = scene;
  const target = join(cache, id + '.mp4');
  const key = createHash('sha256');
  for (const name of ['assemble.mjs', 'camera.mjs', 'speed-badge.mjs', 'speed-badge.pam.gz']) {
    key.update(readFileSync(join(import.meta.dirname, name)));
  }
  for (const media of [file, ...marks.map(m => m.png).filter(Boolean)]) {
    const { size, mtimeMs } = statSync(media);
    key.update(JSON.stringify([media, size, mtimeMs]));
  }
  // Voice is mixed in the final pass. A new take only affects the picture
  // if it changes the number of frames in the scene.
  key.update(JSON.stringify({ frames, segments, cameras, marks }));
  const digest = key.digest('hex');
  const stamp = join(cache, id + '.sha256');
  if (existsSync(target) && existsSync(stamp) && readFileSync(stamp, 'utf8') === digest) {
    console.log(`${id}  ${round(frames / FPS)}s  cached`);
    return target;
  }

  console.log(`${id}  ${round(frames / FPS)}s  rendering`);
  const args = [], filters = [];
  let index = 0;
  function input(...options) {
    args.push(...options);
    return index++;
  }
  const parts = segments.map(({ t, end, factor, first, last }, i) => {
    const seek = Math.min(t, Math.max(0, scene.raw - 1 / FPS));
    const src = input('-ss', String(round(seek)), '-t', String(round(Math.max(1 / FPS, end - seek))), '-i', file);
    filters.push(`[${src}:v]settb=AVTB,setpts=(PTS-STARTPTS)/${factor},` +
      `tpad=stop_mode=clone:stop=2,fps=${FPS},tpad=stop_mode=clone:stop=-1,` +
      `trim=end_frame=${last - first},settb=1/${FPS},setpts=N[part${i}]`);
    return `[part${i}]`;
  });
  const concat = parts.length === 1 ? 'null' : `concat=n=${parts.length}:v=1:a=0`;
  filters.push(`${parts.join('')}${concat},settb=1/${FPS},setpts=N,` +
    `scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p,${cameraFilter(cameras, FPS)},` +
    // Hold the last camera frame beneath the timed overlays, so the badge
    // disappears and captions can still fade during a long narration tail.
    `tpad=stop_mode=clone:stop=-1,trim=end_frame=${frames}[base]`);

  let layer = '[base]';
  function overlay(source, first, last, position) {
    const next = `[layer${source}]`;
    filters.push(`${layer}[art${source}]overlay=${position}:enable='between(n,${first},${last - 1})'${next}`);
    layer = next;
  }
  for (const { first, last, factor } of segments) {
    if (factor <= 1) continue;
    const badge = join(cache, `speed-${factor}.pam`);
    writeSpeedBadge(badge, factor);
    const src = input('-i', badge);
    filters.push(`[${src}:v]format=yuva420p[art${src}]`);
    overlay(src, first, last, 'W-w-96:H-h-96');
  }
  for (const { first, last, png } of marks) {
    if (!png || last <= first) continue;
    const src = input('-framerate', String(FPS), '-i', png);
    const count = last - first;
    const fade = Math.min(0.25, count / (2 * FPS));
    filters.push(`[${src}:v]format=yuva420p,loop=loop=-1:size=1,trim=end_frame=${count},` +
      `settb=1/${FPS},setpts=N,fade=t=in:alpha=1:d=${round(fade)},` +
      `fade=t=out:alpha=1:st=${round(count / FPS - fade)}:d=${round(fade)},setpts=PTS+${first}[art${src}]`);
    overlay(src, first, last, '0:0:eof_action=pass');
  }
  const tmp = join(cache, `${id}.${process.pid}.mp4`);
  encode([...args, '-filter_complex', filters.join(';'), '-map', layer, '-an',
    '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
  const actual = probe(tmp, 'v');
  if (+actual.nb_frames !== frames) throw new Error(`${id}: expected ${frames} frames, encoded ${actual.nb_frames}`);
  renameSync(tmp, target);
  writeFileSync(stamp, digest);
  return target;
}

function finish(scenes, movies, out) {
  const args = movies.flatMap(movie => ['-threads', '2', '-i', movie]);
  const frames = scenes.at(-1).end;
  const filters = movies.map((_, i) => `[${i}:v]settb=1/60000,setpts=N*${60000 / FPS}[v${i}]`);
  let picture = '[v0]';
  for (let i = 1; i < scenes.length; i++) {
    const { start, fade } = scenes[i];
    filters.push(`${picture}[v${i}]xfade=transition=${fade.name}:duration=${fade.duration}:offset=${seconds(start)}[mix${i}]`);
    picture = `[mix${i}]`;
  }
  filters.push(`${picture}format=yuv420p[video]`);

  // A finite stereo bed gives silence even if every voice is absent.
  // Delays are absolute sample positions, independent of xfade and file PTS.
  filters.push(`anullsrc=r=${RATE}:cl=stereo,atrim=end_sample=${frames * RATE / FPS}[silence]`);
  const tracks = ['[silence]'];
  for (const { id, start, voice } of scenes) {
    if (!voice) continue;
    const stream = movies.length + tracks.length - 1;
    const offset = Math.round((start / FPS + lead(id)) * RATE);
    args.push('-i', voice.file);
    filters.push(`[${stream}:a:0]aresample=${RATE},aformat=channel_layouts=stereo,asetpts=N/SR/TB,` +
      `atrim=end_sample=${Math.round(voice.duration * RATE)},adelay=${offset}S:all=1[a${stream}]`);
    tracks.push(`[a${stream}]`);
  }
  filters.push(`${tracks.join('')}amix=inputs=${tracks.length}:duration=first:normalize=0[audio]`);
  const tmp = `${out}.${process.pid}.mp4`;
  encode([...args, '-filter_complex', filters.join(';'), '-map', '[video]', '-map', '[audio]',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'fast', '-crf', '18', '-r', String(FPS),
    '-c:a', 'aac', '-ar', String(RATE), '-ac', '2', '-b:a', '192k', '-movflags', '+faststart', tmp]);
  const actual = probe(tmp, 'v');
  if (+actual.nb_frames !== frames) throw new Error(`Expected ${frames} final frames, encoded ${actual.nb_frames}`);
  renameSync(tmp, out);
}

function main() {
  const settings = options();
  if (!settings) return;
  const { root, cache, out } = settings;
  const scenes = plan(settings);
  mkdirSync(cache, { recursive: true });
  mkdirSync(dirname(out), { recursive: true });
  mkdirSync(join(root, 'out'), { recursive: true });
  const movies = scenes.map(scene => renderScene(scene, cache));
  console.log('Encoding transitions and audio…');
  finish(scenes, movies, out);
  const timeline = {
    duration: round(scenes.at(-1).end / FPS),
    scenes: scenes.map(({ id, start, end, marks, voice }) => ({
      id, start: round(start / FPS), end: round(end / FPS),
      narrationStart: voice ? round(start / FPS + lead(id)) : null,
      marks: marks.map(({ t, title, sub }) => ({ t: round(start / FPS + t), title, sub })),
    })),
  };
  const path = join(root, 'out', 'timeline.json');
  writeFileSync(path, JSON.stringify(timeline, null, 2) + '\n');
  console.log(`Total length ${timeline.duration}s (${scenes.at(-1).end} frames)\n${out}\n${path}`);
}

try {
  main();
} catch (error) {
  console.error('assemble:', error.message);
  process.exitCode = 1;
}

