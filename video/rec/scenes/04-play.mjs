export const meta = { id: '04-play', target: 26 };

export default async function scene(h) {
  await h.go('#/trip/whistle/play');
  await h.waitFor('.st-follow'); // Shown once the trip map is ready.
  await h.wait(1200);
  h.mark('Play the trip', 'Every hand-off, on the map');
  await h.click('.st-play');

  // Staffed stretches play faster in the edit; the pause on the gap title stays at normal speed.
  const deadline = performance.now() + 40_000;
  const watch = selector => h.waitFor(selector, { timeout: Math.max(1, Math.ceil(deadline - performance.now())) });
  try {
    h.speed(2.5);
    await watch('.st-beat strong');
    h.speed(1);
    h.mark('Where help stops', '246 m on your own');
    // The whole 246 m plays at normal speed: it is the point of the film.
    await watch('.st-panel[data-owner="transit"]');
    h.speed(2.5);
    await watch('.st-ending strong');
  } finally {
    h.speed(1);
  }

  // Changing Dad's pace moves arrival past the last train: the verdict beside the map changes.
  h.mark('Your guess, your answer', 'Change a number nobody publishes');
  await h.wait(700);
  const pace = await h.find('.st-rail .st-dial:first-child .st-choices button', 'Unhurried');
  await h.click(pace, { ms: 1000 });
  await h.waitFor('.st-verdict', { text: 'Misses the last train' });
  await h.camera('.st-verdict', 1.3, { ms: 700 });
  await h.wait(700 + 3800);
  await h.camera(null, 1, { ms: 600 });
  await h.wait(700);
}
