"""Parse Wikipedia {{IPAc-en}} templates and convert them to US / UK IPA.

Wikipedia transcribes English diaphonemically: one notation that covers both
rhotic (US) and non-rhotic (UK) accents, e.g. "ər" = US ɚ / UK ə and
"ɒ" = US ɑː / UK ɒ. We expand it into the espeak-style symbols the scorer uses.
"""

from __future__ import annotations

import re

STRESS = {"ˈ": "ˈ", "'": "ˈ", "ˌ": "ˌ", ",": "ˌ"}
SPACE = {"_", " "}
SKIP = {".", "‿"}

# diaphoneme -> (US, UK)
DIA: dict[str, tuple[str, str]] = {
    # r-coloured / centring vowels
    "ɑːr": ("ɑːɹ", "ɑː"), "ɔːr": ("ɔːɹ", "ɔː"), "ɔər": ("ɔːɹ", "ɔː"), "ɪər": ("ɪɹ", "ɪə"),
    "ɛər": ("ɛɹ", "eə"), "ɛr": ("ɛɹ", "ɛɹ"), "ʊər": ("ʊɹ", "ʊə"), "jʊər": ("jʊɹ", "jʊə"),
    "aɪər": ("aɪɚ", "aɪə"), "aʊər": ("aʊɚ", "aʊə"), "ɜːr": ("ɜː", "ɜː"), "əːr": ("ɜː", "ɜː"),
    "ər": ("ɚ", "ə"), "ɒr": ("ɔːɹ", "ɒɹ"), "ær": ("æɹ", "æɹ"), "ɪr": ("ɪɹ", "ɪɹ"),
    "ʊr": ("ʊɹ", "ʊɹ"), "ʌr": ("ɜː", "ʌɹ"),
    # vowels that differ by accent
    "ɒ": ("ɑː", "ɒ"), "oʊ": ("oʊ", "əʊ"), "ɑː": ("ɑː", "ɑː"), "ɔː": ("ɔː", "ɔː"),
    # plain vowels
    "æ": ("æ", "æ"), "aɪ": ("aɪ", "aɪ"), "aʊ": ("aʊ", "aʊ"), "ɛ": ("ɛ", "ɛ"), "eɪ": ("eɪ", "eɪ"),
    "ɪ": ("ɪ", "ɪ"), "i": ("i", "i"), "iː": ("iː", "iː"), "ɔɪ": ("ɔɪ", "ɔɪ"), "ʊ": ("ʊ", "ʊ"),
    "u": ("u", "u"), "uː": ("uː", "uː"), "juː": ("juː", "juː"), "ʌ": ("ʌ", "ʌ"), "ə": ("ə", "ə"),
    "ɜː": ("ɜː", "ɜː"), "ᵻ": ("ᵻ", "ɪ"), "ɨ": ("ᵻ", "ɪ"), "ʉ": ("uː", "uː"), "ɵ": ("oʊ", "əʊ"),
    "ən": ("ən", "ən"), "əl": ("əl", "əl"), "əm": ("əm", "əm"), "ɒ̃": ("ɑ̃", "ɒ̃"), "æ̃": ("æ", "æ"),
    "ɑ̃ː": ("ɑ̃", "ɑ̃"), "ɑ̃": ("ɑ̃", "ɑ̃"), "ɜ̃ː": ("ɜː", "ɜː"), "eː": ("eː", "eː"), "oː": ("oː", "oː"),
    "y": ("uː", "uː"), "ø": ("ɜː", "ɜː"), "ɔ": ("ɔ", "ɔ"), "o": ("oʊ", "əʊ"), "e": ("eɪ", "eɪ"),
    "a": ("ɑː", "a"), "ɑ": ("ɑː", "ɑː"),
    # consonants
    "b": ("b", "b"), "d": ("d", "d"), "dʒ": ("dʒ", "dʒ"), "ð": ("ð", "ð"), "f": ("f", "f"),
    "ɡ": ("ɡ", "ɡ"), "g": ("ɡ", "ɡ"), "h": ("h", "h"), "hw": ("w", "w"), "j": ("j", "j"),
    "k": ("k", "k"), "l": ("l", "l"), "m": ("m", "m"), "n": ("n", "n"), "ŋ": ("ŋ", "ŋ"),
    "p": ("p", "p"), "r": ("ɹ", "ɹ"), "s": ("s", "s"), "ʃ": ("ʃ", "ʃ"), "t": ("t", "t"),
    "tʃ": ("tʃ", "tʃ"), "θ": ("θ", "θ"), "v": ("v", "v"), "w": ("w", "w"), "x": ("x", "x"),
    "z": ("z", "z"), "ʒ": ("ʒ", "ʒ"), "ʔ": ("ʔ", "ʔ"), "ɬ": ("ɬ", "ɬ"), "ts": ("ts", "ts"),
    "dz": ("dz", "dz"), "ç": ("ç", "ç"), "ɲ": ("n", "n"), "ɾ": ("ɾ", "t"),
}

VOWEL_START = set("aeiouæɑɒɔəɚɛɜɐɪʊʌᵻɨʉɵy")

TEMPLATE_RE = re.compile(r"\{\{\s*IPAc-en\s*\|([^{}]*)\}\}")
LABELS_UK = {"UK", "RP", "British", "England"}
LABELS_US = {"US", "GA", "American"}


class Unparsable(ValueError):
    pass


def templates(wikitext: str) -> list[str]:
    return TEMPLATE_RE.findall(wikitext)


def parse(args: str) -> dict | None:
    """Parse one IPAc-en argument string -> {"segments": [...], "label": ...}."""
    segs: list[str] = []
    label = None
    for raw in args.split("|"):
        a = raw.strip()
        if not a or "=" in a:
            continue  # named params (audio=, lang=, pron=…)
        if a in STRESS or a in SPACE or a in SKIP:
            segs.append(STRESS.get(a, "_" if a in SPACE else a))
            continue
        if a == "-" or a.startswith("-") or a.endswith("-"):
            return None  # partial pronunciation ("-shire"); not a whole word
        if a.startswith("(") and a.endswith(")"):
            continue  # optional sound: drop
        if a in DIA:
            segs.append(a)
            continue
        if re.fullmatch(r"[A-Za-z ]+", a):
            if not segs:
                label = a  # leading label like "US", "UK", "lang", "local"
                continue
            return None
        raise Unparsable(a)
    if not any(s in DIA for s in segs):
        return None
    return {"segments": segs, "label": label}


def to_accent(segments: list[str], accent: str) -> list[str]:
    """Convert diaphonemic segments -> list of IPA words (stress marks kept)."""
    idx = 0 if accent == "us" else 1
    words: list[str] = []
    cur = ""
    for i, s in enumerate(segments):
        if s == "_":
            if cur:
                words.append(cur)
            cur = ""
            continue
        if s in ("ˈ", "ˌ"):
            cur += s
            continue
        if s in SKIP:
            continue
        sym = DIA[s][idx]
        if s == "r" and accent == "uk":
            nxt = next((x for x in segments[i + 1 :] if x not in ("ˈ", "ˌ", ".")), None)
            if nxt is None or nxt == "_" or not (nxt[0] in VOWEL_START or nxt in ("j", "w")):
                continue  # non-rhotic UK: drop r before a consonant / pause
        if accent == "uk" and s.endswith("r") and s != "r" and "ɹ" not in sym:
            nxt = next((x for x in segments[i + 1 :] if x not in ("ˈ", "ˌ", ".")), None)
            if nxt and nxt != "_" and nxt[0] in VOWEL_START:
                sym += "ɹ"  # UK linking r: "ər" before a vowel keeps its r
        cur += sym
    if cur:
        words.append(cur)
    return words


def best_template(wikitext: str) -> dict | None:
    """First parsable IPAc-en template in the lead section."""
    for args in templates(wikitext):
        try:
            p = parse(args)
        except Unparsable:
            continue
        if p and (p["label"] is None or p["label"] not in LABELS_UK | {"local", "Irish", "Scottish"}):
            return p
    return None


AUDIO_RE = re.compile(r"\{\{\s*IPAc-en\s*\|[^{}]*?audio\s*=\s*([^|{}]+?)\s*[|}]")


def audio_file(wikitext: str) -> str | None:
    m = AUDIO_RE.search(wikitext)
    return m.group(1).strip() if m else None
