"""First-read drafts for any trip: POST /api/plan streams the work as it happens.

understand (Sonnet) -> search (Tavily) -> fetch (Tavily Extract + the page itself) ->
read (Sonnet, quotes checked) -> draft (Opus, from checked facts only). Nothing is stored.
Limits per request: 8 Tavily searches, 7 extracts, 9 Claude calls; reading stops at
READ_DEADLINE seconds and the draft is written from what has been read by then."""
import asyncio
import time
from contextlib import suppress

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field
from sse_starlette.sse import EventSourceResponse

from . import alerts, config, plan_draft, plan_known, plan_read, plan_search, plan_understand, sources, stats
from .read import event
from .plan_clean import page_text, plain, typography

router = APIRouter()
SEARCHES = 8
PAGES = 7
STATION_PAGES = 2
READ_DEADLINE = 24.0  # seconds from the start: stop reading, draft with what we have
DRAFT_BUDGET = 28.0
DRAFT_TOKENS = 6000
BUSY = asyncio.Semaphore(3)  # live requests at once; more wait their turn
FEED_PAGE = {"id": "feed", "title": "Sound Transit lift and escalator alerts (live feed)",
             "publisher": "soundtransit.org", "url": "https://www.soundtransit.org/ride-with-us/service-alerts",
             "kind": "feed"}
REGION_NOTE = ("Our built-in knowledge of who runs what is for the Seattle area. "
               "We still looked for official pages for this trip.")


class RequestText(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    text: str = Field(min_length=1, max_length=500)


def stop_station(stop):
    """'Lakewood Station Garage' -> 'Lakewood Station'."""
    words = plan_known._norm(stop).split()
    for k in range(len(words), 0, -1):
        hit = plan_known.station(" ".join(words[:k]))
        if hit:
            return hit[0]
    return None


def feed_facts(plan, feed):
    names = [s["name"] for s in plan["stations"]]
    facts, shown = [], []
    for alert in feed.get("alerts", []):
        station = stop_station(alert.get("stop", ""))
        if station in names:
            header = plain(alert.get("header"), quote=True)
            shown.append({**{k: alert.get(k) for k in ("stop", "since", "url")}, "header": header})
            if not header:
                continue
            facts.append({"quote": header, "says": sources.fit(header, 16) or header,
                          "kind": "alert", "flag": "alert", "on_page": True})
    alerted = {stop_station(a["stop"]) for a in shown}
    for name in names:
        if name not in alerted:
            facts.append({"quote": "", "says": f"No lift or escalator alert for {name} in the live feed",
                          "kind": "access", "flag": "ok", "on_page": None})
    return facts, shown


def keywords(plan, page):
    words = " ".join([*plan["needs"], plan["destination"], plan["event"], plan["when"], page.get("why", ""),
                      "accessible accessibility elevator wheelchair assistance phone call hours"])
    return [(words, 1.0), (page.get("why", "") + " " + " ".join(plan["needs"]), 2.0)]


async def plan_events(text, request=None):
    clock = time.monotonic
    begin = clock()
    count = {"searches": 0, "extracts": 0, "claude": 0}
    elapsed = lambda: round(clock() - begin, 1)

    if not all(config.keys().values()):
        yield event("error", {"kind": "keys", "note": "Live checks are switched off on this computer."})
        return
    yield event("stage", {"step": "understand", "note": "Claude is reading your request."})

    # The request and an open search on the person's own words run at once.
    count["claude"] += 1
    count["searches"] += 1
    understanding = asyncio.ensure_future(plan_understand.understand(text))
    early = asyncio.ensure_future(plan_search.search(text[:380], "", 6))
    try:
        plan = await understanding
    except Exception:
        plan = plan_understand.fallback(text)
        plan["failed"] = True
        plan["searches"] = []  # the open search on their words is already running
    region = "" if plan["in_region"] else REGION_NOTE
    understood = {k: typography(plan[k]) for k in ("origin", "destination", "event", "when", "travel", "who")}
    understood["needs"] = [typography(need) for need in plan["needs"]]
    yield event("understood", {**understood, "title": typography(plan["title"]), "in_region": plan["in_region"],
                               "stations": [s["name"] for s in plan["stations"]],
                               "stretches": plan["stretches"], "region_note": region,
                               "fallback": bool(plan.get("failed"))})

    feed_job = None
    if plan["stations"] and request is not None:
        feed_job = asyncio.ensure_future(alerts.alerts(request))

    # Search: the model's queries, each restricted to its organization's own site.
    wanted = plan_search.queries(plan, SEARCHES - count["searches"])
    yield event("stage", {"step": "search", "note": "Tavily is searching official sites."})
    yield event("searching", {"queries": [{k: q[k] for k in ("query", "domain", "why")} for q in wanted]
                              + [{"query": text[:380], "domain": "", "why": "your own words"}]})
    count["searches"] += len(wanted)
    jobs = [plan_search.search(q["query"], q["domain"]) for q in wanted]
    results = await asyncio.gather(*jobs, early, return_exceptions=True)
    lists, failed = [], 0
    for q, result in zip([*wanted, {"query": text[:380], "domain": "", "stretch": -1, "why": "your own words",
                                    "open": True}], results):
        if isinstance(result, BaseException):
            failed += 1
            continue
        lists.append((q, result[0]))
    stations = [{"id": f"st-{i}", "title": s["name"], "publisher": "soundtransit.org", "url": s["url"],
                 "why": "station access, lifts and alerts", "kind": "station"}
                for i, s in enumerate(plan["stations"][:1] + plan["stations"][1:][-1:])][:STATION_PAGES]
    chosen = plan_search.pick(lists, plan, PAGES - len(stations), [s["url"] for s in stations])
    pages = stations + [{**p, "id": f"p-{i}", "kind": "search"} for i, p in enumerate(chosen, 1)]
    total = sum(len(r) for _, r in lists)
    yield event("searched", {"results": total, "kept": len(chosen), "set_aside": plan_search.rejected(lists, plan),
                             "failed": failed, "ms": round((clock() - begin) * 1000)})
    if not pages:
        if feed_job:
            feed_job.cancel()
        kind = "network" if failed == len(results) else "nothing"
        note = ("We couldn’t reach the search service just now." if kind == "network" else
                "We couldn’t find official pages for this trip. Try naming the place and the station.")
        yield event("error", {"kind": kind, "note": note})
        return
    for page in pages:
        yield event("found", {k: page.get(k) for k in ("id", "title", "publisher", "url", "why", "kind", "score")})

    # Fetch and read every page at once; events arrive as each page moves on.
    yield event("stage", {"step": "read", "note": "Tavily is fetching the pages. Claude reads each one."})
    queue, facts, readings = asyncio.Queue(), {}, {}

    async def work(page):
        pid = page["id"]
        count["extracts"] += 1
        got, direct = await plan_read.fetch_both(page["url"])
        body, used, note = plan_read.choose(got, direct)
        if got:
            queue.put_nowait(("fetch", {"id": pid, "via": "tavily", "ms": got[1], "chars": len(got[0]),
                                        "cached": got[2]}))
        if body is None:
            queue.put_nowait(("fetch_failed", {"id": pid, "reason": "We couldn’t open this page."}))
            return
        if not got:
            queue.put_nowait(("fetch", {"id": pid, "via": "page", "ms": 0, "chars": len(body)}))
        queue.put_nowait(("crosscheck", {"id": pid, "used": used, "same": note is None,
                                         "note": note or "Tavily’s copy matches the page itself."}))
        count["claude"] += 1
        visible = page_text(body)
        found, date, dropped = await plan_read.read(plan, page, body, keywords(plan, page), visible=visible)
        comparison = page_text(direct) if direct and used != "page" else direct
        for fact in found:
            fact["on_page"] = True if used == "page" else (
                None if comparison is None else sources.contains(comparison, fact["quote"]))
        readings[pid] = {"date": date, "text": visible, "via": "tavily" if got else "page"}
        queue.put_nowait(("read", {"id": pid, "facts": found, "date": date, "dropped": dropped}))

    async def guarded(page):
        try:
            await work(page)
        except Exception:
            queue.put_nowait(("fetch_failed", {"id": page["id"], "reason": "We couldn’t read this page."}))
        finally:
            queue.put_nowait(("_end", page["id"]))

    tasks = [asyncio.ensure_future(guarded(p)) for p in pages]
    open_ids = {p["id"] for p in pages}
    deadline = begin + READ_DEADLINE
    feed, shown = None, []

    def add_feed(job):
        nonlocal shown
        result = {}
        if job.done() and not job.cancelled() and job.exception() is None:
            result = job.result()
        else:
            job.cancel()
        found, shown = feed_facts(plan, result)
        live = bool(result) and not result.get("archived")
        pages.append({**FEED_PAGE, "date": "live feed, read just now" if live else "saved copy of the feed"})
        readings["feed"] = {"date": "", "text": ""}
        for fact in found:
            fid = f"F{len(facts) + 1}"
            fact.update(id=fid, source="feed")
            facts[fid] = fact
        return event("alerts", {"id": "feed", **{k: FEED_PAGE[k] for k in ("title", "publisher", "url")},
                                "alerts": shown, "read": result.get("read"), "live": live,
                                "archived": bool(result.get("archived")), "facts": found})

    def take(name, data):
        """Number the facts of a reading as they arrive; None for the end marker."""
        if name == "_end":
            open_ids.discard(data)
            return None
        if name == "read":
            for fact in data["facts"]:
                fid = f"F{len(facts) + 1}"
                fact.update(id=fid, source=data["id"])
                facts[fid] = fact
        return event(name, data)

    try:
        while open_ids:
            left = deadline - clock()
            if left <= 0:
                break
            try:
                item = await asyncio.wait_for(queue.get(), min(left, 1.0))
            except TimeoutError:
                item = None
            if feed_job and feed_job.done() and feed is None:
                feed = add_feed(feed_job)
                yield feed
            if item and (out := take(*item)):
                yield out
    finally:
        unfinished = set(open_ids)
        for task in tasks:
            task.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
    while not queue.empty():
        name, data = queue.get_nowait()
        if name == "read":
            unfinished.discard(data["id"])
        if out := take(name, data):
            yield out
    for pid in sorted(unfinished):
        yield event("skipped", {"id": pid, "reason": "Out of time for this first read."})
    if feed_job and feed is None:
        with suppress(Exception):
            await asyncio.wait_for(asyncio.shield(feed_job), 2)
        yield add_feed(feed_job)

    read_at = config.now()
    for page in pages:
        page["read"] = read_at
        page.setdefault("date", readings.get(page["id"], {}).get("date", ""))
    missing = [f"{p['title']} ({p['publisher']})" for p in pages
               if not any(f["source"] == p["id"] for f in facts.values())]
    reading_s = elapsed()

    if not any(f["quote"] for f in facts.values()):
        yield event("error", {"kind": "nothing", "note": "We found pages but none said anything we could quote "
                              "for this trip. Try naming the place and the station."})
        return
    yield event("stage", {"step": "draft", "note": "Claude is drafting the trip from the checked quotes."})
    phones = {d for page in readings.values() for d in plan_read.digits(page["text"])}
    phones |= {d for f in facts.values() for d in plan_read.digits(f["quote"])}
    trip, stop = None, clock() + DRAFT_BUDGET
    # One more try only when the first answer was empty and there is time for it.
    for attempt in range(2):
        if trip is not None or (attempt and stop - clock() < 14):
            break
        count["claude"] += 1
        try:
            async with asyncio.timeout(stop - clock()):
                result = await plan_draft.draft(plan, pages, facts, missing, DRAFT_TOKENS)
            built = plan_draft.build(result, facts, phones)
            trip = built if built["stretches"] and built["summary"] else None
        except Exception:
            pass
    trip = trip or plan_draft.fallback(plan, facts)
    # Completed reads only. Station URLs come from our list, not a Tavily search.
    completed = [p for p in pages if p["id"] in readings and p["kind"] != "feed"]
    count["read"] = len(completed)
    count["found_fetched"] = sum(p["kind"] == "search" and readings[p["id"]]["via"] == "tavily"
                                 for p in completed)
    count["fetched"] = sum(readings[p["id"]]["via"] == "tavily" for p in completed)
    count["quotes"] = sum(bool(f["quote"]) and f["source"] != "feed" for f in facts.values())
    sources_out = [{k: p.get(k) for k in ("id", "title", "publisher", "url", "kind", "read", "date")}
                   for p in pages if any(f["source"] == p["id"] for f in facts.values())]
    stats.count("drafts")
    yield event("done", {
        "status": "draft", "first_read": True, "request": text, **trip,
        "region_note": region, "understood": understood,
        "facts": facts, "sources": sources_out, "alerts": shown,
        "timing": {"reading": reading_s, "total": elapsed()}, "counts": count,
    })


async def limited(text, request):
    if BUSY.locked():
        yield event("stage", {"step": "understand", "note": "Another trip is being read. Yours starts in a moment."})
    async with BUSY:
        async for item in plan_events(text, request):
            yield item


@router.post("/api/plan")
async def plan_trip(body: RequestText, request: Request):
    if not all(config.keys().values()):
        raise HTTPException(503, "Live trip checks are unavailable.")
    return EventSourceResponse(limited(body.text, request), ping=10)
