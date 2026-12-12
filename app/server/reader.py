import math
import re
from bisect import bisect_left, bisect_right

from . import claude, config, replan, sources, stats

FINDING_WORDS = 14
READ_TOKENS = 6000  # adaptive thinking counts against this; a timetable needs room
FIELDS = {
    "finding": {"type": "string",
                "description": f"At most {FINDING_WORDS} words: the page's answer to the check, "
                               "in the style of the previous finding."},
    "quote": {"type": "string", "description": "One passage copied word for word from the page."},
    "flag": {"type": "string", "enum": ["ok", "clash", "alert"]},
    "changed": {"type": "boolean",
                "description": "True only if a fact in the previous finding is no longer true on the page."},
    "note": {"type": "string", "description": "Optional, one short sentence for the team."},
}
PROMPT = f"""You re-check one official page for a traveller who planned a trip on an earlier
reading of it. The "check" says what to look for on this page. Answer the check only, not
the traveller's wider question.

finding: at most {FINDING_WORDS} words, one plain line in the same register as
previous.finding (for example "Elevator 1 out since Fri 6:59 pm" or "Every 30 minutes until
11:22 pm"). No preamble, no "The page says", no semicolon lists. If the check asks several
things, give the one fact that matters most and leave the rest to the quote. If the page
does not answer the check, say "Page no longer says" plus the missing fact.

quote: copy one contiguous passage from the page, word for word, without quotation marks.
Never paraphrase or join passages. Prefer the passage that answers the check; if
previous.quote is still on the page and still answers it, copy it again.

changed: compare facts, not wording. false when the page still supports previous.finding,
even if you would phrase it differently or the page adds detail. previous_quote_on_page
tells you whether previous.quote is still on the page word for word; if it is, the facts
it holds have not changed, so keep previous.finding's facts unless other text on the
page now contradicts them (do not re-read a table differently). true only when a fact in
previous.finding is now different, gone, or contradicted (a new time, a lift back in
service, a notice removed). A missing notice is not proof an outage is over: say the
notice is gone, do not say the lift works.

flag: alert for a service warning or outage, clash when the page contradicts itself or
another official page, otherwise ok. Keep previous.flag unless the facts changed."""


STOP = set("""the and with from this that for what are does how can its still say says
which when where who will there their they them our you your into about also any has have
was were been being after before than then just only into onto over under page show shows
listing entry""".split())


def stem(word):
    word = word.lower()
    return word[:-1] if len(word) > 3 and word.endswith("s") and not word.endswith("ss") else word


def terms(text):
    return {stem(w) for w in sources.WORD.findall(text)
            if (len(w) > 2 or w.isdigit()) and w.lower() not in STOP}


def spans(text, quote):
    """Character spans in text where quote occurs, by the same rule as sources.contains."""
    tokens = list(sources.WORD.finditer(text))
    needle = [m.group() for m in sources.WORD.finditer(quote)]
    if not needle:
        return []
    words = [m.group() for m in tokens]
    first, n = needle[0], len(needle)
    return [(tokens[i].start(), tokens[i + n - 1].end()) for i, w in enumerate(words[:len(words) - n + 1])
            if w == first and words[i:i + n] == needle]


def excerpt(text, keywords, limit=8000, anchors=()):
    """The part of the page a reader needs, not its first N characters.

    keywords is a string or [(string, weight)]. Each term is weighted by how rare it is
    on this page, so "Sunday" outweighs "station". When a passage in anchors (the
    previous quote) is still on the page, the main window ends just after it; a second
    window covers the span with the most keyword weight. Otherwise one keyword window.
    Windows start and end on line breaks and are joined with "[…]"."""
    if len(text) <= limit:
        return text
    if isinstance(keywords, str):
        keywords = [(keywords, 1.0)]
    chunk = 400
    chunks = max(1, math.ceil(len(text) / chunk))
    weights, where = {}, {}
    for match in sources.WORD.finditer(text):
        word = stem(match.group())
        where.setdefault(word, []).append(match.start())
    for phrase, weight in keywords:
        for term in terms(phrase):
            if term in where:
                df = len({p // chunk for p in where[term]})
                weights[term] = max(weights.get(term, 0), weight * math.log(1 + chunks / df))
    found = [s for a in anchors if a for s in spans(text, a)]
    bonus = sum(weights.values()) or 1.0  # the previous quote outweighs any keyword mix

    def score(start, size, anchored=True, repeats=True):
        end, total = start + size, 0.0
        for term, weight in weights.items():
            hits = bisect_left(where[term], end) - bisect_left(where[term], start)
            if hits:
                total += weight * (1 + 0.25 * min(hits - 1, 2) * repeats)
        if anchored and any(start <= a and b <= end for a, b in found):
            total += bonus
        return total

    def window(size, centre=None):
        if centre is None:
            step = max(1, size // 8)
            starts = range(0, max(1, len(text) - size + step), step)
            start = max(starts, key=lambda s: (score(s, size, False), -s))
            # Centre the window on the matches it holds.
            inside = sorted(p for term in weights for p in where[term][
                bisect_left(where[term], start):bisect_right(where[term], start + size)])
            if inside:
                centre = (min(inside) + max(inside)) // 2
            else:
                centre = start + size // 2
        start = min(max(0, centre - size // 2), max(0, len(text) - size))
        end = min(len(text), start + size)
        # Snap to line breaks so a label and its value are never cut apart.
        cut = text.rfind("\n", max(0, start - 200), start + 1)
        start = cut + 1 if cut >= 0 and start > 0 else start
        cut = text.find("\n", max(start, end - 200), end)
        end = cut if cut > 0 and end < len(text) else end
        return start, end

    if found:
        # The previous quote may occur more than once (a timetable row on Saturdays and on
        # Sundays). Keep the occurrence whose lead-in, where headings sit, best matches
        # the check, and show mostly what comes before it.
        size, lead = round(limit * .7), round(limit * .6)
        a, b = max(found, key=lambda s: (score(max(0, s[0] - lead), s[0] - max(0, s[0] - lead),
                                               False, False), s[0]))
        parts = [window(size, b - lead + size // 2), window(limit - size)]
    else:
        parts = [window(limit)]
    parts.sort()
    merged = []
    for start, end in parts:
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(end, merged[-1][1]))
        else:
            merged.append((start, end))
    pieces = [text[s:e].strip() for s, e in merged]
    return ("[…]\n" if merged[0][0] > 0 else "") + "\n[…]\n".join(pieces) + (
        "\n[…]" if merged[-1][1] < len(text) else "")


def archived(source):
    return {**{k: source[k] for k in ("id", "finding", "quote", "flag", "read")},
            **({"quote2": source["quote2"]} if "quote2" in source else {}),
            "changed": False, "archived": True}


def clean(finding):
    """One short line: drop wrapping quotes and a trailing full stop."""
    finding = " ".join(finding.split()).strip("\"“” ")
    return finding[:-1] if finding.endswith(".") and finding.count(".") == 1 else finding


async def read_page(question, source, text):
    previous = {key: source[key] for key in ("finding", "quote", "flag")}
    check = source["expect"]
    # A standing disclaimer is not evidence about today's elevator. Prioritize
    # the device's notice even when the general disclaimer is still present.
    airport = source["id"] == replan.SOURCE["airport"]
    notice = replan.SOUTH.search(text.replace("**", "")) if airport else None
    if airport and not replan.SOUTH.search(previous["quote"]):
        previous["quote"] = ""
    anchor = notice.group() if notice else previous["quote"]
    page = excerpt(text, [(check, 2.0), (previous["quote"], 1.0), (previous["finding"], 1.0),
                          (question, 0.5)], anchors=[anchor])
    data = {"check": check, "previous": previous,
            "previous_quote_on_page": sources.contains(text, previous["quote"]),
            "traveller_question": question, "page": page}
    for attempt in range(2):
        result = await claude.report(config.SONNET, "report_finding", FIELDS, PROMPT, data,
                                     READ_TOKENS, effort="low")
        finding = result["finding"]
        if isinstance(finding, str):
            # "A; B; C" over the limit keeps "A" (and B if it fits): whole clauses only.
            finding = sources.fit(finding, FINDING_WORDS + 4 * attempt)
        if isinstance(result["quote"], str):
            result["quote"] = sources.tidy_quote(result["quote"])
        matches = isinstance(result["quote"], str) and sources.contains(text, result["quote"])
        stats.quote(matches)
        if (matches and result["flag"] in FIELDS["flag"]["enum"]
                and isinstance(result["changed"], bool)
                and isinstance(finding, str) and finding.strip()):
            if result["changed"] and data["previous_quote_on_page"]:
                # The earlier quote is still on today's page word for word, so its facts
                # stand. A claimed change here is a misreading (seen with timetable PDFs
                # whose columns Tavily flattens): confirm the earlier reading instead.
                return {"id": source["id"], "read": config.now(), "finding": previous["finding"],
                        "quote": previous["quote"], "flag": previous["flag"], "changed": False}
            return {"id": source["id"], "read": config.now(), "finding": clean(finding),
                    **{k: result[k] for k in ("quote", "flag", "changed")}}
        data["correction"] = ("That report failed verification. The quote must be copied word for "
                              f"word from page, and the finding must be at most {FINDING_WORDS} words.")
    return archived(source)
