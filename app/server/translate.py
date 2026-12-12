import asyncio
import json
import re
from contextlib import suppress

from fastapi import APIRouter, HTTPException, Request

from . import cases, claude, config, stats

router = APIRouter()
LANGUAGES = {
    "es": ("Español", "Spanish"), "zh-Hans": ("简体中文", "Simplified Chinese"),
    "zh-Hant": ("繁體中文", "Traditional Chinese"), "vi": ("Tiếng Việt", "Vietnamese"),
    "ko": ("한국어", "Korean"), "tl": ("Tagalog", "Tagalog"), "so": ("Soomaali", "Somali"),
    "am": ("አማርኛ", "Amharic"), "ru": ("Русский", "Russian"), "uk": ("Українська", "Ukrainian"),
    "ja": ("日本語", "Japanese"), "ar": ("العربية", "Arabic"), "fr": ("Français", "French"),
    "hi": ("हिन्दी", "Hindi"), "pa": ("ਪੰਜਾਬੀ", "Punjabi (Gurmukhi)"),
}
FIXED = {"tel", "owner", "dial", "id", "url", "source", "href", "kind", "type", "to"}
INTERFACE_LABELS = {
    "callNow": "Call now",
    "writeAnswer": "Write the answer",
    "whatToSay": "What to say on the phone",
    "readScript": "Read the script",
    "printScript": "Print the script",
    "min": "min",
    "fictional": "The travelers are fictional.",
    "noOne": "No one",
    "machine": "Translated by Claude. Official wording stays in English. "
               "No native speaker has reviewed this translation.",
}
QUOTES = re.compile(r'“([^”]+)”|"([^"]+)"|‘([^’]+)’')
PHONE = re.compile(r"\+?\d[\d(). -]{7,}\d")
# Han, hiragana and katakana immediately before one of the five ASCII marks.
CJK_MARK = (r"(?<=[々〇ぁ-ゖゝ-ゟァ-ヺー-ヿ\u3400-\u4dbf\u4e00-\u9fff"
            r"\uf900-\ufaff\U00020000-\U0002a6df])([,?!:;])")
FULL_WIDTH = str.maketrans(",?!:;", "，？！：；")


HAN = "々〇ぁ-ゖゝ-ゟァ-ヺー-ヿ\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff"
CJK_LATIN = re.compile(rf"(?<=[{HAN}])(?=[A-Za-z0-9])|(?<=[A-Za-z0-9%])(?=[{HAN}])")


def cjk_spacing(text, protected=()):
    # One space where Chinese or Japanese text meets Latin letters or digits, as careful typesetting does.
    # Protected spans (names, quotes, phone numbers) are matched whole, so nothing inside them changes.
    spans = sorted(filter(None, protected), key=len, reverse=True)
    pattern = "|".join([CJK_LATIN.pattern, *map(re.escape, spans)])
    return re.sub(pattern, lambda m: m[0] or " ", text)


def cjk_punctuation(text, protected):
    # Match protected spans first, even when a name or quote mixes scripts.
    pattern = "|".join([*map(re.escape, sorted(protected, key=len, reverse=True)), CJK_MARK])
    return re.sub(pattern, lambda m: m[1].translate(FULL_WIDTH) if m[1] else m[0], text)


def direction(code):
    return "rtl" if code == "ar" else "ltr"


def nonblank(value):
    return isinstance(value, str) and bool(value.strip())


@router.get("/api/languages")
def languages():
    return [{"code": code, "name": name, "english": english, "dir": direction(code)}
            for code, (name, english) in LANGUAGES.items()]


def strings(obj, key=""):
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from strings(v, k)
    elif isinstance(obj, list):
        for v in obj:
            yield from strings(v, key)
    elif isinstance(obj, str) and key not in FIXED and obj.strip():
        yield obj


def restore(obj, translations, key=""):
    if isinstance(obj, dict):
        return {k: restore(v, translations, k) for k, v in obj.items()}
    if isinstance(obj, list):
        return [restore(v, translations, key) for v in obj]
    if isinstance(obj, str) and key not in FIXED and obj.strip():
        return translations[obj]
    return obj


def second_help(case):
    """Match the handout's second contact, using its full before[] title when available."""
    def number(tel):
        return re.sub(r"^1(?=\d{10}$)", "", re.sub(r"\D", "", tel or ""))

    script = case["script"]
    primary = number((case["card"].get("help") or {}).get("tel") or script.get("tel"))
    contacts = {number(item["tel"]): item["title"] for item in case.get("before", [])
                if item.get("tel") and item.get("title")}
    other = number(script.get("tel"))
    if other and other != primary:
        return contacts.get(other) or script.get("to")
    return next((title for tel, title in contacts.items() if tel != primary), None)


async def translate_case(case, lang):
    original = {"card": case["card"], "script": case["script"]}
    help2 = second_help(case)
    if help2:
        original["help2"] = help2
    # Contact titles begin with an instruction. Protect the named service, but translate days.
    contact = re.sub(r"^(?:Call|For|Text|Contact) ", "", help2 or "")
    names = [name for name in re.findall(r"\b[A-Z][\w-]*(?: [A-Z][\w-]*)*", contact)
             if name not in {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"}]
    labels = {key: owner["label"] for key, owner in case.get("owners", {}).items()}
    labels.update(INTERFACE_LABELS)
    texts = list(dict.fromkeys([*strings(original), *labels.values()]))
    places = [case["place"]["label"], case.get("origin", {}).get("station", "")]
    result = await claude.report(
        config.SONNET, "translate_trip",
        {"texts": {"type": "array", "items": {"type": "string"},
                   "minItems": len(texts), "maxItems": len(texts)}},
        """Translate each text into the target language, in order, one output per input.
        The texts are a phone card and a phone script for the trip in "context", read by
        an older or disabled traveller and their family. Translate the meaning in that
        context, not word for word: pick the sense that fits the trip (a pick-up arranged
        with staff is a person coming back for you, not a car; a depot is the station
        building). Use warm, plain spoken language with correct grammar. Use the target
        language's punctuation and spacing. Use full-width ，。？！ in Chinese and Japanese.
        Chinese characters may touch Latin words without a space. Use the Arabic comma ،
        and question mark ؟ in Arabic. In French, put a narrow nonbreaking space before
        ? and !. Keep all phone numbers and names of places, stations and organisations
        exactly as written. On the extra help line, keep contact_names in full.
        "min" is the short unit for minutes in a range like "2–25 min".
        "Read the script" is a button that reads the phone script aloud, and "Print the script"
        prints it: translate them as short button labels with that meaning.
        Translate generic labels like "Stadium staff" in full. The
        label "No one" names who is responsible for a stretch of the trip: nobody is, so
        translate it as "nobody is responsible" in two or three words. For a
        named organisation, translate the role only. For example, in Simplified Chinese
        "Sound Transit staff" becomes "Sound Transit 工作人员". Keep quoted official wording
        in English and put its translation immediately after it.
        Add no facts and leave none out.""",
        {"language": LANGUAGES[lang][1], "place_names": places, "contact_names": names, "texts": texts,
         "context": {"trip": case.get("title", ""), "summary": case.get("summary", ""),
                     "traveller": case.get("persona", {}).get("line", "")}}, 5000)
    mapping = dict(zip(texts, result["texts"], strict=True))
    for english, translated in mapping.items():
        fixed = PHONE.findall(english) + [p for p in places if p and p in english]
        if english == help2:
            fixed.extend(names)
        fixed += [next(filter(None, pair)) for pair in QUOTES.findall(english)]
        if not nonblank(translated):
            raise ValueError("Missing translation")
        if lang in {"zh-Hans", "zh-Hant", "ja"}:
            translated = cjk_spacing(cjk_punctuation(translated, fixed), fixed)
        if any(p not in translated for p in fixed):
            raise ValueError("Missing protected wording")
        mapping[english] = translated
    return {"lang": lang, "dir": direction(lang), "machine": True,
            "labels": {key: mapping[text] for key, text in labels.items()},
            **restore(original, mapping)}


@router.get("/api/cases/{id}/translate")
async def translate(id: str, lang: str, request: Request):
    case = cases.get_case(id)
    if lang not in LANGUAGES:
        raise HTTPException(400, "That language is unavailable.")
    path = config.CASES / id / "i18n" / f"{lang}.json"
    lock = request.app.state.translation_locks.setdefault((id, lang), asyncio.Lock())
    async with lock:
        try:
            if path.stat().st_mtime_ns >= (config.CASES / id / "case.json").stat().st_mtime_ns:
                saved = json.loads(path.read_text())
                labels = saved["labels"]
                required = INTERFACE_LABELS.keys() | case.get("owners", {}).keys()
                if (isinstance(labels, dict) and saved["lang"] == lang and saved["machine"]
                        and "card" in saved and "script" in saved
                        and all(nonblank(labels.get(k)) for k in required)
                        and (nonblank(saved.get("help2")) if second_help(case) else "help2" not in saved)):
                    return saved
        except (OSError, ValueError, KeyError, TypeError):
            pass
        if not config.keys()["claude"]:
            raise HTTPException(503, "There’s no saved translation for this language yet.")
        try:
            result = await translate_case(case, lang)
        except Exception:
            raise HTTPException(502, "We couldn’t translate this trip.") from None
        stats.count("translations")
        with suppress(OSError):
            config.save_json(path, result)
        return result
