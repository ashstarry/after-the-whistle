export const meta = { id: '03-reading', target: 21 };

// Each caption arrives with its sentence of the narration.
async function followRead(h) {
  await h.waitFor('.reading-work');
  h.mark('Tavily Extract', 'fetches every official page on the route');
  h.say(0); // "How? Tavily Extract fetches every official page on the route."
  await h.said(150);
  h.mark('Claude Sonnet 5.5', 'reads each page and must quote it exactly');
  h.say(1);
  await h.said(150);
  h.mark('Our code', 'checks every quote word for word');
  h.say(2);
  await h.said(150);
  await h.waitFor('.reading-work [data-lane="judge"][data-state="now"], .reading-headline', { timeout: 60000 });
  h.mark('Claude Opus 5.5', 'weighs the whole trip');
  h.say(3); // "Then Claude Opus compares the pages: who is responsible where, which pages disagree, and what nobody publishes."
  await h.waitFor('.reading-headline', { timeout: 60000 });
}

// The dashed walk is drawn on a canvas. Use the existing MapLibre map to
// project the exit, the eastward bend and the depot after the map settles.
async function gapPoints(page) {
  const prototype = await page.evaluateHandle(async () => {
    const url = new URL('vendor/maplibre/maplibre-gl.mjs', document.baseURI);
    return (await import(url.href)).Map.prototype;
  });
  const maps = await page.queryObjects(prototype);
  try {
    return await page.evaluate(async maps => {
      const map = maps.find(m => m.getCanvas().isConnected && m.getSource('read-gap'));
      if (!map) throw new Error('The reading map has no gap route');
      const data = await map.getSource('read-gap').getData();
      const path = data.features[0].geometry.coordinates;
      const bend = path.reduce((a, b) => b[0] > a[0] ? b : a);
      const { left, top } = map.getCanvas().getBoundingClientRect();
      return [path[0], bend, path.at(-1)].map(at => {
        const { x, y } = map.project(at);
        return { x: left + x, y: top + y };
      });
    }, maps);
  } finally {
    await maps.dispose();
    await prototype.dispose();
  }
}

export default async function scene(h) {
  await h.go('#/');
  const card = '.city-card[data-trip="whistle"]';
  await h.waitFor(card);
  await h.waitFor('.city-person[data-trip="whistle"] .city-handoff');

  // Add the one-use "live" flag after the real link navigates, before the router handles that hashchange.
  await h.page.evaluate(() => {
    window.addEventListener('hashchange', () => {
      if (location.hash === '#/trip/whistle') history.replaceState(history.state, '', '#/trip/whistle?live=1');
    }, { capture: true, once: true });
  });
  await h.click(card, { ms: 850 });
  await followRead(h);

  await h.wait(400);
  await h.camera('.reading-headline', 1.3, { ms: 600 });
  await h.wait(600 + 2200);
  await h.camera(null, 1, { ms: 600 });
  await h.wait(600);

  await h.waitFor('.reading-gap', { text: '246 m' });
  const [exit, bend, depot] = await gapPoints(h.page);
  h.mark('The answer', '246 m between the stadium and the platform belong to no one');
  await h.move(exit, { ms: 800 });
  await h.move(bend, { ms: 900 });
  await h.move(depot, { ms: 1500 });
  await h.said(200);
  await h.wait(1300);
}
