import json
import os
from datetime import UTC, datetime
from pathlib import Path
from tempfile import NamedTemporaryFile

from dotenv import load_dotenv

APP = Path(__file__).resolve().parents[1]
CASES = APP / "data/cases"
TILES = APP / "data/tiles"
WEB = APP / "web"
SONNET = "claude-sonnet-5-5"
OPUS = "claude-opus-5-5"


def load_keys():
    load_dotenv(APP / ".env")


def keys():
    return {"tavily": bool(os.getenv("TAVILY_API_KEY", "").strip()),
            "claude": bool(os.getenv("ANTHROPIC_API_KEY", "").strip())}


def now():
    return datetime.now(UTC).isoformat(timespec="seconds")


def save(path: Path, data: bytes):
    """Replace atomically so concurrent requests never read partial data."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as file:
        temp = Path(file.name)
        try:
            file.write(data)
            file.close()
            temp.replace(path)
        finally:
            temp.unlink(missing_ok=True)


def save_json(path: Path, value):
    save(path, json.dumps(value, ensure_ascii=False).encode())
