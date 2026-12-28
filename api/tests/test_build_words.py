import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from build_words import apply_overrides, normalize_ipa  # noqa: E402

ROWS = [
    {"word": w, "source": w, "category": "names", "ipa_us": "x", "ipa_uk": "x"} for w in ("Junk", "Peru", "Kyle")
]


def test_overrides_exclude_recategorise_and_correct():
    out = apply_overrides(ROWS, {
        "exclude": {"Junk": "why"}, "category": {"Peru": "places"}, "ipa": {"Kyle": {"us": "a", "uk": "b"}},
    })
    assert [(r["word"], r["category"], r["ipa_us"], r["ipa_uk"]) for r in out] == [
        ("Peru", "places", "x", "x"), ("Kyle", "names", "a", "b"),
    ]


def test_override_for_unknown_source_is_an_error():
    with pytest.raises(ValueError, match="Typo"):
        apply_overrides(ROWS, {"exclude": {"Typo": ""}, "category": {}, "ipa": {}})


def test_partial_override_keeps_the_other_accent():
    out = apply_overrides(ROWS, {"exclude": {}, "category": {}, "ipa": {"Kyle": {"us": "a"}}})
    assert (out[2]["ipa_us"], out[2]["ipa_uk"]) == ("a", "x")


def test_normalize_ipa_uses_known_symbols():
    assert normalize_ipa("ˈt\u0361ʃʊɹoʊ", "us") == "ˈtʃʊɹoʊ"
    assert normalize_ipa("d\u0361ʒəˈlɑːtoʊ", "uk") == "dʒəˈlɑːtəʊ"
    assert normalize_ipa("ˈaɪəˌdaɪn, -dɪn, -diːn", "us") == "ˈaɪəˌdaɪn"
