"""POST /api/plan and its helpers. Network and models are faked (see conftest)."""
import asyncio
import json
from types import SimpleNamespace

import pytest

from server import claude, config, plan, plan_draft, plan_known, plan_read, plan_search, sources

PAGE = "The lift is out of service."
UNDERSTOOD = {
    "title": "Capitol Hill to the museum, with a walker", "in_region": True,
    "origin": "Capitol Hill Station", "destination": "Seattle Art Museum", "event": "tour",
    "when": "Sunday", "travel": "Likely Link to King Street Station, then on foot", "who": "you",
    "needs": ["uses a walker"], "stations": ["Capitol Hill"], "venue_domain": "seattleartmuseum.org",
    "stretches": [{"label": "At the museum", "kind": "venue", "org": "SAM", "domain": "seattleartmuseum.org"}],
    "searches": [{"query": "Seattle Art Museum accessibility", "domain": "seattleartmuseum.org",
                  "stretch": 0, "why": "venue access"},
                 {"query": "Seattle sidewalk", "domain": "https://www.seattle.gov/", "stretch": 0, "why": "walk"}],
}


def draft_answer():
    return {
        "title": "Capitol Hill to the museum", "summary": "The lift is out. Ask before you go.",
        "stretches": [
            {"label": "Capitol Hill Station", "owner": "transit", "who": "Sound Transit staff",
             "text": "The lift is out. It is a 5 minute walk to the other lift.", "facts": ["F1", "F99"]},
            {"label": "Walk to the museum", "owner": "none", "who": "No one", "text": "No page covers it.",
             "facts": []},
            {"label": "At the museum", "owner": "host", "who": "Museum staff", "text": "Staff help inside.",
             "facts": []}],
        "gap": "Help stops at the station exit.",
        "disagree": [], "unpublished": ["How long the walk takes"],
        "before": [{"title": "Call 206-555-0199 about the lift", "text": "Ask about the lift.", "owner": "transit",
                    "tel": "206-555-0199", "facts": ["F1"]}],
        "not_found": ["A walking route"],
    }


@pytest.fixture
def live(site, monkeypatch):
    """Answers per tool, and a record of every model call."""
    site.results = [
        {"url": "https://www.seattleartmuseum.org/accessibility", "title": "Accessibility", "score": 0.8},
        {"url": "https://www.tripadvisor.com/sam", "title": "Reviews", "score": 0.9},
        {"url": "https://someblog.example.com/sam", "title": "Ten tips", "score": 0.9},
    ]
    site.answers = {"plan_research": UNDERSTOOD,
                    "report_page": {"relevant": True, "date": "", "facts": [
                        {"quote": PAGE, "says": "Lift out, call 206-555-0123", "kind": "alert", "flag": "alert"},
                        {"quote": "A made up sentence.", "says": "Invented", "kind": "other", "flag": "ok"}]},
                    "draft_trip": draft_answer()}
    site.models = []

    class Fake:
        def __init__(self, **kwargs):
            self.messages = self

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

        async def create(self, **kwargs):
            name = kwargs["tools"][0]["name"]
            site.models.append((kwargs["model"], name))
            answer = site.answers[name]
            if isinstance(answer, Exception):
                raise answer
            return SimpleNamespace(content=[SimpleNamespace(type="tool_use", name=name, input=answer)])

    monkeypatch.setattr(claude, "AsyncAnthropic", Fake)
    return site


def stream(site, text="From Capitol Hill Station to the Seattle Art Museum. My mother uses a walker."):
    response = site.client.post("/api/plan", json={"text": text})
    assert response.status_code == 200
    out, name = [], None
    for line in response.text.splitlines():
        if line.startswith("event: "):
            name = line[7:]
        elif line.startswith("data: "):
            out.append((name, json.loads(line[6:])))
    return out


def test_plan_stream(live):
    events = stream(live)
    names = [n for n, _ in events]
    assert names[:3] == ["stage", "understood", "stage"] and names[-1] == "done"
    found = [d for n, d in events if n == "found"]
    urls = [d["url"] for d in found]
    # Station pages are opened directly; blogs and review sites never make the list.
    assert urls[0].endswith("/capitol-hill-station") and urls[1].endswith("/king-street-station")
    assert "https://www.seattleartmuseum.org/accessibility" in urls
    assert not any("tripadvisor" in u or "example.com" in u for u in urls)
    searched = dict(next(d for n, d in events if n == "searched"))
    assert searched["set_aside"] >= 2
    calls = {c["query"]: c for c in live.searches}
    assert calls["Seattle Art Museum accessibility"]["include_domains"] == ["seattleartmuseum.org"]
    assert calls["Seattle sidewalk"]["include_domains"] == ["seattle.gov"]
    open_search = next(c for q, c in calls.items() if q.startswith("From Capitol Hill"))
    assert "tripadvisor.com" in open_search["exclude_domains"] and len(calls) == 3
    reads = [d for n, d in events if n == "read"]
    assert reads and all(len(r["facts"]) == 1 and r["dropped"] == 1 for r in reads)
    fact = reads[0]["facts"][0]
    assert fact["quote"] == PAGE and fact["on_page"] is True and "206-555-0123" not in fact["says"]
    feed = next(d for n, d in events if n == "alerts")
    assert [a["stop"] for a in feed["alerts"]] == ["King Street Station"]  # archived feed in tests
    done = events[-1][1]
    assert done["status"] == "draft" and done["first_read"]
    first, gap, venue = done["stretches"]
    assert first["facts"] == ["F1"] and "5 minute" not in first["text"]
    assert gap["owner"] == "none" and gap["confirmed"]
    assert venue["owner"] == "host" and not venue["confirmed"]
    action = done["before"][0]
    assert action["tel"] == "" and "206-555-0199" not in action["title"]
    quotes = {f["quote"] for f in done["facts"].values()}
    assert PAGE in quotes and quotes <= {PAGE, "", feed["alerts"][0]["header"]}
    counts = done["counts"]
    assert counts["searches"] <= plan.SEARCHES and counts["extracts"] <= plan.PAGES and counts["claude"] <= 9
    assert live.models[0] == (config.SONNET, "plan_research") and live.models[-1] == (config.OPUS, "draft_trip")
    stats = live.client.get("/api/stats").json()
    assert stats["tavily"] == {"search": 3, "extract": len(reads), "stored": 0}
    assert stats["fetches"] == stats["pages"] == len(reads)
    assert stats["quotes"] == {"checked": 2 * len(reads), "rejected": len(reads)}
    assert stats["claude"]["reader"]["calls"] == len(reads) + 1
    assert stats["claude"]["judge"]["calls"] == 1
    assert stats["drafts"] == 1 and stats["trips"] == stats["alerts"] == 0
    assert done["request"] not in str(stats)


def test_plan_draft_failure_shows_pages(live):
    live.answers["draft_trip"] = {"title": None}
    done = stream(live)[-1][1]
    assert done["partial"] and done["facts"] and done["stretches"] == []
    assert [m for m in live.models if m[1] == "draft_trip"] == [(config.OPUS, "draft_trip")] * 2


def test_plan_understanding_fails_open_search(live):
    live.answers["plan_research"] = RuntimeError("down")
    events = stream(live, "Somewhere in Seattle with a stroller")
    understood = next(d for n, d in events if n == "understood")
    assert understood["fallback"] and understood["in_region"]
    assert len(live.searches) == 1 and "exclude_domains" in live.searches[0]


def test_plan_outside_region_and_errors(live, monkeypatch):
    live.answers["plan_research"] = {**UNDERSTOOD, "in_region": False, "stations": [], "travel": "bus",
                                     "origin": "Boston Common"}
    live.results = []
    events = stream(live, "From Boston Common to Fenway Park in a wheelchair")
    understood = next(d for n, d in events if n == "understood")
    assert understood["region_note"].startswith("Our built-in knowledge")
    assert events[-1] == ("error", {"kind": "nothing", "note": events[-1][1]["note"]})

    async def broken(**kwargs):
        raise OSError("offline")

    monkeypatch.setattr(sources.AsyncTavilyClient, "search", lambda self, **kw: broken())
    assert stream(live, "Boston")[-1][1]["kind"] == "network"
    monkeypatch.delenv("TAVILY_API_KEY")
    assert live.client.post("/api/plan", json={"text": "Test"}).status_code == 503
    assert live.client.post("/api/plan", json={"text": ""}).status_code == 422


def test_plan_reading_deadline(live, monkeypatch):
    async def slow(url, fresh=False):
        await asyncio.sleep(5)

    monkeypatch.setattr(sources, "tavily_extract", slow)
    monkeypatch.setattr(plan, "READ_DEADLINE", 0.3)
    events = stream(live)
    skipped = [d for n, d in events if n == "skipped"]
    assert skipped and all(d["reason"].startswith("Out of time") for d in skipped)
    # The live feed still counts: its alert quote alone is enough for a draft.
    assert events[-1][0] == "done"


def test_known_sites_and_stations():
    assert plan_known.official("https://www.soundtransit.org/x")
    assert plan_known.official("https://kingcounty.gov/en/dept/metro")
    assert plan_known.official("https://www.mlb.com/mariners/ballpark")
    assert plan_known.official("https://new.example.org/a", ["example.org"])
    assert not plan_known.official("https://www.tripadvisor.com/x")
    assert not plan_known.official("https://posts.careerengine.us/page")
    assert not plan_known.official("https://visitseattle.org/x")
    assert plan_known.station("UW")[0] == "University of Washington Station"
    assert plan_known.station("Stadium Station")[0] == "Stadium Station"
    assert plan_known.station("Bellevue Downtown station")[1].endswith("/bellevue-downtown-station")
    assert plan_known.station("Space Needle") is None
    names = [n for n, _ in plan_known.stations_in("Northgate Station . Link to Stadium Station, then walk")]
    assert names == ["Northgate Station", "Stadium Station"]
    assert plan.stop_station("Lakewood Station Garage") == "Lakewood Station"
    assert plan.stop_station("Kent Des Moines Station") == "Kent Des Moines Station"


def test_pick_ranks_official_recent_pages():
    plan_data = {"venue_domain": "mlb.com", "stretches": []}
    q = {"query": "T-Mobile Park accessibility", "domain": "mlb.com", "stretch": 0, "why": "access"}
    results = [
        {"url": "https://www.mlb.com/press-release/2019/opening-day", "score": 0.8},
        {"url": "https://www.mlb.com/mariners/tickets/concerts/faq", "score": 0.75},
        {"url": "https://www.mlb.com/mariners/ballpark/disability-access-guide", "score": 0.6},
        {"url": "https://www.mlb.com/mariners/ballpark/disability-access-guide/", "score": 0.6},
        {"url": "http://www.mlb.com/insecure", "score": 0.9},
    ]
    chosen = plan_search.pick([(q, results)], plan_data, 5)
    assert [c["url"] for c in chosen] == ["https://www.mlb.com/mariners/ballpark/disability-access-guide",
                                          "https://www.mlb.com/mariners/tickets/concerts/faq"]
    weak = [{"url": "https://www.seattle.gov/a", "score": 0.3}, {"url": "https://www.seattle.gov/b", "score": 0.3}]
    open_q = {**q, "query": "trip", "why": "your own words", "open": True}
    assert [c["url"] for c in plan_search.pick([(q, weak)], plan_data, 5)] == ["https://www.seattle.gov/a"]
    assert plan_search.pick([(open_q, weak)], plan_data, 5) == []
    many = [{"url": f"https://www.seattle.gov/{i}", "score": 0.9} for i in range(6)]
    assert len(plan_search.pick([(q, many)], plan_data, 6)) == plan_search.PER_HOST
    assert plan_search.clean_url("https://a.org/p?hsa_acc=1&x=2&utm_source=y#top") == "https://a.org/p?x=2"
    translated = [{"url": "https://zh.trimet.org/access", "score": 0.9}, {"url": "https://trimet.org/access", "score": 0.8}]
    assert plan_search.pick([(q, translated)], {"venue_domain": "trimet.org", "stretches": []}, 1)[0]["url"] \
        == "https://trimet.org/access"
    shaped = plan_search.queries({"searches": [{"query": " a  b ", "domain": "http://www.mlb.com/mariners/"},
                                               {"query": "c", "domain": "yelp.com"},
                                               {"query": "d", "domain": "not a domain"}]}, 8)
    assert [s["domain"] for s in shaped] == ["mlb.com/mariners", "", ""] and shaped[0]["query"] == "a b"


def test_scrub_and_phone_lines():
    quotes = ["Trains leave about 10, 20 and 45 minutes after the game."]
    text = plan_draft.scrub("Trains leave 20 minutes after. The walk takes 6 minutes. Call 206-398-5268 or "
                            "206-555-0000.", quotes, {"2063985268"})
    assert "20 minutes" in text and "6 minutes" not in text
    assert "206-398-5268" in text and "206-555-0000" not in text
    page = "Need help?\nCall or text security 24/7\n+1 206-398-5268\nFax: 206-555-1111\n"
    assert plan_read.phone_lines(page) == ["Call or text security 24/7 +1 206-398-5268"]
    assert plan_read.phone_lines(page, {"2063985268"}) == []
    assert plan_read.digits("(206) 654-3210 and 1-888-889-6368") == ["2066543210", "8888896368"]


def test_visible_contacts_only():
    page = """[Skip to main content](#main)
[Shop](https://shop.example.org/p/2065551111) [Jerseys](https://shop.example.org/2065552222)
![Museum entrance](https://example.org/img/2065553333.png)
| Name | Phone |
| --- | --- |
| Shop | 206-555-4444 |
[Call us](tel:2065555555)
[main@soundtransit.org](mailto:main@soundtransit.org) [1-888-889-6368](tel:1-888-889-6368), TTY Relay 711,
Call or text security 24/7 [**+1 206-398-5268**](tel:1-206-398-5268)
[206.654.3210](tel:2066543210)
"""
    assert plan_read.phone_lines(page, limit=5) == [
        "main@soundtransit.org 1-888-889-6368, TTY Relay 711",
        "Call or text security 24/7 +1 206-398-5268",
        "206-654-3210"]


def test_clean_quotes_and_draft_in_stream(live, monkeypatch):
    route = r"1\. Cross the **North Mezzanine**. 2\. Take the [elevator](https://example.org/lift)."
    phone = "[206.654.3210](tel:2066543210)"
    page = "\n".join([route, "### Help", phone, "Skip to main content", "Open daily.",
                      "| Shop | 206-555-1234 |", "![Photo](https://example.org/image/2065554321.jpg)"])
    direct = "1. Cross the North Mezzanine. 2. Take the elevator. Help 206-654-3210"

    async def copies(url):
        return (page, 150, True), direct

    monkeypatch.setattr(plan_read, "fetch_both", copies)
    live.results[0]["title"] = "## [Visitor guide](https://example.org) | **Museum**"
    live.answers["report_page"] = {"relevant": True, "facts": [
        {"quote": route, "says": "**Walk** towards the elevator.", "kind": "route"},
        {"quote": "Cross the South Mezzanine.", "says": "Go south."},
        {"quote": "Help 206.654.3210 Open daily.", "says": "Open daily."},
        {"quote": "| Shop | 206-555-1234 |", "says": "Call the shop."}]}
    live.answers["draft_trip"].update(
        summary="**Go** towards the [elevator](https://example.org).",
        unpublished=["###", "How many metres to the kerb"],
        before=[{"title": "Call **ahead**", "text": "Ask about the entrance.", "tel": phone},
                {"title": "###"}, {"title": "Ask staff", "tel": "206-555-4321"}])
    events = stream(live)
    reads = [data for name, data in events if name == "read"]
    assert reads
    for reading in reads:
        assert reading["dropped"] == 3
        first, contact = reading["facts"]
        assert first["quote"] == "1. Cross the North Mezzanine. 2. Take the elevator."
        assert first["says"] == "Walk toward the elevator."
        assert first["on_page"] and contact["on_page"]
        assert contact["quote"] == contact["says"] == "Help 206-654-3210"
    done = events[-1][1]
    assert any(s["title"] == "Visitor guide · Museum" for s in done["sources"])
    assert done["counts"]["read"] == done["counts"]["fetched"] == len(reads)
    assert done["counts"]["found_fetched"] == 1
    assert done["counts"]["quotes"] == 2 * len(reads)
    assert done["summary"] == "Go toward the elevator."
    assert done["unpublished"] == ["How many meters to the curb"]
    action, other = done["before"]
    assert action["tel"] == "206-654-3210" and action["dial"] == "+12066543210"
    assert not other["tel"] and not other["dial"]


def test_plan_typography_preserves_verified_quotes(live, monkeypatch):
    page = """It's open Sunday. Follow Sound Transit's "North Exit" signs."""
    prose = "It’s open Sunday. Follow Sound Transit’s “North Exit” signs."

    async def copies(url):
        return (page, 150, False), page

    monkeypatch.setattr(plan_read, "fetch_both", copies)
    live.answers["plan_research"] = {**UNDERSTOOD, "needs": ["can't use stairs"]}
    live.answers["report_page"] = {"facts": [{"quote": page, "says": page}]}
    draft = live.answers["draft_trip"]
    draft["summary"] = page
    draft["before"][0]["text"] = """Ask, "Where's the 'North Exit'?" """
    draft["stretches"][0]["text"] = "Check the drivers' entrance. It’s marked “Open”."
    events = stream(live)
    assert next(d for n, d in events if n == "understood")["needs"] == ["can’t use stairs"]
    fact = next(d for n, d in events if n == "read")["facts"][0]
    assert fact["on_page"] and fact["quote"] == page and fact["says"] == prose
    done = events[-1][1]
    assert done["facts"][fact["id"]]["quote"] == page
    assert done["summary"] == prose
    assert done["before"][0]["text"] == "Ask, “Where’s the ‘North Exit’?”"
    assert done["stretches"][0]["text"] == "Check the drivers’ entrance. It’s marked “Open”."


def test_no_contacts_from_irrelevant_pages_and_direct_counts(live, monkeypatch):
    async def direct(url):
        return None, "Call 206-555-5555."

    monkeypatch.setattr(plan_read, "fetch_both", direct)
    live.answers["report_page"] = {"relevant": False, "facts": []}
    events = stream(live)
    assert all(not d["facts"] for name, d in events if name == "read")
    counts = events[-1][1]["counts"]
    assert counts["read"] == 3 and counts["fetched"] == counts["found_fetched"] == counts["quotes"] == 0


def test_museum_visit_skips_secondary_sites():
    query = {"query": "museum access", "why": "visit", "stretch": 0}
    urls = ["https://samblog.seattleartmuseum.org/tag/george", "https://shop.seattleartmuseum.org/",
            "https://www1.seattleartmuseum.org/elles/visit", "https://www.seattleartmuseum.org/visit"]
    results = [{"score": 0.9, "url": url} for url in urls]
    assert [r["url"] for r in plan_search.pick([(query, results)], UNDERSTOOD, 3)] == [urls[-1]]
    shop = {**UNDERSTOOD, "destination": "SAM Shop"}
    assert plan_search.pick([(query, results)], shop, 1)[0]["url"] == urls[1]
