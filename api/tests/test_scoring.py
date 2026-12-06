from sayright_api.align import align, overall_score
from sayright_api.g2p import to_ipa
from sayright_api.phonemes import similarity, tokenize


def test_tokenize_keeps_multichar_symbols():
    assert tokenize("tʃˈɜːtʃ") == ["tʃ", "ɜː", "tʃ"]
    assert tokenize("mˈaɪ ɡˈoʊ") == ["m", "aɪ", "ɡ", "oʊ"]


def test_espeak_g2p_accents():
    us = tokenize(to_ipa("go", "us"))
    uk = tokenize(to_ipa("go", "uk"))
    assert us[-1] == "oʊ"
    assert uk[-1] == "əʊ"


def test_perfect_match_scores_100():
    ph = ["θ", "ɔː", "t"]
    steps = align(ph, ["θ", "ɔ", "t"])  # length mark ignored
    assert overall_score(steps) == 100
    assert all(s.status == "correct" for s in steps)


def test_th_stopping_is_flagged_with_tip():
    steps = align(["θ", "ɪ", "ŋ", "k"], ["t", "ɪ", "ŋ", "k"])
    first = steps[0]
    assert first.status == "wrong"
    assert first.heard == "t"
    assert "tongue" in first.tip
    assert 60 <= overall_score(steps) < 100


def test_v_w_confusion():
    steps = align(["v", "ɛ", "ɹ", "i"], ["w", "ɛ", "ɹ", "i"])
    assert steps[0].tip and "teeth" in steps[0].tip


def test_missing_and_extra():
    steps = align(["s", "t", "ɑ", "p"], ["ə", "s", "t", "ɑ", "p"])  # epenthetic vowel
    assert steps[0].status == "extra"
    assert overall_score(steps) < 100
    steps = align(["s", "t", "ɑ", "p"], ["s", "ɑ", "p"])
    assert any(s.status == "missing" and s.expected == "t" for s in steps)


def test_similarity_symmetric():
    assert similarity("θ", "t") == similarity("t", "θ")
    assert similarity("ə", "ɐ") > 0.9
    assert similarity("p", "m") == 0.0


def test_compound_tokens_are_split():
    from sayright_api.phonemes import canonical

    assert canonical(["k", "ɑːɹ"]) == ["k", "ɑː", "ɹ"]
    assert tokenize("pˈɑːthoʊl") == ["p", "ɑː", "t", "h", "oʊ", "l"]
    assert tokenize("hˈɪə") == ["h", "ɪ", "ə"]
