import { OG_DEFAULT_ALT, OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = OG_DEFAULT_ALT;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Free pronunciation checker",
    title: "How do you say it?",
    line: "Names, brands, places, food and medicines, in American and British English",
  });
}
