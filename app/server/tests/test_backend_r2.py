import asyncio
import json
import runpy
from collections import Counter

import httpx
import pytest

from server import config, judge, reader

TOOLS = config.APP.parent / "tools"


def findings(events):
    return {row["id"]: row for name, row in events if name == "finding"}


def test_catalogs(site):
    order = "whistle market encore ferry show dimsum clinic airport extra test".split()
    for name in reversed(order[:-1]):
        trip = {**site.trip, "id": name, "gap": {"n": "10 m", "t": "on your own"},
                "persona": {**site.trip["persona"], "hero": "hero.jpg"},
                "place": {**site.trip["place"], "far": name == "airport"},
                "card": {**site.trip["card"], "closing": "See you there."},
                "more_sources": [{**site.trip["sources"][0], "id": "extra", "quote2": "More."}]}
        config.save_json(config.CASES / name / "case.json", trip)

    trips = site.client.get("/api/cases").json()
    sources = site.client.get("/api/sources").json()
    assert [t["id"] for t in trips] == [t["id"] for t in sources] == order
    assert trips[0]["gap"] == trip["gap"] and "gap" not in trips[-1]
    assert trips[0]["persona"]["hero"] == "hero.jpg"
    assert trips[0]["closing"] == "See you there."
    assert [t["id"] for t in trips if t["place"]["far"]] == ["airport"]
    expected = {k: trip["sources"][0][k] for k in ("id", "title", "publisher", "url", "read", "flag")}
    assert sources[0]["sources"] == [expected]
    assert sources[0]["more_sources"] == [{**expected, "id": "extra"}]
    assert sources[-1]["more_sources"] == []


def test_language_catalog(site):
    rows = site.client.get("/api/languages").json()
    assert [r["code"] for r in rows] == "es zh-Hans zh-Hant vi ko tl so am ru uk ja ar fr hi pa".split()
    assert [r["name"] for r in rows] == (
        "Español|简体中文|繁體中文|Tiếng Việt|한국어|Tagalog|Soomaali|አማርኛ|Русский|Українська|"
        "日本語|العربية|Français|हिन्दी|ਪੰਜਾਬੀ").split("|")
    assert all(r["english"] and r["dir"] == ("rtl" if r["code"] == "ar" else "ltr") for r in rows)
    assert rows[11]["english"] == "Arabic"
    assert not site.calls


def test_saved_only_and_two_quotes(site, stream):
    source = site.trip["sources"][0]
    source["quote2"] = "out of service"
    site.trip["sources"].append({**source, "id": "saved", "live": False, "watch": True,
                                 "url": "https://example.org/saved"})
    config.save_json(site.path, site.trip)
    for mode in ("?replay=1", "", "?replay=1", "?only=alerts"):
        output = stream(mode)
        rows = findings(output)
        assert rows["one"]["quote2"] == rows["saved"]["quote2"] == "out of service"
        assert rows["saved"]["archived"] and not rows["saved"]["changed"]
        events = [(n, d) for n, d in output if d.get("id") == "saved"]
        assert [n for n, _ in events] == ["fetch_failed", "finding"]
        assert "saved copy" in events[0][1]["reason"]
    assert (site.path.parent / "last_read.json").exists()
    assert [str(req.url) for req in site.requests] == [source["url"]] * 2
    assert [req["urls"] for req in site.extracts] == [source["url"]] * 2
    assert len(site.calls) == 4


def test_checker_checks_both_quotes_against_the_right_page():
    validate = runpy.run_path(str(TOOLS / "check_case.py"))["validate_content"]
    row = {"id": "lift", "archive": "lift.html", "quote": "Lift", "quote2": "out of service"}
    case = {"owners": {}, "sources": [row]}
    pages = {"lift": "Lift out of service", "bus": "Bus delayed"}
    validate(case, pages, {})
    row["quote2"] = "out  of\nservice"
    validate(case, pages, {})
    for bad in ("Bus delayed", "Out of service", "", None):
        row["quote2"] = bad
        with pytest.raises(ValueError, match=r"sources\[0\].quote2"):
            validate(case, pages, {})


def test_older_replay_cannot_override_a_saved_only_source(site, stream):
    source = site.trip["sources"][0]
    source.update(live=False, quote2="out of service")
    config.save_json(site.path, site.trip)
    start = stream("?replay=1")[0][1]
    config.save_json(site.path.parent / "last_read.json", {
        "start": {"sources": start["sources"]},
        "events": [["fetch", {"id": "one"}],
                   ["finding", {**reader.archived(source), "finding": "Wrong", "archived": False}]],
        "done": {"changed": ["one"]},
    })
    output = stream("?replay=1")
    assert [name for name, _ in output] == ["start", "fetch_failed", "finding", "done"]
    assert findings(output)["one"] == reader.archived(source)
    assert output[-1][1]["changed"] == []
    assert not site.calls and not site.requests and not site.extracts


def test_watch_uses_previous_read_and_resets_changes(site, stream, monkeypatch):
    source = site.trip["sources"][0]
    for sid in ("watch", "other"):
        site.trip["sources"].append({**source, "id": sid, "flag": "ok", "watch": sid == "watch",
                                     "url": f"https://example.org/{sid}"})
    config.save_json(site.path, site.trip)
    before = []

    async def read_page(question, row, text):
        sid = row["id"]
        before.append((sid, row["quote"]))
        fact = text if sid == "one" else "Previous " + sid
        return {"id": sid, "quote": fact, "finding": fact, "flag": "ok", "read": config.now(),
                "changed": row["quote"] != fact}

    async def compare(case, results):
        return {"changed": [f["id"] for f in results if f["changed"]], "headline": site.page}

    monkeypatch.setattr(reader, "read_page", read_page)
    monkeypatch.setattr(judge, "judge_trip", compare)
    first = findings(stream())
    assert first["other"]["changed"]
    site.page = "The lift is back."
    before.clear()
    site.requests.clear()
    site.extracts.clear()
    changed = stream("?only=alerts")
    assert findings(changed)["other"] == {**first["other"], "archived": True, "changed": False}
    assert changed[-1][1]["changed"] == ["one"]
    assert changed[-1][1]["headline"] == site.page
    assert changed[-1][1]["previousAt"] == max(first[s]["read"] for s in ("one", "watch"))
    assert not findings(changed)["watch"].get("archived")
    repeat = stream("?only=alerts")
    assert repeat[-1][1]["changed"] == []
    assert repeat[-1][1]["headline"] == site.page
    assert repeat[-1][1]["previousAt"] == max(findings(changed)[s]["read"] for s in ("one", "watch"))
    assert ("one", site.page) in before and ("watch", "Previous watch") in before
    assert Counter(r.url.path for r in site.requests) == {"/one": 2, "/watch": 2}
    assert len(site.extracts) == 4
    assert site.client.get("/api/cases/test").json() == site.trip


def test_partial_watch_keeps_last_success(site, stream, monkeypatch):
    source = site.trip["sources"][0]
    site.trip["sources"].append({**source, "id": "two", "url": "https://example.org/two"})
    config.save_json(site.path, site.trip)
    previous = findings(stream())
    cache = site.path.parent / "last_read.json"
    saved = json.loads(cache.read_text())
    original = reader.read_page

    async def fail_one(question, row, text):
        if row["id"] == "one":
            raise TimeoutError()
        return await original(question, row, text)

    monkeypatch.setattr(reader, "read_page", fail_one)
    output = stream("?only=alerts")
    assert findings(output)["one"] == {**previous["one"], "archived": True}
    assert "unavailable" in output[-1][1]["headline"]
    assert json.loads(cache.read_text()) == saved


def test_watch_no_targets_and_offline(site, stream, monkeypatch):
    site.trip["sources"][0]["flag"] = "ok"
    config.save_json(site.path, site.trip)
    result = stream("?only=alerts")
    assert "no alert pages" in result[-1][1]["headline"]
    assert findings(result)["one"]["archived"]
    monkeypatch.delenv("ANTHROPIC_API_KEY")
    replay = stream("?only=alerts")
    assert "couldn’t check" in replay[-1][1]["headline"]
    assert not site.requests and not site.extracts and not site.calls


async def test_warm_all_with_retry_and_concurrency(monkeypatch, capsys):
    script = runpy.run_path(str(TOOLS / "warm_i18n.py"))
    requests = Counter()
    active = peak = 0

    async def respond(request):
        nonlocal active, peak
        assert str(request.url).startswith("http://127.0.0.1:4174/")
        if request.url.path == "/api/cases":
            return httpx.Response(200, json=[{"id": "a"}, {"id": "b"}])
        if request.url.path == "/api/languages":
            return httpx.Response(200, json=[{"code": "es"}, {"code": "ar"}])
        active += 1
        peak = max(active, peak)
        await asyncio.sleep(0)
        active -= 1
        lang = request.url.params["lang"]
        pair = request.url.path, lang
        requests[pair] += 1
        if lang == "ar" and requests[pair] == 1:
            raise httpx.ReadTimeout("Timeout")
        if pair == ("/api/cases/b/translate", "es"):
            return httpx.Response(502)
        return httpx.Response(200, json={"lang": lang, "card": {}, "script": {}})

    client = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kw: client(transport=httpx.MockTransport(respond), **kw))
    assert await script["warm"](script["options"]([])) == 1
    assert peak == 3
    assert requests == {("/api/cases/a/translate", "es"): 1, ("/api/cases/a/translate", "ar"): 2,
                        ("/api/cases/b/translate", "es"): 2, ("/api/cases/b/translate", "ar"): 2}
    table = capsys.readouterr().out
    assert "3 ok, 1 failed" in table and "b es failed" in " ".join(table.split())
    requests.clear()
    opts = script["options"](["--cases", "a", "--langs", "es"])
    assert await script["warm"](opts) == 0
    assert requests == {("/api/cases/a/translate", "es"): 1}
