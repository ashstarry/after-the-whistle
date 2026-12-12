"""Step 2: find official pages with Tavily Search."""
import asyncio
import re
import time
from datetime import date
from urllib.parse import urlsplit, urlunsplit

from . import plan_known, sources, stats
from .plan_clean import page_title, plain

MIN_SCORE = 0.2  # the best result of a search; below this it is usually another topic
MORE_SCORE = 0.45  # further results of the same search must match well
OPEN_SCORE = 0.5  # results of the open search on the person's own words
PER_HOST = 3
ACCESS = re.compile(r"accessib|disabilit|\bada\b|wheelchair|mobility|accessible|access-guide|guest-services", re.I)
YEAR = re.compile(r"(?:^|[/_\-])(20[0-2]\d)(?:[/_\-]|$)")


TRACKING = re.compile(r"^(utm_|hsa_|gclid|fbclid|mc_|_ga|msclkid)", re.I)
LANGUAGE = {"zh", "ko", "es", "vi", "ru", "so", "am", "ja", "ar", "fr", "de", "tl", "uk", "ti", "om", "pt",
            "it", "hi", "pa", "fa", "km", "lo", "th", "ne"}


def clean_url(url):
    """Drop ad and analytics parameters, which only make a page look new to the reader."""
    parts = urlsplit(url)
    query = "&".join(p for p in parts.query.split("&") if p and not TRACKING.match(p))
    return urlunsplit(parts._replace(query=query, fragment=""))


def rank(result, q):
    """Tavily's score, nudged: an access page for an access search goes up, a page
    with an old year in its address (a 2016 guide, a 2023 press release) goes down."""
    score = float(result.get("score") or 0)
    url, title = result.get("url", ""), result.get("title") or ""
    if ACCESS.search(q["query"] + " " + q["why"]) and ACCESS.search(url + " " + title):
        score += 0.2
    if urlsplit(url).hostname and urlsplit(url).hostname.split(".")[0] in LANGUAGE:
        score -= 0.4  # a translated copy (zh.trimet.org); the English page reads better
    years = [int(y) for y in YEAR.findall(urlsplit(url).path)]
    if years and max(years) < date.today().year - 1:
        score -= 0.4
    return score


@stats.call("tavily.search")
async def search(query, domain="", n=5):
    """One Tavily search. A domain restricts results to that site; otherwise known
    aggregators, blogs, maps and review sites are excluded up front."""
    options = {"include_domains": [domain]} if domain else {"exclude_domains": plan_known.BLOCKED}
    start = time.monotonic()
    async with asyncio.timeout(12), sources.AsyncTavilyClient() as client:
        result = await client.search(query=query, max_results=n, search_depth="basic",
                                     country="united states", timeout=12, **options)
    return result.get("results", []), round((time.monotonic() - start) * 1000)


def queries(plan, budget):
    """The model's searches, restricted to their domain when it is an organization's own
    site. The first searches matter most."""
    out = []
    for item in plan["searches"]:
        raw = re.sub(r"^(https?://)?(www\.)?", "", str(item.get("domain", "")).strip().lower()).strip("/ ")
        domain = raw if re.fullmatch(r"[a-z0-9.\-]+\.[a-z]{2,}(/[\w\-/]+)?", raw) else ""
        if domain and plan_known.blocked("https://" + domain):
            domain = ""
        out.append({"query": " ".join(str(item["query"]).split())[:300], "domain": domain,
                    "stretch": item.get("stretch", -1), "why": str(item.get("why", "")).strip()})
    return out[:budget]


def suitable(result, plan, extra):
    """A venue's shop, blog or retired site isn't the visitor guide."""
    url = result.get("url", "")
    if not url.startswith("https://") or not plan_known.official(url, extra):
        return False
    host, path = plan_known.host(url), urlsplit(url).path.lower()
    title = result.get("title") or ""
    if (host.startswith(("samblog.", "blog.", "www1.seattleartmuseum.org"))
            or re.search(r"/(?:blog|archives?|past-exhibitions)(?:/|$)", path)
            or re.search(r"\b(?:archives|past exhibitions?|SAM Stories)\b", title, re.I)):
        return False
    if (host.startswith(("shop.", "store.")) or re.search(r"/(?:shop|store)(?:/|$)", path)
            or re.search(r"\b(?:SAM|museum|gift) shop\b", title, re.I)):
        return bool(re.search(r"\b(?:shop|store)\b", f"{plan.get('destination', '')} {plan.get('event', '')}", re.I))
    return True


def pick(lists, plan, limit, taken=()):
    """Choose pages: round-robin over the searches in order of importance, official sites
    only, best Tavily score first within a search, no duplicates, at most PER_HOST pages
    per site."""
    extra = {plan["venue_domain"], *(str(s.get("domain", "")) for s in plan["stretches"])}
    seen = {plan_known.same_page(u) for u in taken}
    hosts = {}
    for url in taken:
        hosts[plan_known.host(url)] = hosts.get(plan_known.host(url), 0) + 1
    ranked = []
    for q, results in lists:
        results = [r | {"url": clean_url(r.get("url", ""))} for r in results]
        scored = sorted(((rank(r, q), r) for r in results if suitable(r, plan, extra)),
                        key=lambda pair: -pair[0])
        floor = OPEN_SCORE if q.get("open") else MIN_SCORE
        good = [r | {"score": s} for i, (s, r) in enumerate(scored) if s >= (floor if i == 0 else max(floor, MORE_SCORE))]
        ranked.append((q, good))
    chosen = []
    for depth in range(5):
        for q, good in ranked:
            if len(chosen) >= limit:
                return chosen
            if depth >= len(good):
                continue
            item = good[depth]
            key, name = plan_known.same_page(item["url"]), plan_known.host(item["url"])
            if key in seen or hosts.get(name, 0) >= PER_HOST:
                continue
            seen.add(key)
            hosts[name] = hosts.get(name, 0) + 1
            chosen.append({"url": item["url"], "title": page_title(item.get("title"), name),
                           "publisher": name, "query": q["query"], "why": plain(q["why"]),
                           "stretch": q["stretch"], "score": round(float(item.get("score") or 0), 2),
                           "snippet": (item.get("content") or "")[:600]})
    return chosen


def rejected(lists, plan):
    """How many results were set aside as not official, for the screen."""
    extra = {plan["venue_domain"], *(str(s.get("domain", "")) for s in plan["stretches"])}
    return sum(1 for _, results in lists for r in results
               if not suitable(r, plan, extra))
