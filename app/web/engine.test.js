import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { defaults, plan, decidingGuess, sceneAt, whereAt, tripTime, advancePlayback, playbackRate } from './engine.js';
import { tripForPlan, comparison, detourBudget, planLink, cardForPlan } from './replan.js';

const file = new URL('../data/cases/whistle/case.json', import.meta.url);
const whistle = JSON.parse(readFileSync(file, 'utf8'));
const airport = JSON.parse(readFileSync(new URL('../airport/case.json', file), 'utf8'));

function checkedTrip(trip, result, demo = '') {
  const query = new URLSearchParams({ demo });
  const lastRead = () => ({ pages: [{ result }], summary: {} });
  return tripForPlan(trip, { query, lastRead, rechecks: new Map() }, Date.parse('2026-12-12T19:00:00Z'));
}

test('the detour budget depends on pace and seats, not the detour estimate', () => {
  assert.equal(detourBudget(whistle, plan(whistle)), 20);
  assert.equal(detourBudget(whistle, plan(whistle, { detour: 25 })), 20);
  assert.equal(detourBudget(whistle, plan(whistle, { pace: 'unhurried' })), 8);
  assert.equal(detourBudget(whistle, plan(whistle, { seat: true })), 24);
});

test('only recent verified airport facts switch routes, with both margins available', () => {
  const outage = { id: 'st-seatac-lift', read: '2026-12-12T18:59:00Z', impact: false,
    quote: 'SeaTac/Airport Station - South elevator closed.', finding: 'South elevator closed' };
  const rerouted = checkedTrip(airport, outage);
  assert.equal(plan(rerouted).slack, -1);
  assert.ok(plan(rerouted).legs.some(leg => leg.id === 'detour'));
  assert.equal(plan(airport).slack, 1);
  const restored = { ...outage, impact: true, finding: 'South elevator open',
    quote: 'SeaTac/Airport Station - South elevator back in service.' };
  assert.equal(plan(checkedTrip(airport, restored)).slack, 1);
  for (const other of [{ archived: true }, { read: '2026-12-12T18:40:00Z' }, { impact: 'false' }, { quote: '' },
    { impact: null }, { id: 'other-station' }]) {
    const trip = checkedTrip(airport, { ...outage, ...other });
    assert.equal(trip.update.lift, null);
    const { rows } = comparison(trip, defaults(trip), plan(trip));
    assert.deepEqual(rows.map(r => r.value), ['1 min early', '1 min late']);
  }
  const demo = checkedTrip(airport, outage, 'restored');
  assert.equal(demo.update.checked, null);
  assert.equal(plan(demo).slack, 1);
  assert.equal(planLink(demo, 'card'), '#/trip/airport/card?demo=restored');
});

test('a new S Line timetable changes the track, boarding, budget and card together', () => {
  const reading = { id: 'st-gameday', read: '2026-12-12T18:59:00Z', impact: [10, 20, 30],
    finding: 'Last train 30 minutes after the game',
    quote: 'S Line trains depart King Street Station 10, 20 and 30 minutes after the game ends.' };
  const updated = checkedTrip(whistle, reading);
  const result = plan(updated);
  assert.equal(result.slack, -5);
  assert.equal(result.verdict.state, 'miss');
  assert.equal(detourBudget(updated, result), 5);
  assert.deepEqual(result.departures.map(d => d.t), reading.impact);
  assert.deepEqual(updated.map.movers[0].departures, reading.impact);
  assert.equal(updated.legs.at(-1).scene.plates[0].quote, reading.quote);
  assert.match(cardForPlan(updated, whistle.card).steps[4].text, /30 minutes/);
  assert.deepEqual(comparison(updated, defaults(updated), result).rows.map(row => row.value),
    ['10 min early', '5 min late']);
  assert.equal(plan(whistle).deadline, 45);
  assert.equal(whistle.map.movers[0].departures.at(-1), 45);
  assert.match(whistle.card.steps[4].text, /45 minutes/);
  const demo = checkedTrip(whistle, reading, 'later');
  assert.equal(plan(demo).slack, 20);
  assert.match(cardForPlan(demo, whistle.card).steps[4].text, /Demo.*55 minutes/);
  assert.ok(!demo.legs.at(-1).scene.plates.some(p => p.source === 'st-gameday'));
  for (const impact of [null, '30', [20, 10, 30], [10, 20, 20], [5, 15], [10, 20, 151]]) {
    assert.equal(plan(checkedTrip(whistle, { ...reading, impact })).deadline, 45);
  }
});

test('stage times use completed minutes and keep the offset in words', () => {
  const clock = { zero: 'the start' };
  for (const zeroClock of [undefined, '', 'unknown', '13:60 pm']) {
    assert.deepEqual(tripTime({ ...clock, zeroClock }, 21.99),
      { primary: '21 min', secondary: 'after the start', offset: '21 min' });
  }
  assert.deepEqual(tripTime({ ...clock, zeroClock: '10:05 am' }, 21),
    { primary: '10:26 am', secondary: '21 min after the start', offset: '21 min' });
  for (const [zeroClock, minutes, expected] of [
    ['10:30 pm', 76, '11:46 pm'], ['11:10 pm', 56, '12:06 am'],
    ['11:59 AM', 1, '12:00 pm'], ['12:01 pm', 65, '1:06 pm'], ['12:00 am', 0, '12:00 am'],
  ]) assert.equal(tripTime({ ...clock, zeroClock }, minutes).primary, expected);
});

test('default arrival excludes the wait at the stop', () => {
  const p = plan(whistle, defaults(whistle));
  assert.equal(p.arrive, 35);
  assert.equal(p.slack, 10);
  assert.equal(p.verdict.state, 'ok');
  assert.equal(p.departures.find(d => d.state === 'yours').t, p.deadline);
  assert.equal(whereAt(whistle, p, p.deadline + 0.5).riding, true);
});

test('playback can stop exactly at the first gap and then at boarding', () => {
  const p = plan(whistle);
  const gap = p.legs.find(l => whistle.owners[l.owner].kind === 'none');
  assert.equal(advancePlayback(whistle, p, 0, 1, gap.start), 3);
  assert.equal(advancePlayback(whistle, p, gap.start - .5, 1, gap.start), gap.start);
  assert.equal(advancePlayback(whistle, p, gap.start, 1, p.deadline), gap.start + 1);
  assert.equal(advancePlayback(whistle, p, p.deadline - 1, 1, p.deadline), p.deadline);
});

test('a longer detour at an unhurried pace misses by six minutes', () => {
  const p = plan(whistle, { pace: 'unhurried', detour: 14 });
  assert.equal(p.slack, -6);
  assert.equal(p.verdict.state, 'miss');
  assert.ok(p.departures.every(d => d.state === 'gone'));
  assert.ok(p.legs.every(l => l.end >= l.start));
  assert.equal(whereAt(whistle, p, whistle.clock.max).riding, false);
});

test('scrubbing walks the actual geometry continuously, including joins', () => {
  const pace = whistle.dials.find(d => d.id === 'pace');
  const detour = whistle.dials.find(d => d.id === 'detour');
  const settings = pace.options.flatMap(option =>
    Array.from({ length: detour.max - detour.min + 1 }, (_, i) => ({ pace: option.id, detour: detour.min + i })));
  for (const values of settings) {
    const p = plan(whistle, values);
    let prev = whereAt(whistle, p, 0);
    for (let t = 0.25; t <= Math.max(whistle.clock.max, p.arrive); t += 0.25) {
      const next = whereAt(whistle, p, t);
      assert.equal(next.legId, sceneAt(p, t));
      assert.equal(next.riding, p.slack >= 0 && t > p.deadline);
      const [x, y] = prev.position, [u, v] = next.position;
      const meters = 111320 * Math.hypot((x - u) * Math.cos(y * Math.PI / 180), y - v);
      assert.ok(next.riding || prev.riding || meters <= 80, JSON.stringify(values) + ' jump at +' + t);
      prev = next;
    }
  }
});

const example = {
  dials: [{ id: 'working', default: true }, { id: 'wait', default: 3 }],
  legs: [
    { id: 'a', owner: 'one', at: [0, 0], minutes: { dial: 'wait' } },
    { id: 'b', owner: 'two', when: { working: true }, path: [[0, 0], [0, 0.001], [0, 0.004]], minutes: { fixed: 4 } },
    { id: 'c', owner: 'two', when: { working: false }, at: [0, 0], minutes: { fixed: 9 } },
  ],
  verdict: { mode: 'total', tightAbove: 8, ok: { k: 'Time', n: '{total}', s: '{arrive}' } },
};

test('a frame crossing owners uses the remaining seconds at the new pace', () => {
  const data = {
    ...example, owners: { one: { kind: 'host' }, two: { kind: 'none' } },
    legs: [...example.legs, { id: 'd', owner: 'one', minutes: { fixed: 4 } }],
  };
  const p = plan(data);
  const step = (t, dt) => advancePlayback(data, p, t, dt, 13);
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
  // Trip minutes per screen second for the three stretches: 3, 7 and 11 are where they end.
  const [a, b, d] = p.legs.map(leg => playbackRate(data, leg));
  near(step(2, 1), 3 + (1 - 1 / a) * b);
  near(step(6.5, 1), 7 + (1 - .5 / b) * d);
  near(step(2, 1), step(step(2, .25), .75));
  assert.equal(step(11, .5), 12.5);
  assert.equal(step(12, 1), 13);
});

test('no stretch flashes by or drags on screen', () => {
  const data = { owners: { staff: { kind: 'transit' }, none: { kind: 'none' } } };
  const seconds = (owner, minutes) => minutes / playbackRate(data, { owner, minutes });
  assert.equal(seconds('staff', 2), 2.4);
  assert.equal(seconds('staff', 9), 3);
  assert.equal(seconds('staff', 50), 4.5);
  assert.equal(seconds('none', 1), 2.4);
  assert.equal(seconds('none', 5), 5);
  assert.equal(seconds('none', 16), 7);
});

test('total trips, switches, boundaries and distance interpolation', () => {
  const p = plan(example);
  assert.equal(p.slack, null);
  assert.deepEqual(p.verdict, { state: 'ok', k: 'Time', n: '7', s: '7' });
  assert.equal(sceneAt(p, 3), 'b');
  assert.deepEqual(whereAt(example, p, 5).position, [0, 0.002]);
  const other = plan(example, { working: false });
  assert.equal(other.arrive, 12);
  assert.equal(sceneAt(other, 20), 'c');
  assert.deepEqual(defaults(example), { working: true, wait: 3 });
});

test('deadline equality, threshold, templates and departure states', () => {
  const data = {
    ...example, deadline: { t: 10 },
    departures: [6, 8, 10].map(t => ({ t, label: String(t) })),
    verdict: { mode: 'deadline', tightBelow: 3, ok: { n: '{slack}' },
      tight: { s: '{arrive} / {slack}' }, miss: { n: '{late}' } },
  };
  assert.deepEqual(plan(data).departures.map(d => d.state), ['gone', 'yours', 'ahead']);
  assert.equal(plan(data).verdict.n, '3');
  assert.equal(plan(data, { wait: 6 }).verdict.s, '10 / 0');
  assert.equal(plan(data, { wait: 7 }).verdict.n, '1');
});

const directory = new URL('../data/cases/', import.meta.url);
const cases = readdirSync(directory, { recursive: true })
  .filter(file => file.endsWith('/case.json'))
  .map(file => JSON.parse(readFileSync(new URL(file, directory), 'utf8')));

test('the deciding guess alone causes the largest miss from the current settings', () => {
  const detour = whistle.dials.find(d => d.id === 'detour');
  assert.deepEqual(decidingGuess(whistle), { dial: detour, worst: 25 });
  assert.equal(decidingGuess(whistle, { detour: 25 }), null);
  assert.equal(decidingGuess(whistle, { detour: 20 })?.dial, detour);
  assert.equal(decidingGuess({ ...whistle, dials: whistle.dials.map(d => ({ ...d, unknown: false })) }), null);
  const airport = cases.find(d => d.id === 'airport');
  assert.equal(decidingGuess(airport).dial.id, 'chair');
  assert.equal(decidingGuess(airport, { chair: 31, pickup: 0 }).dial.id, 'pickup');
  assert.equal(decidingGuess(cases.find(d => d.id === 'dimsum')), null);
  assert.equal(decidingGuess(cases.find(d => d.id === 'encore')), null);
  assert.equal(decidingGuess(cases.find(d => d.id === 'market'), { line: 'booked' }).worst, 'long');
});

test('encore counts only active unowned legs, with equality still ok', () => {
  const data = cases.find(d => d.id === 'encore');
  for (const [values, total, alone, state] of [
    [{}, 40, 12, 'ok'],
    [{ line: 16 }, 41, 12, 'tight'],
    [{ pace: 'unhurried', down: 5 }, 48, 20, 'tight'],
    [{ lift: false, pace: 'unhurried' }, 31, 23, 'ok'],
  ]) {
    const p = plan(data, values);
    assert.equal(p.verdict.state, state);
    assert.equal(p.verdict.n, data.verdict[state].n.replace('{total}', total));
    assert.equal(p.verdict.s, data.verdict[state].s.replace('{unowned}', alone));
    assert.equal(p.slack, null);
  }
});

test('a ride without a timetable boards and alights with the timed leg', () => {
  const data = cases.find(d => d.id === 'encore');
  const p = plan(data);
  const ride = p.legs.find(l => l.riding);
  const vehicle = data.map.movers.find(m => m.kind === 'monorail');
  assert.equal(whereAt(data, p, ride.start - 0.1).riding, false);
  assert.deepEqual(whereAt(data, p, ride.start).position, vehicle.path[0]);
  assert.equal(whereAt(data, p, ride.start + 1).riding, true);
  assert.deepEqual(whereAt(data, p, ride.end).position, vehicle.path.at(-1));
  assert.equal(whereAt(data, p, ride.end).riding, false);
  assert.ok(!plan(data, { lift: false }).legs.some(l => l.riding));
});

function* combinations([dial, ...rest], values = {}) {
  if (!dial) {
    yield values;
    return;
  }
  const options = dial.type === 'choice' ? dial.options.map(o => o.id)
    : dial.type === 'switch' ? [false, true] : [dial.min, dial.default, dial.max];
  for (const option of new Set(options)) {
    yield* combinations(rest, { ...values, [dial.id]: option });
  }
}

for (const data of cases) {
  test(data.id + ' plans and scrubs every dial combination', context => {
    let count = 0;
    const initial = plan(data);
    assert.deepEqual(initial, plan(data, defaults(data)));
    for (const values of combinations(data.dials)) {
      count++;
      const p = plan(data, values);
      assert.ok(p.legs.every(l => Number.isFinite(l.end) && l.end >= l.start));
      for (const field of ['k', 'n', 's']) {
        assert.ok(p.verdict[field]);
        assert.doesNotMatch(p.verdict[field], /[{}]|NaN|undefined/);
      }
      let prev = whereAt(data, p, 0);
      for (let t = 0.25; t <= Math.max(data.clock.max, p.legs.at(-1).end); t += 0.25) {
        const next = whereAt(data, p, t);
        const [x, y] = prev.position, [u, v] = next.position;
        const meters = 111320 * Math.hypot((x - u) * Math.cos(y * Math.PI / 180), y - v);
        assert.ok(Number.isFinite(meters));
        // A ride can cover more than 80 m, but its joins must still meet.
        if (!prev.riding && !next.riding && meters > 80) {
          assert.fail(JSON.stringify(values) + ' jump at +' + t + ' of ' + meters + ' m');
        }
        prev = next;
      }
      for (const join of [...p.legs.map(l => l.end), ...p.departures.map(d => d.t)]) {
        if (!join) continue;
        const [x, y] = whereAt(data, p, join - 1e-6).position;
        const [u, v] = whereAt(data, p, join + 1e-6).position;
        assert.ok(111320 * Math.hypot((x - u) * Math.cos(y * Math.PI / 180), y - v) < 0.01,
          JSON.stringify(values) + ' disconnected stop at +' + join);
      }
    }
    context.diagnostic(count + ' combinations');
  });
}
