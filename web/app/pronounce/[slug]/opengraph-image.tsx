import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";
import { allWords, categories, getWord } from "@/lib/words";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "How to pronounce this word, with the stressed syllable highlighted";

export function generateStaticParams() {
  return allWords().map((w) => ({ slug: w.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWord(slug)!;
  return ogCard({
    kicker: `How to pronounce · ${categories[w.category]}`,
    title: w.word,
    syllables: w.us.syllables,
    line: w.us.ipa === w.uk.ipa ? `/${w.us.ipa}/` : `US /${w.us.ipa}/\u2003UK /${w.uk.ipa}/`,
  });
}
