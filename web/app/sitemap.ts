import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { allPosts } from "@/lib/blog";
import { regions } from "@/lib/regions";
import { categories, getWord } from "@/lib/words";
import sitemapWords from "@/data/sitemap-words.json";

/**
 * Only the word pages listed in data/sitemap-words.json are submitted, so a new site's small
 * crawl budget goes to its best pages. The rest stay live, linked and indexable. Add slugs
 * there as these get indexed.
 */
function submittedWords() {
  return sitemapWords.map((slug) => {
    const w = getWord(slug);
    if (!w) throw new Error(`data/sitemap-words.json: no word with slug "${slug}"`);
    return w;
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/pronunciation-checker`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/quiz/british-place-names`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/suggest`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...allPosts().map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.updated ?? p.published,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...Object.keys(categories).map((c) => ({
      url: `${SITE_URL}/words/${c}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...Object.keys(regions).map((r) => ({
      url: `${SITE_URL}/words/places/${r}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...submittedWords().map((w) => ({
      url: `${SITE_URL}/pronounce/${w.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
