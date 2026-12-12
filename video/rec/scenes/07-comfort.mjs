export const meta = { id: '07-comfort', target: 16 };

export default async function scene(h) {
  await h.go('#/');
  // The hero already has an outline. Show the new one on the next trip.
  const question = '.city-card:not(.is-hero) .city-card-body strong';
  await h.waitFor(question);

  const panel = '.comfort[open]';
  h.say(0); // "And it's built for the people who need it most: larger text, high contrast, calm motion, read aloud, and point to hear."
  await h.click('#shell-comfort', { ms: 850 });
  await h.waitFor(panel);
  h.mark('Comfort settings', 'Text size, contrast, calm motion, plain map, easier taps, read aloud');
  await h.page.evaluate(() => { speechSynthesis.speak = () => {}; });
  await h.wait(900);

  async function enable(field) {
    const control = `${panel} input${field}`;
    await h.click(control, { ms: 650 });
    await h.waitFor(`${control}:checked`);
    await h.wait(700);
  }

  await enable('[name="text"][value="lg"]');
  h.mark('Larger text and high contrast', '');
  await enable('[name="contrast"][value="high"]');

  // Large text pushes the switches below the fold inside the dialog.
  const remaining = await h.page.evaluate(selector => {
    const el = document.querySelector(selector);
    return el.scrollHeight - el.clientHeight - el.scrollTop;
  }, panel);
  if (remaining > 0) await h.scroll(panel, remaining, { ms: 800 });
  await enable('[name="pointRead"]');
  h.mark('Point to hear', 'Rest the pointer on any text and hear it');

  await h.said(150);
  await h.key('Escape');
  h.say(1); // "Every screen passes our automated accessibility checks."
  await h.waitFor(() => !document.querySelector('.comfort[open]'));

  const dy = await h.page.evaluate(selector => {
    const rect = document.querySelector(selector).getBoundingClientRect();
    return rect.top + rect.height / 2 - innerHeight * 0.4;
  }, question);
  if (dy > 0) await h.scroll(null, dy, { ms: 1200 });
  await h.move(question, { ms: 900 });
  await h.waitFor('.city-card.care-reading:hover', { timeout: 2500 });
  await h.said(300);
  await h.wait(700);
}
