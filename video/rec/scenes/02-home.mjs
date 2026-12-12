export const meta = { id: '02-home', target: 26 };

export default async function scene(h) {
  await h.go('#/');
  await h.waitFor('.shell-map canvas[aria-describedby="city-trips"]');
  await h.waitFor(() => {
    const portraits = document.querySelectorAll('.city-person .avatar img');
    return portraits.length === 8 && [...portraits].every(img => img.complete && img.naturalWidth && img.checkVisibility());
  });
  const handoff = '.city-person[data-trip="whistle"] .city-handoff';
  await h.waitFor(handoff, { text: '246 m' });
  await h.wait(700);

  h.say(0); // "Here is the problem."
  await h.move(handoff, { ms: 900 });
  await h.camera(handoff, 1.5);
  h.mark('Who is responsible, in order', 'Stadium · 246 m no one · Sound Transit');
  await h.said(150);
  h.say(1); // "Stadium staff help on their side."
  await h.move(`${handoff} .city-runs i:first-of-type`, { ms: 500 });
  await h.said(150);
  h.say(2); // "Sound Transit helps on theirs."
  await h.move(`${handoff} .city-runs i:last-of-type`, { ms: 600 });
  await h.said(150);
  h.say(3); // "The 246 metres in between belong to no one, and no official page says so."
  await h.move(`${handoff} .city-runs b`, { ms: 500 });
  await h.said(300);
  await h.camera(null, 1);
  await h.wait(700);

  h.mark('Eight real trips', 'The people are fictional. The pages are real.');
  h.say(4); // "After the Whistle finds that stretch, for eight real trips around Seattle."
  for (const trip of ['market', 'encore', 'ferry']) {
    await h.move(`.city-card[data-trip="${trip}"]`, { ms: 650 });
    await h.waitFor(`.city-person[data-trip="${trip}"].is-on`);
    await h.wait(800);
  }
  await h.said(200);

  await h.waitFor('.city-check:not(.is-checking)');
  await h.move('.city-check', { ms: 900 });
  h.mark('Live lift alerts', "Sound Transit's alert feed, read by our server");
  h.say(5); // "Lift alerts are read live from Sound Transit."
  await h.click(await h.find('.city-check .chip', 'Check again'));
  await h.waitFor('.city-check.is-checking [role=status]', { text: 'Asking Sound Transit' });
  await h.waitFor('.city-check:not(.is-checking) [role=status]', { text: 'live from Sound Transit', timeout: 12000 });
  await h.said(100);
  await h.wait(900);
  if (await h.page.evaluate(() => !document.querySelector('.city-alert-list').hidden)) {
    await h.click('.city-alert-list', { ms: 600 });
    await h.waitFor('.city .shell-dialog[open]');
    await h.wait(2000);
    await h.key('Escape');
    await h.waitFor(() => !document.querySelector('.city .shell-dialog[open]'));
  }
  await h.wait(800);
}
