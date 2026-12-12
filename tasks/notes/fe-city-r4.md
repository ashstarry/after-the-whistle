# City and reading, round four

## QA round 3

- **A17, 112 and C3**. The judge’s headline now stays above the map with a persistent comparison directly underneath. Each card shows a finding, publisher and read time. Pages with the same publisher also get their own titles. The listing’s undated wording comes from the finding. The two cards share a row at both laptop widths and stack on phones. The comparison has no scrolling or height limit. At completion the source rows close and the list returns to the top. The left panel keeps its three findings and actions. Opening a quote no longer moves the comparison.
- **111 and C3**. Comparison notes only show a dated older copy caught, using short fixed wording. The change line requires a changed live finding. Missing quotes, matching quotes and stored copies alone add no note. The case owner addressed **130** in the return train finding and reader instructions. I kept the streamed findings and the exact quotes, including the second quote when supplied.
- **113**. Finding tiles and distance tags use the body face with normal spacing.
- **114**. The finished map keeps one distance when a page pin repeats the gap. Selecting that page shows its own caption. A group says how many pages are here. Only compact groups use dots. The whistle case owner also removed the redundant sidewalk pin.
- **115**. On phones only the progress or action strip sticks. The headline, comparison and finding tiles scroll with the page.
- **116**. The trip field comes first. The map portraits remain clickable and the equivalent trip cards keep keyboard focus and map highlighting. The map attribution follows the cards in document order.
- **117**. A labeled two-line field and Read the official pages button follow the introduction. The old bottom box and obsolete dialog CSS are gone. The overview calls the existing planner’s addCard with a detached container and a local anywhere/go query. Typed text stays out of browser history. Empty or whitespace-only input opens the entry form. The existing deep link also works before the first visit story. When the planner is unavailable the field shows its explanation.
- **118**. See if they can is available immediately alongside Skip to all trips. Only the story lines have staggered timing. The story copy can shrink, wrap and stay inside the phone’s padding at 390 px.
- **101 and C1**. Play the trip from the reading screen now uses `#/trip/<id>/play?go=1`. Autoplay, pace and the gap hold in **C1–2** belong to the stage. The plan and card links belong to the care owner. No separate shell defects were listed in Section B.

## Other changes and choices

- The top link and document title say How it works at `#/sources`. The six steps use the model names from health. The five-second stats refresh reads the server session and total with Seattle dates, keeps the last counts on a temporary error and stops on unmount. Stored Tavily copies are a subset of fetches. The three certainty descriptions precede the source disclosures. The server’s sources catalog supplies the same order as the overview, including additional pages. Whistle is open initially. A completed session reading supplies the source time when available.
- The first valid pair from the judgment is featured, with the alert on the left when present. Other pairs remain marked in the list. An explicit empty judgment clears the featured comparison. Without a judgment, case links supply pairs unless a page changed. A shorter case finding can supply context for an unchanged full live read. A changed page, watch check or saved read keeps its own finding.
- Watching is off by default. Timed checks and Check now while watching use `?only=alerts`. Check now with watching off still refreshes the full trip. Trips without eligible pages explain this and keep the manual full check. The watch counts only alert or watch sources eligible for live checks. The map attribution and saved-only pages never count as failures. Carried-forward pages keep their own saved times.
- An all-saved read gets one summary and a dated Read at time from the latest saved official reading, excluding the map attribution and fixed copies when other times exist. The app accepts an archived stream directly. A broken stream retries with replay and then uses the case if needed.
- The existing favicon link and SVG were already correct. No changes outside the seven owned web files and these notes. No requests for other owners.

## Verification

From the project root, these checks passed. The engine suite had 18 passing tests. The in-process API checks use no keys or external calls.

```sh
for file in app/web/*.js; do node --check "$file" || exit 1; done
node --test app/web/engine.test.js
git diff --check -- app/web/main.js app/web/index.html app/web/shell.css app/web/city.js app/web/city.css app/web/reading.js app/web/reading.css
(
cd app && .venv/bin/python -B - <<'PY'
from fastapi.testclient import TestClient
from server import main,config,read
from bs4 import BeautifulSoup
import json
config.load_keys=lambda:None
config.keys=lambda:dict(tavily=False,claude=False)
read.REPLAY_INTERVAL=(0,0)
with TestClient(main.app) as c:
    doc=BeautifulSoup(c.get('/').text,'html.parser')
    for tag in doc.select('link[href],script[src]'):
        assert c.get('/'+(tag.get('src') or tag['href'])).status_code==200
    for name in ('main','city','reading','stage','textplan','takeaway','map','a11y','anywhere'):
        assert c.get('/'+name+'.js').status_code==200
    data={path:c.get(path).json() for path in ('/api/city','/api/health','/api/stats','/api/sources','/api/cases','/openapi.json')}
    assert len(data['/api/cases'])==8
    for t in data['/api/cases']:
        url='/api/cases/'+t['id']
        case=data[url]=c.get(url).json()
        assert c.get('/'+case['persona']['portrait']).status_code==200
        assert c.get('/'+case['persona']['hero']).status_code==200
        for query in ('','?only=alerts','?replay=1'):
            path=url+'/read'+query
            events=[]
            for line in c.get(path).text.splitlines():
                if line.startswith('event: '): name=line[7:]
                if line.startswith('data: '): events.append([name,json.loads(line[6:])])
            data[path]=events
            assert events[0][1]['archived'] and len(events[-1][1]['findings'])==3
            assert {e['id'] for k,e in events if k=='finding'}=={s['id'] for s in case['sources']}
    print('Passed',len(data),'endpoints, all script, art and favicon requests')
PY
)
```

Additional Node probes ran entirely in memory using a minimal DOM, simulated map and timers, the real modules, intercepted planner requests and in-process server data. They covered 35 route parses, all eight reading mounts and restores, eight mixed reads, the captured whistle stream, empty judgments, stale notes, saved-only pages, changed alerts, scheduled and manual checks, replay fallback, cleanup, all eight overview links and tags, the striped layer, story action timing, planner entry and autostart, the deep link, disabled planning, both model names, all ten counts, refresh and cleanup, and 129 source links. No test files were added.

The single preview attempt `app/.venv/bin/python -B -m http.server 4187 --bind 127.0.0.1 --directory app/web` failed at bind with Operation not permitted. Font measurements with Pillow and the bundled face estimated that both cards fit at 1440 × 900 and 1280 × 720 at default and 150% text. These are estimates. Browser layout, console output, WebGL, actual keyboard and screen reader behavior, live services and the cross-owner playback handoff still need a browser pass.

Run `tools/run.sh` on the host. Open the console and hard reload [the story](http://127.0.0.1:4174/?r=4#/story).

1. At both laptop sizes check the immediate button, live camera, headline and pair, a single distance tag, collapsed rows at the top, quote expansion and Play starting the stage. Repeat at Largest text and high contrast. Check ferry and airport for long findings.
2. Watch whistle, press Check now and confirm the alert-only URL. Check the ten-minute repeat, then navigate away and verify cleanup. Check show’s saved-only rows and an offline read with saved timestamps.
3. At 390 px check the story edges, the sticky actions and the space for reading rows. On All trips tab through the field, alert controls, eight cards and attribution. Submit a blank trip, close the dialog, then submit a trip and check that reading starts directly.
4. Open How it works. Check the six steps, the counters updating every five seconds, the certainty labels and the source groups. Leave for another route and confirm polling stops. Check the console through overview, story, reading, play, plan, card and How it works.
