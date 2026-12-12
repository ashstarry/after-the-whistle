"""Visible text for free-text trips. Keep link labels, never link destinations."""
import re
from html import unescape

PHONE = re.compile(r"(?<!\w)(?:\+?1[ .\-]?)?\(?\d{3}\)?[ .\-]?\d{3}[ .\-]?\d{4}\b")
LINK = re.compile(r"(!?)\[([^\]\n]*)\]\((?:[^()\n]|\([^()\n]*\))*\)")
NAV = re.compile(r"\b(?:skip to (?:main )?(?:content|navigation)|back to top|(?:open|close|main) menu|"
                 r"toggle navigation|privacy policy|cookie settings|all rights reserved)\b|"
                 r"^home\s*(?:/|›|»|>)|^(?:home|menu|search|sign in|subscribe|next|previous|"
                 r"read more|learn more|share|follow us|navigation)$", re.I)
OMITTED = "__omitted__"
PLACEHOLDER = re.compile(r"^a phone number this page gives\W*$", re.I)
US = {"towards": "toward", "traveller": "traveler", "travellers": "travelers", "travelling": "traveling",
      "travelled": "traveled", "kerb": "curb", "kerbs": "curbs", "metre": "meter", "metres": "meters",
      "colour": "color", "colours": "colors", "favourite": "favorite", "organisation": "organization",
      "organisations": "organizations", "centre": "center", "centres": "centers"}
SPELLING = re.compile(r"\b(?:" + "|".join(US) + r")\b", re.I)


def _american(match):
    word = match[0]
    replacement = US[word.lower()]
    return replacement.capitalize() if word[0].isupper() else replacement


def line_text(raw):
    """One line at a time so a table or menu can't swallow adjacent prose."""
    line = unescape(raw).strip()
    line = re.sub(r"\\([\\`*_{}\[\]()#+.!|>~-])", r"\1", line)
    if "|" in line or re.search(r"\s[›»>]\s|(?:\b[YN]\s+){4}|\t.*\t", line):
        return ""
    # Menus made entirely of links, unlike a row of email and phone labels.
    if (line.count("](") > 1 and not re.search(r"\w", LINK.sub("", line))
            and not re.search(r"mailto:|tel:", line, re.I)):
        return ""
    line = LINK.sub(lambda match: "" if match[1] else match[2], line)
    line = re.sub(r"<[^>]+>|https?://\S+|www\.\S+", " ", line, flags=re.I)
    line = re.sub(r"^(?:[-+>]\s+)+|\*+|`+|~~|(?<!\w)_+|_+(?!\w)|#+", "", line)
    line = " ".join(line.split()).strip(" ,;")
    if (not re.search(r"[^\W_]", line) or NAV.search(line) or PLACEHOLDER.match(line)
            or re.search(r"[\[\]]|\b(?:mailto|tel):\S", line, re.I)):
        return ""
    return re.sub(r"\b(\d{3})\.(\d{3})\.(\d{4})\b", r"\1-\2-\3", line)


def typography(text):
    """Use opening marks after whitespace or an opening delimiter and right marks elsewhere."""
    text = re.sub(r"""(^|[\s(\[“‘—])(["'])(?=\S)""",
                  lambda m: m[1] + ("“" if m[2] == '"' else "‘"), text)
    return text.replace('"', "”").replace("'", "’")


def plain(text, *, quote=False):
    """Keep spelling and punctuation in verified quotes, and never join across a rejected line."""
    lines = [line_text(raw) for raw in str(text or "").splitlines() if raw.strip()]
    if quote and not all(lines):
        return ""
    visible = " ".join(filter(None, lines))
    return visible if quote else typography(SPELLING.sub(_american, visible))


def page_text(text):
    # Keep a word boundary that can't disappear in sources.words() across removed rows.
    return "\n".join(line_text(raw) or OMITTED for raw in text.splitlines() if raw.strip())


def page_title(text, publisher):
    title = " · ".join(filter(None, (plain(part) for part in (text or "").split("|"))))
    return title[:140] or publisher
