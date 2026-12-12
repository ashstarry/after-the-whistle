"""Step 4: draft the trip with Opus from verified facts only. The draft cites fact IDs;
quotes are filled in by us from the verified facts, so a draft can never carry a quote
that was not checked against the page."""
import re

from . import claude, config, sources
from .plan_read import digits
from .plan_clean import PHONE, plain

OWNERS = ["host", "transit", "city", "none"]
_IDS = {"type": "array", "items": {"type": "string"}, "description": "Fact IDs that show it."}
FIELDS = {
    "title": {"type": "string", "description": "At most 10 words."},
    "summary": {"type": "string", "description": "Two short sentences: the honest headline for this trip."},
    "stretches": {"type": "array", "maxItems": 7, "items": {
        "type": "object", "additionalProperties": False,
        "required": ["label", "owner", "who", "text", "facts"],
        "properties": {
            "label": {"type": "string", "description": "At most 7 words."},
            "owner": {"type": "string", "enum": OWNERS},
            "who": {"type": "string", "description": "Who helps here, e.g. 'Museum staff', "
                    "'Sound Transit staff', 'No one'."},
            "text": {"type": "string", "description": "At most 45 words, plain, to the traveler."},
            "facts": _IDS}}},
    "gap": {"type": "string", "description": "Where help stops and the next help has not started, in one or two "
            "plain sentences, or '' if every stretch has someone."},
    "disagree": {"type": "array", "maxItems": 4, "items": {
        "type": "object", "additionalProperties": False, "required": ["text", "facts"],
        "properties": {"text": {"type": "string", "description": "At most 30 words."}, "facts": _IDS}}},
    "unpublished": {"type": "array", "maxItems": 4, "items": {"type": "string"},
                    "description": "Numbers that matter but no page gives, e.g. 'How long the walk "
                                   "from the station exit to the museum door takes'."},
    "before": {"type": "array", "maxItems": 5, "items": {
        "type": "object", "additionalProperties": False,
        "required": ["title", "text", "owner", "tel", "facts"],
        "properties": {
            "title": {"type": "string", "description": "At most 10 words, starts with a verb."},
            "text": {"type": "string", "description": "What to ask, at most 30 words."},
            "owner": {"type": "string", "enum": OWNERS},
            "tel": {"type": "string", "description": "Phone number exactly as in a cited quote, or ''."},
            "facts": _IDS}}},
    "not_found": {"type": "array", "maxItems": 5, "items": {"type": "string"},
                  "description": "What we looked for and could not find on an official page."},
}
PROMPT = """You write a first read of an accessible trip from facts that were quoted from
official pages and checked word for word. Each fact has an ID, the page it comes from,
when we read it and the page's own date if it shows one. Facts from the live lift
feed are current as of the reading; facts with no quote are what the feed did not list.

Write for the traveler, warm and plain American English, no markup, short sentences, "you". In order:
- stretches: the trip in order (start, station, ride, walk, venue, way home if asked). For
  each, owner is who is responsible for helping on it: host (the venue or event), transit
  (the transit agency), city (the city or county), none (no one). Use host, transit or city
  only when a cited fact shows that organization helps or is responsible there; if no fact
  shows it, use none and say no page we read covers it. A public walk between a station
  exit and a venue door is usually none. Cite fact IDs for every stretch you can.
- gap: where one organization's help stops and the next has not started, plainly.
- disagree: pages that contradict each other, a live alert against a listing, or a key
  fact with no date. Cite both facts.
- unpublished: numbers that matter for this person that no page gives (walk length or
  time, distance from drop-off to the door, how long a lift outage lasts, wait for staff).
- before: what to settle before leaving, each with who to call. tel only when the exact
  number appears in a cited fact's quote; otherwise tel '' and say where to find it.
- not_found: information we looked for and did not find on an official page (not a list
  of pages).

Rules: never state a fact that is not in the facts; never give a duration, distance,
route geometry, price or time that no fact gives; never invent a phone number; no medical
or legal advice. Where you infer, say "likely". This is a first read, not a checked plan."""
UNITS = r"(?:minutes?|mins?|hours?|hrs?|blocks?|feet|foot|ft|yards?|metres?|meters?|miles?|km)"
AMOUNT = re.compile(rf"\b(\d+(?:[.,]\d+)?)\s*-?\s*{UNITS}\b", re.I)


def _unsupported_amount(sentence, quotes):
    """A number with a unit that no quote gives: the number and the unit must both
    appear in one quote ("10, 20 and 45 minutes" supports "20 minutes")."""
    for match in AMOUNT.finditer(sentence):
        number, unit = match.group(1), match.group(0)[len(match.group(1)):].strip(" -").lower()[:3]
        if not any(number in sources.words(q).split() and unit in q.lower() for q in quotes):
            return True
    return False


def scrub(text, quotes, phones):
    """Drop sentences that carry a duration or distance no quote gives; remove phone
    numbers that no page shows."""
    text = plain(text)
    kept = [s for s in sources.clauses(text) if not _unsupported_amount(s, quotes)]
    text = " ".join(kept)
    return PHONE.sub(lambda m: m.group(0) if digits(m.group(0))[0] in phones else "(number not on the pages)",
                     text)


def build(result, facts, phones):
    """Validate the model's draft against the verified facts. facts: id -> fact dict
    (with 'quote' and 'source'); phones: set of 10-digit numbers seen on the pages."""
    quotes = [f["quote"] for f in facts.values()]

    def ids(value):
        return [i for i in dict.fromkeys(value or []) if i in facts][:3]

    def owner(value):
        return value if value in OWNERS else "none"

    stretches = []
    for item in result.get("stretches") or []:
        if not isinstance(item, dict) or not item.get("label"):
            continue
        cited = ids(item.get("facts"))
        own = owner(item.get("owner"))
        label = scrub(item["label"], quotes, phones)
        if not label:
            continue
        stretches.append({"label": label, "owner": own,
                          "who": "No one" if own == "none" else scrub(item.get("who"), quotes, phones),
                          "text": scrub(item.get("text"), quotes, phones), "facts": cited,
                          "confirmed": own == "none" or bool(cited)})
    before = []
    for item in result.get("before") or []:
        if not isinstance(item, dict) or not item.get("title"):
            continue
        cited = ids(item.get("facts"))
        title = scrub(item["title"], quotes, phones)
        if not title:
            continue
        tel = plain(item.get("tel"))
        found = digits(tel)
        tel_ok = bool(PHONE.fullmatch(tel)) and (any(found[0] in digits(facts[i]["quote"]) for i in cited)
                                  or found[0] in phones)
        before.append({"title": title, "text": scrub(item.get("text"), quotes, phones),
                       "owner": owner(item.get("owner")), "tel": tel if tel_ok else "",
                       "dial": "+1" + found[0] if tel_ok else "", "facts": cited})
    disagree = [{"text": scrub(d.get("text"), quotes, phones), "facts": ids(d.get("facts"))}
                for d in result.get("disagree") or [] if isinstance(d, dict) and d.get("text")]
    strings = lambda key: [scrub(s, quotes, phones) for s in result.get(key) or [] if isinstance(s, str) and s.strip()]
    return {"title": scrub(result.get("title"), quotes, phones),
            "summary": scrub(result.get("summary"), quotes, phones),
            "gap": scrub(result.get("gap"), quotes, phones), "stretches": stretches,
            "disagree": [d for d in disagree if d["text"]], "unpublished": [s for s in strings("unpublished") if s],
            "before": before, "not_found": [s for s in strings("not_found") if s]}


def fallback(plan, facts):
    """No draft from Opus: show what the pages say, stretch by stretch where we can."""
    return {"title": plain(plan["title"]) or "Your trip",
            "summary": "We read the pages but couldn’t put a draft together in time. Here is what each page says.",
            "gap": "", "stretches": [], "disagree": [], "unpublished": [], "before": [],
            "not_found": [], "partial": True}


async def draft(plan, pages, facts, missing, budget):
    data = {"trip": {k: plan[k] for k in ("title", "origin", "destination", "event", "when", "travel",
                                         "who", "needs", "stretches")},
            "stations": [s["name"] for s in plan["stations"]],
            "pages": [{"publisher": p["publisher"], "title": p["title"], "read": p.get("read"),
                       "page_date": p.get("date") or "no date shown",
                       "facts": [{"id": fid, "says": f["says"], "quote": f["quote"], "flag": f["flag"]}
                                 for fid, f in facts.items() if f["source"] == p["id"]]}
                      for p in pages if any(f["source"] == p["id"] for f in facts.values())],
            "pages_with_nothing_useful": missing}
    return await claude.report(config.OPUS, "draft_trip", FIELDS, PROMPT, data, budget, effort="low")
