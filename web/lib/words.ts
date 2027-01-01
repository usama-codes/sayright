import data from "@/data/words.json";

export type Accent = "us" | "uk";

export type Syllable = { phonemes: string[]; stressed: boolean; respell: string; wordEnd: boolean };

export type Pronunciation = {
  ipa: string;
  phonemes: string[];
  syllables: Syllable[];
  respelling: string;
};

export type Audio = { file: string; src: string; mp3: string; page: string };

export type Word = {
  slug: string;
  word: string;
  qualifier: string;
  category: string;
  sayAs: string;
  note: string;
  description: string;
  source: string | null;
  audio: Audio | null;
  curated: boolean;
  us: Pronunciation;
  uk: Pronunciation;
  related: string[];
  /** A plain comparison for short names whose respelling is easy to misread: "rhymes with cow". */
  hint: string;
  /** County (or nation) and region page slug, for UK places only. */
  county: string | null;
  region: string | null;
};

const words = data.words as Word[];
export const categories = data.categories as Record<string, string>;

const bySlug = new Map(words.map((w) => [w.slug, w]));

export function allWords(): Word[] {
  return words;
}

export function getWord(slug: string): Word | undefined {
  return bySlug.get(slug);
}

export function wordsInCategory(category: string): Word[] {
  return words.filter((w) => w.category === category);
}

export function relatedWords(word: Word): Word[] {
  return word.related.map((s) => bySlug.get(s)).filter((w): w is Word => Boolean(w));
}

/** The accent a page leads with: British for UK places, American for everything else. */
export function mainAccent(w: Word): Accent {
  return w.region ? "uk" : "us";
}

export function mainReading(w: Word): Pronunciation {
  return w[mainAccent(w)];
}

export function findWord(query: string): Word | undefined {
  const q = query.trim().toLowerCase();
  return words.find(
    (w) => w.word.toLowerCase() === q || w.slug === q.replace(/[^a-z0-9]+/g, "-"),
  );
}

export function syllableCount(p: Pronunciation): number {
  return p.syllables.length;
}

export function displayName(w: Word): string {
  return w.qualifier ? `${w.word} (${w.qualifier})` : w.word;
}

/** Group words by first letter, for dictionary-style indexes. */
export function byInitial(list: Word[]): [string, Word[]][] {
  const groups = new Map<string, Word[]>();
  for (const w of [...list].sort((a, b) => a.word.localeCompare(b.word))) {
    const ch = w.word.normalize("NFD")[0].toUpperCase();
    const key = /[A-Z]/.test(ch) ? ch : "#";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(w);
  }
  return [...groups.entries()];
}

const DEMONYM = /^(?:[A-Z][a-z]+(?:an|ian|ese|ish|ch|sh|i|ss)|Greek|Thai|Dutch|Swiss|French)$/;

/**
 * The Wikipedia short description as a mid-sentence phrase ("capital and largest city of
 * Namibia"), keeping proper adjectives ("Italian textile company") and acronyms capitalised.
 * Empty for unhelpful descriptions like "Name list".
 */
export function shortGloss(w: Word): string {
  const d = w.description.trim();
  if (!d || /^name list$/i.test(d)) return "";
  const first = d.split(/[\s,(-]/)[0];
  if (DEMONYM.test(first) || /^[A-Z]{2}/.test(first)) return d;
  return d.charAt(0).toLowerCase() + d.slice(1);
}
