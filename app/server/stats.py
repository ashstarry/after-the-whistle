"""Small, process-local counters. Only the lifespan task touches the stats file."""
import asyncio
import json
from contextlib import asynccontextmanager, suppress
from contextvars import ContextVar
from copy import deepcopy
from datetime import datetime

from fastapi import APIRouter, Request

from . import config

router = APIRouter()
INTERVAL = 10
_current = ContextVar("stats", default=None)

# Only these fixed labels can reach last.what, never request or provider data.
LABELS = {
    "tavily.search": "Tavily search", "tavily.extract": "Tavily extraction",
    "tavily.stored": "Tavily returned a stored copy", "fetches": "Direct page fetch",
    "claude.reader.calls": "Claude reader call", "claude.judge.calls": "Claude judge call",
    "quotes.checked": "Quote checked", "quotes.rejected": "Quote rejected",
    "caught": "Older copy caught", "pages": "Page read", "trips": "Trip read",
    "drafts": "Trip drafted", "translations": "Translation made", "alerts": "Lift alerts read",
}


def models():
    return {"reader": config.SONNET, "judge": config.OPUS}


def snapshot(since, saved=None):
    """Build the public shape, carrying over only valid fields from our own file."""
    data = {"since": since, "last": {"what": None, "when": None},
            "claude": {role: {"model": model} for role, model in models().items()}}
    for metric in LABELS:
        target, value = data, saved
        *parents, key = metric.split(".")
        for parent in parents:
            target = target.setdefault(parent, {})
            if saved is not None:
                value = value[parent]
        number = value[key] if saved is not None else 0
        if type(number) is not int or number < 0:
            raise ValueError("Invalid count")
        target[key] = number
    if saved is not None:
        datetime.fromisoformat(saved["since"])
        data["since"] = saved["since"]
        last = saved["last"]
        if last["what"] in LABELS.values():
            datetime.fromisoformat(last["when"])
            data["last"] = {"what": last["what"], "when": last["when"]}
    return data


class Stats:
    def __init__(self, path):
        self.path = path
        self.session = snapshot(config.now())
        self.status = {"tavily": "not yet", "claude": "not yet"}
        self.dirty = False
        try:
            self.total = snapshot(self.session["since"], json.loads(path.read_text()))
        except (OSError, ValueError, KeyError, TypeError, RecursionError):
            self.total = deepcopy(self.session)

    async def persist(self, stop):
        while True:
            with suppress(TimeoutError):
                await asyncio.wait_for(stop.wait(), INTERVAL)
            stopping = stop.is_set()
            if self.dirty:
                self.dirty = False
                try:
                    await asyncio.to_thread(config.save_json, self.path, deepcopy(self.total))
                except Exception:
                    self.dirty = True
            if stopping:
                return


@asynccontextmanager
async def lifespan(app):
    stats = app.state.stats = Stats(config.CASES.parent / "stats.json")
    stop = asyncio.Event()
    writer = asyncio.create_task(stats.persist(stop))
    try:
        yield
    finally:
        stop.set()
        await writer


class BindStats:
    """SSE producers and their child tasks inherit the app's counters."""
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or not scope["path"].startswith("/api/"):
            return await self.app(scope, receive, send)
        token = _current.set(getattr(scope["app"].state, "stats", None))
        try:
            await self.app(scope, receive, send)
        finally:
            _current.reset(token)


def count(metric):
    # No awaits, locks, disk access or request data on the live path.
    with suppress(Exception):
        if stats := _current.get():
            last = {"what": LABELS[metric], "when": config.now()}
            *parents, key = metric.split(".")
            for data in (stats.session, stats.total):
                target = data
                for parent in parents:
                    target = target[parent]
                target[key] += 1
                data["last"] = last
            stats.dirty = True


@asynccontextmanager
async def call(metric):
    """Count attempts at entry, update health in completion order."""
    count(metric)
    outcome = "failed"
    try:
        yield
        outcome = "ok"
    finally:
        with suppress(Exception):
            if stats := _current.get():
                stats.status[metric.partition(".")[0]] = outcome


def quote(matches):
    count("quotes.checked")
    if not matches:
        count("quotes.rejected")


@router.get("/api/stats")
async def get_stats(request: Request):
    stats = request.app.state.stats
    return {**stats.session, "total": stats.total}
