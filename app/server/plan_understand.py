"""Step 1: understand the request. One fast Sonnet call."""
import re

from . import claude, config, plan_known

STRETCH_KINDS = ["start", "station", "ride", "walk", "venue", "return", "other"]
FIELDS = {
    "title": {"type": "string", "description": "Short trip title, at most 10 words, e.g. "
              "'Capitol Hill Station to the Seattle Art Museum, with a walker'."},
    "in_region": {"type": "boolean", "description": "True if the trip is in or near Seattle / Puget Sound."},
    "origin": {"type": "string"},
    "destination": {"type": "string", "description": "The venue or place, by its proper name."},
    "event": {"type": "string", "description": "What the person goes for (a tour, a game), or ''."},
    "when": {"type": "string", "description": "Day and time as the person said it, or ''."},
    "travel": {"type": "string", "description": "How they will likely travel, e.g. 'Link 1 Line, then on foot'. "
               "Say 'likely' where you infer it."},
    "who": {"type": "string", "description": "Who travels, in the person's words, e.g. 'you and your mother'."},
    "needs": {"type": "array", "items": {"type": "string"},
              "description": "What is hard for them, in plain words, e.g. 'uses a walker', 'cannot do stairs'. "
                             "Only what the request says or clearly implies."},
    "stations": {"type": "array", "items": {"type": "string"},
                 "description": "Sound Transit stations where they board, change or get off, using the official "
                                "station names from the hints, in travel order, matching 'travel'. The last one is "
                                "the station nearest the venue on the line they ride. Empty if no train."},
    "venue_domain": {"type": "string", "description": "The destination organization's own website domain, "
                     "e.g. seattleartmuseum.org, or '' if unsure."},
    "stretches": {"type": "array", "maxItems": 6, "items": {
        "type": "object", "additionalProperties": False,
        "required": ["label", "kind", "org", "domain"],
        "properties": {
            "label": {"type": "string", "description": "e.g. 'Capitol Hill Station', 'Link to Symphony Station', "
                      "'Walk from Symphony Station to the museum', 'At the museum'."},
            "kind": {"type": "string", "enum": STRETCH_KINDS},
            "org": {"type": "string", "description": "Organization likely responsible, or 'no one' for a public walk."},
            "domain": {"type": "string", "description": "That organization's own site, or ''."}}}},
    "searches": {"type": "array", "maxItems": 6, "items": {
        "type": "object", "additionalProperties": False,
        "required": ["query", "domain", "stretch", "why"],
        "properties": {
            "query": {"type": "string", "description": "A web search query of 4 to 10 words."},
            "domain": {"type": "string", "description": "Restrict to this official site, or '' for any. "
                       "Add a path when the organization shares a domain, e.g. mlb.com/mariners."},
            "stretch": {"type": "integer", "description": "Index into stretches."},
            "why": {"type": "string", "description": "What the page should tell us, at most 8 words."}}}},
}
PROMPT = """You plan the research for an accessible trip. A person describes a trip in or near
Seattle. Work out the trip, what is hard for them, the likely stretches in order (origin
station or hub, the ride, the walk, the venue, and the way home if they mention it), who is
likely responsible for each stretch, and the web searches that will find the official pages.

Searches, most important first, at most 6. A search with a domain only returns pages from
that site, so use the organization's own domain whenever you know it. Cover:
1. the venue's accessibility page (domain = venue site),
2. the venue's page for the event, tour or opening hours on that day (domain = venue site),
3. the transit agency's accessibility or elevator page for this kind of trip (soundtransit.org
   or kingcounty.gov), or the agency's event-day page for a game or big event,
4. the city's page only when it matters (streetcar, Seattle Center, waterfront, street
   closures near the venue),
5. anything specific to their need (wheelchair seating, mobility devices, service animals,
   stroller rules, a free shuttle, accessible drop-off or parking).
Do not search for Sound Transit station pages: we open those directly from the station
names. Keep queries short and specific: the place's name plus the topic.

If the trip is outside the Seattle region, set in_region false and still plan the searches
with the best organizations you know. Use plain American English. Never invent a fact about the trip."""


def fallback(text):
    """Used when the call fails: one open search on the person's own words."""
    return {"title": text[:80], "in_region": bool(plan_known.REGION.search(text)), "origin": "",
            "destination": "", "event": "", "when": "", "travel": "", "who": "", "needs": [],
            "stations": [], "venue_domain": "", "stretches": [],
            "searches": [{"query": text[:300] + " accessibility", "domain": "", "stretch": -1,
                          "why": "official pages for this trip"}]}


def clean(result, text):
    plan = fallback(text) | {k: v for k, v in result.items() if v is not None}
    for key in ("title", "origin", "destination", "event", "when", "travel", "who", "venue_domain"):
        plan[key] = str(plan[key] or "").strip()
    plan["needs"] = [str(n).strip() for n in plan["needs"] if str(n).strip()][:5]
    plan["stretches"] = [s for s in plan["stretches"] if isinstance(s, dict) and s.get("label")][:6]
    plan["searches"] = [s for s in plan["searches"] if isinstance(s, dict) and str(s.get("query", "")).strip()][:6]
    plan["venue_domain"] = re.sub(r"^https?://|^www\.|/.*$", "", plan["venue_domain"].lower())
    # The stations named in origin and travel win over the list when they disagree:
    # the list once said King Street while travel said Stadium Station.
    named = plan_known.stations_in(f"{plan['origin']} . {plan['travel']}")
    listed = [hit for hit in map(plan_known.station, map(str, plan["stations"])) if hit]
    origin = plan_known.station(plan["origin"])
    if len(named) < 2:
        named = [origin] * bool(origin) + named + listed
    elif origin and origin not in named:
        named.insert(0, origin)
    stations = []
    for hit in named:
        if hit not in stations:
            stations.append(hit)
    plan["stations"] = [{"name": name, "url": url} for name, url in stations]
    if not isinstance(plan["in_region"], bool):
        plan["in_region"] = bool(plan_known.REGION.search(text))
    return plan


async def understand(text):
    data = {"request": text, "hints": plan_known.hints(), "today": config.now()[:10]}
    result = await claude.report(config.SONNET, "plan_research", FIELDS, PROMPT, data, 3000, effort="low")
    return clean(result, text)
