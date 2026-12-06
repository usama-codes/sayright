import type { Syllable } from "@/lib/words";

/**
 * The respelling, set so stress is visible: the stressed syllable is wide and
 * heavy, the others narrow and light. "WOO·ster·sher" looks how it sounds.
 */
export default function StressWord({
  syllables,
  size = "xl",
}: {
  syllables: Syllable[];
  size?: "xl" | "md";
}) {
  const spoken = syllables.map((s) => s.respell).join(" ");
  return (
    <span className={`stressword ${size}`} aria-label={`Pronounced ${spoken}`}>
      {syllables.map((s, i) => (
        <span key={i} aria-hidden="true">
          <span className={s.stressed ? "syl-on" : "syl-off"}>{s.respell}</span>
          {i < syllables.length - 1 && (
            <span className={s.wordEnd ? "gap" : "dot"}>{s.wordEnd ? " " : "·"}</span>
          )}
        </span>
      ))}
    </span>
  );
}
