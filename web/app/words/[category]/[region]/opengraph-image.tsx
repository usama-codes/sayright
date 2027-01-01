import { notFound } from "next/navigation";
import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";
import { regions, wordsInRegion } from "@/lib/regions";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "How to pronounce place names in this part of the UK";

// Drawn on first request, then cached, like the word cards.
export function generateStaticParams() {
  return [];
}

export default async function Image({ params }: { params: Promise<{ region: string }> }) {
  const { region } = await params;
  const name = regions[region];
  if (!name) notFound();
  const list = wordsInRegion(region);
  return ogCard({
    kicker: `${list.length} UK places`,
    title: `How to pronounce ${name} place names`,
    line: `${list.slice(0, 3).map((w) => w.word).join(", ")}…`,
  });
}
