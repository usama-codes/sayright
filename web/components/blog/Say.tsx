import Link from "next/link";
import { getWord } from "@/lib/words";

/**
 * Inline link to a word page with its respelling: "Worcestershire (WOO-ster-sher)".
 * Fails the build if the slug doesn't exist, so a post can never link to a 404.
 */
export default function Say({ slug, children, bare = false }: { slug: string; children?: React.ReactNode; bare?: boolean }) {
  const w = getWord(slug);
  if (!w) throw new Error(`Blog: unknown word slug "${slug}"`);
  return (
    <>
      <Link href={`/pronounce/${w.slug}`}>{children ?? w.word}</Link>
      {!bare && <span className="say-resp"> ({w.us.respelling})</span>}
    </>
  );
}
