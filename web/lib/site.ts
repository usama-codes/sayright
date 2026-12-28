export const SITE_NAME = "SayRight";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const SITE_DESCRIPTION =
  "Hear how names, brands, places and medicines are pronounced, then record yourself and see which sounds you got wrong. Free, no sign-up.";
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * Per-page Open Graph fields. A page's `openGraph` replaces the layout's wholesale
 * (metadata merges are shallow), so every page re-states the shared fields here.
 */
export function openGraph(title: string, description: string, url: string, type: "website" | "article" = "website") {
  return { title, description, url, type, siteName: SITE_NAME, locale: "en_US" };
}

/** The first candidate within `max` characters, or the last one. For titles and descriptions. */
export function fitting(max: number, ...candidates: string[]): string {
  return candidates.find((c) => c.length <= max) ?? candidates[candidates.length - 1];
}
