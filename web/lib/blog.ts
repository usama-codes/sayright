import type { ReactNode } from "react";
import britishPlaceNames from "@/content/blog/british-place-names";
import commonlyMispronouncedWords from "@/content/blog/commonly-mispronounced-words";
import drugNames from "@/content/blog/drug-names";
import irishNames from "@/content/blog/irish-names";
import luxuryBrandNames from "@/content/blog/luxury-brand-names";
import techCarBrands from "@/content/blog/tech-and-car-brands";
import foodWords from "@/content/blog/food-words";
import celebrityNames from "@/content/blog/celebrity-names";
import howToReadIpa from "@/content/blog/how-to-read-ipa";

/** One featured word in a listicle post: rendered as its own h2 with stress, IPA and a practice link. */
export type Entry = { slug: string; body: ReactNode };

export type Post = {
  slug: string;
  /** The <title> and h1. Written for the search query it targets. */
  title: string;
  /** A shorter <title> for search results, when `title` is over 60 characters. */
  metaTitle?: string;
  /** Meta description: 140–160 chars, answers the query. */
  description: string;
  /** ISO date. */
  published: string;
  updated?: string;
  /** Word category this post belongs to (links back to /words/{category}). */
  category?: string;
  intro: ReactNode;
  entries?: Entry[];
  /** Free-form sections, after the entries. */
  sections?: { heading: string; body: ReactNode }[];
  /** Plain-text Q&A, emitted as FAQPage JSON-LD and rendered at the end. */
  faq?: { q: string; a: string }[];
};

// Newest first.
const posts: Post[] = [
  britishPlaceNames,
  commonlyMispronouncedWords,
  drugNames,
  luxuryBrandNames,
  irishNames,
  foodWords,
  techCarBrands,
  celebrityNames,
  howToReadIpa,
];

const bySlug = new Map(posts.map((p) => [p.slug, p]));

export function allPosts(): Post[] {
  return posts;
}

export function getPost(slug: string): Post | undefined {
  return bySlug.get(slug);
}

/** Posts that feature a word as an entry: linked from that word's page. */
export function postsFeaturing(wordSlug: string): Post[] {
  return posts.filter((p) => p.entries?.some((e) => e.slug === wordSlug));
}

export function readingMinutes(p: Post): number {
  // Rough: intro + ~90 words per entry + ~180 per section.
  const words = 150 + (p.entries?.length ?? 0) * 90 + (p.sections?.length ?? 0) * 180;
  return Math.max(3, Math.round(words / 220));
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}
