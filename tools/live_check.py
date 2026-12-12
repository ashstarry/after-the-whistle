#!/bin/sh
'''exec' "$(dirname "$0")/../app/.venv/bin/python" "$0" "$@"
' '''
"""Exercise an already running After the Whistle server."""
import json
import sys
import time

import httpx

BASE = "http://127.0.0.1:4174"


def health(client):
    data = client.get("/api/health").raise_for_status().json()
    assert data["tavily"] and data["claude"] and data["cases"] > 0
    return f'{data["cases"]} trips, both keys present'


def cases(client):
    data = client.get("/api/cases").raise_for_status().json()
    assert any(c["id"] == "whistle" for c in data)
    detail = client.get("/api/cases/whistle").raise_for_status().json()
    assert detail["sources"]
    return f'{len(detail["sources"])} sources for whistle'


def read(client, case="whistle"):
    start = time.monotonic()
    name, expected, verified, saved_maps = "", set(), set(), set()
    done = False
    with client.stream("GET", f"/api/cases/{case}/read") as response:
        response.raise_for_status()
        for line in response.iter_lines():
            if line.startswith("event:"):
                name = line[6:].strip()
            elif line.startswith("data:"):
                data = json.loads(line[5:])
                label = data.get("id", "")
                if name == "start":
                    for source in data["sources"]:
                        if source["url"].rstrip("/") in {"https://www.openstreetmap.org", "https://openstreetmap.org"}:
                            saved_maps.add(source["id"])
                        else:
                            expected.add(source["id"])
                elif name == "finding" and data.get("archived"):
                    saved_maps.discard(label)
                elif name == "finding" and not data.get("archived"):
                    verified.add(label)
                elif name == "done":
                    done = "findings" in data and "changed" in data and "headline" in data
                detail = data.get("finding") or data.get("note") or data.get("reason") or ""
                if name == "fetch":
                    detail = f'{data["via"]} {data["ms"]} ms, {data["chars"]} chars' + (
                        ", Tavily's stored copy" if data.get("cached") else "")
                elif name == "finding":
                    detail += f' [{data.get("flag")}{", changed" if data.get("changed") else ""}]'
                elif name == "done":
                    detail = (f'{data.get("headline", "")} | changed {data.get("changed")} '
                              f'| clashes {data.get("clashes")}')
                print(f"    {time.monotonic() - start:5.1f}s", name, label,
                      "saved" if data.get("archived") else "", detail[:240], flush=True)
    elapsed = time.monotonic() - start
    print(f"    {case}: {len(verified)}/{len(expected)} live, {elapsed:.1f} seconds")
    assert done and expected and verified == expected and not saved_maps and elapsed <= 45


def alerts(client):
    data = client.get("/api/alerts").raise_for_status().json()
    assert not data["archived"] and data["read"]
    return f'{len(data["alerts"])} alerts'


def style(client):
    data = client.get("/tiles/style.json").raise_for_status().json()
    assert data["layers"] and data["sources"]["openmaptiles"]["url"].startswith(BASE + "/tiles/x/")
    assert "https://tiles.openfreemap.org/" not in json.dumps(data)


def tile(client):
    data = client.get("/tiles/style.json").raise_for_status().json()
    url = data["sources"]["openmaptiles"]["url"]
    assert url.startswith(BASE + "/tiles/x/")
    source = client.get(url).raise_for_status().json()
    template = source["tiles"][0]
    assert template.startswith(BASE + "/tiles/x/")
    result = client.get(template.format(z=0, x=0, y=0)).raise_for_status()
    assert result.content


def translation(client):
    data = client.get("/api/cases/whistle/translate?lang=es").raise_for_status().json()
    assert data["machine"] and data["lang"] == "es" and data["card"] and data["script"]


def main(args):
    """No arguments: the full host check. With case IDs: only a live read of each."""
    failed = 0
    if args:
        checks = [(f"read {case}", lambda client, case=case: read(client, case)) for case in args]
    else:
        checks = [(c.__name__, c) for c in [health, cases, read, alerts, style, tile, translation]]
    with httpx.Client(base_url=BASE, timeout=60) as client:
        for name, check in checks:
            try:
                print("PASS", name, check(client) or "", flush=True)
            except Exception as exc:
                print("FAIL", name, type(exc).__name__, flush=True)
                failed += 1
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
