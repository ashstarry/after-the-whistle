export const meta = { id: '06-typed', target: 24 };

const request = "From Northgate to T-Mobile Park for a Mariners game with my mom. She uses a walker and can't do stairs.";
const dialog = 'dialog.anywhere[open]';
const stage = '.anywhere-stages li:is([data-state="now"], [data-state="done"])';

export default async function scene(h) {
  await h.go('#/');
  await h.waitFor('#city-trip-text');
  await h.move('#city-trip-text', { ms: 1000 });
  h.mark('Your own trip', 'Type it, or say it');
  h.say(0); // "Your trip isn't here? Type it,"
  await h.type('#city-trip-text', request, { cps: 44 });
  await h.said(0);
  await h.waitFor('.city-trip .voice-input');
  h.say(1); // "or say it."
  await h.move('.city-trip .voice-input', { ms: 800 });
  await h.said(300);
  await h.click(await h.find('.city-trip button[type="submit"]', 'Read the official pages'), { ms: 900 });

  await h.waitFor(stage, { text: 'Claude reads your trip' });
  const result = h.waitFor('.anywhere-draft, .anywhere-problem:not([hidden])', { timeout: 90000 });
  result.catch(() => {});
  h.mark('Claude', 'understands the request');
  h.say(2); // "Claude works out what you need."
  await h.said(250);
  // The wait for the live read plays five times faster; each caption stays for its sentence.
  h.speed(5);
  try {
    h.mark('Tavily Search', 'finds the official pages');
    h.say(3);
    await h.said(150);
    h.mark('Tavily Extract + Claude', 'read and check every page');
    h.say(4);
    await h.said(150);
    await result;
  } finally {
    h.speed(1);
  }

  const overflow = await h.page.evaluate(() => {
    const problem = document.querySelector('.anywhere-problem:not([hidden])');
    if (problem) throw new Error(problem.innerText);
    const gap = document.querySelector('.anywhere-gap');
    if (!gap || !document.querySelector('.anywhere-handoff') || !document.querySelector('.anywhere-stretches')) {
      throw new Error('The live draft lacks the hand-off strip, gap or stretches needed for scene 06.');
    }
    const footer = document.querySelector('.anywhere-actions');
    return gap.getBoundingClientRect().bottom + 12 - footer.getBoundingClientRect().top;
  });
  if (overflow > 0) await h.scroll(dialog, overflow, { ms: 600 });
  await h.wait(500);
  h.say(5); // "Thirty seconds later, you get the same answer for your own trip."
  await h.wait(900);
  h.mark('Where help stops', 'Found for a trip nobody prepared');
  await h.camera('.anywhere-gap', 1.3);
  await h.wait(800 + 1500);
  await h.said(200);
  await h.camera(null, 1);
  h.say(6); // "It understands other languages, and works beyond Seattle."
  await h.wait(800);
  const rest = await h.page.evaluate(selector => {
    const el = document.querySelector(selector);
    return el.scrollHeight - el.clientHeight - el.scrollTop;
  }, dialog);
  if (rest > 0) await h.scroll(dialog, rest, { ms: Math.min(3200, Math.max(1800, rest * 1.8)) });
  await h.said(300);
  await h.wait(800);
}
