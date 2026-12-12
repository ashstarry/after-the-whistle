import { plan } from './engine.js';

const checks = {
  whistle: {
    source: 'st-gameday',
    demos: { early: [10, 20, 30], later: [10, 20, 55] },
    labels: { early: '15 min earlier', later: '10 min later' },
  },
  airport: {
    source: 'st-seatac-lift',
    demos: { outage: false, restored: true, unknown: null },
    labels: { outage: 'Lift closed', restored: 'Lift open', unknown: 'Unknown' },
  },
};

// Use the latest verified reading for this tab only. A replay, a stale reading
// or the absence of an outage bulletin cannot establish elevator availability.
export function tripForPlan(trip, ctx, now = Date.now()) {
  const check = checks[trip.id];
  if (!check) return trip;
  const selected = ctx.query.get('demo');
  const demo = Object.hasOwn(check.demos, selected) ? selected : null;
  const read = ctx.lastRead(trip);
  const page = read?.pages.find(p => p.result.id === check.source);
  const saved = !read?.replay && !read?.summary.archived ? page?.result : null;
  const result = ctx.rechecks.get(trip.id) ?? saved;
  const age = now - Date.parse(result?.read);
  const fresh = result?.id === check.source && !result.archived && result.quote && result.finding &&
    age >= 0 && age < 10 * 60 * 1000;
  const value = demo ? check.demos[demo] : (fresh ? result.impact : null);
  const update = {
    demo, options: check.labels, source: check.source,
    checked: !demo && fresh ? result.read : null,
    error: demo ? null : result?.error,
  };
  if (!demo && result && !fresh && !update.error) update.error = 'Last check unavailable or expired.';
  const data = { ...trip, update };
  const valid = trip.id === 'whistle' ? validTimetable(value, trip.departures.length) : typeof value === 'boolean';
  update.confirmed = Boolean(update.checked && valid);
  if (update.confirmed) {
    data.sources = trip.sources.map(s => s.id !== check.source ? s :
      { ...s, quote: result.quote, finding: result.finding, read: result.read });
  }
  if (trip.id === 'whistle') {
    update.original = trip.deadline.t;
    return valid ? timetable(data, value) : data;
  }
  update.lift = valid ? value : null;
  data.dials = trip.dials.map(d => d.id === 'lift'
    ? { ...d, default: update.lift ?? d.default, unknown: update.lift == null } : d);
  return data;
}

function validTimetable(times, count) {
  return Array.isArray(times) && times.length === count &&
    times.every((t, i) => Number.isInteger(t) && t > (times[i - 1] ?? 0) && t <= 120);
}

function timetable(data, times) {
  const { update } = data;
  const last = times.at(-1);
  const schedule = 'The last train to Tacoma leaves about ' + last + ' minutes after the game ends.';
  const source = data.sources.find(s => s.id === update.source);
  data.deadline = { ...data.deadline, t: last };
  data.departures = data.departures.map((d, i) => ({ ...d, t: times[i] }));
  data.map = { ...data.map, movers: data.map.movers.map(m => ({ ...m, departures: times })) };
  data.verdict = { ...data.verdict, ok: { ...data.verdict.ok,
    s: 'On the platform {arrive} minutes after the whistle.' } };
  data.sources = data.sources.map(s => s !== source ? s : {
    ...s, pin: { ...s.pin, sub: (update.demo ? 'Demo · ' : '') + last + ' min after the game' },
  });
  data.legs = data.legs.map(leg => {
    if (leg.id !== 'platform') return leg;
    const plates = leg.scene.plates.filter(p => p.source !== update.source);
    if (!update.demo) plates.unshift({ source: source.id, quote: source.quote, kind: 'normal' });
    const text = (update.demo ? 'Demo · ' : '') + schedule + ' ' + data.verdict.miss.s;
    return { ...leg, scene: { ...leg.scene, text, plates } };
  });
  return data;
}

// Replace only the affected instruction. Saved translations describe the original
// plan, so mark the new line as English for both screen readers and speech.
export function cardForPlan(trip, card) {
  const update = trip.update;
  if (!update || (!update.demo && !update.error && !update.checked)) return card;
  const index = trip.card.steps.findIndex(step => step.source === update.source);
  let text;
  if (trip.id === 'whistle') {
    if (update.confirmed && trip.deadline.t === update.original) return card;
    text = !update.confirmed && !update.demo ? 'Check the last train time with Sound Transit. The saved schedule is unconfirmed.'
      : 'The last train to Tacoma leaves about ' + trip.deadline.t + ' minutes after the game ends.';
  } else {
    if (update.lift === false) text = 'South elevator closed. Confirm the north elevator before leaving.';
    else if (update.lift === true) text = 'Use the south elevator to the platform.';
    else text = 'Confirm which elevator is open before heading to the platform.';
    text += ' The last train leaves at 12:06 am and reaches Westlake at 12:45 am.';
  }
  if (update.demo) text = 'Demo · ' + text;
  return { ...card, steps: card.steps.map((s, i) => i === index ? { ...s, text, lang: 'en' } : s) };
}

export function planLink(trip, view, params = {}) {
  const query = new URLSearchParams(params);
  if (trip.update?.demo) query.set('demo', trip.update.demo);
  const search = query.toString();
  return '#/trip/' + trip.id + '/' + view + (search ? '?' + search : '');
}

export function detourBudget(trip, result) {
  if (trip.id !== 'whistle') return null;
  const detour = result.legs.find(l => l.id === 'detour');
  return detour.minutes + result.slack;
}

function margin(slack) {
  if (slack === 0) return 'No time to spare';
  return Math.abs(slack) + (slack > 0 ? ' min early' : ' min late');
}

export function comparison(trip, values, result) {
  if (trip.id === 'whistle') {
    const budget = detourBudget(trip, result);
    let hint = budget <= 0 ? 'Even without a detour, there’s no boarding time left.'
      : 'The detour must take less than ' + budget + ' min to leave time for boarding.';
    const { original, confirmed, error, checked } = trip.update;
    if (!confirmed && (checked || error)) hint = 'Schedule unconfirmed. Using the saved times. ' + hint;
    const rows = original === result.deadline ? [] : [
      { label: 'Saved · +' + original + ' min', value: margin(original - result.arrive) },
      { label: (trip.update.demo ? 'Demo' : 'Updated') + ' · +' + result.deadline + ' min',
        value: margin(result.slack), active: true },
    ];
    return { hint, rows };
  }
  const lift = trip.update.lift;
  const rows = [true, false].map(open => {
    const { slack } = plan(trip, { ...values, lift: open });
    return { label: open ? 'South open' : 'Via north', value: margin(slack), active: values.lift === open };
  });
  let hint = 'South elevator unconfirmed. Check which elevator works before leaving.';
  if (lift !== null) {
    hint = lift ? 'South elevator open.' : 'South elevator closed. Confirm the north elevator before leaving.';
    if (values.lift !== lift) hint += ' Showing your manual override.';
  }
  return { hint, rows };
}
