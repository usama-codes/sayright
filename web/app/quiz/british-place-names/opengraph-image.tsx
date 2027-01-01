import { OG_SIZE, OG_TYPE, ogCard } from "@/lib/og";

export const alt = "British place names pronunciation quiz";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function Image() {
  return ogCard({
    kicker: "10 quick questions",
    title: "Can you say these British place names?",
    line: "Leicester, Alnwick, Keighley, Slough…",
  });
}
