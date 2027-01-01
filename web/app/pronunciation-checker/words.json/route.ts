import type { CheckerWord } from "@/lib/checker";
import { allWords, displayName, mainAccent } from "@/lib/words";

// Built once: the checker downloads it on first use, so the page itself stays small.
export const dynamic = "force-static";

export function GET() {
  const words: CheckerWord[] = allWords().map((w) => ({
    slug: w.slug,
    word: w.word,
    label: displayName(w),
    sayAs: w.sayAs,
    us: w.us.ipa,
    uk: w.uk.ipa,
    accent: mainAccent(w),
    audio: w.audio,
  }));
  return Response.json(words, { headers: { "X-Robots-Tag": "noindex" } });
}
