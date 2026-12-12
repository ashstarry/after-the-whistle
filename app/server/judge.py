import re

from . import claude, config, sources

HEADLINE_WORDS = 16
FIELDS = {
    "headline": {"type": "string",
                 "description": f"At most {HEADLINE_WORDS} words, plain, for the traveller."},
    "changed": {"type": "array", "items": {"type": "string"},
                "description": "IDs of pages whose facts changed since the earlier reading."},
    "clashes": {"type": "array", "items": {"type": "array", "items": {"type": "string"},
                                           "minItems": 3, "maxItems": 3},
                "description": "[idA, idB, why in at most 12 words] for pages that disagree now."},
    "note": {"type": "string", "description": "At most 30 words."},
}
PROMPT = f"""You give the traveller the result of re-reading every official page for one trip.
Each page has the earlier finding ("before"), today's finding ("now") and a quote. Pages
marked archived could not be re-read today and still show the earlier reading.

headline: one plain sentence of at most {HEADLINE_WORDS} words, readable across a room.
Lead with the most important fact that stands now, including any current conflict.
Example: "Elevator 1 at King Street is still out, yet the station listing says accessible."
Never compare readings in the headline. Report changes only in the changed list.
No preamble or exclamation marks.
changed: only IDs whose "changed" is true and whose facts really differ between before
and now. Never list an archived page. A different wording of the same fact is not a change.
clashes: pairs of pages that contradict each other now, from the "now" findings and
quotes; the "earlier_clash" hints at known pairs, keep a pair only if it still holds.
note: what to do about it, at most 30 words.
Never infer that a missing warning means all clear."""


def words(text):
    return len(str(text).split())


COMPARISON = re.compile(
    r"^(?:nothing(?: has|[’']s)? changed|(?:everything (?:is |remains )?)?unchanged|"
    r"(?:the )?same as|as before|(?:there (?:is|are) |only )?"
    r"(?:no|one|two|three|several|\d+) (?:\w+ )?(?:changes?|updates?)|"
    r"(?:\w+ ){0,3}(?:pages?|sources?|facts?) (?:have |has |are |is )?(?:un)?changed|"
    r"compared (?:with|to)|(?:since|as in|as of) (?:our |the )?(?:last|previous|earlier|prior|yesterday))"
    r"\b[^:;,.!?—–]*?(?:\s*[:;,.!?—–-]+\s*|$)", re.I)


def current_sentence(text):
    text = " ".join(text.split())
    if text.startswith(('“', '"')) and text.endswith(('”', '"')):
        text = text[1:-1].strip()
    while match := COMPARISON.match(text):
        text = text[match.end():]
    parts = []
    for clause in sources.clauses(text):
        parts.append(clause)
        if clause.endswith((".", "!", "?")):
            break
    text = " ".join(parts)
    return text[:1].upper() + text[1:]


async def judge_trip(case, findings):
    before = {s["id"]: s for s in case["sources"]}
    pages = []
    for f in findings:
        s = before.get(f["id"], {})
        pages.append({"id": f["id"], "title": s.get("title", ""), "check": s.get("expect", ""),
                      "before": s.get("finding", ""), "now": f["finding"], "quote": f["quote"],
                      "flag": f["flag"], "changed": f["changed"],
                      "archived": bool(f.get("archived")), "earlier_clash": s.get("clashesWith")})
    data = {"question": case["title"], "pages": pages}
    for attempt in range(2):
        result = await claude.report(config.OPUS, "report_trip", FIELDS, PROMPT, data, 4000,
                                     effort="low")
        raw = result["headline"] if isinstance(result["headline"], str) else ""
        headline = current_sentence(raw)
        if raw.strip() and words(headline) <= HEADLINE_WORDS:
            break
        data["correction"] = f"Give one current fact in at most {HEADLINE_WORDS} words."
    ids = {f["id"] for f in findings}
    live = {f["id"] for f in findings if not f.get("archived")}
    result["changed"] = list(dict.fromkeys(k for k in result["changed"] or [] if k in live))
    headline = sources.fit(headline, HEADLINE_WORDS)
    if not headline:
        # A comparison alone says nothing about the trip. Use a verified finding.
        rows = sorted((f for f in findings if f["id"] in live), key=lambda f: f["flag"] != "alert")
        for row in rows:
            headline = sources.fit(current_sentence(row["finding"]), HEADLINE_WORDS)
            if headline:
                if headline[-1].isalnum():
                    headline += "."
                break
    result["headline"] = headline or "See the individual page checks."
    result["clashes"] = [[a, b, why] for a, b, why in (
        c for c in result["clashes"] or [] if isinstance(c, list) and len(c) == 3)
        if a in ids and b in ids and a != b]
    result["note"] = result.get("note") or ""
    return result
