import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))

from build_words import (  # noqa: E402
    add_related, apply_overrides, describe, normalize_ipa, uk_county,
)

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


@pytest.mark.parametrize(("ipa", "accent", "expected"), [
    ("ˈbɪstə", "uk", "BIS-tuh"),  # a stressed short vowel keeps its consonant, or "BI" reads as "bye"
    ("ˈnɒtɪŋəm", "uk", "NOT-ing-uhm"),  # no English syllable starts with "ng"
    ("ˈɛɡɹəmənt", "uk", "EG-ruh-muhnt"),
    ("ˈbɛɹi", "uk", "BERR-ee"),
    ("ˈsɛɹə", "us", "SAIR-uh"),
    ("ˈfeəɹəm", "uk", "FAIR-uhm"),  # eə is one vowel: two syllables, not three
    ("ˈwɪndəmɪə", "uk", "WIN-duh-meer"),
    ("ˈtɹʊəɹəʊ", "uk", "TROOR-oh"),
    ("ˈbiːdeɪl", "uk", "BEE-dayl"),
    ("ˈhaɪð", "uk", "hythe"),
    ("slaʊ", "uk", "slau"),  # not "slow"
    ("laʊθ", "uk", "louth"),
    ("ˈdʌɹəm", "uk", "DUHR-uhm"),
    ("ˈdʒæɹəʊ", "uk", "JARR-oh"),
])
def test_respelling(ipa, accent, expected):
    assert describe(ipa, accent)["respelling"] == expected


def test_respelling_keeps_every_phoneme():
    d = describe("ˈfeəɹəm", "uk")
    assert d["phonemes"] == ["f", "e", "ə", "ɹ", "ə", "m"]
    assert len(d["syllables"]) == 2


@pytest.mark.parametrize(("description", "county"), [
    ("Town in Bedfordshire, England", "Bedfordshire"),
    ("Market town and civil parish in North Yorkshire, England", "Yorkshire"),
    ("Town in Rossendale, Lancashire, England", "Lancashire"),
    ("Riverside district of London, England", "London"),
    ("City in north-east Wales", "Wales"),
    ("City in New South Wales, Australia", None),
    ("Capital city of Finland", None),
])
def test_uk_county(description, county):
    assert uk_county({"slug": "x", "category": "places", "description": description}) == county


def test_uk_place_without_a_county_is_an_error():
    with pytest.raises(ValueError, match="nowhere"):
        uk_county({"slug": "nowhere", "category": "places", "description": "Town in England"})


def place(name, county=None, region=None):
    return {"slug": name.lower(), "word": name, "category": "places", "county": county, "region": region}


def test_related_prefers_same_county_then_region_and_never_mixes_countries():
    places = [place(f"K{i}", "Kent", "kent") for i in range(9)]
    places += [place("B1", "Berkshire", "tv"), place("O1", "Oxfordshire", "tv"), place("Belarus"), place("Belfry")]
    add_related(places)
    by = {p["slug"]: p["related"] for p in places}
    assert len(by["k0"]) == 6 and all(s.startswith("k") for s in by["k0"])
    assert by["b1"] == ["o1"]
    assert by["belarus"] == ["belfry"]


def test_related_links_every_county_town_equally():
    places = [place(f"K{i}", "Kent", "kent") for i in range(9)]
    add_related(places)
    inbound = [s for p in places for s in p["related"]]
    assert {inbound.count(p["slug"]) for p in places} == {6}
