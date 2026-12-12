#!/bin/sh
'''exec' "$(dirname "$0")/../app/.venv/bin/python" "$0" "$@"
' '''
DESCRIPTION = "Warm the running server’s map cache for boxes or trip centres."
import argparse
import asyncio
import json
import math
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import quote, urlsplit

import httpx

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://127.0.0.1:4174"


def case_boxes(ids):
    for path in sorted((ROOT / "app/data/cases").glob("*/case.json")):
        if ids and path.parent.name not in ids:
            continue
        lon, lat = json.loads(path.read_text())["place"]["center"]
        yield lon - .03, lat - .0225, lon + .03, lat + .0225


def bounds(value):
    try:
        west, south, east, north = map(float, value.split(","))
        if -180 <= west <= east <= 180 and -85.0511 <= south <= north <= 85.0511:
            return west, south, east, north
    except ValueError:
        pass
    raise argparse.ArgumentTypeError("Use west,south,east,north in decimal degrees.")


def options(args):
    parser = argparse.ArgumentParser(description=DESCRIPTION)
    parser.add_argument("--bbox", action="append", type=bounds, default=[],
                        help="west,south,east,north (repeatable)")
    parser.add_argument("--cases", nargs="*", metavar="ID",
                        help="also cover listed trip centres, or all cases if no IDs given")
    parser.add_argument("--zooms", default="0-16", help="inclusive range, e.g. 0-16")
    parser.add_argument("--server", default=BASE)
    # argparse otherwise interprets a negative longitude as an option.
    args = list(args)
    for i in reversed(range(len(args) - 1)):
        if args[i] == "--bbox":
            args[i:i+2] = ["--bbox=" + args[i+1]]
    opts = parser.parse_args(args)
    if opts.cases is not None:
        opts.bbox.extend(case_boxes(opts.cases))
    if not opts.bbox:
        parser.error("Supply --bbox or --cases.")
    try:
        lo, hi = map(int, opts.zooms.split("-"))
        if not 0 <= lo <= hi <= 22:
            raise ValueError
        opts.zooms = range(lo, hi + 1)
    except ValueError:
        parser.error("Use --zooms 0-16 or another range within 0-22.")
    return opts


def xy(lon, lat, z):
    n = 2 ** z
    x = (lon + 180) / 360
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2
    return tuple(max(0, min(n - 1, int(a * n))) for a in (x, y))


def tile_urls(source, boxes, zooms):
    for z in zooms:
        if not source.get("minzoom", 0) <= z <= source.get("maxzoom", 22):
            continue
        for west, south, east, north in boxes:
            left, top = xy(west, north, z)
            right, bottom = xy(east, south, z)
            for x in range(left, right + 1):
                for y in range(top, bottom + 1):
                    row = (1 << z) - 1 - y if source.get("scheme") == "tms" else y
                    for template in source["tiles"]:
                        yield template.format(x=x, y=row, z=z)


def assets(style):
    stacks = set()
    for layer in style["layers"]:
        fonts = layer.get("layout", {}).get("text-font")
        if fonts:
            stacks.add(",".join(fonts))
    for stack in stacks:
        for glyphs in ["0-255", "256-511"]:
            yield style["glyphs"].format(fontstack=quote(stack, safe=","), range=glyphs)
    sprites = style.get("sprite", [])
    for sprite in ([{"url": sprites}] if isinstance(sprites, str) else sprites):
        for suffix in [".json", ".png", "@2x.json", "@2x.png"]:
            yield sprite["url"] + suffix


def local(url, server):
    target, base = urlsplit(url), urlsplit(server)
    if (target.scheme, target.netloc) != (base.scheme, base.netloc) or not target.path.startswith("/tiles/x/"):
        raise ValueError("Expected a rewritten map URL from this server.")
    return url


async def warm(opts):
    counts = Counter()
    async with httpx.AsyncClient(base_url=opts.server, timeout=30) as client:
        style = (await client.get("/tiles/style.json")).raise_for_status().json()
        urls = set(assets(style))
        for source in style["sources"].values():
            if "url" in source:
                response = await client.get(local(source["url"], opts.server))
                if response.status_code != 200:
                    print("FAIL TileJSON", source["url"])
                    counts["failed"] += 1
                    continue
                source = {**response.json(), **source}
            if "tiles" in source:
                urls.update(tile_urls(source, opts.bbox, opts.zooms))
        print(f"Warming {len(urls)} tiles, glyphs and sprites.", flush=True)
        pending = iter(sorted(urls))

        async def worker():
            for url in pending:
                try:
                    response = await client.get(local(url, opts.server))
                    if response.status_code == 200 and response.content:
                        counts["ready"] += 1
                    elif response.status_code == 204:
                        counts["missing"] += 1
                    else:
                        counts["failed"] += 1
                except httpx.HTTPError:
                    counts["failed"] += 1
                if sum(counts.values()) % 100 == 0:
                    print(dict(counts), flush=True)

        await asyncio.gather(*(worker() for _ in range(8)))
    print(dict(counts))
    return int(bool(counts["failed"]) or not counts["ready"])


if __name__ == "__main__":
    sys.exit(asyncio.run(warm(options(sys.argv[1:]))))
