# City and reading, round two

## What to look at

- At 1280 × 720 open [the story](http://127.0.0.1:4174/#/story). Check the two faces to the right of the text with the current hero picture. Tab to “See if they can” and try Space and Enter on separate visits. Skip returns to the overview. Alt-click the overview wordmark to replay. A fresh session still gets the first-visit intro.
- At 1440 × 900 open [All trips](http://127.0.0.1:4174/#/). Look for the downtown buildings, trains, boats and slow drift. Try Calm and Plain map. Tab through both portraits and cards. Only the hero and active place get pills. The airport portrait uses its supplied Westlake center. Open the alert count and check the station, outage, start and read times, then use Check again.
- Open [the reading](http://127.0.0.1:4174/#/trip/whistle). Look for the measured fetch duration, Claude and quote checks, totals and one pin per mapped source. Read a cross-check note, open a compact row with Enter and check the exact quote and page link. Try a restart during a fetch. Trip details opens separately to preserve room for the list.
- At completion, leave the list scrolled halfway down. The headline, three findings and Play stay in the footer. Check the yellow and cocoa gap, length and source labels. Focus a source to bring its pin forward. Follow Play, plan and card, then go back. A completed read reappears without a new event stream or counting up again. “Read the pages again” starts another check.
- At 390 px check the vertical trip list below the map, the reading map above the panel and the sticky footer. Try Largest and High contrast together. The header and findings can scroll independently when larger text exceeds their space. The action links stay outside those scroll areas.
- Open [Sources](http://127.0.0.1:4174/#/sources) from any screen. Look for all eight trip headings and the short explanation. Each group includes both `sources` and `more_sources`. Only the former go to the read stream.

## Choices

- The session holds one complete result per trip, including source IDs and URLs, the stream order, fetch and cross-check evidence, findings and judgement. A storage failure falls back to memory. The time shown is the newest source read time in Seattle. Replay uses the first returned read time for its saved-copy notice because there is no independent save timestamp. A page gets the new-copy label only on an explicit true finding flag. A saved result never lights the live Claude and quote checks.
- The stream groups pages but can send several groups at once. Short queued transitions keep those steps legible. Stream errors retry once in replay mode and then use the case evidence. A single failed page stays marked as saved. The map shows the paths matching the default dials. At completion it reveals all unowned paths and frames the longest. Its tag uses the first finding’s distance when present, preserving the case’s rounding. The ferry case gives 625 m while the updated geometry measures about 626 m. Other lengths use the map helper.
- The alert overlay uses station names from the city file, then exact alert quotes or matching station titles with source pins. The saved feed has three notices. King Street has a verified pin. Kent Des Moines and Lakewood Garage stay in the list without inferred coordinates.
- Phone layouts place the wider labels first, then fit portraits around them. The portrait links keep their accessible names and keyboard focus across updates. The shell shares image loads and keeps the initial visible on failure.

## Verification from the project root

```sh
for file in app/web/main.js app/web/city.js app/web/reading.js app/web/anywhere.js app/web/stage.js app/web/textplan.js app/web/takeaway.js app/web/a11y.js
do
  node --check "$file" || exit 1
done
node --test app/web/engine.test.js
(
  cd app && .venv/bin/python -B - <<'PY'
from fastapi.testclient import TestClient
from server import main, config, read
from bs4 import BeautifulSoup
import json
config.load_keys = lambda: None
config.keys = lambda: dict(tavily=False, claude=False)
read.REPLAY_INTERVAL = (0, 0)
with TestClient(main.app) as c:
    doc = BeautifulSoup(c.get('/').text, 'html.parser')
    assert doc.select_one('#shell-sources[href="#/sources"]')
    for tag in doc.select('[rel=stylesheet], script[src]'):
        assert c.get('/' + (tag.get('src') or tag['href'])).status_code == 200
    assert c.get('/api/city').json()['stations']
    trips = c.get('/api/cases').json()
    assert len(trips) == 8
    for trip in trips:
        url = '/api/cases/' + trip['id']
        case = c.get(url).json()
        events = [json.loads(line[6:]) for line in c.get(url + '/read?replay=1').text.splitlines() if line.startswith('data: ')]
        assert events[0]['archived'] and len(events[-1]['findings']) == 3
        assert {s['id'] for s in case['sources']} == {e['id'] for e in events if 'quote' in e}
        pages = case['sources'] + case.get('more_sources', [])
        assert all(s['publisher'] and s['url'].startswith('http') and s['read'] for s in pages)
        for name in ('portrait', 'hero', 'gap', 'arrive'):
            assert c.get('/art/' + case['id'] + '/' + name + '.jpg').status_code == 200
        print(case['id'], len(pages), 'references and all four pictures available')
PY
)
```

For browser review run `tools/run.sh` and use the links above. Keep the Network and Console panels open while testing every trip, including the handoffs to play, plan and card.

## Results and limits

Syntax checks and all 15 engine tests passed. The in-process FastAPI checks covered eight cases and their real replay streams. Additional in-memory Node checks used simulated DOM, map and EventSource objects with actual cases and backend replay events. They covered route parsing, all 126 source links, story replay, alerts, restarts, mixed live and saved results, failed streams, storage restoration, quotes, labels, links and cleanup. The vendored MapLibre validator accepted the generated layers. A placement check using estimated projections and bounding boxes caught phone collisions and passed after the placement order changed. No test files were added.

The missing show portrait that caused a 404 arrived with the scene art during this round. All 32 portrait and scene URLs returned 200 on the final pass. No trip is excluded from image loading. A simulated failure shared by three picture blocks produced one attempt and three fallback initials.

The sandbox denied binding the one local preview server on 127.0.0.1 port 4187. The frontend brief limits that attempt to one. Browser rendering, actual keyboard and screen reader behavior, WebGL, the browser console and calls to the external services remain unverified.
