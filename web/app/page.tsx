import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PracticeWidget from "@/components/PracticeWidget";
import StressWord from "@/components/StressWord";
import WordSearch from "@/components/WordSearch";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, openGraph } from "@/lib/site";
import { allWords, categories, displayName, getWord, wordsInCategory } from "@/lib/words";

const DEMO = "worcestershire";
const TITLE = `${SITE_NAME}: how to pronounce names, brands and places`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  alternates: { canonical: "/" },
  openGraph: openGraph(TITLE, SITE_DESCRIPTION, "/"),
};

// WebSite (with a stable @id) is what Google reads for the site name shown in results.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: ["Say Right", "SayRight pronunciation checker"],
      description: SITE_DESCRIPTION,
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      name: `${SITE_NAME} pronunciation checker`,
      url: `${SITE_URL}/`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser with a microphone)",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description:
        "Record yourself saying a word and get sound-by-sound feedback against American or British pronunciation.",
    },
  ],
};

export default function Home() {
  const demo = getWord(DEMO) ?? allWords()[0];
  const index = allWords().map((w) => ({ slug: w.slug, word: displayName(w) }));

  return (
    <>
      <JsonLd data={jsonLd} />
      <section className="thesis" aria-labelledby="thesis-title">
        <h1 id="thesis-title">
          How do you say <b>{demo.word}</b>?
        </h1>
        <StressWord syllables={demo.us.syllables} />
        <p className="lede">
          The big part is the stressed syllable. Hear it, say it into your mic, and you&apos;ll see
          which sounds you got right and which to fix. It&apos;s a free pronunciation checker for{" "}
          {allWords().length.toLocaleString("en")} names, brands, places, foods and medical terms, in
          American and British English.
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

      <p>
        <b>Think you can say Leicester and Keighley?</b>{" "}
        <Link href="/quiz/british-place-names">Take the British place names quiz</Link>.
      </p>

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
