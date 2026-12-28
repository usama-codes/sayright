import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "SayRight pronunciation guides and articles";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Guides and articles",
    title: "Pronunciation guides",
    line: "Names, brands, places, foods and medicines people get wrong",
  });
}
