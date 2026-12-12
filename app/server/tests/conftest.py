import json
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

import httpx
import pytest
from fastapi.testclient import TestClient

from server import claude, config, read, sources
from server.main import app

PAGE = "The lift is out of service."
TRIP = {
    "id": "test", "title": "Is the lift running?", "status": "ready", "summary": "A trip",
    "place": {"center": [-122.33, 47.59], "label": "Test Station", "view": {}},
    "persona": {"line": "Rider", "portrait": "portrait.jpg", "fictional": True},
    "sources": [{"id": "one", "url": "https://example.org/one", "publisher": "example.org",
                 "title": "Lift", "expect": "Check the lift.", "quote": PAGE, "flag": "alert",
                 "read": "2026-12-11T15:00:00Z", "finding": "The lift is out.", "via": "tavily"}],
    "findings": [{"n": "1", "t": "lift"}],
    "card": {"title": "Test Station", "steps": [{"owner": "host", "text": "Call for help."}],
             "help": {"tel": "206-555-0100", "label": "Call"}},
    "script": {"to": "Desk", "owner": "host", "asks": [{"q": "How long?", "dial": "wait"}],
               "say": "They said “Lift closed”. Call 206-555-0100."},
}


@pytest.fixture
def site(monkeypatch):
    with TemporaryDirectory(dir=Path(__file__).parent) as tmp:
        root = Path(tmp)
        monkeypatch.setattr(config, "load_keys", lambda: None)
        monkeypatch.setenv("TAVILY_API_KEY", "fake-tavily")
        monkeypatch.setenv("ANTHROPIC_API_KEY", "fake-claude")
        monkeypatch.setattr(config, "CASES", root / "cases")
        monkeypatch.setattr(config, "TILES", root / "tiles")
        monkeypatch.setattr(read, "REPLAY_INTERVAL", (0, 0))
        path = config.CASES / "test/case.json"
        config.save_json(path, TRIP)
        (config.CASES / "unfinished").mkdir()
        state = SimpleNamespace(path=path, calls=[], requests=[], extracts=[], searches=[],
                                page=PAGE, quotes=[], results=[], trip=json.loads(path.read_text()))

        def respond(request):
            return httpx.Response(200, html=f"<script>hidden</script><p>{state.page}</p>")

        state.respond = respond

        def handler(request):
            state.requests.append(request)
            return state.respond(request)

        real_client = httpx.AsyncClient
        monkeypatch.setattr(httpx, "AsyncClient",
                            lambda **kw: real_client(transport=httpx.MockTransport(handler), **kw))

        class FakeTavily:
            async def __aenter__(self):
                return self

            async def __aexit__(self, *args):
                pass

            async def extract(self, **kwargs):
                state.extracts.append(kwargs)
                return {"results": [{"raw_content": PAGE}]}

            async def search(self, **kwargs):
                state.searches.append(kwargs)
                return {"results": state.results}

        class FakeClaude:
            def __init__(self, **kwargs):
                self.messages = self

            async def __aenter__(self):
                return self

            async def __aexit__(self, *args):
                pass

            async def create(self, **kwargs):
                state.calls.append(kwargs)
                name = kwargs["tools"][0]["name"]
                data = json.loads(kwargs["messages"][0]["content"])
                if name == "report_finding":
                    answer = {"quote": state.quotes.pop(0) if state.quotes else state.page,
                              "finding": "The lift is out.", "flag": "alert", "changed": False, "note": ""}
                elif name == "report_trip":
                    answer = {"headline": "No updates.", "changed": [], "clashes": [], "note": ""}
                elif name == "translate_trip":
                    answer = {"texts": [s.replace("Call", "Llame") for s in data["texts"]]}
                else:
                    answer = state.draft
                block = SimpleNamespace(name=name, type="tool_use", input=answer)
                return SimpleNamespace(content=[block])

        monkeypatch.setattr(sources, "AsyncTavilyClient", FakeTavily)
        monkeypatch.setattr(claude, "AsyncAnthropic", FakeClaude)
        with TestClient(app) as client:
            state.client = client
            yield state


def events(response):
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")
    result = []
    for line in response.text.splitlines():
        if line.startswith("event: "):
            name = line[7:]
        if line.startswith("data: "):
            result.append((name, json.loads(line[6:])))
    return result


@pytest.fixture
def stream(site):
    return lambda suffix="": events(site.client.get("/api/cases/test/read" + suffix))
