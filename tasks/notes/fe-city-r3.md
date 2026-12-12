# City and reading, round three

## QA follow-up

- **14**. Pins are grouped by projected distance on every camera move. Sources less than 40 px apart share one caption, a page count and a row of dots. Nearby groups merge transitively. The most recent page leads during the read. After the read, focus a source row to bring back that page’s own caption and location. The gap stays separate. Older groups become compact dots where space is tight. Offscreen points stay at their geographic locations.
- **15**. Each summary wraps the complete title beside the flag and puts the finding on its own line. Keyboard expansion still exposes the exact quote. Clash and alert rows open automatically.
- **16**. The three steps show Tavily, Claude and the quote check while the stream runs. No milliseconds are displayed. The publisher is now the page link beside the short read time and quote status. Saved results retain their date and any failure explanation.
- **17**. The portrait, title and Trip details share a row. The step strip gives its space back to the list at completion. The watch controls sit under the map on laptops. The findings and header have independent overflow limits for large text. The actions stay outside those limits. The phone stacks the map, watch controls and panel with a sticky footer.
- **18**. The button now says “Play the trip” on every trip.
- **19**. The reading map uses a 30-degree pitch and reduced building opacity. Plain map still hides buildings. The camera uses the actual map pane at all breakpoints.
- **20**. The existing anywhere module still gets `addCard(container, ctx, signal)`. Its invitation has a wide, wrapping area after the eight cards. Words wrap at spaces. No changes to either anywhere file.
- **21**. The overview uses four columns and two rows at the two laptop widths. Each card has a square portrait with a striped distance underneath, a heavier question and a full-width route. It becomes a vertical list at 390 px. The extra invitation and legend can fall below the fold on a short screen.
- **22**. Place names travel with the portrait. A card hover or keyboard focus shows the place pill. Hovering the portrait itself uses its native title to avoid moving the link under the pointer. The alert drops the trailing “Station” on the map and retains the full name in the list. Large phone text allows a balanced wrap. Placement uses measured boxes, reserves route points and retries with a blocked tag first. The overview suppresses the basemap’s place labels and turns the downtown corridor diagonally across the available space.
- **23** and **top change 3**. The overview gets each case through the shell’s shared promise cache. It draws the first unowned path with a cream edge and cocoa and yellow stripes. Distances use `case.gap.n`. The map tags say “No one” on wide screens and use the same stripe as the labeled legend on narrow screens. With enlarged text or below 368 px only the hero and active portrait show tags. All cards keep their distances and accessible owner label.
- **24**. The shell puts whistle first and preserves the API order for the rest. Both the overview and Sources use this order. Sources includes the additional references as before.
- **27**. Checked the shell, city and reading strings for British spelling. Owner labels say “No one”. Case prose, exact quotes and streamed text are displayed as supplied.
- **Top change 1**. A finding lights its row and directs a 950 ms ease to its pin. The event queue allows the ease to finish even when findings arrive together. Unmapped pages still light up. At completion the camera frames the gap. The footer uses the stream’s headline, repeated over the map for 4.8 seconds. A restored result skips that reveal. A stream without a headline gets a neutral footer heading and no map headline. Calm mode skips animation.

## Choices and edge cases

The airport walk is outside the downtown view. Its line is drawn at its actual coordinates, with a miniature of the same geometry in the Westlake portrait tag. The clinic’s first unowned path is a short transfer. Its published distance describes the later sidewalk walk, so the overview draws both. The reading screen continues to frame the longest unowned path on the default trip.

A “caught” mark uses the server’s `crosscheck.stale` flag. If that field is absent, an explicit older-copy note from Tavily also counts. A missing quote, cached fetch or failed comparison by itself does not count. Saved checks restore the evidence without counting it as live.

“Keep watching until we leave” defaults off. “Check now” replaces the old read-again button and works with the switch off. Turning watching on counts the current completed live read as the first check. Each completed check starts the next ten-minute interval. The session keeps each trip’s switch, count, next due time and report, with a memory fallback. Leaving the screen stops the stream and timers. Returning after the deadline starts one check. A replay never increments the live count. An unavailable official page interrupts the unchanged streak. The saved OpenStreetMap attribution is not an official page check. Changes use the judge’s changed IDs, with page flags as fallback. The stream compares against the saved case, so the watch does not infer a new change by comparing two differently worded headlines.

## Verification from the project root

```sh
for file in app/web/*.js; do node --check "$file" || exit 1; done
node --test app/web/engine.test.js
git diff --check -- app/web/main.js app/web/city.js app/web/city.css app/web/reading.js app/web/reading.css
(
cd app && .venv/bin/python -B - <<'PY'
from fastapi.testclient import TestClient
from server import main, config, read
from bs4 import BeautifulSoup
import json
config.load_keys=lambda:None
config.keys=lambda:dict(tavily=False,claude=False)
read.REPLAY_INTERVAL=(0,0)
with TestClient(main.app) as c:
    doc=BeautifulSoup(c.get('/').text,'html.parser')
    for tag in doc.select('[rel=stylesheet],script[src]'):
        assert c.get('/'+(tag.get('src') or tag['href'])).status_code==200
    for name in ('main','city','reading','stage','textplan','takeaway','map','a11y','anywhere'):
        assert c.get('/'+name+'.js').status_code==200
    assert c.get('/api/city').json()['stations']
    trips=c.get('/api/cases').json()
    assert len(trips)==8
    for t in trips:
        url='/api/cases/'+t['id']
        case=c.get(url).json()
        events=[json.loads(line[6:]) for line in c.get(url+'/read?replay=1').text.splitlines() if line.startswith('data: ')]
        assert events[0]['archived'] and len(events[-1]['findings'])==3
        assert {e['id'] for e in events if 'quote' in e}=={s['id'] for s in case['sources']}
        assert case['gap']['n'] and next(l for l in case['legs'] if case['owners'][l['owner']]['kind']=='none')['path']
        for name in ('portrait','hero','gap','arrive'):
            assert c.get('/art/'+case['id']+'/'+name+'.jpg').status_code==200
        print(t['id'],len(case['sources']),case['gap']['n'])
PY
)
```

All syntax checks, the 16 engine tests and the eight in-process replay and asset checks passed. Additional Node probes ran in memory without adding test files. They exercised 35 route parses, 126 ordered source links, all eight reading mounts with simulated streams, a captured whistle event sequence, manual and timed rechecks, partial failures, saved fallback, restart, leaving and returning before and after the deadline, and cleanup. MapLibre’s vendored validator accepted the 14 generated layers. Simulated projections and estimated boxes found no remaining collisions in the tested overview sizes, focus states and bearings. The projection tests are estimates.

The one preview attempt allowed by the frontend brief was denied at bind on 127.0.0.1 port 4187. Browser rendering, browser console cleanliness, WebGL, actual keyboard and screen reader behavior, and live services were not verified.

For a browser pass run `tools/run.sh` and use a hard reload with the console open.

1. At 1440 × 900 and 1280 × 720 visit [the story](http://127.0.0.1:4174/?r=3#/story), then See if they can. Check the moving camera, row highlight, comparison mark when present, headline reveal, footer and Play. Check Calm separately.
2. Open [the ferry](http://127.0.0.1:4174/?r=3#/trip/ferry) and focus the Colman Dock rows after completion. Check one label per cluster, individual dots and the selected caption. Try 390 px, Largest and High contrast, including the sticky action links and complete titles.
3. Turn watching on, use Check now, leave for the plan and return. Confirm the count survives, the next check starts after ten minutes on the reading screen and turning the switch off stops repeats. Check for a single active read stream.
4. On [All trips](http://127.0.0.1:4174/?r=3#/) check the eight portraits, striped lines, distances and lift alert. Tab through the cards and open the invitation. Compare the order on [Sources](http://127.0.0.1:4174/?r=3#/sources). Follow each trip through reading, play, plan and card with the console open.
