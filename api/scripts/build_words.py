"""Build web/data/words.json from data/seeds.csv.

For each seed word: IPA (US + UK) via espeak-ng (reading `say_as` if given, or
using a curated IPA override), syllables with stress, a friendly respelling
("KEEN-wah"), and related words for internal linking.

Usage:  uv run python scripts/build_words.py
"""

from __future__ import annotations

import csv
import json
import re
import sys
import unicodedata
from pathlib import Path

from sayright_api.g2p import to_ipa
from sayright_api.phonemes import DEFAULT_INVENTORY, is_vowel, tokenize

ROOT = Path(__file__).resolve().parents[2]
SEEDS = ROOT / "data" / "seeds.csv"
WIKI = ROOT / "data" / "wiki_words.jsonl"
OVERRIDES = ROOT / "data" / "wiki_overrides.json"
OUT = ROOT / "web" / "data" / "words.json"

CATEGORIES = {
    "brands": "Brand names",
    "names": "People's names",
    "places": "Places",
    "food": "Food & drink",
    "medical": "Medical terms",
    "tricky": "Tricky English words",
}

ONSETS = {
    "pɹ", "bɹ", "tɹ", "dɹ", "kɹ", "ɡɹ", "fɹ", "θɹ", "ʃɹ", "pl", "bl", "kl", "ɡl", "fl", "sl",
    "st", "sp", "sk", "sm", "sn", "sw", "kw", "tw", "dw", "pj", "bj", "kj", "fj", "mj", "hj",
    "nj", "vj", "stɹ", "spɹ", "skɹ", "skw", "spl", "skj", "spj",
}

RESPELL = {
    "θ": "th", "ð": "th", "ʃ": "sh", "ʒ": "zh", "tʃ": "ch", "dʒ": "j", "ŋ": "ng", "j": "y",
    "ɹ": "r", "r": "r", "ɾ": "t", "ʔ": "t", "ɡ": "g", "g": "g", "x": "kh", "n̩": "n", "l̩": "l",
    "i": "ee", "iː": "ee", "ɪ": "i", "ᵻ": "i", "e": "e", "eɪ": "ay", "ɛ": "e", "æ": "a",
    "a": "a", "ɑ": "ah", "ɑː": "ah", "ɒ": "o", "ɔ": "aw", "ɔː": "aw", "o": "oh", "oː": "oh",
    "oʊ": "oh", "əʊ": "oh", "ʊ": "oo", "u": "oo", "uː": "oo", "ʌ": "uh", "ə": "uh", "ɐ": "uh",
    "ɚ": "er", "ɜ": "ur", "ɜː": "ur", "aɪ": "y", "aʊ": "ow", "ɔɪ": "oy", "ɪə": "eer",
    "ɑ̃": "ahn", "ɒ̃": "on", "eə": "air", "ʊə": "oor", "aɪə": "ire", "aʊə": "our",
}


def ipa_from_say_as(say_as: str, accent: str) -> str:
    """Turn a curated respelling like 'ahn-teh-toh-KOON-um-poh' into one IPA word.

    Each hyphen part is read by espeak, its own stress is dropped, and primary
    stress goes on the CAPITALISED part. 'uh' parts become a schwa. Spaces
    separate real words (each may carry its own CAPS part).
    """
    words = []
    for word in say_as.split():
        out = ""
        for part in word.split("-"):
            if part.lower() == "uh":
                ipa = "ə"
            else:
                ipa = to_ipa(part.lower(), accent).replace("ˈ", "").replace("ˌ", "").replace(" ", "")
            if part.isupper():
                ipa = _stress_first_vowel(ipa)
            elif len(word.split("-")) > 1:
                # unstressed syllables reduce: 'shuh' -> ʃə, 'ter' -> tɚ (US) / tə (UK)
                ipa = ipa.replace("ʌ", "ə").replace("ɜː", "ɚ" if accent == "us" else "ə")
            out += ipa
        words.append(out)
    return " ".join(words)


def _stress_first_vowel(ipa: str) -> str:
    toks = tokenize(ipa, DEFAULT_INVENTORY)
    out, done = "", False
    for t in toks:
        if not done and is_vowel(t):
            out += "ˈ"
            done = True
        out += t
    return out


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def stressed_tokens(ipa: str) -> list[list[tuple[str, int]]]:
    """Split IPA into words of (phoneme, stress) where stress is 0/1/2 on vowels."""
    words = []
    for w in ipa.split():
        out: list[tuple[str, int]] = []
        pending = 0
        for chunk in re.split(r"([ˈˌ])", w):
            if chunk == "ˈ":
                pending = 1
            elif chunk == "ˌ":
                pending = 2
            elif chunk:
                for ph in tokenize(chunk, DEFAULT_INVENTORY):
                    if pending and is_vowel(ph):
                        out.append((ph, pending))
                        pending = 0
                    else:
                        out.append((ph, 0))
        if out:
            words.append(out)
    return words


def syllabify(word: list[tuple[str, int]]) -> list[tuple[list[str], int]]:
    vowels = [i for i, (p, _) in enumerate(word) if is_vowel(p)]
    if not vowels:
        return [([p for p, _ in word], 0)]
    cuts = [0]
    for a, b in zip(vowels, vowels[1:]):
        cluster = [p for p, _ in word[a + 1 : b]]
        k = len(cluster)
        onset = 0
        if k == 1:
            onset = 1
        elif k > 1:
            onset = 1
            for size in (3, 2):
                if size <= k and "".join(cluster[-size:]) in ONSETS:
                    onset = size
                    break
        cuts.append(b - onset)
    cuts.append(len(word))
    sylls = []
    for s, e in zip(cuts, cuts[1:]):
        part = word[s:e]
        stress = max((st for _, st in part), default=0)
        sylls.append(([p for p, _ in part], stress))
    return sylls


def respell_syllable(phones: list[str], stressed: bool) -> str:
    out = ""
    for i, p in enumerate(phones):
        nxt = phones[i + 1] if i + 1 < len(phones) else None
        r = RESPELL.get(p, p)
        if p == "aɪ" and i == 0:
            r = "eye"
        elif p in ("ɛ", "e") and nxt in ("ɹ", "r"):
            r = "ai"  # 'air'
        out += r
    return out.upper() if stressed else out


def describe(ipa: str) -> dict:
    words = stressed_tokens(ipa)
    syllables, respelled = [], []
    for w in words:
        sylls = syllabify(w)
        has_primary = any(st == 1 for _, st in sylls)
        parts = []
        for phones, st in sylls:
            stressed = st == 1 or (not has_primary and st == 2)
            text = respell_syllable(phones, stressed and len(sylls) > 1)
            syllables.append({"phonemes": phones, "stressed": stressed and len(sylls) > 1,
                              "respell": text.lower(), "wordEnd": False})
            parts.append(text)
        if syllables:
            syllables[-1]["wordEnd"] = True
        respelled.append("-".join(parts))
    return {
        "ipa": ipa,
        "phonemes": [p for w in words for p, _ in w],
        "syllables": syllables,
        "respelling": " ".join(respelled),
    }


def make_entry(*, word, qualifier, category, say_as, note, us, uk, description="", source=None,
               audio=None, curated=False) -> dict:
    slug = slugify(f"{word} {qualifier}" if qualifier else word)
    return {
        "slug": slug,
        "word": word,
        "qualifier": qualifier,
        "category": category,
        "sayAs": say_as,
        "note": note,
        "description": description,
        "source": source,
        "audio": audio,
        "curated": curated,
        "us": describe(us),
        "uk": describe(uk),
    }


def curated_entries() -> list[dict]:
    out = []
    for row in csv.DictReader(SEEDS.open(encoding="utf-8")):
        word = row["word"].strip()
        say_as = (row.get("say_as") or "").strip()

        def ipa_for(accent: str) -> str:
            override = (row.get(f"ipa_{accent}") or "").strip()
            if override:
                return override
            return ipa_from_say_as(say_as, accent) if say_as else to_ipa(word, accent)

        out.append(make_entry(
            word=word, qualifier="", category=row["category"].strip(),
            say_as=say_as.replace("-", " ").lower() if say_as else word,
            note=(row.get("note") or "").strip(), us=ipa_for("us"), uk=ipa_for("uk"), curated=True,
        ))
    return out


def normalize_ipa(ipa: str, accent: str) -> str:
    """Rewrite Wiktionary's narrower notation into the symbols RESPELL and the scorer know."""
    ipa = ipa.split(",")[0]  # "ˈaɪəˌdaɪn, -dɪn" lists alternative endings
    for a, b in [("\u0361", ""), ("\u032a", ""), ("ʰ", ""), ("ʈ", "t"), ("ɦ", "h"), ("ʉː", "uː"),
                 ("aː", "ɑː"), ("ɑː\u0303", "ɑ\u0303"), ("ˈˈ", "ˈ")]:
        ipa = ipa.replace(a, b)
    # not after aɪ: "aɪəʊ" would tokenize as aɪə + ʊ
    return re.sub("(?<!aɪ)oʊ", "əʊ", ipa) if accent == "uk" else ipa


def apply_overrides(rows: list[dict], overrides: dict) -> list[dict]:
    """Apply hand corrections (keyed by source URL) to harvested rows.

    Kept apart from wiki_words.jsonl so a re-harvest cannot undo them. A key that
    matches no row is an error: a typo would otherwise silently do nothing.
    """
    known = {r.get("source") for r in rows}
    for section, items in overrides.items():
        if missing := set(items) - known:
            raise ValueError(f"wiki_overrides.json {section}: no such source {sorted(missing)}")
    out = []
    for r in rows:
        source = r.get("source")
        if source in overrides["exclude"]:
            continue
        r = {**r, "category": overrides["category"].get(source, r["category"])}
        for accent in ("us", "uk"):
            fixed = overrides["ipa"].get(source, {}).get(accent)
            r[f"ipa_{accent}"] = fixed or normalize_ipa(r[f"ipa_{accent}"], accent)
        out.append(r)
    return out


def wiki_entries() -> list[dict]:
    if not WIKI.exists():
        return []
    rows = [json.loads(line) for line in WIKI.open(encoding="utf-8")]
    out = []
    for r in apply_overrides(rows, json.loads(OVERRIDES.read_text(encoding="utf-8"))):
        try:
            out.append(make_entry(
                word=r["word"], qualifier=r.get("qualifier", ""), category=r["category"],
                say_as=r["word"], note="", us=r["ipa_us"], uk=r["ipa_uk"],
                description=r.get("description", ""), source=r.get("source"), audio=r.get("audio"),
            ))
        except Exception as e:  # malformed IPA etc.
            print(f"skip {r.get('word')}: {e}", file=sys.stderr)
    return out


def main() -> int:
    entries: list[dict] = []
    seen: set[str] = set()
    for e in curated_entries() + wiki_entries():  # curated wins on slug clashes
        if e["category"] not in CATEGORIES:
            print(f"unknown category {e['category']!r} for {e['word']}", file=sys.stderr)
            return 1
        if e["slug"] in seen or not e["slug"] or not e["us"]["phonemes"]:
            continue
        seen.add(e["slug"])
        entries.append(e)

    # related words: alphabetical neighbours within a category (stable internal links)
    by_cat: dict[str, list[dict]] = {}
    for e in sorted(entries, key=lambda e: e["word"].lower()):
        by_cat.setdefault(e["category"], []).append(e)
    for items in by_cat.values():
        for i, e in enumerate(items):
            window = items[max(0, i - 3) : i] + items[i + 1 : i + 4]
            e["related"] = [o["slug"] for o in window]

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        json.dumps({"categories": CATEGORIES, "words": entries}, ensure_ascii=False,
                   separators=(",", ":")),
        encoding="utf-8",
    )
    counts = {c: len(v) for c, v in by_cat.items()}
    print(f"wrote {len(entries)} words -> {OUT}  {counts}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
