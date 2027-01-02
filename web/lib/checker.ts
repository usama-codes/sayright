import type { Accent, Audio } from "@/lib/words";

/** The longest text the scoring API accepts. */
export const MAX_TEXT = 60;

/** One dictionary word as the checker needs it: a slim copy of a Word, served as words.json. */
export type CheckerWord = {
  slug: string;
  word: string;
  /** The word plus what sets it apart from its namesakes: "Reading (Berkshire)". */
  label: string;
  sayAs: string;
  us: string;
  uk: string;
  accent: Accent;
  audio: Audio | null;
};

/** Trims and collapses spaces. Null when there is nothing in it we could score as English. */
export function cleanText(raw: string): string | null {
  const text = raw.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().slice(0, MAX_TEXT).trim();
  return /[a-z]/i.test(text) ? text : null;
}

const plain = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").toLowerCase();

/** Every dictionary entry spelled like `text`, ignoring case and accents. */
export function entriesFor(text: string, words: CheckerWord[]): CheckerWord[] {
  const key = plain(text);
  return words.filter((w) => plain(w.word) === key);
}
