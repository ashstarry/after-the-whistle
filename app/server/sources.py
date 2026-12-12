import asyncio
import re
import time
from datetime import date

import httpx
from bs4 import BeautifulSoup, NavigableString
from tavily import AsyncTavilyClient

from . import stats

# Tavily reports its own processing time. A fresh advanced extraction takes seconds;
# an answer this quick comes from Tavily's stored copy of the page.
CACHED_BELOW_S = 0.5


def fresh_url(url):
    """Tavily keys its stored copies by URL; a harmless extra query parameter makes it
    read the page again (about 3 s instead of 0.2 s, same credit cost)."""
    return f"{url}{'&' if '?' in url else '?'}atw={int(time.time()) // 60}"


@stats.call("tavily.extract")
async def tavily_extract(url, fresh=False):
    """Tavily Extract (advanced). Returns (text, ms, cached).

    ms is our wall-clock round trip to the Tavily API. cached is True when Tavily's own
    response_time shows it answered from a stored copy rather than crawling now."""
    url = fresh_url(url) if fresh else url
    start = time.monotonic()
    async with asyncio.timeout(20), AsyncTavilyClient() as client:
        result = await client.extract(urls=url, extract_depth="advanced", timeout=20)
    text = result["results"][0]["raw_content"]
    if not text or not text.strip():
        raise ValueError("Empty extraction")
    took = result.get("response_time")
    cached = isinstance(took, (int, float)) and took < CACHED_BELOW_S
    if cached:
        stats.count("tavily.stored")
    return text, round((time.monotonic() - start) * 1000), cached


@stats.call("tavily.search")
async def tavily_search(query, n):
    async with asyncio.timeout(20), AsyncTavilyClient() as client:
        return (await client.search(query=query, max_results=n, timeout=20))["results"]


BLOCK = set("""address article aside blockquote body caption dd details dialog div dl dt
fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre
section summary table tbody tfoot thead tr ul""".split())
CELL = {"td", "th"}
# Only code is dropped. Collapsed tabs and accordions (display:none, hidden) hold real
# content: Sound Transit's station alerts sit in a tab that starts hidden.
DROP = "script,style,noscript,template"


def visible_text(html):
    """The page's text, one block per line.

    Inline markup stays inline, so "Accessible: <strong>Yes</strong>" reads
    "Accessible: Yes" on one line, and table cells of a row stay on that row.
    aria-hidden content is kept: it is hidden from screen readers, not from the eye
    (Sound Transit puts "Accessible: Yes" in an aria-hidden list). Content in tabs and
    collapsed panels is kept too, since a reader can open them."""
    soup = BeautifulSoup(html, "html.parser")
    for node in soup.select(DROP):
        node.decompose()
    for node in soup.find_all("br"):
        node.replace_with(NavigableString("\n"))
    for node in soup.find_all(True):
        if node.name in BLOCK:
            node.insert_before(NavigableString("\n"))
            node.insert_after(NavigableString("\n"))
        elif node.name in CELL:
            node.insert_after(NavigableString(" \t "))
    text = (soup.body or soup).get_text("")
    lines = (" ".join(line.split()) for line in text.split("\n"))
    return "\n".join(line for line in lines if line)


async def direct_fetch(url):
    async with asyncio.timeout(15), httpx.AsyncClient(
        follow_redirects=True, timeout=15,
        headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36"},
    ) as client:
        stats.count("fetches")
        response = await client.get(url)
        response.raise_for_status()
        kind = response.headers.get("content-type", "").lower()
        if "html" in kind or response.content.lstrip().startswith(b"<"):
            text = await asyncio.to_thread(visible_text, response.text)
        elif "pdf" in kind or response.content.startswith(b"%PDF-"):
            # The raw PDF is not comparable to text without a PDF parser.
            return None
        elif kind.startswith("text/") or "json" in kind:
            text = response.text
        else:
            raise ValueError("No readable text")
        if not text.strip():
            raise ValueError("Empty page")
        return text


WORD = re.compile(r"\w+")


def words(text):
    """Words only: markdown, punctuation and spacing never decide a match."""
    return " ".join(WORD.findall(text))


def tidy_quote(quote):
    """Models sometimes return line breaks as a literal backslash-n; restore them."""
    return re.sub(r"\\[nrt]", "\n", quote).strip()


def contains(text, quote):
    """The quote's words appear in the text in the same order, with nothing in between.
    Tolerates "**Yes**" against "Yes", "# SS07" against "#SS07" and line breaks; a changed,
    added or missing word (a paraphrase) still fails."""
    needle = words(quote)
    return bool(needle) and f" {needle} " in f" {words(text)} "


ABBREVIATION = re.compile(r"(?:[A-Z][a-z]{0,3}|[a-z]\.[a-z]|No|no|vs|approx|etc)\.$")


def clauses(text):
    """Split at ";", "—" and sentence ends, not at "Dec." or "p.m." inside a sentence."""
    parts, current = [], []
    for word in text.split():
        current.append(word)
        end = word.endswith((";", "—")) or (word.endswith((".", "!", "?"))
                                              and not ABBREVIATION.search(word))
        if end:
            parts.append(" ".join(current))
            current = []
    if current:
        parts.append(" ".join(current))
    return parts


def fit(text, limit):
    """Keep whole clauses while they fit in limit words. None when even the first
    clause is too long. Never rewrites or cuts inside a clause."""
    text = " ".join(str(text).split())
    if len(text.split()) <= limit:
        return text
    kept = ""
    for clause in clauses(text):
        trial = f"{kept} {clause}".strip()
        if len(trial.split()) > limit:
            break
        kept = trial
    return kept.rstrip(";—, ").strip() or None


MONTHS = {m: i for i, m in enumerate(
    "jan feb mar apr may jun jul aug sep oct nov dec".split(), 1)}
DATE = re.compile(r"\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})\b"
                  r"(?:,?\s+(20\d\d))?")


def dates(text, today=None):
    """Month-and-day dates the text mentions, up to today (future dates are schedules)."""
    today = today or date.today()
    found = set()
    for month, day, year in DATE.findall(text):
        try:
            when = date(int(year or today.year), MONTHS[month.lower()], int(day))
        except ValueError:
            continue
        if when <= today:
            found.add(when)
    return found


def short(when):
    return f"{when:%b} {when.day}"


def crosscheck(tavily_text, direct_text, quote, cached=False, today=None, why="pdf"):
    """Compare Tavily's copy with the page itself. "stale" means Tavily's copy is older.

    direct_text is None for a PDF (why="pdf") or a page we could not open (why="failed")."""
    if direct_text is None:
        how = "Tavily’s stored copy" if cached else "Tavily’s copy"
        found = "It has the earlier quote." if contains(tavily_text, quote) else "It no longer has the earlier quote."
        if why == "pdf":
            note = f"We read {how} of the PDF. {found} We can’t read the PDF ourselves to compare."
        else:
            note = f"We read {how}. {found} The page itself didn’t open, so we couldn’t compare."
        return {"same": False, "stale": False, "note": note}
    extracted, page = contains(tavily_text, quote), contains(direct_text, quote)
    ours, theirs = dates(direct_text, today), dates(tavily_text, today)
    # Only dated copies can be compared: Tavily's copy must carry a date of its own.
    newer = max(ours, default=None)
    stale = bool(newer and theirs and newer > max(theirs))
    if stale:
        stats.count("caught")
        note = (f"Tavily returned an older copy of this page: its newest date is "
                f"{short(max(theirs))}, the page itself shows {short(newer)}. We read the page itself.")
    elif extracted and page:
        note = "Tavily’s copy and the page agree on the earlier quote."
    elif page:
        note = "Tavily’s copy is missing the earlier quote. The page itself still has it. We read the page itself."
    elif extracted:
        note = "The page itself no longer has the earlier quote, though Tavily’s copy does. We read the page itself."
    else:
        note = "Neither copy still has the earlier quote. We read the page itself."
    return {"same": extracted == page and not stale, "stale": stale, "note": note}
