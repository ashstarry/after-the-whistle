import asyncio
import json
import os
import time
from datetime import datetime

import httpx

from server import config, judge, read, reader, sources
from server.tests.conftest import PAGE


def test_health_case_reload_and_missing(site):
    get = site.client.get
    assert get("/api/health").json() == {
        "tavily": True, "claude": True, "cases": 1,
        "models": {"reader": config.SONNET, "judge": config.OPUS},
        "last": {"tavily": "not yet", "claude": "not yet"},
    }
    row, = get("/api/cases").json()
    assert set(row) == {"id", "status", "summary", "title", "place", "persona", "closing"}
    assert set(row["persona"]) == {"line", "portrait", "hero"}
    assert row["place"] == {"label": "Test Station", "center": [-122.33, 47.59], "far": False}
    assert get("/api/cases/test").json() == site.trip
    site.trip["title"] = "New title"
    config.save_json(site.path, site.trip)
    os.utime(site.path, (1, 1))
    assert get("/api/cases/test").json()["title"] == "New title"
    assert get("/api/cases/unfinished/read").status_code == 404
    assert get("/api/cases/missing").status_code == 404


def test_live_and_saved_replay(site, stream):
    output = stream()
    assert [n for n, _ in output] == ["start", "fetch", "crosscheck", "finding", "done"]
    start, fetch, check, finding, done = [d for _, d in output]
    assert set(start["sources"][0]) == {"id", "title", "publisher", "url"}
    assert fetch == {"id": "one", "via": "tavily", "ms": fetch["ms"], "chars": len(site.page),
                     "cached": False}
    assert fetch["ms"] >= 0 and check["same"] and check["note"]
    assert set(finding) == {"id", "finding", "quote", "flag", "changed", "read"}
    assert finding["quote"] == site.page and datetime.fromisoformat(finding["read"]).tzinfo
    assert done["headline"] == "The lift is out." and done["changed"] == []
    assert done["previousAt"] == site.trip["sources"][0]["read"]
    assert done["findings"] == site.trip["findings"]
    assert site.extracts[0]["extract_depth"] == "advanced" and site.extracts[0]["timeout"] == 20
    assert [call["model"] for call in site.calls] == ["claude-sonnet-5-5", "claude-opus-5-5"]
    call = site.calls[0]
    assert call["max_tokens"] == reader.READ_TOKENS and not {"temperature", "top_p"} & call.keys()
    assert call["output_config"] == {"effort": "low"}
    assert site.calls[1]["output_config"] == {"effort": "low"}
    assert call["tool_choice"] == {"type": "auto"} and call["tools"][0]["name"] == "report_finding"
    assert len(call["tools"]) == 1
    assert (site.path.parent / "last_read.json").is_file()
    assert stream("?replay=1") == archived_events(output)
    assert len(site.requests) == len(site.extracts) == 1 and len(site.calls) == 2


def archived_events(output):
    return [(n, {**d, "archived": True, **({"previousAt": None} if n == "done" else {})})
            for n, d in output]


def test_previous_at_uses_latest_compared_source(site, stream):
    source = site.trip["sources"][0]
    later = "2026-12-11T08:00:00-08:00"
    site.trip["sources"].extend([
        {**source, "id": "two", "read": later},
        {**source, "id": "saved", "read": "2026-12-11T20:00:00Z", "live": False},
    ])
    config.save_json(site.path, site.trip)
    assert stream()[-1][1]["previousAt"] == later
    # A full read still compares with the case, even with a replay on disk.
    assert stream()[-1][1]["previousAt"] == later


def test_previous_at_without_a_saved_time(site, stream):
    site.trip["sources"][0]["read"] = None
    config.save_json(site.path, site.trip)
    assert stream()[-1][1]["previousAt"] is None


def test_no_keys(site, stream, monkeypatch):
    monkeypatch.delenv("TAVILY_API_KEY")
    output = stream()
    assert all(d["archived"] for _, d in output)
    assert output[-1][1]["previousAt"] is None
    assert output[-2][1] == reader.archived(site.trip["sources"][0])
    assert not site.requests and not site.calls and not site.extracts


def test_bad_quote_retry_and_fallback(site, stream):
    site.quotes = ["Paraphrase", "Lift still broken"]
    output = stream()
    assert [n for n, _ in output][-3:] == ["fetch_failed", "finding", "done"]
    assert output[-2][1] == reader.archived(site.trip["sources"][0])
    assert output[-1][1]["previousAt"] is None
    assert len(site.calls) == 2 and not (site.path.parent / "last_read.json").exists()
    site.quotes = ["Paraphrase", "lift   is\nout"]
    assert stream()[-2][1]["quote"] == "lift   is\nout"
    assert len(site.calls) == 5


def test_conflict_prefers_page(site, stream):
    site.page = "New official status."
    output = stream()
    assert not output[2][1]["same"]
    assert json.loads(site.calls[0]["messages"][0]["content"])["page"] == site.page
    assert output[3][1]["quote"] == site.page


def test_source_timeout_cancels_and_keeps_siblings(site, stream, monkeypatch):
    original = sources.tavily_extract

    async def slow(url):
        if url.endswith("one"):
            await asyncio.sleep(60)
        return await original(url)

    site.trip["sources"].append({**site.trip["sources"][0], "id": "two", "url": "https://example.org/two"})
    config.save_json(site.path, site.trip)
    monkeypatch.setattr(sources, "tavily_extract", slow)
    monkeypatch.setattr(read, "SOURCE_BUDGET", .15)
    start = time.monotonic()
    output = stream()
    assert time.monotonic() - start < 2
    assert [n for n, _ in output] == ["start", "fetch", "crosscheck", "finding", "fetch_failed", "finding", "done"]
    assert output[-2][1] == reader.archived(site.trip["sources"][0])
    assert output[3][1]["id"] == "two" and not output[3][1].get("archived")
    assert not (site.path.parent / "last_read.json").exists()


def test_provider_error_redacted(site, stream, monkeypatch):
    async def fail(url):
        raise RuntimeError("fake-tavily")

    monkeypatch.setattr(sources, "tavily_extract", fail)
    site.respond = lambda request: httpx.Response(500, text="fake-tavily")
    output = stream()
    assert [n for n, _ in output] == ["start", "fetch_failed", "finding", "done"]
    assert output[2][1] == reader.archived(site.trip["sources"][0])
    assert "fake-tavily" not in str(output)
    assert len(site.requests) == 2  # the page itself is tried twice


def test_tavily_failure_still_reads_the_page(site, stream, monkeypatch):
    async def fail(url):
        raise RuntimeError("fake-tavily")

    monkeypatch.setattr(sources, "tavily_extract", fail)
    output = stream()
    assert [n for n, _ in output] == ["start", "crosscheck", "finding", "done"]
    assert "Tavily couldn’t read" in output[1][1]["note"]
    assert not output[2][1].get("archived") and output[2][1]["quote"] == site.page


async def test_concurrency_and_early_fetch(site, monkeypatch):
    gate = asyncio.Event()
    all_started = asyncio.Event()
    active = peak = 0

    async def direct(url):
        nonlocal active, peak
        active += 1
        peak = max(active, peak)
        if active == 6:
            all_started.set()
        await gate.wait()
        active -= 1
        return site.page

    monkeypatch.setattr(sources, "direct_fetch", direct)
    site.trip["sources"] = [{**site.trip["sources"][0], "id": str(i), "url": f"https://example.org/{i}"}
                            for i in range(6)]
    stream = read.groups(site.trip, asyncio.get_running_loop().time() + 2)
    first = await asyncio.wait_for(anext(stream), 1)
    assert first[0] == "fetch"
    await asyncio.wait_for(all_started.wait(), 1)
    gate.set()
    output = [first] + [item async for item in stream]
    assert peak == 6
    assert [n for n, _ in output] == ["fetch", "crosscheck", "finding"] * 6
    for i in range(0, len(output), 3):
        assert len({d["id"] for _, d in output[i:i + 3]}) == 1


async def test_finished_group_goes_before_a_slow_one(site, monkeypatch):
    original = reader.read_page

    async def read_page(question, source, text):
        if source["id"] == "slow":
            await asyncio.sleep(.3)
        return await original(question, source, text)

    monkeypatch.setattr(reader, "read_page", read_page)
    site.trip["sources"] = [{**site.trip["sources"][0], "id": i, "url": f"https://example.org/{i}"}
                            for i in ("slow", "quick")]
    stream = read.groups(site.trip, asyncio.get_running_loop().time() + 2)
    output = [item async for item in stream]
    assert output[0] == ("fetch", output[0][1]) and output[0][1]["id"] == "slow"
    # The slow group opened first; once it closes, nothing waits on it.
    assert [d["id"] for n, d in output if n == "finding"] == ["slow", "quick"]


def test_one_fetch_per_url(site, stream):
    site.trip["sources"].append({**site.trip["sources"][0], "id": "two"})
    config.save_json(site.path, site.trip)
    output = stream()
    assert [d["id"] for n, d in output if n == "finding"] == ["one", "two"]
    assert len(site.extracts) == 1 and len(site.requests) == 1


def test_stale_tavily_copy_reads_the_page(site, stream, monkeypatch):
    async def old_copy(url):
        return "Station page. Delay notice, Dec. 8. " + PAGE_OLD, 180, True

    PAGE_OLD = site.page
    site.page = "Elevator closure. In effect: Dec. 11, 6:59 p.m. " + PAGE_OLD
    monkeypatch.setattr(sources, "tavily_extract", old_copy)
    output = stream()
    check = output[2][1]
    assert check["stale"] and not check["same"]
    assert "older copy" in check["note"] and "Dec 8" in check["note"] and "Dec 11" in check["note"]
    sent = json.loads(site.calls[0]["messages"][0]["content"])["page"]
    assert "Elevator closure" in sent
    assert output[1][1]["cached"] is True


def test_pdf_with_stored_copy_missing_quote_asks_tavily_again(site, stream, monkeypatch):
    calls = []

    async def extract(url, fresh=False):
        calls.append(fresh)
        return (site.page if fresh else "An older timetable."), 200, not fresh

    monkeypatch.setattr(sources, "tavily_extract", extract)
    site.respond = lambda request: httpx.Response(200, content=b"%PDF-test")
    output = stream()
    assert calls == [False, True]
    assert "read the page again" in output[2][1]["note"] and "It has the earlier quote" in output[2][1]["note"]
    assert output[3][1]["quote"] == site.page and not output[3][1].get("archived")
    assert sources.fresh_url("https://x.org/a.pdf").startswith("https://x.org/a.pdf?atw=")
    assert sources.fresh_url("https://x.org/a?b=1").startswith("https://x.org/a?b=1&atw=")


def test_judge_timeout_preserves_verified_findings(site, stream, monkeypatch):
    async def slow(*args):
        await asyncio.sleep(60)

    monkeypatch.setattr(judge, "judge_trip", slow)
    monkeypatch.setattr(read, "STREAM_BUDGET", .05)
    output = stream()
    assert not output[-2][1].get("archived")
    assert output[-1][1]["findings"] == site.trip["findings"]


def test_excerpt_centres_on_the_check_not_the_start():
    page = "unrelated words\n" * 2000 + "station service elevator\n" + "more filler\n" * 2000
    excerpt = reader.excerpt(page, "elevator station")
    assert "station service elevator" in excerpt and len(excerpt) <= 8000 + 10
    middle = excerpt.index("station service elevator")
    assert 2000 < middle < len(excerpt) - 2000
    assert excerpt.startswith("[…]") and excerpt.endswith("[…]")
    assert reader.excerpt("short page", "x") == "short page"


def test_excerpt_picks_the_sunday_table_for_a_repeated_row():
    row = "11:10 p.m.  11:11 p.m.  11:22 p.m.  11:32 p.m.  12:04 a.m.\n"
    table = "".join(f"{h}:{m:02d} p.m.  {h}:{m + 1:02d} p.m.\n" for h in range(5, 11) for m in (10, 40))
    page = ("Route 594 | Weekdays to Lakewood\n2nd Ave Ext S & S Jackson St\n" + table * 12
            + "Route 594 | Saturdays to Lakewood\n2nd Ave Ext S & S Jackson St\n" + table * 4 + row
            + "Route 594 | Sundays to Lakewood\n2nd Ave Ext S & S Jackson St\n" + table * 4 + row)
    assert len(page) > 5000
    check = "How often does bus 594 leave 2nd Ave Ext S & S Jackson St on Sunday evenings?"
    excerpt = reader.excerpt(page, [(check, 2.0)], limit=3000, anchors=["11:22 p.m.  11:32 p.m."])
    assert "Sundays to Lakewood" in excerpt and "Saturdays to Lakewood" not in excerpt
    assert excerpt.rstrip("[…]\n").endswith("12:04 a.m.")


def test_visible_text_keeps_label_and_value_together():
    html = """<div aria-label="Stop number SS01, Accessible: Yes"><ul aria-hidden="true">
      <li>Stop #<strong>SS01</strong></li><li>
        Accessible: <strong>Yes</strong></li></ul></div>
      <div id="alertsPanel" style="display: none;"><p>Elevator 1 unavailable.</p></div>
      <table><tr><th>Sunday</th><td>11:22 p.m.</td></tr></table>
      <script>var hidden = 1;</script><p>Line<br>break</p>"""
    text = sources.visible_text(html)
    lines = text.splitlines()
    assert "Stop #SS01" in lines and "Accessible: Yes" in lines
    assert "Elevator 1 unavailable." in lines and "hidden" not in text
    assert any(line.startswith("Sunday") and line.endswith("11:22 p.m.") for line in lines)
    assert "Line" in lines and "break" in lines


def test_quote_match_tolerates_format_but_not_paraphrase():
    assert sources.contains("- Accessible: **Yes**\n", "Accessible: Yes")
    assert sources.contains("Stop # SS07\nAccessible: Yes", "Stop #SS07 Accessible: Yes")
    assert sources.contains("leave as they\n  become full.", "leave as they become full")
    assert sources.contains("Don’t wait", "Don't wait")
    assert not sources.contains("Accessible: Yes", "Accessible: No")
    assert not sources.contains("trains leave about 10 minutes after", "trains leave 10 minutes after")
    assert not sources.contains("Accessible: Yesterday", "Accessible: Yes")
    assert not sources.contains("10.5 miles", "105 miles")
    assert not sources.contains("Hello", "hello")
    assert not sources.contains("Hello", " ")
    assert sources.tidy_quote("11:49 p.m.\\n11:59 p.m.") == "11:49 p.m.\n11:59 p.m."


def test_crosscheck_notes():
    from datetime import date
    today = date(2026, 12, 12)
    quote = "Accessible: Yes"
    agree = sources.crosscheck("Accessible: **Yes**", "Accessible: Yes", quote, today=today)
    assert agree["same"] and not agree["stale"] and "agree" in agree["note"]
    stale = sources.crosscheck("Accessible: Yes. Delay Dec. 8.", "Accessible: Yes. Closure Dec. 11, 6:59 p.m.",
                               quote, today=today)
    assert stale["stale"] and not stale["same"] and "older copy" in stale["note"]
    future = sources.crosscheck("Accessible: Yes. Dec. 8.", "Accessible: Yes. Game on December 13.",
                                quote, today=today)
    assert not future["stale"]  # a future date is a schedule, not a newer copy
    undated = sources.crosscheck("Accessible: Yes", "Accessible: Yes. Updated Dec. 11.", quote, today=today)
    assert not undated["stale"]
    missing = sources.crosscheck("Nothing here. Dec. 11.", "Accessible: Yes. Dec. 11.", quote, today=today)
    assert not missing["same"] and "missing the earlier quote" in missing["note"]
    gone = sources.crosscheck("Nothing", "Nothing either", quote, today=today)
    assert "Neither copy" in gone["note"]
    pdf = sources.crosscheck("Accessible: Yes", None, quote, cached=True, why="pdf")
    assert "stored copy of the PDF" in pdf["note"] and "has the earlier quote" in pdf["note"]
    failed = sources.crosscheck("Nothing", None, quote, why="failed")
    assert "didn’t open" in failed["note"] and "no longer has" in failed["note"]


async def test_reader_rules(site, monkeypatch):
    source = site.trip["sources"][0]
    answers = []

    async def report(model, name, fields, system, data, budget, effort=None):
        answers.append(data)
        return answers_queue.pop(0)

    monkeypatch.setattr(reader.claude, "report", report)
    long = " ".join(["word"] * 20)
    # Too long a finding is retried with a correction.
    answers_queue = [{"finding": long, "quote": PAGE, "flag": "ok", "changed": False, "note": ""},
                     {"finding": "“Lift still out.”", "quote": PAGE, "flag": "alert", "changed": False,
                      "note": ""}]
    result = await reader.read_page("Q?", source, PAGE)
    assert result["finding"] == "Lift still out" and "correction" in answers[1]
    assert answers[0]["previous_quote_on_page"] is True and answers[0]["check"] == source["expect"]
    # A claimed change while the earlier quote is still on the page keeps the earlier facts.
    answers_queue = [{"finding": "Lift fixed", "quote": PAGE, "flag": "ok", "changed": True, "note": ""}]
    result = await reader.read_page("Q?", source, PAGE)
    assert result["finding"] == source["finding"] and result["changed"] is False
    assert not result.get("archived") and result["quote"] == source["quote"]
    # A real change: the earlier quote is gone.
    answers_queue = [{"finding": "Lift back in service", "quote": "Lift back in service.", "flag": "ok",
                      "changed": True, "note": ""}]
    result = await reader.read_page("Q?", source, "Lift back in service. Thanks for waiting.")
    assert result["changed"] is True and result["finding"] == "Lift back in service"


async def test_judge_rules(site, monkeypatch):
    replies = []

    async def report(*args, **kwargs):
        return replies.pop(0)

    monkeypatch.setattr(judge.claude, "report", report)
    trip = {**site.trip, "sources": [*site.trip["sources"], {**site.trip["sources"][0], "id": "two"}]}
    findings = [{"id": "one", "finding": "Lift out", "quote": PAGE, "flag": "alert", "changed": True},
                {**reader.archived(trip["sources"][1])}]
    long = " ".join(["word"] * 20)
    replies[:] = [{"headline": long, "changed": ["one", "two", "ghost"], "note": "",
                   "clashes": [["one", "two", "differ"], ["one", "one", "self"], ["bad"]]}] * 2
    result = await judge.judge_trip(trip, findings)
    assert result["headline"] == "Lift out."
    assert result["changed"] == ["one"] and result["clashes"] == [["one", "two", "differ"]]
    replies[:] = [{"headline": "Lift still out at the station.", "changed": [], "clashes": [], "note": "x"}]
    assert (await judge.judge_trip(trip, findings))["headline"] == "Lift still out at the station."
    for prefix in ("Nothing changed:", "No changes since the last reading —", "One page changed.",
                   "Compared with our earlier reading,", "UNCHANGED:", "Same as before:",
                   "Nothing’s changed since yesterday.", "Two changes:", "All pages are unchanged.",
                   "As before,", "There are no changes:", "As in the previous reading,"):
        replies[:] = [{"headline": f"{prefix} the lift is out. Check the listing.",
                       "changed": ["one"], "clashes": [], "note": ""}]
        result = await judge.judge_trip(trip, findings)
        assert result["headline"] == "The lift is out."
        assert result["changed"] == ["one"]


def test_attribution_uses_saved_map_without_losing_live_pages(site, stream):
    site.trip["sources"].append({**site.trip["sources"][0], "id": "map", "via": "direct",
                                 "url": "https://www.openstreetmap.org/"})
    config.save_json(site.path, site.trip)
    output = stream()
    findings = {d["id"]: d for name, d in output if name == "finding"}
    assert not findings["one"].get("archived") and findings["map"]["archived"]
    assert len(site.requests) == len(site.extracts) == 1
    assert stream("?replay=1") == archived_events(output)


def test_fit_keeps_whole_clauses():
    long = "Return trains leave about 10, 20 and 45 minutes after the game; first two leave when full"
    assert sources.fit(long, 14) == "Return trains leave about 10, 20 and 45 minutes after the game"
    assert sources.fit("Out since Dec. 11, 6:59 pm; meet at the depot corner; no detour time given", 12) \
        == "Out since Dec. 11, 6:59 pm; meet at the depot corner"
    assert sources.fit("Short and fine.", 14) == "Short and fine."
    assert sources.fit(" ".join(["word"] * 20), 14) is None


def test_hanging_page_falls_back_to_tavily_copy(site, stream, monkeypatch):
    async def hang(url):
        await asyncio.sleep(60)

    monkeypatch.setattr(sources, "direct_fetch", hang)
    monkeypatch.setattr(read, "PAGE_BUDGET", .1)
    start = time.monotonic()
    output = stream()
    assert time.monotonic() - start < 2
    assert [n for n, _ in output] == ["start", "fetch", "crosscheck", "finding", "done"]
    assert "didn’t open" in output[2][1]["note"]
    assert not output[3][1].get("archived") and output[3][1]["quote"] == site.page


def test_reader_failure_ends_in_archived_finding(site, stream, monkeypatch):
    async def broken(*args, **kwargs):
        raise RuntimeError("model unavailable")

    monkeypatch.setattr(reader.claude, "report", broken)
    output = stream()
    assert [n for n, _ in output] == ["start", "fetch", "crosscheck", "fetch_failed", "finding", "done"]
    assert output[-2][1] == reader.archived(site.trip["sources"][0])
    assert output[-1][1]["archived"] is True
