export const meta = { id: '02-home', target: 31 };

export default async function scene(h) {
  await h.go('#/');
  const start = performance.now();
  await h.waitFor('.shell-map canvas[aria-describedby="city-trips"]');
  await h.waitFor(() => {
    const portraits = document.querySelectorAll('.city-person .avatar img');
    return portraits.length === 8 && [...portraits].every(img =>
      img.complete && img.naturalWidth && img.checkVisibility());
  });
  const handoff = '.city-person[data-trip="whistle"] .city-handoff';
  await h.waitFor(handoff, { text: '246 m' });
  await h.wait(1500);

  // Narration: "Here is the problem…" — the hero label shows stadium, 246 m no one, Sound Transit.
  await h.move(handoff, { ms: 900 });
  await h.camera(handoff, 1.5);
  h.mark('Who is responsible, in order', 'Stadium · 246 m no one · Sound Transit');
  await h.wait(8600);
  await h.camera(null, 1);
  await h.wait(900);

  // "…for eight real trips around Seattle."
  h.mark('Eight real trips', 'The people are fictional. The pages are real.');
  for (const trip of ['encore', 'market', 'whistle']) {
    await h.move(`.city-card[data-trip="${trip}"]`, { ms: 700 });
    await h.waitFor(`.city-person[data-trip="${trip}"].is-on`);
    await h.wait(1300);
  }
  await h.move('.city-key');
  await h.wait(1500);

  // Let the automatic check finish before the manual one changes the status.
  await h.waitFor('.city-check:not(.is-checking)');
  await h.move('.city-check', { ms: 1100 });
  h.mark('Live lift alerts', "Sound Transit's alert feed, read by our server");
  await h.click(await h.find('.city-check .chip', 'Check again'));
  await h.waitFor('.city-check.is-checking [role=status]', { text: 'Asking Sound Transit' });
  await h.waitFor('.city-check:not(.is-checking) [role=status]', { text: 'live from Sound Transit', timeout: 12000 });

  // Allow more time to read the live status if there is no list to show.
  const hasAlerts = await h.page.evaluate(() => !document.querySelector('.city-alert-list').hidden);
  const remaining = meta.target * 1000 - (performance.now() - start);
  const listTime = hasAlerts ? 1070 + 2000 : 0; // Click and read the dialog.
  await h.wait(Math.max(1200, remaining - 800 - listTime));
  if (hasAlerts) {
    await h.click('.city-alert-list');
    await h.waitFor('.city .shell-dialog[open]');
    await h.wait(2000);
    await h.key('Escape');
    await h.waitFor(() => !document.querySelector('.city .shell-dialog[open]'));
  }
  await h.wait(800);
}
