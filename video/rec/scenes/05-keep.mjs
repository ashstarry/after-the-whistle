export const meta = { id: '05-keep', target: 16 };

async function scrollTo(h, target, top, ms) {
  const dy = await h.page.evaluate((el, fraction) =>
    el.getBoundingClientRect().top - innerHeight * fraction, target, top);
  await h.scroll(null, dy, { ms });
}

export default async function scene(h) {
  await h.go('#/trip/whistle/card');
  await h.waitFor('.take-card[lang="en"]');
  await h.wait(600);
  h.mark('A card to keep', 'What to settle before you leave home');
  h.say(0); // "You keep a card and a plain checklist."
  await h.said(200);

  const spanish = '.take-languages button[lang="es"]';
  await h.waitFor(spanish);
  await h.move(spanish, { ms: 800 });
  h.mark('Claude translates', '15 languages');
  h.say(1); // "Claude translates them into fifteen languages."
  await h.click(spanish, { ms: 100 });
  await h.waitFor('.take-card[lang="es"]', { timeout: 25000 });
  await h.said(400);

  await h.go('#/trip/whistle/plan');
  await h.waitFor('#plan-question');
  h.mark('A plain checklist', 'Copy it, print it, read it aloud');
  await h.wait(500);
  await h.scroll(null, 460, { ms: 1400 });
  await h.wait(500);

  await h.go('#/sources');
  await h.waitFor('.shell-sources');
  h.mark('How it works', 'Live counts of every Tavily and Claude call');
  h.say(2); // "And How it works lists every source, with live counts of every Tavily and Claude call."
  await h.waitFor('.shell-counts small', { text: 'this session' });
  await scrollTo(h, await h.find('.shell-counts'), 0.4, 900);
  await h.camera('.shell-counts strong', 1.4, { ms: 700 });
  await h.wait(700 + 2000);
  await h.said(200);
  await h.camera(null, 1, { ms: 600 });
  await h.wait(1000);
}
