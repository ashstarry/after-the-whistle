import asyncio
import json
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

import httpx
from fastapi.testclient import TestClient

from server import claude, config, sources, stats
from server.main import app


def test_live_stats_and_replay(site, stream, monkeypatch):
    get = site.client.get
    before = get("/api/stats").json()
    assert datetime.fromisoformat(before["since"]).tzinfo
    assert before["last"] == {"what": None, "when": None}

    async def stored(self, **kwargs):
        return {"results": [{"raw_content": "Jan 1, 2020. " + site.page}], "response_time": .02}

    monkeypatch.setattr(sources.AsyncTavilyClient, "extract", stored)
    site.respond = lambda request: httpx.Response(200, html="Jan 2, 2020. " + site.page)
    site.quotes = ["A paraphrase", site.page]
    stream()
    data = get("/api/stats").json()
    assert data == {
        "since": before["since"], "tavily": {"search": 0, "extract": 1, "stored": 1},
        "fetches": 1, "claude": {"reader": {"model": config.SONNET, "calls": 2},
                                 "judge": {"model": config.OPUS, "calls": 1}},
        "quotes": {"checked": 2, "rejected": 1}, "caught": 1, "pages": 1, "trips": 1,
        "drafts": 0, "translations": 0, "alerts": 0, "last": data["last"], "total": data["total"],
    }
    assert data["total"] == {key: value for key, value in data.items() if key != "total"}
    assert data["last"]["what"] == "Trip read" and datetime.fromisoformat(data["last"]["when"]).tzinfo
    assert get("/api/health").json()["last"] == {"tavily": "ok", "claude": "ok"}
    stream("?replay=1")
    assert get("/api/stats").json() == data


def test_failed_calls_count_and_recover(site, stream, monkeypatch):
    async def fail(self, **kwargs):
        raise RuntimeError("private provider error")

    get = site.client.get
    with monkeypatch.context() as patch:
        patch.setattr(sources.AsyncTavilyClient, "extract", fail)
        patch.setattr(claude.AsyncAnthropic, "create", fail)
        assert stream()[-1][1]["archived"]
    health = get("/api/health").json()
    assert health["last"] == {"tavily": "failed", "claude": "failed"}
    data = get("/api/stats").json()
    assert data["tavily"]["extract"] == data["claude"]["reader"]["calls"] == 1
    assert data["pages"] == data["trips"] == data["quotes"]["checked"] == 0
    assert "private" not in str((health, data))
    stream()
    assert get("/api/health").json()["last"] == {"tavily": "ok", "claude": "ok"}


def test_shared_fetch_and_claude_tool_retry(site, stream, monkeypatch):
    site.trip["sources"].append({**site.trip["sources"][0], "id": "two"})
    config.save_json(site.path, site.trip)
    create = claude.AsyncAnthropic.create
    first = True

    async def prose_once(self, **kwargs):
        nonlocal first
        if first:
            first = False
            return SimpleNamespace(content=[])
        return await create(self, **kwargs)

    monkeypatch.setattr(claude.AsyncAnthropic, "create", prose_once)
    stream()
    data = site.client.get("/api/stats").json()
    assert data["fetches"] == data["tavily"]["extract"] == data["trips"] == 1
    assert data["pages"] == data["quotes"]["checked"] == 2
    assert data["claude"]["reader"]["calls"] == 3


def test_translation_and_feed_cache(site):
    site.respond = lambda request: httpx.Response(200, json={"entity": []})
    for _ in range(2):
        assert site.client.get("/api/cases/test/translate?lang=es").is_success
        assert not site.client.get("/api/alerts").json()["archived"]
    data = site.client.get("/api/stats").json()
    assert data["translations"] == data["alerts"] == data["claude"]["reader"]["calls"] == 1
    assert data["fetches"] == data["pages"] == 0


def test_shutdown_restart_and_bad_file(monkeypatch):
    async def feed(*args, **kwargs):
        return httpx.Response(200, request=httpx.Request("GET", "https://example.org"), json={"entity": []})

    monkeypatch.setattr(config, "load_keys", lambda: None)
    with TemporaryDirectory(dir=Path(__file__).parent) as tmp:
        monkeypatch.setattr(config, "CASES", Path(tmp) / "cases")
        path = Path(tmp) / "stats.json"
        path.write_text('{"broken": true}')
        with TestClient(app) as client:
            monkeypatch.setattr(app.state.http, "get", feed)
            client.get("/api/alerts")
            total = client.get("/api/stats").json()["total"]
            assert total["alerts"] == 1 and "broken" in path.read_text()
        assert json.loads(path.read_text()) == total
        with TestClient(app) as client:
            data = client.get("/api/stats").json()
            assert data["alerts"] == 0 and data["total"] == total
            monkeypatch.setattr(app.state.http, "get", feed)
            client.get("/api/alerts")
            assert client.get("/api/stats").json()["total"]["alerts"] == 2
        assert json.loads(path.read_text())["since"] == total["since"]


async def test_periodic_save_retries_after_disk_error(site, monkeypatch):
    counter = stats.Stats(site.path.parent / "stats.json")
    counter.total["trips"] = 4
    counter.dirty = True
    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    attempts = []

    def save(path, data):
        attempts.append(data["trips"])
        if len(attempts) == 1:
            raise OSError("Disk full")
        loop.call_soon_threadsafe(stop.set)

    monkeypatch.setattr(config, "save_json", save)
    monkeypatch.setattr(stats, "INTERVAL", .01)
    await asyncio.wait_for(counter.persist(stop), 2)
    assert attempts == [4, 4] and not counter.dirty
