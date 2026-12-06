"""Phoneme inventory, IPA tokenization and phonetic similarity.

The recognizer (wav2vec2-lv-60-espeak-cv-ft) emits espeak-style IPA tokens, and
our G2P is espeak-ng, so both sides share one symbol set. Tokenization is a
greedy longest match against the inventory so multi-character symbols such as
"tʃ", "aɪ" or "oʊ" stay whole.
"""

from __future__ import annotations

from collections.abc import Iterable

# Symbols we never score: stress, syllable and tie marks, word boundaries.
IGNORED = set("ˈˌ.‿͡|- ")

# Default English inventory (used for tests / when the model vocab is absent).
DEFAULT_INVENTORY: frozenset[str] = frozenset(
    {
        # vowels & diphthongs
        "i", "iː", "ɪ", "e", "eɪ", "ɛ", "æ", "a", "aɪ", "aʊ", "ɑ", "ɑː", "ɒ", "ɔ", "ɔː",
        "ɔɪ", "o", "oʊ", "əʊ", "ʊ", "u", "uː", "ʌ", "ə", "ɚ", "ɜ", "ɜː", "ɐ", "ᵻ",
        "ɪə", "eə", "ʊə", "aɪə", "aʊə", "oː", "eː", "ɑ̃",
        # consonants
        "p", "b", "t", "d", "k", "ɡ", "g", "f", "v", "θ", "ð", "s", "z", "ʃ", "ʒ", "h",
        "tʃ", "dʒ", "m", "n", "ŋ", "l", "ɹ", "r", "w", "j", "ɾ", "ʔ", "x", "ç", "ɬ",
        "n̩", "l̩", "ʁ", "ɲ", "ʎ", "ts", "dz",
    }
)

VOWEL_CHARS = set("aeiouæɑɒɔəɚɛɜɐɪʊʌᵻy")

# Compound tokens (from the recognizer vocab or espeak's UK centring diphthongs)
# are split into canonical units so both sides of the alignment match up.
SPLIT: dict[str, tuple[str, ...]] = {
    "ɑːɹ": ("ɑː", "ɹ"), "ɔːɹ": ("ɔː", "ɹ"), "oːɹ": ("oː", "ɹ"), "ɛɹ": ("ɛ", "ɹ"),
    "ɪɹ": ("ɪ", "ɹ"), "ʊɹ": ("ʊ", "ɹ"), "əl": ("ə", "l"), "aɪɚ": ("aɪ", "ɚ"),
    "aɪə": ("aɪ", "ə"), "aʊə": ("aʊ", "ə"), "iə": ("i", "ə"), "ɪə": ("ɪ", "ə"),
    "eə": ("e", "ə"), "ʊə": ("ʊ", "ə"),
}


def canonical(tokens: Iterable[str]) -> list[str]:
    out: list[str] = []
    for t in tokens:
        out.extend(SPLIT.get(t, (t,)))
    return out


def is_vowel(ph: str) -> bool:
    return bool(ph) and ph[0] in VOWEL_CHARS


def normalize(ph: str) -> str:
    """Collapse distinctions we don't want to penalize (length marks, ɡ/g, r/ɹ)."""
    ph = ph.replace("ː", "").replace("g", "ɡ")
    if ph == "r":
        ph = "ɹ"
    return ph


def tokenize(ipa: str, inventory: Iterable[str] = DEFAULT_INVENTORY) -> list[str]:
    """Split an IPA string into phoneme tokens via greedy longest match."""
    inv = set(inventory)
    max_len = max((len(s) for s in inv), default=1)
    out: list[str] = []
    i = 0
    while i < len(ipa):
        ch = ipa[i]
        if ch in IGNORED or ch.isspace():
            i += 1
            continue
        for size in range(min(max_len, len(ipa) - i), 0, -1):
            cand = ipa[i : i + size]
            if cand in inv:
                out.append(cand)
                i += size
                break
        else:
            # Unknown symbol: attach diacritics to previous token, else keep raw.
            if out and _is_diacritic(ch):
                out[-1] += ch
            else:
                out.append(ch)
            i += 1
    return canonical(out)


def _is_diacritic(ch: str) -> bool:
    import unicodedata

    return unicodedata.category(ch) in {"Mn", "Lm", "Sk"}


# --- similarity -----------------------------------------------------------

_PAIRS: dict[frozenset[str], float] = {}


def _add(a: str, b: str, sim: float) -> None:
    _PAIRS[frozenset((normalize(a), normalize(b)))] = sim


# Voicing pairs: same mouth position, different voicing.
for a, b in [("p", "b"), ("t", "d"), ("k", "ɡ"), ("f", "v"), ("θ", "ð"), ("s", "z"),
             ("ʃ", "ʒ"), ("tʃ", "dʒ")]:
    _add(a, b, 0.6)

# Classic learner confusions / allophones.
for a, b, s in [
    ("θ", "t", 0.4), ("ð", "d", 0.4), ("θ", "f", 0.4), ("ð", "v", 0.4), ("θ", "s", 0.4),
    ("ð", "z", 0.4), ("v", "w", 0.4), ("ɹ", "l", 0.3), ("ɾ", "t", 0.9), ("ɾ", "d", 0.9),
    ("n", "ŋ", 0.5), ("s", "ʃ", 0.5), ("tʃ", "ʃ", 0.6), ("dʒ", "ʒ", 0.6), ("dʒ", "j", 0.3),
    ("ʔ", "t", 0.8), ("n̩", "n", 0.95), ("l̩", "l", 0.95), ("ɹ", "ɾ", 0.4),
    # reduced / central vowels are interchangeable in unstressed position
    ("ə", "ɐ", 0.95), ("ə", "ɪ", 0.8), ("ə", "ᵻ", 0.9), ("ɪ", "ᵻ", 0.95), ("ə", "ʊ", 0.7),
    ("ə", "ʌ", 0.85), ("ɚ", "ɜ", 0.9), ("ɚ", "ə", 0.7),
    # near-vowel pairs
    ("i", "ɪ", 0.6), ("u", "ʊ", 0.6), ("ɛ", "æ", 0.6), ("ɛ", "e", 0.8), ("eɪ", "e", 0.7),
    ("eɪ", "ɛ", 0.5), ("ɑ", "ɒ", 0.8), ("ɑ", "ɔ", 0.7), ("ɒ", "ɔ", 0.8), ("ɑ", "ʌ", 0.6),
    ("æ", "a", 0.7), ("ɑ", "a", 0.7), ("oʊ", "əʊ", 0.95), ("oʊ", "o", 0.8), ("əʊ", "o", 0.7),
    ("oʊ", "ɔ", 0.5), ("aɪ", "a", 0.4), ("aʊ", "a", 0.4),
]:
    _add(a, b, s)


def similarity(a: str, b: str) -> float:
    """0..1 phonetic similarity between two phoneme tokens."""
    na, nb = normalize(a), normalize(b)
    if na == nb:
        return 1.0
    if (s := _PAIRS.get(frozenset((na, nb)))) is not None:
        return s
    va, vb = is_vowel(na), is_vowel(nb)
    if va and vb:
        return 0.35  # some vowel was produced, just the wrong one
    return 0.0
