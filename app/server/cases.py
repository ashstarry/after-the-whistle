import json
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request

from . import config, stats

router = APIRouter()
ORDER = {name: i for i, name in enumerate(
    ("whistle", "market", "encore", "ferry", "show", "dimsum", "clinic", "airport"))}
SOURCE_FIELDS = ("id", "title", "publisher", "url", "read", "flag")


@lru_cache(maxsize=64)
def _load(path: Path, mtime_ns: int):
    data = json.loads(path.read_text(encoding="utf-8"))
    if data["id"] != path.parent.name:
        raise ValueError("Case ID must match its folder")
    return data


def load(path):
    return _load(path, path.stat().st_mtime_ns)


def catalog():
    def position(path):
        name = path.parent.name
        return ORDER.get(name, len(ORDER)), name

    for path in sorted(config.CASES.glob("*/case.json"), key=position):
        try:
            case = load(path)
            persona, place = case["persona"], case["place"]
            yield case, {
                **{k: case[k] for k in ("id", "status", "title", "summary")},
                "persona": {"line": persona["line"], "portrait": persona["portrait"],
                            "hero": persona.get("hero")},
                "place": {"label": place["label"], "center": place["center"],
                          "far": place.get("far", False)},
                "closing": case.get("card", {}).get("closing"),
                **({"gap": case["gap"]} if "gap" in case else {}),
            }
        except (OSError, KeyError, TypeError, ValueError):
            # A case may still be under construction.
            continue


@router.get("/api/cases")
def list_cases():
    return [summary for _, summary in catalog()]


@router.get("/api/sources")
def list_sources():
    return [{"id": case["id"], "title": case["title"],
             **{key: [{k: source[k] for k in SOURCE_FIELDS} for source in case.get(key, [])]
                for key in ("sources", "more_sources")}}
            for case, _ in catalog()]


@router.get("/api/cases/{id}")
def get_case(id: str):
    if id not in {".", ".."} and Path(id).name == id:
        try:
            return load(config.CASES / id / "case.json")
        except (OSError, KeyError, TypeError, ValueError):
            pass
    raise HTTPException(404, "Trip not found.")


@router.get("/api/health")
def health(request: Request):
    return {**config.keys(), "cases": len(list_cases()), "models": stats.models(),
            "last": request.app.state.stats.status.copy()}
