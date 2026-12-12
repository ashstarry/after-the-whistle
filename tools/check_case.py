#!/usr/bin/env python3
"""Check one trip and its archived evidence offline. Usage: check_case.py CASE_DIR"""

import json
import math
import re
import sys
from datetime import datetime
from itertools import product
from pathlib import Path
from urllib.parse import urlsplit

from bs4 import BeautifulSoup


def require(condition, path, message):
    if not condition:
        raise ValueError(f"{path}: {message}")


def number(value, path):
    require(type(value) in (int, float) and math.isfinite(value), path, "expected a finite number")


def minutes(value, path):
    number(value, path)
    require(value >= 0, path, "negative minutes")


def point(value, path):
    require(isinstance(value, list) and len(value) == 2, path, "expected [lng, lat]")
    lng, lat = value
    number(lng, path)
    number(lat, path)
    require(-122.65 <= lng <= -122.05 and 47.1 <= lat <= 47.85, path,
            f"{value} outside Seattle–Tacoma, expected [lng, lat]")


def line(value, path):
    check(value, [point], path)
    require(len(value) >= 2, path, "path needs at least two points")


def polygon(value, path):
    line(value, path)
    require(len(value) >= 4 and value[0] == value[-1], path, "expected a closed polygon")


def check(value, rule, path):
    """Nested fields, optional keys (?), lists, enums and individual value checks."""
    if isinstance(rule, dict):
        check(value, dict, path)
        for key, subrule in rule.items():
            name = key.removesuffix("?")
            if name in value:
                check(value[name], subrule, f"{path}.{name}")
            elif name == key:
                raise ValueError(f"{path}.{name}: missing field")
    elif isinstance(rule, list):
        check(value, list, path)
        for i, item in enumerate(value):
            check(item, rule[0], f"{path}[{i}]")
    elif isinstance(rule, tuple):
        require(value in rule, path, f"expected one of {rule}")
    elif isinstance(rule, type):
        require(type(value) is rule, path, f"expected {rule.__name__}")
        if rule is str:
            require(value.strip(), path, "empty text")
    else:
        rule(value, path)


def deadline(value, path):
    if value is not None:
        check(value, {"t": minutes, "label": str, "source": str}, path)


OPTION = {"id": str, "label": str}
FACT = {"n": str, "t": str}
PIN = {"at": point, "label": str, "sub": str}
MESSAGE = {"k": str, "n": str, "s": str}
SCENE = {
    "title": str, "text?": str, "art?": str, "task?": str, "facts?": [FACT],
    "plates?": [{"source": str, "quote": str, "kind": ("normal", "old", "alert")}],
}
CASE = {
    "id": str, "status": ("ready", "draft"), "title": str, "summary": str,
    "persona": {"who": str, "line": str, "fictional": bool, "story": [str],
                "portrait": str, "hero": str},
    "trip": [{"k": str, "v": str}],
    "place": {"label": str, "center": point,
              "view": {"center": point, "zoom": number, "pitch": number, "bearing": number}},
    "clock": {"zero": str, "max": minutes, "speed": number},
    "owners": dict,
    "dials": [{**OPTION, "type": ("choice", "range", "switch"), "unknown?": bool}],
    "legs": [{**OPTION, "owner": str, "who?": str, "kind": ("stay", "move"),
              "minutes": dict, "when?": dict, "scene": SCENE,
              "kerbs?": [{"p": point, "kind": str}]}],
    "deadline": deadline,
    "departures": [{"t": minutes, "label": str, "last?": bool}],
    "verdict": {"mode": ("deadline", "total"), "tightBelow?": minutes,
                "ok?": MESSAGE, "tight?": MESSAGE, "miss?": MESSAGE, "open?": MESSAGE,
                "total?": MESSAGE},
    "sources": [{"id": str, "title": str, "publisher": str, "url": str, "read": str,
                 "via": ("direct", "tavily", "both"), "finding": str, "quote": str,
                 "flag": ("ok", "clash", "alert"), "clashesWith?": str,
                 "pin?": {**PIN, "owner": str}, "expect": str, "archive": str}],
    "findings": [{**FACT, "source": str}],
    "before": [{"owner": str, "title": str, "text": str, "tel?": str}],
    "unknowns": [{"q": str, "how": str}],
    "origin": {"question": str, "station": str, "options": [{**OPTION, "checks": [str]}],
               "notes": [str]},
    "card": {"title": str, "steps": [{"owner": str, "text": str}],
             "help": {"label": str, "tel": str}, "closing": str},
    "script": {"to": str, "owner": str, "tel": str, "say": str,
               "asks": [{"q": str, "dial?": str}]},
    "map": {"zones": [{"owner": str, "polygon": polygon, "label": str, "sub": str, "tagAt": point}],
            "movers": [{"kind": ("train", "ferry", "bus", "tram", "monorail"), "label?": str,
                        "path": line, "departures": [minutes]}],
            "crowd?": {"paths": [line], "n": int}, "alerts": [PIN]},
}


def indexed(rows, path):
    result = {}
    for row in rows:
        key = row["id"]
        require(key not in result, path, f"duplicate id {key!r}")
        result[key] = row
    return result


def validate_dials(rows):
    dials = indexed(rows, "dials")
    for key, dial in dials.items():
        path = f"dials.{key}"
        if dial["type"] == "choice":
            check(dial, {"options": [OPTION], "default": str}, path)
            options = indexed(dial["options"], path)
            require(dial["default"] in options, path, "default is not an option")
        elif dial["type"] == "range":
            check(dial, {"min": number, "max": number, "unit": str, "default": number}, path)
            require(dial["min"] <= dial["default"] <= dial["max"], path, "default out of range")
        else:
            check(dial, {"default": bool}, path)
    return dials


def validate_duration(leg, dials, limit):
    path = f"legs.{leg['id']}.minutes"
    duration = leg["minutes"]
    if duration.keys() == {"fixed"}:
        minutes(duration["fixed"], path)
    elif duration.keys() == {"until"}:
        require(duration["until"] == "deadline" and limit is not None and leg["kind"] == "stay",
                path, "waiting until deadline needs a stay and a deadline")
    elif duration.keys() == {"dial"}:
        check(duration["dial"], str, path)
        dial = dials.get(duration["dial"])
        require(dial and dial["type"] == "range", path, "expected a range dial")
        minutes(dial["min"], path)
    elif duration.keys() == {"by", "values"}:
        check(duration, {"by": str, "values": dict}, path)
        dial = dials.get(duration["by"])
        require(dial and dial["type"] == "choice", path, "expected a choice dial")
        require(duration["values"].keys() == {o["id"] for o in dial["options"]},
                path, "durations must cover exactly the dial options")
        for key, value in duration["values"].items():
            minutes(value, f"{path}.values.{key}")
    else:
        raise ValueError(f"{path}: expected fixed, dial, by with values, or until")


def active(leg, state):
    return all(state[k] == v for k, v in leg.get("when", {}).items())


def arrival(case, overrides=None):
    """Time to reach the destination, excluding the final wait for departure."""
    state = {d["id"]: d["default"] for d in case["dials"]}
    state.update(overrides or {})
    total = 0
    for leg in case["legs"]:
        if not active(leg, state):
            continue
        duration = leg["minutes"]
        if "fixed" in duration:
            total += duration["fixed"]
        elif "by" in duration:
            total += duration["values"][state[duration["by"]]]
        elif "dial" in duration:
            total += state[duration["dial"]]
    return total


def metres(a, b):
    x = math.radians(b[0] - a[0]) * math.cos(math.radians((a[1] + b[1]) / 2))
    y = math.radians(b[1] - a[1])
    return 6371000 * math.hypot(x, y)


def validate_route(case, dials):
    legs = indexed(case["legs"], "legs")
    switches = set()
    ends = {}
    for key, leg in legs.items():
        path = f"legs.{key}"
        if leg["kind"] == "move":
            check(leg, {"path": line}, path)
            require("at" not in leg, path, "move uses path")
            ends[key] = leg["path"][0], leg["path"][-1]
        else:
            check(leg, {"at": point}, path)
            require("path" not in leg, path, "stay uses at")
            ends[key] = leg["at"], leg["at"]
        validate_duration(leg, dials, case["deadline"])
        for name, value in leg.get("when", {}).items():
            require(name in dials and dials[name]["type"] == "switch", path, f"{name} is not a switch")
            check(value, bool, f"{path}.when.{name}")
            switches.add(name)

    # Mutually exclusive alternatives need to join their neighbours, not each other.
    names = sorted(switches)
    for values in product((False, True), repeat=len(names)):
        state = dict(zip(names, values))
        route = [key for key, leg in legs.items() if active(leg, state)]
        require(route, "legs", f"empty route for {state}")
        for prev, curr in zip(route, route[1:]):
            require("until" not in legs[prev]["minutes"], prev, "deadline wait must end the route")
            gap = metres(ends[prev][1], ends[curr][0])
            require(gap <= 60, f"{prev} to {curr}", f"gap of {gap:.2f} m for {state} exceeds 60 m")


def normal(text):
    return " ".join(text.split())


def archives(folder, sources):
    pages = {}
    evidence = folder.resolve() / "evidence"
    for key, source in sources.items():
        url = urlsplit(source["url"])
        require(url.scheme in ("http", "https") and url.hostname, key, "invalid source URL")
        try:
            stamp = datetime.fromisoformat(source["read"])
        except ValueError as exc:
            raise ValueError(f"{key}: invalid read timestamp") from exc
        require(stamp.tzinfo is not None, key, "read timestamp needs a timezone")
        relative = Path(source["archive"])
        file = (folder / relative).resolve()
        require(not relative.is_absolute() and file.is_relative_to(evidence) and file.is_file(),
                key, "expected a file under evidence/")
        text = file.read_text(encoding="utf-8")
        if file.suffix.lower() in (".html", ".htm"):
            text = BeautifulSoup(text, "html.parser").get_text(" ", strip=True)
        pages[key] = normal(text)
    return pages


# Local ten-digit numbers, with or without the North American calling code.
PHONE = re.compile(r"(?<!\d)(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}(?!\d)")
BANNED = re.compile(r"(?i:todo|lorem)|\b[A-Z]{6,}\b|[!！]")


def phones(text):
    return {re.sub(r"\D", "", m[0])[-10:] for m in PHONE.finditer(text)}


def validate_content(case, pages, dials):
    known = set().union(*(phones(page) for page in pages.values()))
    refs = {"source": pages, "clashesWith": pages, "owner": case["owners"], "dial": dials}

    def walk(value, path):
        if isinstance(value, dict):
            for key, item in value.items():
                field = f"{path}.{key}"
                if key in refs:
                    require(isinstance(item, str) and item in refs[key], field, f"unknown {key} {item!r}")
                if key in ("quote", "quote2"):
                    source = value["id"] if "archive" in value and "id" in value else value.get("source")
                    check(item, str, field)
                    require(isinstance(source, str) and source in pages, field, "missing quote source")
                    require(normal(item) in pages[source], field, f"quote absent from {source} archive")
                if key == "tel":
                    check(item, str, field)
                    require(PHONE.fullmatch(item), field, "invalid phone number")
                walk(item, field)
        elif isinstance(value, list):
            for i, item in enumerate(value):
                walk(item, f"{path}[{i}]")
        elif isinstance(value, str):
            if match := BANNED.search(value):
                raise ValueError(f"{path}: disallowed text {match[0]!r}")
            require(phones(value) <= known, path, "phone number absent from archives")

    walk(case, "case")


def validate(case, folder):
    check(case, CASE, "case")
    require(case["persona"]["fictional"], "persona", "must be marked fictional")
    require(case["clock"]["speed"] > 0 and case["clock"]["max"] > 0, "clock", "must be positive")
    for key in ("owners", "trip", "legs", "sources", "findings"):
        require(case[key], key, "must not be empty")
    for parent, name in (("persona", "story"), ("origin", "options"), ("card", "steps"), ("script", "asks")):
        require(case[parent][name], f"{parent}.{name}", "must not be empty")
    for key, owner in case["owners"].items():
        check(owner, {"label": str, "kind": ("host", "transit", "city", "none")}, f"owners.{key}")
    for key, option in indexed(case["origin"]["options"], "origin.options").items():
        require(option["checks"], key, "missing station checks")
    if "crowd" in case["map"]:
        crowd = case["map"]["crowd"]
        require(crowd["n"] > 0 and crowd["paths"], "map.crowd", "expected people and paths")
    verdict = case["verdict"]
    if verdict["mode"] == "deadline":
        require(case["deadline"] is not None, "verdict", "missing deadline")
        check(verdict, {"tightBelow": minutes, "ok": MESSAGE, "tight": MESSAGE, "miss": MESSAGE}, "verdict")
    else:
        require(verdict.keys() & {"open", "total", "ok"}, "verdict", "missing total verdict")
    dials = validate_dials(case["dials"])
    validate_route(case, dials)
    pages = archives(folder, indexed(case["sources"], "sources"))
    validate_content(case, pages, dials)


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, key, "duplicate JSON key")
        result[key] = value
    return result


def main(args):
    if len(args) != 1:
        print("Usage: check_case.py CASE_DIR", file=sys.stderr)
        return 1
    try:
        folder = Path(args[0])
        case = json.loads((folder / "case.json").read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
        validate(case, folder)
        total = arrival(case)
        limit = case["deadline"]
        slack = "no deadline" if limit is None else f"{limit['t'] - total:+g} min slack vs {limit['t']:g} min"
        print(f"{case['id']}: {len(case['legs'])} legs, {len(case['owners'])} owners, "
              f"{total:g} min with default dials, {slack}")
    except (OSError, ValueError, OverflowError, RuntimeError) as exc:
        print(f"Invalid case: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
