import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";
import { categories, wordsInCategory } from "@/lib/words";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "A–Z list of words with how to pronounce each one";

export function generateStaticParams() {
  return Object.keys(categories).map((category) => ({ category }));
}

export default async function Image({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const examples = wordsInCategory(category).slice(0, 3).map((w) => w.word);
  return ogCard({
    kicker: `${wordsInCategory(category).length.toLocaleString("en")} words, A to Z`,
    title: `How to pronounce ${categories[category].toLowerCase()}`,
    line: examples.length ? `${examples.join(", ")}…` : undefined,
  });
}
