"""Human-readable articulation tips for phonemes and common confusions."""

from __future__ import annotations

from .phonemes import normalize

# How to produce a sound (used when it is missing or badly substituted).
HOW_TO: dict[str, str] = {
    "θ": "Put the tip of your tongue lightly between your teeth and blow air out, no voice (as in 'think').",
    "ð": "Tongue tip between your teeth, then turn your voice on so it buzzes (as in 'this').",
    "v": "Rest your top teeth on your lower lip and buzz (as in 'very'). Don't round your lips.",
    "w": "Round your lips into a small circle, then open them into the vowel (as in 'we'). Teeth don't touch the lip.",
    "ɹ": "Curl or bunch your tongue back without touching the roof of your mouth; lips slightly rounded (as in 'red').",
    "l": "Touch the tongue tip to the ridge behind your top teeth and let air flow round the sides (as in 'light').",
    "ŋ": "Raise the back of your tongue against the soft palate and hum through your nose, no 'g' release (as in 'sing').",
    "ʒ": "Like 'sh' but with your voice on (the middle sound of 'measure').",
    "ʃ": "Round your lips slightly, tongue pulled back from 's', push air (as in 'she').",
    "z": "Like 's' but with your voice buzzing (as in 'zoo').",
    "h": "Just breathe out through an open mouth before the vowel (as in 'hat').",
    "æ": "Open your jaw wide and spread your lips, tongue low and front (as in 'cat').",
    "ɪ": "Short, relaxed 'i' — less tense and shorter than 'ee' (as in 'sit').",
    "i": "Long, tense 'ee' with spread lips (as in 'see').",
    "ʊ": "Short, relaxed 'oo' with lightly rounded lips (as in 'book').",
    "u": "Long 'oo' with tightly rounded lips (as in 'food').",
    "ʌ": "Short, relaxed 'uh' with the jaw half open (as in 'cup').",
    "ə": "Very short, relaxed 'uh' — the unstressed schwa (as in 'about').",
    "ɚ": "An 'er' sound: schwa with the tongue bunched for 'r' (as in 'butter' in US English).",
    "ɜ": "Long 'er' vowel with relaxed lips (as in 'bird').",
    "eɪ": "Glide from 'e' to 'i' (as in 'day').",
    "oʊ": "Glide from 'o' to 'oo', rounding your lips more (as in 'go').",
    "əʊ": "British 'oh': start at schwa and glide to 'oo' (as in 'go' in UK English).",
    "aɪ": "Glide from an open 'a' up to 'i' (as in 'my').",
    "aʊ": "Glide from an open 'a' to 'oo' (as in 'now').",
    "ɔɪ": "Glide from 'aw' to 'i' (as in 'boy').",
    "tʃ": "Stop the air with the tongue then release it as 'sh' (as in 'church').",
    "dʒ": "Voiced 'ch' — stop then release as a buzzing 'zh' (as in 'judge').",
    "ɑ": "Open your mouth wide, tongue low and back (as in 'father').",
    "ɒ": "Short open 'o' with slightly rounded lips (British 'hot').",
    "ɔ": "'aw' with rounded lips (as in 'thought').",
    "j": "Raise your tongue toward the roof of your mouth like a quick 'ee' (as in 'yes').",
}

# Specific (expected, heard) confusions — the most valuable feedback.
CONFUSIONS: dict[tuple[str, str], str] = {
    ("θ", "t"): "You said a 't'. For 'th', don't stop the air — let your tongue rest between your teeth and blow.",
    ("θ", "s"): "You said an 's'. Move your tongue forward until it touches your teeth for 'th'.",
    ("θ", "f"): "You said an 'f'. Use your tongue between your teeth, not your lip.",
    ("ð", "d"): "You said a 'd'. Keep the tongue between your teeth and let it buzz instead of tapping.",
    ("ð", "z"): "You said a 'z'. Push the tongue forward between the teeth for voiced 'th'.",
    ("v", "w"): "You said 'w'. For 'v', your top teeth must touch your lower lip — no lip rounding.",
    ("w", "v"): "You said 'v'. For 'w', don't touch your teeth to your lip — round your lips instead.",
    ("ɹ", "l"): "You said 'l'. For 'r', the tongue tip must NOT touch the roof of your mouth.",
    ("l", "ɹ"): "You said 'r'. For 'l', touch the tongue tip to the ridge behind your top teeth.",
    ("ɪ", "i"): "Too long and tense — relax and shorten it ('sit', not 'seat').",
    ("i", "ɪ"): "Too short — stretch it and spread your lips ('seat', not 'sit').",
    ("ʊ", "u"): "Too long — relax your lips, short 'oo' as in 'book'.",
    ("u", "ʊ"): "Too short — round your lips more and hold it ('food').",
    ("æ", "ɛ"): "Open your jaw more — 'cat', not 'ket'.",
    ("ɛ", "æ"): "Close your jaw a little — 'bed', not 'bad'.",
    ("z", "s"): "You said 's'. Turn your voice on so it buzzes.",
    ("ʒ", "ʃ"): "Turn your voice on — 'measure', not 'mesher'.",
    ("ʒ", "dʒ"): "Don't stop the air first — it's a smooth buzzing 'zh', not 'j'.",
    ("ŋ", "n"): "Use the back of your tongue, not the tip — 'sing', not 'sin'.",
    ("p", "b"): "Too voiced — make 'p' with a puff of air and no buzz.",
    ("b", "p"): "Turn your voice on for 'b'.",
    ("ʌ", "ɑ"): "Too open — keep it short and relaxed ('cup').",
    ("oʊ", "ɔ"): "Glide at the end — round your lips toward 'oo'.",
    ("eɪ", "e"): "Add a glide toward 'i' at the end ('day').",
}


def tip_for(expected: str, heard: str | None) -> str | None:
    e = normalize(expected)
    if heard is not None:
        h = normalize(heard)
        if (e, h) in CONFUSIONS:
            return CONFUSIONS[(e, h)]
    base = HOW_TO.get(e)
    if heard is None:
        return f"This sound was missing. {base}" if base else "This sound was missing — say it clearly."
    return base
