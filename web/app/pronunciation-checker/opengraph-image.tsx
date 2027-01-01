import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "Free online pronunciation checker";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Free, no sign-up",
    title: "Check your English pronunciation",
    line: "Say a word, see which sounds to fix",
  });
}
