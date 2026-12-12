import json
import runpy

import httpx

from server import alerts, config, tiles
from server.main import app


def test_alerts_and_cache(site):
    data = json.loads(alerts.ARCHIVE.read_text())
    data["entity"].append({"alert": {
        "header_text": {"translation": [{"language": "en", "text": "Station - Escalator closed"}]},
    }})
    site.respond = lambda request: httpx.Response(200, json=data)
    live = site.client.get("/api/alerts").json()
    assert not live["archived"] and live["read"]
    assert {a["stop"] for a in live["alerts"]} == {
        "Kent Des Moines Station", "Lakewood Station Garage", "King Street Station", "Station"}
    assert set(live["alerts"][0]) == {"stop", "header", "text", "since", "url"}
    assert site.client.get("/api/alerts").json() == live
    assert len(site.requests) == 1 and str(site.requests[0].url) == alerts.FEED
    app.state.alert_expiry = 0
    site.respond = lambda request: httpx.Response(503)
    fallback = site.client.get("/api/alerts").json()
    assert fallback["archived"] and fallback["read"] == alerts.iso(data["header"]["timestamp"])
    assert len(fallback["alerts"]) == 3


def test_translation_structure_cache_and_languages(site, monkeypatch):
    get = site.client.get
    url = "/api/cases/test/translate?lang="
    data = get(url + "es").json()
    assert data["machine"] and data["dir"] == "ltr" and data["lang"] == "es"
    assert data["card"]["help"] == {"tel": "206-555-0100", "label": "Llame"}
    assert data["script"]["asks"][0]["dial"] == "wait"
    assert "“Lift closed”" in data["script"]["say"] and "206-555-0100" in data["script"]["say"]
    assert json.loads((site.path.parent / "i18n/es.json").read_text()) == data
    assert get(url + "es").json() == data and len(site.calls) == 1
    assert get(url + "ar").json()["dir"] == "rtl"
    assert get(url + "bad").status_code == 400
    monkeypatch.delenv("ANTHROPIC_API_KEY")
    assert get(url + "es").json() == data
    assert get(url + "fr").status_code == 503


def test_tile_rewrite_and_offline_cache(site):
    def respond(request):
        assert request.url.host == "tiles.openfreemap.org"
        if request.url.path == "/styles/liberty":
            return httpx.Response(200, json={
                "sources": {"osm": {"url": tiles.UPSTREAM + "planet"}}, "layers": [],
                "sprite": tiles.UPSTREAM + "symbols", "glyphs": tiles.UPSTREAM + "fonts/{range}.pbf"})
        if request.url.path == "/planet":
            return httpx.Response(200, json={"tiles": [tiles.UPSTREAM + "map/{z}/{x}/{y}.pbf"]})
        if request.url.path == "/map/0/0/0.pbf":
            return httpx.Response(200, content=b"tile", headers={"content-type": "application/x-protobuf"})
        return httpx.Response(404)

    site.respond = respond
    get = site.client.get
    style = get("/tiles/style.json").json()
    assert tiles.UPSTREAM not in str(style)
    assert style["glyphs"] == "http://testserver/tiles/x/fonts/{range}.pbf"
    tilejson = get(style["sources"]["osm"]["url"]).json()
    template, = tilejson["tiles"]
    assert template == "http://testserver/tiles/x/map/{z}/{x}/{y}.pbf"
    tile = template.format(z=0, x=0, y=0)
    assert get(tile).content == b"tile" and get("/tiles/x/missing").status_code == 204

    def offline(request):
        raise httpx.ConnectError("Offline")

    site.respond = offline
    assert get("/tiles/style.json").json() == style
    assert get("http://localhost:4174/tiles/x/planet").json()["tiles"][0].startswith("http://localhost:4174/")
    response = get(tile)
    assert response.content == b"tile" and response.headers["content-type"] == "application/x-protobuf"
    assert len(site.requests) == 5


def test_tile_host_and_fallback(site):
    original = config.APP / "data/tiles/style_liberty.upstream.json"
    config.save(config.TILES / original.name, original.read_bytes())
    site.respond = lambda req: httpx.Response(302, headers={"Location": "https://example.org/"})
    get = site.client.get
    assert get("/tiles/x/planet").status_code == 204
    assert get("/tiles/x/https://example.org/").status_code == 204
    style = get("/tiles/style.json").json()
    assert style["sources"]["openmaptiles"]["url"] == "http://testserver/tiles/x/planet"
    assert all(req.url.host == "tiles.openfreemap.org" for req in site.requests)


def test_web_and_api_fallback(site, monkeypatch):
    root = site.path.parent / "web"
    config.save(root / "index.html", b"home")
    config.save(root / "art/icon.svg", b"icon")
    web = app.routes[-1].app
    monkeypatch.setattr(web, "all_directories", [str(root)])
    for path, content in [("/", b"home"), ("/trip/test", b"home"), ("/art/icon.svg", b"icon")]:
        response = site.client.get(path)
        assert response.content == content and "no-cache" in response.headers["cache-control"]
    assert site.client.get("/api/missing").status_code == 404
    assert site.client.get("/missing.js").status_code == 404


def test_warmer_cli_and_assets():
    warm = runpy.run_path(str(config.APP.parent / "tools/warm_tiles.py"))
    opts = warm["options"](["--bbox", "-122.36,47.585,-122.30,47.63", "--zooms", "0-16"])
    style = json.loads((config.APP / "data/tiles/style_liberty.upstream.json").read_text())
    urls = list(warm["assets"](style))
    assert len(urls) == 10 and any("Noto%20Sans%20Italic/256-511" in u for u in urls)
    raster = list(warm["tile_urls"](style["sources"]["ne2_shaded"], opts.bbox, opts.zooms))
    assert raster[0].endswith("/0/0/0.png") and len(raster) == 7


def test_pdf_uses_tavily_with_note(site, stream):
    site.respond = lambda req: httpx.Response(200, content=b"%PDF-test")
    output = stream()
    assert not output[2][1]["same"] and "PDF" in output[2][1]["note"]
    assert output[3][1]["quote"] == site.page


async def test_warm_through_server(site):
    warm = runpy.run_path(str(config.APP.parent / "tools/warm_tiles.py"))
    opts = warm["options"](["--bbox", "-122.36,47.585,-122.30,47.63", "--zooms", "0-0"])
    base = opts.server + "/tiles/x/"
    style = json.loads((config.APP / "data/tiles/style_liberty.upstream.json").read_text())

    def respond(request):
        assert request.url.host == "127.0.0.1" and request.url.port == 4174
        if request.url.path == "/tiles/style.json":
            return httpx.Response(200, json=tiles.rewrite(style, opts.server))
        if request.url.path == "/tiles/x/planet":
            return httpx.Response(200, json={"tiles": [base + "map/{z}/{x}/{y}.pbf"]})
        return httpx.Response(200, content=b"asset")

    site.respond = respond
    assert await warm["warm"](opts) == 0
    assert len(site.requests) == 14


def test_host_check_against_mock_services(site):
    checks = runpy.run_path(str(config.APP.parent / "tools/live_check.py"))
    config.save_json(config.CASES / "whistle/case.json", {**site.trip, "id": "whistle"})
    site.client.base_url = checks["BASE"]

    def respond(request):
        if str(request.url) == alerts.FEED:
            return httpx.Response(200, json=json.loads(alerts.ARCHIVE.read_text()))
        if request.url.path == "/styles/liberty":
            style = config.APP / "data/tiles/style_liberty.upstream.json"
            return httpx.Response(200, json=json.loads(style.read_text()))
        if request.url.path == "/planet":
            return httpx.Response(200, json={"tiles": [tiles.UPSTREAM + "map/{z}/{x}/{y}.pbf"]})
        if request.url.path == "/map/0/0/0.pbf":
            return httpx.Response(200, content=b"tile")
        return httpx.Response(200, html=site.page)

    site.respond = respond
    for name in ("health", "cases", "read", "alerts", "style", "tile", "translation"):
        checks[name](site.client)
