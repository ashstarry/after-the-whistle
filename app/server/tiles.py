import asyncio
import hashlib
import json
from contextlib import suppress
from urllib.parse import quote

import httpx
from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse

from . import config

router = APIRouter()
UPSTREAM = "https://tiles.openfreemap.org/"


def rewrite(value, origin):
    if isinstance(value, str):
        return value.replace(UPSTREAM, origin + "/tiles/x/")
    if isinstance(value, dict):
        return {k: rewrite(v, origin) for k, v in value.items()}
    if isinstance(value, list):
        return [rewrite(v, origin) for v in value]
    return value


async def download(client, url):
    """Follow redirects only within the fixed upstream origin."""
    async with asyncio.timeout(10):
        for _ in range(4):
            response = await client.get(url, follow_redirects=False)
            if response.is_redirect and response.next_request:
                url = str(response.next_request.url)
                if url.startswith(UPSTREAM):
                    continue
                return None
            if response.status_code == 200 and response.content:
                return response
            return None


@router.get("/tiles/style.json")
async def style(request: Request):
    cached = config.TILES / "cache/style.json"
    upstream = config.TILES / "style_liberty.upstream.json"
    result = None
    try:
        async with asyncio.timeout(4):
            response = await download(request.app.state.http, UPSTREAM + "styles/liberty")
        if response is not None:
            fresh = response.json()
            if isinstance(fresh, dict) and "sources" in fresh and "layers" in fresh:
                result = fresh
                with suppress(OSError):
                    config.save_json(cached, result)
    except (httpx.HTTPError, TimeoutError, ValueError):
        pass
    if result is None:
        try:
            result = json.loads(cached.read_text())
        except (OSError, ValueError):
            result = json.loads(upstream.read_text())
    return JSONResponse(rewrite(result, str(request.base_url).rstrip("/")),
                        headers={"Cache-Control": "no-cache"})


@router.get("/tiles/x/{path:path}")
async def proxy(path: str, request: Request):
    if not path or path.startswith("/") or ".." in path.split("/") or "://" in path or "\\" in path:
        return Response(status_code=204)
    url = UPSTREAM + quote(path, safe="/@-._~,")
    if request.url.query:
        url += "?" + request.url.query
    key = hashlib.sha256(url.encode()).hexdigest()
    cached = config.TILES / "cache" / key[:2] / key
    try:
        record = cached.read_bytes()
        header, body = record.split(b"\n", 1)
        kind = header.decode("latin1")
    except (OSError, ValueError):
        try:
            response = await download(request.app.state.http, url)
        except (httpx.HTTPError, TimeoutError):
            response = None
        if response is None:
            return Response(status_code=204)
        kind = response.headers.get("content-type", "application/octet-stream")
        body = response.content
        if "html" in kind.lower():
            return Response(status_code=204)
        # Store decoded bytes and their MIME type together, before origin rewriting.
        with suppress(OSError):
            config.save(cached, kind.encode("latin1") + b"\n" + body)
    if "json" in kind.lower() or body.lstrip().startswith(b"{"):
        with suppress(ValueError):
            data = json.loads(body)
            if isinstance(data, dict) and "tiles" in data:
                origin = str(request.base_url).rstrip("/")
                return JSONResponse(rewrite(data, origin))
    return Response(body, headers={"Content-Type": kind, "Cache-Control": "public, max-age=31536000, immutable"})
