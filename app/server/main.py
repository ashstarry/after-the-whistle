import asyncio
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from starlette.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import alerts, cases, config, plan, read, stats, tiles, translate


@asynccontextmanager
async def lifespan(app):
    config.load_keys()
    app.state.alert_lock = asyncio.Lock()
    app.state.alert_expiry = 0
    app.state.translation_locks = {}
    async with stats.lifespan(app), httpx.AsyncClient(timeout=10) as client:
        app.state.http = client
        yield


class Web(StaticFiles):
    async def get_response(self, path, scope):
        if path.split("/", 1)[0] in {"api", "tiles"}:
            raise HTTPException(404)
        try:
            response = await super().get_response(path, scope)
        except StarletteHTTPException as exc:
            if exc.status_code != 404 or "." in path.rsplit("/", 1)[-1]:
                raise
            response = await super().get_response("index.html", scope)
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
        return response


app = FastAPI(lifespan=lifespan)
app.add_middleware(stats.BindStats)


@app.get("/api/city")
def city():
    path = config.APP / "data/city.json"
    if not path.is_file():
        raise HTTPException(404, "City map unavailable.")
    return FileResponse(path, headers={"Cache-Control": "no-cache"})


for module in (cases, read, alerts, tiles, translate, plan, stats):
    app.include_router(module.router)
app.mount("/", Web(directory=config.WEB, html=True))
