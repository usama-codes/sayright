import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { allWords, categories } from "@/lib/words";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/suggest`, changeFrequency: "monthly", priority: 0.3 },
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
