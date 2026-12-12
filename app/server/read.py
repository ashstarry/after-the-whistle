import asyncio
import json
import random
from contextlib import aclosing, nullcontext, suppress
from datetime import datetime

from fastapi import APIRouter, HTTPException
from sse_starlette.sse import EventSourceResponse

from . import cases, config, judge, reader, replan, sources, stats

router = APIRouter()
SOURCE_BUDGET = 30  # every page, Claude's reading included; leaves the judge 14 s
PAGE_BUDGET = 10  # the page itself (direct fetch), both tries
CONCURRENCY = 8  # a trip has 4 to 8 pages; all are read at once
STREAM_BUDGET = 44
REPLAY_INTERVAL = (0.5, 0.9)


def event(name, data):
    return {"event": name, "data": json.dumps(data, ensure_ascii=False)}


def start(case):
    return {"sources": [{k: s[k] for k in ("id", "title", "publisher", "url")}
                        for s in case["sources"]]}


def highlights(case):
    return [{"n": f["n"], "t": f["t"]} for f in case["findings"]]


def failure(source, reason):
    return [("fetch_failed", {"id": source["id"], "reason": reason}),
            ("finding", reader.archived(source))]


def saved_reason(source):
    if source.get("live") is False:
        return "Shown from the saved copy. This page can’t be read again automatically."
    # The OSM homepage is an attribution link, not a copy of this trip's geometry.
    if source["url"].rstrip("/") in {"https://www.openstreetmap.org", "https://openstreetmap.org"}:
        return "This route comes from the saved map."


async def page_text(url):
    """The page itself, one retry for a transient failure. None for a PDF.
    Capped at PAGE_BUDGET so a hanging site never holds back Tavily's copy for long."""
    async with asyncio.timeout(PAGE_BUDGET):
        try:
            return await sources.direct_fetch(url)
        except TimeoutError:
            raise
        except Exception:
            await asyncio.sleep(.4)
            return await sources.direct_fetch(url)


def shared(memo, key, make):
    """One fetch per URL and kind within a read: two sources on one page share it."""
    if key not in memo:
        memo[key] = asyncio.ensure_future(make())
    return asyncio.shield(memo[key])


async def check(question, source, emit, memo=None):
    if reason := saved_reason(source):
        for item in failure(source, reason):
            emit(*item)
        return
    sid, url, quote = source["id"], source["url"], source["quote"]
    owned = memo is None
    memo = {} if owned else memo
    direct = shared(memo, ("page", url), lambda: page_text(url))
    extracted = None
    route_check = sid in replan.SOURCE.values()
    try:
        try:
            if route_check:
                text, ms, cached = await shared(memo, ("fresh", url), lambda: sources.tavily_extract(url, fresh=True))
            else:
                text, ms, cached = await shared(memo, ("tavily", url), lambda: sources.tavily_extract(url))
        except Exception:
            # Tavily could not read it; the page itself may still be readable.
            page = await direct
            if page is None:
                raise
            emit("crosscheck", {"id": sid, "same": False, "stale": False,
                                "note": "Tavily couldn’t read this page. We read the page itself."})
            text = None
        else:
            emit("fetch", {"id": sid, "via": "tavily", "ms": ms, "chars": len(text), "cached": cached})
            try:
                page, why = await direct, "pdf"
            except Exception:
                # A blocked or broken page must not cost us Tavily's copy.
                page, why = None, "failed"
            check = sources.crosscheck(text, page, quote, cached, why=why)
            if page is None and cached and not route_check and not sources.contains(text, quote):
                # Nothing to compare with and Tavily's stored copy lost the quote: it may
                # just be old. Ask Tavily to read the page again now.
                with suppress(Exception):
                    text, _, _ = await shared(memo, ("fresh", url),
                                              lambda: sources.tavily_extract(url, fresh=True))
                    found = ("It has the earlier quote." if sources.contains(text, quote)
                             else "It still doesn’t have the earlier quote.")
                    check["note"] = ("Tavily’s stored copy didn’t have the earlier quote, so Tavily "
                                     f"read the page again just now. {found}")
            emit("crosscheck", {"id": sid, **check})
            # Tavily's copy is read when the page itself is unavailable or both agree on
            # the earlier quote; otherwise (older copy, quote missing) the page itself.
            extracted = text
            if page is not None and not (check["same"] and sources.contains(text, quote)):
                text = None
        finding = await reader.read_page(question, source, page if text is None else text)
        if "quote2" in source:
            finding["quote2"] = source["quote2"]
        if finding.get("archived"):
            emit("fetch_failed", {"id": sid, "reason": "We couldn’t verify the quote."})
        else:
            stats.count("pages")
            if route_check:
                finding["impact"] = replan.verified_value(sid, finding["quote"], extracted, page)
        emit("finding", finding)
    except Exception as exc:
        reason = "The check timed out." if isinstance(exc, TimeoutError) else "We couldn’t check this page."
        for item in failure(source, reason):
            emit(*item)
    finally:
        if owned:
            for task in memo.values():
                task.cancel()
            await asyncio.gather(*memo.values(), return_exceptions=True)


async def groups(case, deadline, reuse=()):
    """Emit each source's events as one tidy group.

    A group opens on its first event so progress shows at once. When a group closes,
    the next one is a group whose finding has already landed, if any, so one slow page
    does not hold back pages that are done."""
    opened, signal, memo = [], asyncio.Event(), {}
    slots = asyncio.Semaphore(CONCURRENCY)

    async def worker(source):
        group = {"events": asyncio.Queue(), "done": False}
        announced = False

        def emit(name, data):
            nonlocal announced
            if not announced:
                opened.append(group)
                announced = True
            group["events"].put_nowait((name, data))
            group["done"] |= name == "finding"
            signal.set()

        if source["id"] in reuse:
            emit("finding", reader.archived(source))
            return
        try:
            # Saved rows never wait for a network slot.
            async with asyncio.timeout_at(deadline), nullcontext() if saved_reason(source) else slots:
                await check(case["title"], source, emit, memo)
        except TimeoutError:
            for item in failure(source, "The check timed out."):
                emit(*item)

    tasks = [asyncio.create_task(worker(source)) for source in case["sources"]]
    try:
        for _ in tasks:
            while not opened:
                signal.clear()
                await signal.wait()
            group = next((g for g in opened if g["done"]), opened[0])
            opened.remove(group)
            while True:
                name, data = await group["events"].get()
                yield name, data
                if name == "finding":
                    break
    finally:
        for task in [*tasks, *memo.values()]:
            task.cancel()
        await asyncio.gather(*tasks, *memo.values(), return_exceptions=True)


def saved_read(case, path):
    try:
        saved = json.loads(path.read_text())
        if saved["start"] != start(case) or path.stat().st_mtime_ns < (path.parent / "case.json").stat().st_mtime_ns:
            raise ValueError("Outdated replay")
        events, summary = saved["events"], saved["done"]
        if not isinstance(summary, dict) or not isinstance(events, list):
            raise ValueError("Invalid replay")
        by_id = {s["id"]: s for s in case["sources"]}
        history, found = [], set()
        for name, data in events:
            source = by_id[data["id"]]
            # Older snapshots can predate support for saved-only pages.
            if name != "finding":
                if source.get("live") is not False:
                    history.append((name, data))
                continue
            found.add(data["id"])
            if source.get("live") is False:
                history.extend(failure(source, saved_reason(source)))
                continue
            if not {"finding", "quote", "read", "flag"} <= data.keys():
                raise ValueError("Incomplete finding")
            if "quote2" in source:
                data["quote2"] = source["quote2"]
            history.append((name, data))
        if found != by_id.keys():
            raise ValueError("Incomplete replay")
        summary["changed"] = [sid for sid in summary.get("changed", []) if by_id[sid].get("live") is not False]
        return history, summary
    except (OSError, ValueError, TypeError, KeyError):
        return [], {}


async def replay_events(case, path, alerts_only=False):
    history, summary = saved_read(case, path)
    if not history:
        for source in case["sources"]:
            sid = source["id"]
            if reason := saved_reason(source):
                history.extend(failure(source, reason))
            elif source.get("via") in {"tavily", "both"}:
                history.extend([
                    ("fetch", {"id": sid, "via": "tavily", "ms": source.get("ms", 0),
                               "chars": source.get("chars", 0)}),
                    ("crosscheck", {"id": sid, "same": False, "note": "Showing the saved copy."}),
                    ("finding", reader.archived(source)),
                ])
            else:
                history.extend(failure(source, "Showing the saved copy."))
        summary = {"findings": highlights(case), "changed": []}
    if alerts_only:
        summary.update(changed=[], headline="Showing the saved copy. We couldn’t check for changes.")
    yield event("start", {**start(case), "archived": True})
    previous = None
    for name, data in history:
        if data["id"] != previous:
            await asyncio.sleep(random.uniform(*REPLAY_INTERVAL))
            previous = data["id"]
        if alerts_only and name == "finding":
            data = {**data, "changed": False}
        yield event(name, {**data, "archived": True})
    yield event("done", {**summary, "archived": True, "previousAt": None})


def watch_case(case, path):
    # Use the last verified facts for both the comparison and any fallback.
    # Never mutate the shared case or let a temporary flag change turn off a watch.
    history, _ = saved_read(case, path)
    previous = {d["id"]: d for name, d in history if name == "finding"}
    reuse, rows = set(), []
    for source in case["sources"]:
        sid = source["id"]
        if not saved_reason(source):
            if source["flag"] != "alert" and source.get("watch") is not True:
                reuse.add(sid)
            if sid in previous:
                source = {**source, **{k: previous[sid][k] for k in ("finding", "quote", "flag", "read")}}
        rows.append(source)
    return {**case, "sources": rows}, reuse


def previous_at(case, checked):
    """Latest saved timestamp among the pages actually compared, in its original offset."""
    times = {}
    for source in case["sources"]:
        if source["id"] in checked:
            stamp = source.get("read")
            with suppress(TypeError, ValueError):
                when = datetime.fromisoformat(stamp)
                if when.tzinfo:
                    times[when] = stamp
    return times[max(times)] if times else None


async def live(case, path, alerts_only=False):
    clock = asyncio.get_running_loop().time
    begin = clock()
    yield event("start", start(case))
    reuse = set()
    if alerts_only:
        case, reuse = watch_case(case, path)
    expected = {s["id"] for s in case["sources"] if not saved_reason(s)} - reuse
    history, findings = [], []
    async with aclosing(groups(case, begin + SOURCE_BUDGET, reuse)) as stream:
        async for name, data in stream:
            history.append((name, data))
            if name == "finding":
                findings.append(data)
            yield event(name, data)
    summary = {"findings": highlights(case),
               "changed": [f["id"] for f in findings if f["changed"]]}
    checked = {f["id"] for f in findings if not f.get("archived")}
    judged = False
    if checked:
        try:
            async with asyncio.timeout_at(begin + STREAM_BUDGET):
                summary.update(await judge.judge_trip(case, findings))
                judged = True
        except Exception:
            summary["note"] = "We couldn’t compare the pages. Here are the individual checks."
        stats.count("trips")
    else:
        summary["archived"] = True
    summary["previousAt"] = previous_at(case, checked)
    if alerts_only and not checked:
        summary["headline"] = ("We couldn’t check for changes." if expected
                               else "There are no alert pages to check for changes.")
    elif alerts_only and checked != expected:
        summary["headline"] = "Some alert pages were unavailable."
    if judged and checked == expected:
        with suppress(OSError):
            config.save_json(path, {"start": start(case), "events": history, "done": summary})
    yield event("done", summary)


@router.get("/api/cases/{id}/read")
async def read_case(id: str, replay: bool = False, only: str | None = None):
    case = cases.get_case(id)
    path = config.CASES / id / "last_read.json"
    stream = replay_events if replay or not all(config.keys().values()) else live
    return EventSourceResponse(stream(case, path, only == "alerts"), ping=10)


@router.post("/api/cases/{id}/recheck")
async def recheck(id: str):
    """Refresh a single route decision without replacing the full saved reading."""
    case = cases.get_case(id)
    source = next((s for s in case["sources"] if s["id"] == replan.SOURCE.get(id)), None)
    if not source:
        raise HTTPException(404, "No route check for this trip.")
    if not all(config.keys().values()):
        raise HTTPException(503, "Live checks are switched off.")
    events = {}
    try:
        async with asyncio.timeout(SOURCE_BUDGET):
            await check(case["title"], source, events.__setitem__)
    except TimeoutError:
        raise HTTPException(504, "The check timed out.")
    finding = events["finding"]
    if finding.get("archived"):
        raise HTTPException(502, "The page could not be verified.")
    return finding
