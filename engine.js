// All times are minutes from clock.zero. No system clock or map dependency.
export function defaults(data) {
  return Object.fromEntries(data.dials.map(d => [d.id, d.default]));
}

// The case supplies local time. Don't infer a kickoff or a timezone from
// the viewer's device. Show a departure minute only once it has started.
export function tripTime(clock, t) {
  const minutes = Math.floor(t);
  const offset = minutes + ' min';
  const start = /^(1[0-2]|0?[1-9]):([0-5]\d)\s*([ap])m$/i.exec(clock.zeroClock?.trim?.() ?? '');
  if (!start) return { primary: offset, secondary: 'after ' + clock.zero, offset };
  const local = (start[1] % 12 * 60 + Number(start[2]) +
    (start[3].toLowerCase() === 'p' ? 720 : 0) + minutes) % 1440;
  const primary = (Math.floor(local / 60) % 12 || 12) + ':' +
    String(local % 60).padStart(2, '0') + (local < 720 ? ' am' : ' pm');
  return { primary, secondary: offset + ' after ' + clock.zero, offset };
}

function duration(rule, state, start, deadline) {
  if ('fixed' in rule) return rule.fixed;
  if ('dial' in rule) return Number(state[rule.dial]);
  if ('by' in rule) return rule.values[state[rule.by]];
  if (rule.until === 'deadline') return Math.max(0, (deadline ?? start) - start);
  throw new Error('Unknown duration');
}

// Unscheduled rides share geometry with a timed leg. Compare the stops too,
// so alternatives that do not board this vehicle leave it at the station.
export function rideLeg(data, mover) {
  return data.legs.find(l => l.path?.length && l.minutes.fixed !== 0 &&
    String(l.path[0]) === String(mover.path[0]) &&
    String(l.path.at(-1)) === String(mover.path.at(-1)));
}

export function plan(data, values = {}) {
  const state = { ...defaults(data), ...values };
  const deadline = data.deadline?.t ?? null;
  let cursor = 0, arrive = 0, unowned = 0;
  const legs = [];
  const rides = new Set(data.map?.movers?.map(m => rideLeg(data, m)));
  for (const leg of data.legs) {
    if (!Object.entries(leg.when ?? {}).every(([k, v]) => state[k] === v)) continue;
    const minutes = duration(leg.minutes, state, cursor, deadline);
    const end = cursor + minutes;
    const timing = { id: leg.id, owner: leg.owner, start: cursor, end, minutes };
    if (rides.has(leg) || leg.riding) timing.riding = true;
    // A zero-clock path is a map preview. Jumping to its endpoint would
    // teleport the traveler away from the boarding stop on the last frame.
    if (leg.path && leg.minutes.fixed === 0) timing.preview = true;
    legs.push(timing);
    if (data.owners?.[leg.owner]?.kind === 'none') unowned += minutes;
    if (!leg.minutes.until) arrive = end;
    cursor = end;
  }

  const slack = deadline == null ? null : deadline - arrive;
  const rules = data.verdict;
  const result = rules.mode === 'total' ? (cursor > rules.tightAbove ? 'tight' : 'ok')
    : slack == null ? 'open' : slack < 0 ? 'miss' : slack < rules.tightBelow ? 'tight' : 'ok';
  const copy = rules[result] ?? rules.total ?? rules.ok ?? rules;
  const fields = { slack, late: Math.max(0, -slack), arrive, total: cursor, unowned };
  const format = (text = '') => text.replace(/\{(slack|late|arrive|total|unowned)\}/g,
    (_, key) => fields[key] == null ? '' : String(+fields[key].toFixed(6)));
  const verdict = { state: result, k: format(copy.k), n: format(copy.n), s: format(copy.s) };

  const departures = (data.departures ?? []).map(({ t, label }) => ({
    t, label, state: t < arrive ? 'gone' : 'ahead',
  }));
  const yours = departures.filter(d => d.state === 'ahead' && (deadline == null || d.t <= deadline))
    .sort((a, b) => a.t - b.t)[0];
  if (yours) yours.state = 'yours';
  return { legs, arrive, deadline, slack, verdict, departures };
}

// Only compare durations. A pace or switch need not have a "worst" label.
export function decidingGuess(data, values = {}) {
  if (!data.deadline || plan(data, values).verdict.state === 'miss') return null;
  let guess = null, latest = data.deadline.t;
  for (const dial of data.dials) {
    if (!dial.unknown) continue;
    let worst;
    if (dial.type === 'range' && dial.unit === 'min') worst = dial.max;
    else if (dial.type === 'choice' && dial.options.every(o => Number.isFinite(o.minutes))) {
      worst = dial.options.reduce((a, b) => a.minutes >= b.minutes ? a : b).id;
    } else continue;
    const trial = plan(data, { ...values, [dial.id]: worst });
    if (trial.verdict.state === 'miss' && trial.arrive > latest) {
      latest = trial.arrive;
      guess = { dial, worst };
    }
  }
  return guess;
}

export function sceneAt(plan, t) {
  return (plan.legs.find(leg => t < leg.end) ?? plan.legs.findLast(l => !l.preview))?.id;
}

// Trip minutes shown per second of screen time. A stretch nobody covers plays
// slower than one with staff. No stretch flashes by or drags: each one is on
// screen for at least SHORTEST seconds and at most LONGEST.
const SHORTEST = 2.4, LONGEST = { none: 7, owned: 4.5 };
export function playbackRate(data, leg) {
  const none = data.owners[leg.owner].kind === 'none';
  const base = none ? 1 : 3;
  const minutes = typeof leg.minutes === 'number' ? leg.minutes : leg.end - leg.start;
  if (!(minutes > 0)) return base;
  const seconds = Math.min(Math.max(minutes / base, SHORTEST), none ? LONGEST.none : LONGEST.owned);
  return minutes / seconds;
}

// Spend real seconds up to each boundary, then use the next leg's pace.
// The caller can stop exactly at a gap or boarding, even on a slow frame.
export function advancePlayback(data, plan, t, seconds, stop) {
  for (const leg of plan.legs) {
    if (leg.end <= t) continue;
    const rate = playbackRate(data, leg);
    const boundary = Math.min(leg.end, stop);
    const needed = (boundary - t) / rate;
    if (seconds < needed) return t + seconds * rate;
    if (boundary === stop) return stop;
    seconds -= needed;
    t = boundary;
  }
  // A scheduled departure may follow the last timed walking leg.
  return Math.min(stop, t + seconds * 3);
}

// Measure in local meters so short and long edges have the same travel speed.
function along(path, distance) {
  const lengths = [0];
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1], [u, v] = path[i];
    const dx = (u - x) * Math.cos((y + v) * Math.PI / 360);
    lengths.push(lengths[i - 1] + Math.hypot(dx, v - y) * Math.PI * 6371000 / 180);
  }
  const d = distance(lengths.at(-1));
  if (d <= 0) return [...path[0]];
  const i = lengths.findIndex(m => m >= d);
  if (i < 0) return [...path.at(-1)];
  const f = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
  return path[i].map((x, j) => path[i - 1][j] + f * (x - path[i - 1][j]));
}

// Visual easing shared by vehicles and passengers. Scheduled departures
// accelerate out of view. Timed rides slow to a stop at the next connection.
export function moverOffset(elapsed) {
  return 240 * Math.max(0, elapsed) ** 2;
}

export function rideProgress(time, t) {
  const u = Math.min(1, Math.max(0, (t - time.start) / time.minutes));
  return u * u * (3 - 2 * u);
}

// Independently mapped footpaths, stop pins and tracks can be a few meters
// apart. Join the ends for the animation without changing the route evidence.
function blend(a, b, f) {
  if (f >= 1) return b;
  return a.map((value, i) => value + f * (b[i] - value));
}

export function whereAt(data, plan, t) {
  const legId = sceneAt(plan, t);
  const leg = data.legs.find(l => l.id === legId);
  const time = plan.legs.find(l => l.id === legId);
  const ride = plan.departures.find(d => d.state === 'yours' && t > d.t);
  const mover = ride && data.map?.movers?.find(m => m.departures?.includes(ride.t));
  if (mover && legId === plan.legs.findLast(l => !l.preview).id) {
    const elapsed = t - ride.t;
    const vehicle = along(mover.path, () => moverOffset(elapsed));
    return {
      legId, riding: true, label: mover.label ?? ride.label,
      position: blend(leg.at ?? leg.path.at(-1), vehicle, elapsed / 0.25),
    };
  }
  const fraction = time.riding ? rideProgress(time, t) : time.minutes ? (t - time.start) / time.minutes : 1;
  let position = leg.path?.length ? along(leg.path, len => len * fraction) : [...leg.at];
  if (!time.riding && time.minutes) {
    const join = Math.min(0.5, time.minutes / 2);
    if (leg.path && t - time.start < join) {
      const prev = plan.legs.findLast(l => l.minutes && l.end === time.start);
      const from = prev && data.legs.find(l => l.id === prev.id);
      const stop = from?.at ?? from?.path.at(-1);
      if (stop && String(stop) !== String(leg.path[0])) position = blend(stop, position, (t - time.start) / join);
    }
    if (time.end - t < join) {
      const next = plan.legs.find(l => l.start === time.end && !l.preview && (l.minutes || l === plan.legs.at(-1)));
      const to = next && data.legs.find(l => l.id === next.id);
      const stop = to?.at ?? (next?.riding && to.path[0]);
      if (stop && String(stop) !== String(leg.at ?? leg.path.at(-1))) {
        position = blend(position, stop, 1 - (time.end - t) / join);
      }
    }
  }
  return { legId, position, label: leg.who ?? leg.label, riding: !!time.riding };
}
