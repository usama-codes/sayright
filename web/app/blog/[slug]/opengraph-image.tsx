import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";
import { allPosts, getPost } from "@/lib/blog";
import { getWord } from "@/lib/words";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "SayRight pronunciation guide";

export function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getPost(slug)!;
  const first = p.entries?.[0] && getWord(p.entries[0].slug);
  const examples = (p.entries ?? []).slice(0, 4).map((e) => getWord(e.slug)?.word).filter(Boolean);
  return ogCard({
    kicker: "Pronunciation guide",
    // The part before the colon: the full title is too long for the card.
    title: p.title.split(":")[0],
    syllables: first ? first.us.syllables : undefined,
    line: examples.length ? `${examples.join(", ")}…` : undefined,
  });
}
