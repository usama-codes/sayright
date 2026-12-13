import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "Suggest a name, brand or place to add to SayRight";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Missing a word?",
    title: "Suggest a word",
    line: "Names, brands, places and medicines people ask for most get added first",
  });
}
