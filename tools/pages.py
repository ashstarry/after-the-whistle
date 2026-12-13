#!/usr/bin/env python3
"""Build a static copy of the site for GitHub Pages.

    python3 tools/pages.py <output folder>      (the app must be running on localhost:4174)

The copy holds the pages, the pictures and a saved answer for every read-only server call.
It cannot read pages live: typed trips, live reads and new translations need the app itself.
"""
import json, os, shutil, sys, urllib.request, urllib.parse
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
OUT = sys.argv[1]
BASE = "http://localhost:4174"

def get(path):
    with urllib.request.urlopen(BASE + path, timeout=60) as r: return r.read()
def save(rel, data):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "wb").write(data)

shutil.copytree(os.path.join(SRC, "web"), OUT, dirs_exist_ok=True,
                ignore=shutil.ignore_patterns(".DS_Store", "*.test.js", "*-dev.html", "styleguide.html", "candidates"))
for name in ("cases", "sources", "city", "stats", "languages"):
    save(f"api/{name}.json", get("/api/" + name))
# The copy has no keys and no server: say so, and the trip box explains it.
health = json.loads(get("/api/health")); health.update(tavily=False, claude=False, saved=True)
save("api/health.json", json.dumps(health).encode())
alerts = json.loads(get("/api/alerts")); alerts["archived"] = True   # shown as "Saved lift alerts"
save("api/alerts.json", json.dumps(alerts).encode())
for case in json.loads(get("/api/cases")):
    cid = case["id"]; q = urllib.parse.quote(cid)
    save(f"api/cases/{cid}.json", get("/api/cases/" + q))
    folder = os.path.join(SRC, "data", "cases", cid, "i18n")
    for f in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        lang = f[:-5]
        try: save(f"api/cases/{cid}/translate/{lang}.json", get(f"/api/cases/{q}/translate?lang={urllib.parse.quote(lang)}"))
        except Exception as e: print("skipped", cid, lang, e)

SHIM = r"""// Static copy: answer server calls from saved files. Nothing here reads pages live.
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
"""
save("static.js", SHIM.encode())
p = os.path.join(OUT, "index.html"); html = open(p).read()
tag = '<script type="module" src="main.js"></script>'
assert tag in html
open(p, "w").write(html.replace(tag, '<script src="static.js"></script>\n  ' + tag))
save(".nojekyll", b"")
print("built", OUT)
