"""Harvest pronunciations from Wikipedia into data/wiki_words.jsonl.

Wikipedia only adds an {{IPAc-en}} pronunciation to articles whose names are
non-obvious, which makes it a ready-made list of words people mispronounce.
Sources (categories / list pages per site category) live in data/wiki_sources.json.

Usage:
    uv run python scripts/harvest_wikipedia.py            # all sources
    uv run python scripts/harvest_wikipedia.py --limit 50 # quick test

Content is CC BY-SA 4.0 (Wikipedia) / Wikimedia Commons; the site attributes it
on each page via `source` and `audio`.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from sayright_api.g2p import to_ipa  # noqa: E402
from sayright_api.phonemes import similarity, tokenize  # noqa: E402
from wikipa import audio_file, best_template, to_accent  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SOURCES = ROOT / "data" / "wiki_sources.json"
OUT = ROOT / "data" / "wiki_words.jsonl"
CACHE = ROOT / "data" / "wiki_cache"
UA = "SayRightBuilder/0.1 (open-source pronunciation dictionary build script)"
MAX_WORDS = 4
MAX_CHARS = 40


def api(params: dict) -> dict:
    return api_host("en.wikipedia.org", params)


def api_host(host: str, params: dict) -> dict:
    params = {"format": "json", "formatversion": "2", "maxlag": "5", **params}
    url = f"https://{host}/w/api.php?" + urllib.parse.urlencode(params)
    for attempt in range(10):
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
        except urllib.error.HTTPError as e:
            wait = int(e.headers.get("Retry-After") or 0) or 5 * 2**attempt
            print(f"  HTTP {e.code}, waiting {wait}s", file=sys.stderr)
            time.sleep(wait)
            continue
        except Exception as e:  # network hiccup
            print(f"  retry {attempt + 1}: {e}", file=sys.stderr)
            time.sleep(2 ** attempt)
            continue
        if data.get("error", {}).get("code") == "maxlag":
            time.sleep(5)
            continue
        time.sleep(1.0)  # be polite: ~1 request/second
        return data
    raise RuntimeError(f"Wikipedia API failed: {url}")


def category_titles(cat: str, depth: int = 0) -> list[str]:
    titles: list[str] = []
    cont: dict = {}
    subcats: list[str] = []
    while True:
        d = api({"action": "query", "list": "categorymembers", "cmtitle": cat,
                 "cmlimit": "500", "cmtype": "page|subcat", **cont})
        for m in d["query"]["categorymembers"]:
            if m["ns"] == 0:
                titles.append(m["title"])
            elif m["ns"] == 14:
                subcats.append(m["title"])
        if "continue" not in d:
            break
        cont = d["continue"]
    if depth > 0:
        for sc in subcats:
            titles += category_titles(sc, depth - 1)
    return titles


def list_titles(page: str) -> list[str]:
    titles: list[str] = []
    cont: dict = {}
    while True:
        d = api({"action": "query", "prop": "links", "titles": page, "plnamespace": "0",
                 "pllimit": "500", **cont})
        for p in d["query"]["pages"]:
            titles += [link["title"] for link in p.get("links", [])]
        if "continue" not in d:
            break
        cont = d["continue"]
    return titles


def leads(titles: list[str]):
    """Yield (title, lead wikitext, short description) in batches of 50."""
    for i in range(0, len(titles), 50):
        batch = titles[i : i + 50]
        d = api({"action": "query", "prop": "revisions|description", "rvprop": "content",
                 "rvslots": "main", "rvsection": "0", "titles": "|".join(batch), "redirects": "1"})
        for p in d["query"].get("pages", []):
            revs = p.get("revisions")
            if not revs:
                continue
            yield p["title"], revs[0]["slots"]["main"]["content"], p.get("description", "")


def clean_title(title: str) -> tuple[str, str]:
    """'Bangor, Gwynedd' -> ('Bangor', 'Gwynedd'); 'Gyro (food)' -> ('Gyro', '')."""
    title = re.sub(r"\s*\(.*?\)\s*$", "", title).strip()
    word, _, qualifier = title.partition(", ")
    return word.strip(), qualifier.strip()


def word_sim(a: str, b: str) -> float:
    """Phonetic similarity of two IPA words (0..1), via normalized alignment cost."""
    ta, tb = tokenize(a), tokenize(b)
    if not ta or not tb:
        return 0.0
    n, m = len(ta), len(tb)
    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        dp[i][0] = i
    for j in range(1, m + 1):
        dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            dp[i][j] = min(dp[i - 1][j - 1] + 1 - similarity(ta[i - 1], tb[j - 1]),
                           dp[i - 1][j] + 1, dp[i][j - 1] + 1)
    return 1 - dp[n][m] / max(n, m)


def align_words(title_words: list[str], ipa_words: list[str]) -> list[int] | None:
    """Monotonically map each title word to an IPA word (skipping e.g. middle names)."""
    n, m = len(title_words), len(ipa_words)
    if n == m:
        return list(range(n))
    if n > m:
        return None
    guesses = [to_ipa(w) for w in title_words]
    # dp over choosing n of m in order, maximizing similarity
    NEG = -1e9
    best = [[NEG] * (m + 1) for _ in range(n + 1)]
    back = [[0] * (m + 1) for _ in range(n + 1)]
    for j in range(m + 1):
        best[0][j] = 0.0
    for i in range(1, n + 1):
        for j in range(i, m + 1):
            take = best[i - 1][j - 1] + word_sim(guesses[i - 1], ipa_words[j - 1])
            skip = best[i][j - 1]
            if take >= skip:
                best[i][j], back[i][j] = take, 1
            else:
                best[i][j], back[i][j] = skip, 0
    out, i, j = [], n, m
    while i > 0:
        if back[i][j] == 1:
            out.append(j - 1)
            i -= 1
        j -= 1
    out.reverse()
    if best[n][m] / n < 0.35:
        return None  # IPA doesn't look like the title (e.g. native-language name only)
    return out


def commons_mp3(file: str) -> dict:
    name = file.replace(" ", "_")
    if not name.lower().startswith(("file:", "image:")):
        pass
    name = re.sub(r"^(File|Image):", "", name, flags=re.I)
    h = hashlib.md5(name.encode()).hexdigest()
    q = urllib.parse.quote(name)
    base = f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}"
    mp3 = f"https://upload.wikimedia.org/wikipedia/commons/transcoded/{h[0]}/{h[:2]}/{q}/{q}.mp3"
    return {"file": name, "src": base, "mp3": mp3 if not name.lower().endswith(".mp3") else base,
            "page": f"https://commons.wikimedia.org/wiki/File:{q}"}


def harvest(limit: int | None) -> int:
    sources = json.loads(SOURCES.read_text())
    seen: set[str] = set()
    rows = []
    CACHE.mkdir(parents=True, exist_ok=True)
    for category, specs in sources.items():
        done = CACHE / f"{category}.jsonl"
        if done.exists() and not limit:
            cached = [json.loads(line) for line in done.open(encoding="utf-8")]
            rows += cached
            seen.update(r["source"].rsplit("/", 1)[-1].replace("_", " ") for r in cached)
            print(f"{category}: {len(cached)} from checkpoint", file=sys.stderr)
            continue
        start = len(rows)
        titles: list[str] = []
        for spec in specs:
            kind, _, name = spec.partition(":")
            if kind == "list":
                titles += list_titles(name)
            elif kind in ("cat", "cat1"):
                titles += category_titles("Category:" + name, depth=1 if kind == "cat1" else 0)
        titles = [t for t in dict.fromkeys(titles) if t not in seen and not t.startswith("List of")]
        if limit:
            titles = titles[:limit]
        print(f"{category}: {len(titles)} candidate pages", file=sys.stderr)
        kept = 0
        misses: list[tuple[str, str, str]] = []
        for title, text, desc in leads(titles):
            word, qualifier = clean_title(title)
            if title in seen or len(word) > MAX_CHARS or len(word.split()) > MAX_WORDS:
                continue
            seen.add(title)
            entry = from_wikipedia(word, text)
            if entry is None:
                misses.append((title, word, desc))
                continue
            entry.update(word=word, qualifier=qualifier, category=category, description=desc,
                         source=wiki_url("en.wikipedia.org", title))
            rows.append(entry)
            kept += 1
        if category in WIKTIONARY_FALLBACK and misses:
            found = from_wiktionary([w for _, w, _ in misses])
            for title, word, desc in misses:
                if word in found:
                    e = {k: v for k, v in found[word].items() if k != "wikt_title"}
                    e.update(word=word, qualifier="", category=category, description=desc,
                             source=wiki_url("en.wiktionary.org", found[word]["wikt_title"]), audio=None)
                    rows.append(e)
                    kept += 1
        print(f"  kept {kept}", file=sys.stderr)
        if not limit:
            with done.open("w", encoding="utf-8") as f:
                for r in rows[start:]:
                    f.write(json.dumps(r, ensure_ascii=False) + "\n")

    before = len(rows)
    rows = [p for r in rows if (p := postprocess(r))]
    print(f"quality gate dropped {before - len(rows)} rows", file=sys.stderr)
    with OUT.open("w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    print(f"wrote {len(rows)} entries -> {OUT}", file=sys.stderr)
    return 0


WIKTIONARY_FALLBACK = {"food", "medical", "tricky"}


def wiki_url(host: str, title: str) -> str:
    return f"https://{host}/wiki/" + urllib.parse.quote(title.replace(" ", "_"))


def from_wikipedia(word: str, text: str) -> dict | None:
    tpl = best_template(text)
    if not tpl:
        return None
    us_words = to_accent(tpl["segments"], "us")
    uk_words = to_accent(tpl["segments"], "uk")
    full = len(us_words)
    title_words = re.sub(r"[^\w\s'-]", " ", word).split()
    if len(us_words) < len(title_words):
        # Only OK when the IPA really covers the whole title (e.g. "Des Moines" written as one word),
        # not when it covers just part of it (e.g. "Acetic acid" -> only "acetic").
        if word_sim(to_ipa(word).replace(" ", ""), "".join(us_words)) < 0.6:
            return None
    elif len(us_words) > len(title_words):
        pick = align_words(title_words, us_words)
        if pick is None:
            return None
        us_words = [us_words[k] for k in pick]
        uk_words = [uk_words[k] for k in pick]
    audio = audio_file(text)
    return {
        "ipa_us": " ".join(us_words),
        "ipa_uk": " ".join(uk_words),
        # a recording is only trustworthy if we kept the whole transcription
        "audio": commons_mp3(audio) if audio and len(us_words) == full else None,
    }


WIKT_IPA_RE = re.compile(r"\{\{IPA\|en\|([^{}]*)\}\}")
WIKT_ACCENT_RE = re.compile(r"\{\{(?:a|accent)\|([^{}]*)\}\}")


def wiktionary_ipa(ipa: str) -> str:
    # drop inline modifiers such as /ˈkʌɹi/<a:RP> or /.../<ref:...>; "<" never occurs in IPA
    ipa = ipa.split("<", 1)[0]
    ipa = ipa.strip().strip("/[]")
    ipa = re.sub(r"\([^)]*\)", "", ipa)  # optional sounds
    for a, b in [("ʌɪ", "aɪ"), ("ɛː", "eə"), ("ɛə", "eə"), ("ɝ", "ɜː"), ("ɫ", "l"), ("t̬", "ɾ"), ("ɪ̈", "ᵻ"), ("r", "ɹ"), (".", ""),
                 ("\u032f", ""), ("\u0329", ""), ("ɑ", "ɑː"), ("ɑːː", "ɑː"), ("ɒ̃", "ɒ̃")]:
        ipa = ipa.replace(a, b)
    return ipa


def uk_to_us(ipa: str) -> str:
    """Rough British -> American reading, used only when Wiktionary gives just one accent."""
    for a, b in [("əʊ", "oʊ"), ("ɒ", "ɑː"), ("ɪə", "ɪɹ"), ("eə", "ɛɹ"), ("ʊə", "ʊɹ")]:
        ipa = ipa.replace(a, b)
    return ipa


def us_to_uk(ipa: str) -> str:
    for a, b in [("oʊ", "əʊ"), ("ɚ", "ə"), ("ɑːɹ", "ɑː"), ("ɔːɹ", "ɔː"), ("ɪɹ", "ɪə"), ("ɛɹ", "eə")]:
        ipa = ipa.replace(a, b)
    return ipa


def postprocess(r: dict) -> dict | None:
    """Final quality gate, also applied to checkpointed rows."""
    title_words = re.sub(r"[^\w\s'-]", " ", r["word"]).split()
    ipa_words = r["ipa_us"].split()
    if len(ipa_words) < len(title_words):
        # the IPA must cover the *whole* title, e.g. "Des Moines" written as one word,
        # not just part of it, e.g. "Bob Pettit" -> only "Pettit"
        guess = tokenize(to_ipa(r["word"]))
        have = tokenize(r["ipa_us"])
        if not (0.75 <= len(have) / max(1, len(guess)) <= 1.33):
            return None
        if word_sim(to_ipa(r["word"]).replace(" ", ""), r["ipa_us"].replace(" ", "")) < 0.6:
            return None
    if "wiktionary.org" in (r.get("source") or ""):
        for k in ("ipa_us", "ipa_uk"):
            r[k] = wiktionary_ipa("/" + r[k] + "/") if any(x in r[k] for x in ("ʌɪ", "ɛː", "ɛə")) else r[k]
        if r["ipa_us"] == r["ipa_uk"] and any(x in r["ipa_us"] for x in ("əʊ", "ɒ")):
            r["ipa_us"] = uk_to_us(r["ipa_uk"])
    return r


def from_wiktionary(words: list[str]) -> dict[str, dict]:
    """Look up English IPA for words on Wiktionary (lower-case first, then as-is)."""
    out: dict[str, dict] = {}
    candidates = {}
    for w in words:
        for t in (w.lower(), w):
            candidates.setdefault(t, w)
    titles = list(candidates)
    for i in range(0, len(titles), 50):
        d = api_host("en.wiktionary.org", {"action": "query", "prop": "revisions", "rvprop": "content",
                                           "rvslots": "main", "titles": "|".join(titles[i:i + 50])})
        for p in d["query"].get("pages", []):
            revs = p.get("revisions")
            word = candidates.get(p["title"])
            if not revs or not word or word in out:
                continue
            text = revs[0]["slots"]["main"]["content"]
            m = re.search(r"^==English==\s*$(.*?)(?=^==[^=]|\Z)", text, re.M | re.S)
            if not m:
                continue
            us = uk = both = None
            for line in m.group(1).splitlines():
                ipa_m = WIKT_IPA_RE.search(line)
                if not ipa_m:
                    continue
                args = [a for a in ipa_m.group(1).split("|") if a and "=" not in a]
                if not args:
                    continue
                ipa = wiktionary_ipa(args[0])
                acc = " ".join(WIKT_ACCENT_RE.findall(line))
                if re.search(r"\b(US|GA|GenAm|General American)\b", acc):
                    us = us or ipa
                elif re.search(r"\b(UK|RP|Received Pronunciation|British)\b", acc):
                    uk = uk or ipa
                elif not acc:
                    both = both or ipa
            if not both and not us and uk:
                us = uk_to_us(uk)
            elif not both and not uk and us:
                uk = us_to_uk(us)
            us, uk = us or both, uk or both
            if us and uk:
                out[word] = {"ipa_us": us, "ipa_uk": uk, "wikt_title": p["title"]}
    return out

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=None, help="max pages per site category")
    raise SystemExit(harvest(ap.parse_args().limit))
