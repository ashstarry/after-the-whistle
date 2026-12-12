"""Step 3: read one official page. Tavily Extract (advanced) and a direct fetch of the
page run at once; Sonnet pulls out what matters for this trip, quoting exactly; every
quote is checked word for word against the text it came from and, where we have it,
against the page itself."""
import asyncio
import re

from . import claude, config, reader, sources, stats
from .plan_clean import OMITTED, PHONE, page_text, plain

DIRECT_WAIT = 4.0  # after Tavily answers, wait at most this long for the page itself
FACTS = 4
KINDS = ["access", "help", "hours", "alert", "contact", "route", "rule", "other"]
FIELDS = {
    "relevant": {"type": "boolean", "description": "Does the page say anything useful for this trip?"},
    "date": {"type": "string", "description": "The page's own 'updated' or 'posted' date if it shows one, "
             "copied as written, else ''."},
    "facts": {"type": "array", "maxItems": FACTS, "items": {
        "type": "object", "additionalProperties": False, "required": ["quote", "says", "kind", "flag"],
        "properties": {
            "quote": {"type": "string", "description": "One passage copied word for word from the page, "
                      "at most 45 words, no quotation marks, never joined from two places."},
            "says": {"type": "string", "description": "What the quote means for this trip, at most 16 words."},
            "kind": {"type": "string", "enum": KINDS},
            "flag": {"type": "string", "enum": ["ok", "alert"],
                     "description": "alert for a closure, outage, warning or restriction that affects them."}}}},
}
PROMPT = f"""You read one official web page for a traveler with access needs and pull out
at most {FACTS} facts that matter for their trip: step-free access, lifts and elevators,
wheelchairs or mobility devices, seating, drop-off, service animals, strollers, staff help,
hours or times for their day, closures and alerts, and phone numbers to call for help.
Prefer facts that say who is responsible for helping them. Include a contact phone number
when the page gives one, with its quote. Copy each quote exactly as it appears in the page
text, word for word; never paraphrase, fix or join passages. Never add facts the page does
not state. Write says in plain American English without markup. Avoid menus and tables.
If the page is not about this trip, set relevant false and return no facts."""


def phone_lines(text, known=(), limit=2):
    """Lines of the page that carry a phone number, as exact quotes: the reader may
    miss a contact number outside the part of the page it was shown."""
    return _contacts(page_text(text), known, limit)


def _contacts(text, known, limit):
    out, seen, previous = [], set(known), ""
    for raw in text.splitlines():
        line, label = raw, previous
        previous = line if line != OMITTED else ""
        if not digits(line) or re.search(r"\bfax\b", line, re.I):
            continue
        if (len(line.split()) < 5 and not digits(label)
                and re.search(r"\b(call|text|phone|contact|help|security)\b", label, re.I)):
            line = f"{label} {line}"  # "Call or text security 24/7" above "+1 206-398-5268"
        # Never cut a sentence out of a long block of unrelated footer text.
        for quote in ([line] if len(line.split()) <= 30 else sources.clauses(line)):
            found = set(digits(quote)) - seen
            if not found or len(quote.split()) > 30 or not sources.contains(text, quote):
                continue
            seen.update(found)
            out.append(quote)
            if len(out) == limit:
                return out
    return out


def digits(text):
    return [re.sub(r"\D", "", m)[-10:] for m in PHONE.findall(text or "")]


async def fetch_both(url):
    """(tavily, direct). tavily is (text, ms, cached) or None; direct is the page text,
    None for a PDF or a page that would not open."""
    tavily = asyncio.ensure_future(sources.tavily_extract(url))
    direct = asyncio.ensure_future(_direct(url))
    try:
        try:
            got = await tavily
        except Exception:
            got = None
        try:
            page = await asyncio.wait_for(asyncio.shield(direct), DIRECT_WAIT if got else 10)
        except Exception:
            page = None
        return got, page
    finally:
        for job in (tavily, direct):
            job.cancel()
        await asyncio.gather(tavily, direct, return_exceptions=True)


async def _direct(url):
    async with asyncio.timeout(10):
        return await sources.direct_fetch(url)


def choose(got, page):
    """Which copy Claude reads, and a plain note about the comparison."""
    if got is None and page is None:
        return None, None, "Neither Tavily nor the page itself could be read."
    if got is None:
        return page, "page", "Tavily couldn’t read this page. We read the page itself."
    text, _, cached = got
    if page is None:
        return text, "tavily", "We could only check the copy Tavily fetched."
    check = sources.crosscheck(text, page, "", cached)
    if check["stale"]:
        return page, "page", check["note"]
    if len(page) > 1.6 * len(text) and len(text) < 2500:
        return page, "page", "Tavily’s copy was short. We read the page itself."
    return text, "tavily", None


async def read(plan, page, text, keywords, *, visible=None):
    """Sonnet's reading of one page, with quotes verified. Returns (facts, date, dropped)."""
    excerpt = reader.excerpt(text, keywords, limit=7000)
    data = {"trip": {k: plan[k] for k in ("title", "origin", "destination", "event", "when",
                                         "travel", "who", "needs")},
            "looking_for": page.get("why") or "accessibility for this trip",
            "page": {"title": page["title"], "url": page["url"], "text": excerpt}}
    result = await claude.report(config.SONNET, "report_page", FIELDS, PROMPT, data, 3500, effort="low")
    text = page_text(text) if visible is None else visible
    facts, dropped, shown = [], 0, set(digits(text))
    for item in result.get("facts") or []:
        if not isinstance(item, dict):
            continue
        quote = plain(sources.tidy_quote(str(item.get("quote") or "")), quote=True)
        says = plain(item.get("says"))
        verified = bool(quote and OMITTED not in quote and sources.contains(text, quote))
        stats.quote(verified)
        if not verified:
            dropped += 1
            continue
        if any(sources.words(quote) == sources.words(f["quote"]) for f in facts):
            continue
        if set(digits(says)) - shown:
            says = ""
        summary = sources.fit(says, 22) or says
        if item.get("kind") == "contact" and digits(quote) and not digits(summary):
            summary = quote
        facts.append({"quote": quote, "says": summary or quote,
                      "kind": item.get("kind") if item.get("kind") in KINDS else "other",
                      "flag": "alert" if item.get("flag") == "alert" else "ok"})
    known = {d for f in facts for d in digits(f["quote"])}
    contacts = _contacts(text, known, 2) if result.get("relevant") is not False else ()
    for quote in contacts:
        if len(facts) >= FACTS + 1:
            break
        stats.quote(True)
        facts.append({"quote": quote, "says": quote, "kind": "contact", "flag": "ok"})
    date = plain(result.get("date"), quote=True)[:40]
    if date and not sources.contains(text, date):
        date = ""
    stats.count("pages")
    return facts, date, dropped
