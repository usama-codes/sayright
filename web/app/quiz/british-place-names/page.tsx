import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PlaceQuiz from "@/components/PlaceQuiz";
import { ROUND, quizQuestions } from "@/lib/quiz";
import { SITE_NAME, SITE_URL, openGraph } from "@/lib/site";

const PATH = "/quiz/british-place-names";
const TITLE = "British place names pronunciation quiz";
const pool = quizQuestions();
const DESCRIPTION = `Leicester, Alnwick, Keighley: can you say them? ${ROUND} quick questions on British place names that don't sound how they look. Free, no sign-up.`;

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ${SITE_NAME}` },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: openGraph(TITLE, DESCRIPTION, PATH),
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Quiz",
      "@id": `${SITE_URL}${PATH}`,
      url: `${SITE_URL}${PATH}`,
      name: TITLE,
      description: DESCRIPTION,
      about: "Pronunciation of British place names",
      inLanguage: "en",
      isAccessibleForFree: true,
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: TITLE, item: `${SITE_URL}${PATH}` },
      ],
    },
  ],
};

export default function QuizPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <header className="headword">
        <h1>
          <b>British place names</b> pronunciation quiz
        </h1>
        <p className="gloss">
          {ROUND} places, three ways to say each one, and only one is right. The part in capitals is the
          stressed syllable, and “uh” is the lazy sound at the end of “sofa”.
        </p>
      </header>

      <PlaceQuiz pool={pool} size={ROUND} url={`${SITE_URL}${PATH}`} />

      <section className="section prose">
        <h2>Why don&apos;t British place names sound how they look?</h2>
        <p>
          Most of these names are about a thousand years old. People kept shortening them in everyday
          speech, while the spelling stayed close to the old form. That&apos;s why Leicester lost a
          syllable and Alnwick lost two of its letters.
        </p>
        <p>
          There are patterns, though: “-cester” is usually “-ster”, “-wick” often drops its w, and “-ham”
          is nearly always “-um”. Our <Link href="/blog/how-to-pronounce-british-place-names">guide to
          British place names</Link> explains the rules, and you can <Link href="/words/places">browse
          UK places by area</Link>.
        </p>
      </section>

      <section className="section">
        <details>
          <summary>All {pool.length} places and their answers</summary>
          <ul className="entries">
            {pool.map((q) => (
              <li key={q.slug}>
                <Link href={`/pronounce/${q.slug}`}>{q.word}</Link>
                <span className="resp">{q.options[0]}</span>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </>
  );
}
