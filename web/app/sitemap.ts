import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { allPosts } from "@/lib/blog";
import { allWords, categories } from "@/lib/words";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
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
    ...allWords().map((w) => ({
      url: `${SITE_URL}/pronounce/${w.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
