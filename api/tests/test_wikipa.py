import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from wikipa import audio_file, best_template, parse, to_accent  # noqa: E402


def convert(args: str):
    p = parse(args)
    assert p is not None
    return to_accent(p["segments"], "us"), to_accent(p["segments"], "uk")


def test_rhotic_vs_non_rhotic():
    us, uk = convert("ˈ|w|ʊ|s|t|ər|ʃ|ər")
    assert us == ["ˈwʊstɚʃɚ"]
    assert uk == ["ˈwʊstəʃə"]


def test_lot_vowel_and_goat_vowel_differ_by_accent():
    us, uk = convert("ˌ|p|ær|ə|ˈ|s|iː|t|ə|m|ɒ|l")
    assert us == ["ˌpæɹəˈsiːtəmɑːl"]
    assert uk == ["ˌpæɹəˈsiːtəmɒl"]
    us, uk = convert("ˈ|ɡ|oʊ")
    assert (us, uk) == (["ˈɡoʊ"], ["ˈɡəʊ"])


def test_multiword_and_apostrophe_stress():
    us, _ = convert("'|j|ɑː|n|ɪ|s|_|ˈ|uː|g|oʊ")
    assert us == ["ˈjɑːnɪs", "ˈuːɡoʊ"]


def test_uk_linking_r_before_vowel():
    _, uk = convert("ˈ|f|ɑːr|ə|w|eɪ")
    assert uk == ["ˈfɑːɹəweɪ"]


def test_partial_and_labelled_templates():
    assert parse("-|ʃ|ɪə") is None
    lead = "{{IPAc-en|UK|ˈ|t|ɒ|m}} {{IPAc-en|US|audio=En-us-x.ogg|ˈ|t|ɑː|m}}"
    tpl = best_template(lead)
    assert tpl["label"] == "US"
    assert audio_file(lead) == "En-us-x.ogg"
