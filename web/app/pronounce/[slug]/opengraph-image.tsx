import { notFound } from "next/navigation";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";
import { categories, getWord, mainAccent, mainReading } from "@/lib/words";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "How to pronounce this word, with the stressed syllable highlighted";

// Drawn on first request, then cached. Prerendering one PNG per word added about
// 100 MB to every deployment and filled the hosting plan's storage.
export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = getWord(slug);
  if (!w) notFound();
  return ogCard({
    kicker: `How to pronounce · ${categories[w.category]}`,
    title: w.word,
    syllables: mainReading(w).syllables,
    line: w.us.ipa === w.uk.ipa ? `/${w.us.ipa}/` : mainAccent(w) === "uk" ? `UK /${w.uk.ipa}/\u2003US /${w.us.ipa}/` : `US /${w.us.ipa}/\u2003UK /${w.uk.ipa}/`,
  });
}
