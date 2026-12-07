import Link from "next/link";
import PracticeWidget from "@/components/PracticeWidget";
import StressWord from "@/components/StressWord";
import WordSearch from "@/components/WordSearch";
import { allWords, categories, displayName, getWord, wordsInCategory } from "@/lib/words";

const DEMO = "worcestershire";

export default function Home() {
  const demo = getWord(DEMO) ?? allWords()[0];
  const index = allWords().map((w) => ({ slug: w.slug, word: displayName(w) }));

  return (
    <>
      <section className="thesis" aria-labelledby="thesis-title">
        <h1 id="thesis-title">
          How do you say <b>{demo.word}</b>?
        </h1>
        <StressWord syllables={demo.us.syllables} />
        <p className="lede">
          The big part is the stressed syllable. Hear it, say it into your mic, and you&apos;ll see
          which sounds you got right and which to fix.
        </p>
      </section>

      <PracticeWidget
        text={demo.word}
        speakAs={demo.sayAs}
        ipa={{ us: demo.us.ipa, uk: demo.uk.ipa }}
        recording={demo.audio}
      />

      <section className="search" aria-labelledby="search-title">
        <h2 id="search-title" className="eyebrow" style={{ marginBottom: 10 }}>
          Look up another word
        </h2>
        <WordSearch index={index} />
      </section>

      <ul className="topics">
        {Object.entries(categories).map(([slug, name]) => {
          const list = wordsInCategory(slug);
          if (!list.length) return null;
          return (
            <li key={slug}>
              <h2>
                <Link href={`/words/${slug}`}>{name}</Link>
              </h2>
              <p className="count">{list.length.toLocaleString("en")} words</p>
              <ul>
                {list.slice(0, 5).map((w) => (
                  <li key={w.slug}>
                    <Link href={`/pronounce/${w.slug}`}>{displayName(w)}</Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      <p className="fine suggest-cta">
        Can&apos;t find a name or word? <Link href="/suggest">Suggest it</Link> and we&apos;ll add it.
      </p>
    </>
  );
}
