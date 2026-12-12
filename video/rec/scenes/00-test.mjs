export const meta = { id: '00-test', target: 8 };
export default async function scene(h) {
  await h.go('#/');
  await h.waitFor('.city-person');
  await h.wait(2000);
  for (const card of (await h.page.$$('#city-trips li')).slice(0, 3)) await h.move(card, { ms: 900 });
  h.mark('Test', 'sub');
  await h.click('.city-check .chip');
  await h.wait(3000);
}
