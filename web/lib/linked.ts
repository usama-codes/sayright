import { getWord, type Word } from "@/lib/words";

export type TextPart = string | Word;

/** Split text on [[slug]] markers. An unknown slug fails the build, so copy can't link to a 404. */
export function linked(text: string): TextPart[] {
  return text.split(/\[\[(.+?)\]\]/).map((part, i) => {
    if (i % 2 === 0) return part;
    const w = getWord(part);
    if (!w) throw new Error(`Unknown word slug "[[${part}]]" in: ${text}`);
    return w;
  });
}
