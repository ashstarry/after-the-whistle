#!/usr/bin/env python3
"""Warm the running server's translation cache, three requests at a time."""

import argparse
import asyncio
import sys
from urllib.parse import quote

import httpx


def options(args):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--server", default="http://127.0.0.1:4174")
    parser.add_argument("--cases", nargs="+", metavar="ID", help="default: all trips")
    parser.add_argument("--langs", nargs="+", metavar="CODE", help="default: all translation languages")
    return parser.parse_args(args)


async def request(client, path, *, lang=None):
    for _ in range(2):
        try:
            response = await client.get(path, params={"lang": lang} if lang else None)
            data = response.raise_for_status().json()
            if lang is None:
                return data
            if (isinstance(data, dict) and data.get("lang") == lang
                    and isinstance(data.get("card"), dict) and isinstance(data.get("script"), dict)):
                return data
        except (httpx.HTTPError, ValueError):
            pass
    return None


async def warm(opts):
    async with httpx.AsyncClient(base_url=opts.server, timeout=90) as client:
        trips = opts.cases or [row["id"] for row in await request(client, "/api/cases") or []]
        langs = opts.langs or [row["code"] for row in await request(client, "/api/languages") or []]
        if not trips or not langs:
            print("Could not load trips or languages.", file=sys.stderr)
            return 1
        slots = asyncio.Semaphore(3)

        async def translate(trip, lang):
            async with slots:
                path = f"/api/cases/{quote(trip, safe='')}/translate"
                return await request(client, path, lang=lang) is not None

        pairs = [(trip, lang) for trip in trips for lang in langs]
        results = await asyncio.gather(*(translate(*pair) for pair in pairs))

    print(f"{'Trip':<16} {'Language':<10} Result")
    for (trip, lang), ok in zip(pairs, results):
        print(f"{trip:<16} {lang:<10} {'ok' if ok else 'failed'}")
    failed = results.count(False)
    print(f"{sum(results)} ok, {failed} failed")
    return int(bool(failed))


if __name__ == "__main__":
    sys.exit(asyncio.run(warm(options(sys.argv[1:]))))
