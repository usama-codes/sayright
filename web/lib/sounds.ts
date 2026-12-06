// Sounds that commonly trip up learners, with how to make them.
// Used to generate the "Watch out for" section on each word page.

const STRIP = /ː/g;

export const HARD_SOUNDS: Record<string, { name: string; how: string }> = {
  θ: { name: "voiceless 'th'", how: "Tongue tip lightly between the teeth, blow air — no voice. Not 't', 's' or 'f'." },
  ð: { name: "voiced 'th'", how: "Tongue between the teeth and let it buzz. Not 'd' or 'z'." },
  ɹ: { name: "English 'r'", how: "Curl or bunch the tongue back without touching the roof of your mouth. No tap or trill." },
  v: { name: "'v'", how: "Top teeth on the lower lip, then buzz. Don't round your lips like 'w'." },
  w: { name: "'w'", how: "Round your lips — your teeth shouldn't touch your lip like 'v'." },
  ʒ: { name: "'zh'", how: "The buzzing middle sound of 'measure' — smooth, not 'j'." },
  ŋ: { name: "'ng'", how: "Back of the tongue against the soft palate, hum through the nose; don't add a 'g'." },
  æ: { name: "short 'a'", how: "Jaw open wide and lips spread, as in 'cat' — not 'e'." },
  ɪ: { name: "short 'i'", how: "Short and relaxed as in 'sit' — not the long 'ee' of 'seat'." },
  ʊ: { name: "short 'oo'", how: "Short with relaxed lips as in 'book' — not the long 'oo' of 'food'." },
  ɚ: { name: "'er'", how: "A relaxed schwa with the tongue bunched for 'r', as in US 'butter'." },
  ɜ: { name: "long 'er'", how: "Lips relaxed, tongue in the middle of the mouth, as in 'bird'." },
  ə: { name: "schwa", how: "Unstressed syllables shrink to a quick, lazy 'uh'. Don't pronounce every vowel fully." },
  h: { name: "'h'", how: "A breath before the vowel. Silent in some words — check the IPA." },
};

export function hardSoundsIn(phonemes: string[]): { symbol: string; name: string; how: string }[] {
  const seen = new Set<string>();
  const out = [];
  for (const p of phonemes) {
    const key = p.replace(STRIP, "");
    if (HARD_SOUNDS[key] && !seen.has(key)) {
      seen.add(key);
      out.push({ symbol: key, ...HARD_SOUNDS[key] });
    }
  }
  return out.slice(0, 4);
}
