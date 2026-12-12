import json
import re
import time
from datetime import UTC, datetime

import httpx
from fastapi import APIRouter, Request

from . import config, stats

router = APIRouter()
FEED = "https://s3.amazonaws.com/st-service-alerts-prod/alerts_pb.json"
ARCHIVE = config.APP.parent / "evidence/2026-12-11/st-alerts-feed.json"
LIFT = re.compile(r"\b(?:lift|elevator|escalator)s?\b", re.I)


def english(field):
    values = field.get("translation", [])
    text = next((t["text"] for t in values if t.get("language", "en") == "en"), "")
    # The feed mixes "\r\n" and "\n" ("\r\n\n" between paragraphs): one blank line at most.
    text = re.sub(r"[ \t]+\n", "\n", text.replace("\r\n", "\n").replace("\r", "\n"))
    return re.sub(r"\n{3,}", "\n\n", text).strip()


def iso(timestamp):
    return datetime.fromtimestamp(int(timestamp), UTC).isoformat(timespec="seconds")


def parse(feed, archived):
    alerts = []
    for item in feed["entity"]:
        alert = item.get("alert", {})
        header = english(alert.get("header_text", {}))
        detail = english(alert.get("effect_detail", {})).replace("_", " ")
        text = english(alert.get("description_text", {}))
        if not LIFT.search(header + " " + detail) and not (
                alert.get("effect") == "ACCESSIBILITY_ISSUE" and LIFT.search(text)):
            continue
        since = next((iso(p["start"]) for p in alert.get("active_period", []) if "start" in p), None)
        stop = re.split(r"\s+[-–—]\s+|:\s+", header, maxsplit=1)[0]
        alerts.append({"stop": stop, "header": header, "since": since, "text": text,
                       "url": english(alert.get("url", {}))})
    read = iso(feed["header"]["timestamp"]) if archived else config.now()
    return {"alerts": alerts, "read": read, "archived": archived, "total": len(feed["entity"])}


@router.get("/api/alerts")
async def alerts(request: Request, fresh: bool = False):
    state = request.app.state
    async with state.alert_lock:
        now = time.monotonic()
        # Pressing "Check again" asks the feed again, at most once every five seconds.
        if now < state.alert_expiry and not (fresh and now > state.alert_expiry - 55):
            return state.alerts
        try:
            response = await state.http.get(FEED, timeout=8)
            response.raise_for_status()
            result = parse(response.json(), False)
            stats.count("alerts")
        except (httpx.HTTPError, ValueError, KeyError, TypeError, AttributeError, OverflowError, OSError):
            result = parse(json.loads(ARCHIVE.read_text()), True)
        result["ms"] = round((time.monotonic() - now) * 1000)
        state.alerts = result
        state.alert_expiry = time.monotonic() + 60
        return result
