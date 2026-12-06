import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PracticeWidget from "@/components/PracticeWidget";
import StressWord from "@/components/StressWord";
import { hardSoundsIn } from "@/lib/sounds";
import { SITE_URL } from "@/lib/site";
import { allWords, categories, displayName, getWord, relatedWords } from "@/lib/words";

type Params = { params: Promise<{ slug: string }> };

// Only curated pages exist; anything else is a real 404 (no soft-404s for SEO).
export const dynamicParams = false;

export function generateStaticParams() {
  return allWords().map((w) => ({ slug: w.slug }));
}

function spoken(syllables: { respell: string; stressed: boolean; wordEnd: boolean }[]): string {
  return syllables
    .map((s, i) => (s.stressed ? s.respell.toUpperCase() : s.respell) + (i < syllables.length - 1 ? (s.wordEnd ? " " : "-") : ""))
    .join("");
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const w = getWord(slug);
  if (!w) return {};
  const name = displayName(w);
  const say = spoken(w.us.syllables);
  const title = `How to pronounce ${name} (${say})`;
  const description = `${w.word} is pronounced ${say}: /${w.us.ipa}/ in American English, /${w.uk.ipa}/ in British English.${w.audio ? " Hear a real recording," : " Hear it,"} then record yourself and see which sounds to fix.`;
  return {
    title,
    description,
    alternates: { canonical: `/pronounce/${w.slug}` },
    openGraph: { title, description, url: `/pronounce/${w.slug}` },
  };
}

export default async function WordPage({ params }: Params) {
  const { slug } = await params;
  const w = getWord(slug);
  if (!w) notFound();

  const name = displayName(w);
  const say = spoken(w.us.syllables);
  const watch = hardSoundsIn(w.us.phonemes);
  const related = relatedWords(w);
  const sameUsUk = w.us.ipa === w.uk.ipa;
  const stressIdx = w.us.syllables.findIndex((s) => s.stressed);
  const about = w.note || w.description;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How do you pronounce ${name}?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${w.word} is pronounced ${say}. IPA: /${w.us.ipa}/ (American), /${w.uk.ipa}/ (British).`,
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: categories[w.category], item: `${SITE_URL}/words/${w.category}` },
          { "@type": "ListItem", position: 3, name },
        ],
      },
    ],
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="headword">
        <p className="crumbs">
          <Link href={`/words/${w.category}`}>{categories[w.category]}</Link>
          {w.qualifier && <> · {w.qualifier}</>}
        </p>
        <h1>
          How to pronounce <b>{w.word}</b>
          {w.qualifier && <span className="fine"> ({w.qualifier})</span>}
        </h1>
        <StressWord syllables={w.us.syllables} />
        <ul className="readings">
          <li>
            <span className="eyebrow">{sameUsUk ? "US & UK" : "US"}</span>
            <span className="ipa">/{w.us.ipa}/</span>
          </li>
          {!sameUsUk && (
            <li>
              <span className="eyebrow">UK</span>
              <span className="ipa">/{w.uk.ipa}/</span>
            </li>
          )}
        </ul>
        {about && (
          <p className="gloss">
            {about}
            {w.source && (
              <>
                {" "}
                <a href={w.source} rel="nofollow noopener" target="_blank">
                  Source
                </a>
              </>
            )}
          </p>
        )}
      </header>

      <PracticeWidget
        text={w.word}
        speakAs={w.sayAs}
        ipa={{ us: w.us.ipa, uk: w.uk.ipa }}
        recording={w.audio}
      />

      {w.us.syllables.length > 1 && (
        <section className="section">
          <h2>Where the stress goes</h2>
          <p>
            {w.word} has {w.us.syllables.length} syllables. The {ordinal(stressIdx + 1)} one,{" "}
            <b>{w.us.syllables[stressIdx]?.respell}</b>, is the loud one: say it longer and higher
            than the rest. The others are short and relaxed.
          </p>
        </section>
      )}

      {watch.length > 0 && (
        <section className="section">
          <h2>Sounds people get wrong in {w.word}</h2>
          <ul className="sounds">
            {watch.map((s) => (
              <li key={s.symbol}>
                <span className="ipa" aria-hidden="true">
                  {s.symbol}
                </span>
                <span>
                  <b>The {s.name} sound</b>
                  {s.how}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="section">
          <h2>Nearby in {categories[w.category].toLowerCase()}</h2>
          <ul className="neighbours">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/pronounce/${r.slug}`}>{displayName(r)}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function ordinal(n: number): string {
  return ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"][n] ?? `${n}th`;
}
