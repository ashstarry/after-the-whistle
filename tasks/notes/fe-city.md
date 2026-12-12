# City and reading handoff

## Shipped

The shell handles all five hash routes, including play links with dial parameters. It loads each screen on demand, restores focus to the main region, sets the page title and opens the shared comfort and source dialogs. The city includes the first-visit story, transit and lift layers, alert checks, trip portraits and cards. The reading screen follows the source stream through the findings and handoff to play, text or card. The last city card can open the streamed draft planner.

## Choices

- The first city visit reads the full hero case. The intro is marked seen when it appears. Skip and All trips both lead to the overview. The session key is `after-the-whistle:intro`. If storage is blocked the flag lasts until reload.
- Cards use the persona line supplied by the list endpoint. Each picture has a decorative empty alt beside identifying text and an initial underneath. The trip list puts the hero first. Missing pictures keep their initial.
- Nearby labels have short leader lines to their coordinates. The reading map keeps the latest labels on crowded maps and shows earlier places as dots. Focus a row to bring its label forward. The reading map draws unconditional paths and leaves dial-dependent paths to the stage.
- Seattle local time is used throughout. The alert count opens all returned notices, including stops which have no matching named coordinate. The saved feed had no matches among the seven names in the city file. Please add verified station entries in the shared data if more yellow tags should appear. No location is inferred from an anonymous lift.
- Trip details and exact quotes use native disclosures to leave room for the map and results. The current quote opens as it arrives until the reader interacts with the source list. Each completed source has one polite announcement per read. A failed individual check keeps its own saved label alongside any fresh results. A failed stream or whole-trip archive flag triggers one explicit replay. If replay also fails the screen uses the case itself. The service gives source read times, without a separate save timestamp. The replay banner uses the first saved result’s read time. Each source has its own time. When a judge headline is absent the heading is “What the pages tell us”.
- The last card checks FastAPI’s route list and health response without sending a trial trip. A missing POST route shows “Coming soon”. Missing live credentials leave the card inactive. A submitted draft stays in the dialog and closing cancels the request.

## Verify from the repository root

```sh
for file in app/web/main.js app/web/city.js app/web/reading.js app/web/anywhere.js
do
  node --check "$file" || exit 1
done
(
  cd app && .venv/bin/python -B - <<'PY'
import json
from bs4 import BeautifulSoup
from fastapi.testclient import TestClient
from server import config, main, read
config.load_keys = lambda: None
config.keys = lambda: dict(tavily=False, claude=False)
read.REPLAY_INTERVAL = (0, 0)
with TestClient(main.app) as client:
    doc = BeautifulSoup(client.get("/").text, "html.parser")
    assert doc.select_one('main#screen[tabindex="-1"]')
    assets = [e["href"] for e in doc.select("link[rel=stylesheet]")]
    for asset in assets + ["main.js", "city.js", "reading.js", "anywhere.js", "map.js", "a11y.js", "stage.js", "textplan.js", "takeaway.js"]:
        assert client.get("/" + asset).status_code == 200, asset
    assert client.get("/api/city").json()["stations"]
    assert any(t["id"] == "whistle" for t in client.get("/api/cases").json())
    case = client.get("/api/cases/whistle").json()
    for image in ["hero", "portrait"]:
        assert client.get("/" + case["persona"][image]).status_code == 200
    assert "post" in client.get("/openapi.json").json()["paths"]["/api/plan"]
    assert client.post("/api/plan", json={"text":"test"}).status_code == 503
    replay = client.get("/api/cases/whistle/read?replay=1")
    assert replay.headers["content-type"].startswith("text/event-stream")
    events = [json.loads(line[6:]) for line in replay.text.splitlines() if line.startswith("data: ")]
    assert events[0]["archived"] and events[-1]["findings"]
    assert {s["id"] for s in case["sources"]} == {e["id"] for e in events if "quote" in e}
    print("Passed shell assets, city, hero, draft availability and replay")
PY
)
```

I also ran in-memory Node tests using a simulated DOM, EventSource and map. They used the real backend replay events, checked the seven exact quotes, flags, five pins, count-up values, judge headline, links, restart, mixed live and saved results, double connection failure, session skip, invalid route and cleanup. The vendored MapLibre style validator accepted the city and reading layers. I exercised all eight available cases and a simulated draft response, including split UTF-8 and CRLF, missing endpoint, owners, quotes, questions and calls. No test files were added.

## Host review

```sh
tools/run.sh
```

- Open [All trips](http://127.0.0.1:4174/#/) in a new tab with fresh session storage at 1440 × 900. Check the hero image crop, line timing and skip. Return to All trips and compare with frame 1. Hover and Tab through cards, check the corresponding rings and camera, open the alert count and use Check again. Press Enter on the hero.
- Compare [the reading screen](http://127.0.0.1:4174/#/trip/whistle) with frame 2. Watch the source labels and pins. Open Trip details, inspect the yellow rows and expand a page to check its quote, publisher, time and outbound link. Restart mid-read. After completion follow all three links. Return during a read to confirm cleanup.
- Repeat at 1280 × 720 and 390 px wide with Largest, High contrast, Calm and Plain map. Check keyboard focus, screen reader announcements, map label spacing, source list scrolling and the absence of horizontal page scrolling. Try the last card with live credentials on the host.

**Outstanding** — The single local preview attempt reached server startup but the sandbox denied binding 127.0.0.1 on port 4187. I could not inspect Chrome, WebGL, console output or actual screen reader behavior. External services were not called. All eight case endpoints returned 200. Seven portraits returned 200. At the last check, `art/show/portrait.jpg` returned 404. The show trip uses its initial until the lead adds that file. Check for missing-image requests in Chrome after installing the portrait.
