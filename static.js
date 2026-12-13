// Static copy: answer server calls from saved files. Nothing here reads pages live.
(() => {
  const real = window.fetch.bind(window);
  const off = () => Promise.resolve(new Response('{}', { status: 503, headers: { 'Content-Type': 'application/json' } }));
  window.EventSource = undefined;
  window.fetch = (input, options = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    if (!url.startsWith('/') || url.startsWith('//')) return real(input, options);
    const u = new URL(url, location.origin), p = u.pathname;
    if ((options.method || 'GET') !== 'GET' || p.startsWith('/tiles/') || p === '/openapi.json') return off();
    const m = p.match(/^\/api\/cases\/([^/]+)\/translate$/);
    if (m) return real('api/cases/' + m[1] + '/translate/' + u.searchParams.get('lang') + '.json', { signal: options.signal }).then(r => r.ok ? r : off());
    if (p.startsWith('/api/')) return real(p.slice(1) + '.json', { signal: options.signal });
    return real(p.slice(1), options);
  };
  addEventListener('DOMContentLoaded', () => {
    const note = document.createElement('p');
    note.textContent = 'Saved copy of the demo. Readings and lift alerts were saved on 12 Dec 2026; typing your own trip needs the app running.';
    note.style.cssText = 'margin:0;padding:6px 16px;font-size:14px;text-align:center;background:#fff3c4;color:#3a2c12';
    document.body.prepend(note);
  });
})();
