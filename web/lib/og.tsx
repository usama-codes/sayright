import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";
import type { Syllable } from "@/lib/words";

// Shared renderer for social share cards (og:image / twitter:image).
// Gentium Book Plus is the site's IPA face; its TTFs live in assets/fonts because
// next/og (Satori) can't read the woff2 files next/font downloads.

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const C = { paper: "#eef1ed", sheet: "#f8faf7", ink: "#17201c", graphite: "#5a6660", rule: "#cdd5cf", teal: "#0d6b61" };

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: "normal" }[]> | undefined;
function loadFonts() {
  fonts ??= Promise.all(
    ([["Regular", 400], ["Bold", 700]] as const).map(async ([file, weight]) => ({
      name: "Gentium",
      data: await readFile(join(process.cwd(), "assets/fonts", `GentiumBookPlus-${file}.ttf`)),
      weight,
      style: "normal" as const,
    })),
  );
  return fonts;
}

type Card = {
  kicker: string;
  title: string;
  /** Respelled syllables; the stressed one is drawn in caps and teal. */
  syllables?: Pick<Syllable, "respell" | "stressed" | "wordEnd">[];
  /** Secondary line, e.g. IPA or a tagline. */
  line?: string;
};

export async function ogCard({ kicker, title, syllables, line }: Card) {
  // Scale type down for long entries so the card never overflows its 630px height.
  const titleSize = title.length > 24 ? 64 : title.length > 16 ? 88 : 120;
  const sylSize = (syllables?.length ?? 0) > 6 ? 48 : 64;
  const lineSize = (line?.length ?? 0) > 48 ? 30 : 40;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: C.paper,
          color: C.ink,
          fontFamily: "Gentium",
          padding: "64px 80px",
          borderTop: `14px solid ${C.teal}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: C.graphite }}>{kicker}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: titleSize, fontWeight: 700, lineHeight: 1.05 }}>{title}</div>
          {syllables && syllables.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", fontSize: sylSize, marginTop: 24 }}>
              {syllables.flatMap((s, i) => [
                <span
                  key={i}
                  style={{ color: s.stressed ? C.teal : C.graphite, fontWeight: s.stressed ? 700 : 400 }}
                >
                  {s.stressed ? s.respell.toUpperCase() : s.respell}
                </span>,
                i < syllables.length - 1 ? (
                  <span key={`${i}-sep`} style={{ color: C.graphite }}>
                    {s.wordEnd ? " " : "·"}
                  </span>
                ) : null,
              ])}
            </div>
          )}
          {line && <div style={{ display: "flex", fontSize: lineSize, color: C.graphite, marginTop: 16 }}>{line}</div>}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            borderTop: `2px solid ${C.rule}`,
            paddingTop: 24,
            fontSize: 30,
            color: C.graphite,
          }}
        >
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
            <span style={{ color: C.teal }}>say</span>
            <span>·right</span>
          </div>
          <div style={{ display: "flex" }}>Hear it. Say it. See which sounds to fix.</div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
}

export const OG_DEFAULT_ALT = `${SITE_NAME}: hear how names, brands and places are pronounced, then check your own pronunciation`;
