import Link from "next/link";
import type { TextPart } from "@/lib/linked";
import { mainReading } from "@/lib/words";

/** Text with [[slug]] links, each followed by its respelling. */
export default function LinkedText({ parts }: { parts: TextPart[] }) {
  return parts.map((p, i) =>
    typeof p === "string" ? (
      p
    ) : (
      <span key={i}>
        <Link href={`/pronounce/${p.slug}`}>{p.word}</Link> ({mainReading(p).respelling})
      </span>
    ),
  );
}
