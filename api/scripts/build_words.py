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
from collections import Counter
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


# A stressed syllable can't end in one of these, so it takes the next consonant with it:
# BIS-ter, not BI-ster (which reads as "bye").
SHORT_VOWELS = {"ɪ", "ɛ", "æ", "a", "ɒ", "ʌ", "ʊ"}
DOUBLE_R = SHORT_VOWELS - {"ʌ", "ʊ"}  # BERR-ee and JARR-oh, but DUHR-uhm
# Respellings that are English words with a different sound.
MISREAD = {"slow": "slau"}
# British centring diphthongs, which the scorer's inventory splits in two. Their respelling ends in r.
CENTRING = {("e", "ə"): "eə", ("ɪ", "ə"): "ɪə", ("ʊ", "ə"): "ʊə"}

# Region pages (/words/places/<slug>): name and the counties each covers. Small counties are
# grouped so that every page has enough places to be useful.
REGIONS = {
    "bedfordshire-cambridgeshire": ("Bedfordshire and Cambridgeshire", ["Bedfordshire", "Cambridgeshire"]),
    "cheshire-merseyside": ("Cheshire and Merseyside", ["Cheshire", "Merseyside"]),
    "cornwall": ("Cornwall", ["Cornwall"]),
    "devon": ("Devon", ["Devon"]),
    "dorset": ("Dorset", ["Dorset"]),
    "east-midlands": ("East Midlands", ["Derbyshire", "Leicestershire", "Northamptonshire", "Nottinghamshire"]),
    "essex": ("Essex", ["Essex"]),
    "gloucestershire-wiltshire": ("Gloucestershire and Wiltshire", ["Gloucestershire", "Wiltshire", "Bristol"]),
    "greater-manchester": ("Greater Manchester", ["Greater Manchester"]),
    "hampshire": ("Hampshire and Isle of Wight", ["Hampshire", "Isle of Wight"]),
    "hertfordshire": ("Hertfordshire", ["Hertfordshire"]),
    "kent": ("Kent", ["Kent"]),
    "lancashire-cumbria": ("Lancashire and Cumbria", ["Lancashire", "Cumbria"]),
    "lincolnshire": ("Lincolnshire", ["Lincolnshire"]),
    "london": ("London", ["London"]),
    "norfolk": ("Norfolk", ["Norfolk"]),
    "north-east-england": ("North East England", ["County Durham", "Northumberland", "Tyne and Wear"]),
    "scotland-wales-northern-ireland": (
        "Scotland, Wales and Northern Ireland", ["Scotland", "Wales", "Northern Ireland"]),
    "shropshire": ("Shropshire", ["Shropshire"]),
    "somerset": ("Somerset", ["Somerset"]),
    "staffordshire": ("Staffordshire", ["Staffordshire"]),
    "suffolk": ("Suffolk", ["Suffolk"]),
    "surrey": ("Surrey", ["Surrey"]),
    "sussex": ("Sussex", ["Sussex"]),
    "thames-valley": ("Thames Valley", ["Berkshire", "Buckinghamshire", "Oxfordshire"]),
    "west-midlands": ("West Midlands", ["Herefordshire", "Warwickshire", "West Midlands", "Worcestershire"]),
    "yorkshire": ("Yorkshire", ["Yorkshire"]),
}
REGION_OF = {county: slug for slug, (_, counties) in REGIONS.items() for county in counties}
# UK places whose description doesn't name their county.
COUNTY_OF_SLUG = {
    "bristol": "Bristol", "edinburgh": "Scotland", "essex": "Essex", "gloucester": "Gloucestershire",
    "hampshire": "Hampshire", "isleworth": "London", "leicester": "Leicestershire", "london": "London",
    "marlborough-wiltshire": "Wiltshire", "new-malden": "London", "thames": "London",
    "wallsend": "Tyne and Wear", "wimbledon-london": "London", "worcestershire": "Worcestershire",
}
UK_PLACE = re.compile(r"\b(England|UK|United Kingdom|Scotland|Northern Ireland|(?<!New South )Wales)\b")
RELATED = 6


def uk_county(entry: dict) -> str | None:
    """The county (or nation) a UK place is in; None for anywhere else."""
    if entry["category"] != "places":
        return None
    if county := COUNTY_OF_SLUG.get(entry["slug"]):
        return county
    description = entry["description"]
    if not UK_PLACE.search(description):
        return None
    for county in REGION_OF:
        if re.search(rf"(?<!New South )\b{county}\b", description):
            return county
    raise ValueError(f"no county for UK place {entry['slug']!r} ({description}): add it to COUNTY_OF_SLUG")


def add_related(entries: list[dict]) -> None:
    """Set e["related"]: the next few places in the same county, then the same region.

    Everything outside the UK gets its alphabetical neighbours. Going round each group in a
    circle gives every page in it the same number of incoming links.
    """
    groups: dict[tuple, list[dict]] = {}
    for e in sorted(entries, key=lambda e: e["word"].lower()):
        groups.setdefault((e["category"], e["region"]), []).append(e)
    for items in groups.values():
        for i, e in enumerate(items):
            others = items[i + 1 :] + items[:i]
            if e["region"]:
                others.sort(key=lambda o: o["county"] != e["county"])  # stable: keeps the circle
                picked = others[:RELATED]
            else:
                picked = items[max(0, i - 3) : i] + items[i + 1 : i + 4]
            e["related"] = [o["slug"] for o in picked]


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
    vowels = [i for i, (p, _) in enumerate(word) if is_vowel(p) or p in CENTRING.values()]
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
        vowel, stress = word[a]
        if onset == k and k:
            first = cluster[0]
            closes = vowel in SHORT_VOWELS and stress and first not in ("h", "j", "w")
            if first == "ŋ" or closes or (vowel in CENTRING.values() and first == "ɹ"):
                onset -= 1
        cuts.append(b - onset)
    cuts.append(len(word))
    sylls = []
    for s, e in zip(cuts, cuts[1:]):
        part = word[s:e]
        stress = max((st for _, st in part), default=0)
        sylls.append(([p for p, _ in part], stress))
    return sylls


def respell_syllable(phones: list[str], stressed: bool, accent: str, before_vowel: bool = False) -> str:
    """Spell one syllable. `before_vowel`: the next syllable of the word starts with a vowel."""
    out = ""
    for i, p in enumerate(phones):
        prev = phones[i - 1] if i else None
        rest = phones[i + 1 :]
        r = RESPELL.get(p, p)
        if p == "aɪ" and i == 0:
            r = "eye"
        elif p in ("ɛ", "e") and rest[:1] in (["ɹ"], ["r"]) and (accent == "us" or not before_vowel):
            r = "ai"  # 'air'
        elif p == "ɹ" and prev in CENTRING.values():
            r = ""  # 'eer', 'air' and 'oor' already end in r
        elif p == "aʊ" and rest[:1] in (["θ"], ["ð"]):
            r = "ou"  # 'louth', not 'lowth'
        elif p == "ɹ" and before_vowel and not rest and prev in DOUBLE_R and not (accent == "us" and prev == "ɛ"):
            r = "rr"  # BERR-ee, JARR-oh: one r would read as "ber", "jar"
        out += r
    if len(phones) > 1 and phones[-2] == "aɪ" and len(phones) > 2 and phones[-1] not in ("ɹ", "r"):
        out += "e"  # 'hythe', 'lyme': "hyth" reads with a short i
    out = MISREAD.get(out, out)
    return out.upper() if stressed else out


def merge_centring(word: list[tuple[str, int]]) -> list[tuple[str, int]]:
    out: list[tuple[str, int]] = []
    for p, stress in word:
        if out and not stress and (pair := CENTRING.get((out[-1][0], p))):
            out[-1] = (pair, out[-1][1])
        else:
            out.append((p, stress))
    return out


def describe(ipa: str, accent: str) -> dict:
    words = stressed_tokens(ipa)
    syllables, respelled = [], []
    for w in words:
        sylls = syllabify(merge_centring(w))
        has_primary = any(st == 1 for _, st in sylls)
        parts = []
        for i, (phones, st) in enumerate(sylls):
            stressed = st == 1 or (not has_primary and st == 2)
            before_vowel = i + 1 < len(sylls) and is_vowel(sylls[i + 1][0][0])
            text = respell_syllable(phones, stressed and len(sylls) > 1, accent, before_vowel)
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
               audio=None, curated=False, hint="") -> dict:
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
        "hint": hint,
        "us": describe(us, "us"),
        "uk": describe(uk, "uk"),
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
        if hint := overrides.get("hint", {}).get(source):
            r["hint"] = hint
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
                hint=r.get("hint", ""),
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
        e["county"] = uk_county(e)
        e["region"] = REGION_OF[e["county"]] if e["county"] else None
        entries.append(e)

    add_related(entries)
    regions = {slug: name for slug, (name, _) in REGIONS.items()}

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        json.dumps({"categories": CATEGORIES, "regions": regions, "words": entries}, ensure_ascii=False,
                   separators=(",", ":")),
        encoding="utf-8",
    )
    counts = Counter(e["category"] for e in entries)
    print(f"wrote {len(entries)} words -> {OUT}  {dict(counts)}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
