import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PracticeWidget from "@/components/PracticeWidget";
import StressWord from "@/components/StressWord";
import { hardSoundsIn } from "@/lib/sounds";
import JsonLd from "@/components/JsonLd";
import { postsFeaturing } from "@/lib/blog";
import { SITE_NAME, SITE_URL, fitting, openGraph } from "@/lib/site";
import { allWords, categories, displayName, getWord, relatedWords, shortGloss } from "@/lib/words";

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
  // Search results cut titles near 60 characters and descriptions near 160, so take the
  // fullest wording that fits: drop the site name, then the respelling, then the gloss.
  const heading = `How to pronounce ${name}`;
  const full = `${heading} (${say})`;
  const title = fitting(60, `${full} | ${SITE_NAME}`, full, `${heading} | ${SITE_NAME}`, heading);
  const gloss = shortGloss(w);
  const accents =
    w.us.ipa === w.uk.ipa ? `/${w.us.ipa}/ in American and British English` : `/${w.us.ipa}/ (American), /${w.uk.ipa}/ (British)`;
  const is = `is pronounced ${say}`;
  const listen = w.audio ? "Hear a real recording" : "Hear it";
  const cta = `${listen}, then record yourself and see which sounds to fix.`;
  const description = fitting(
    160,
    ...(gloss ? [`${w.word} (${gloss}) ${is}: ${accents}. ${cta}`] : []),
    `${name} ${is}: ${accents}. ${cta}`,
    `${name} ${is}: ${accents}. ${listen}, then practise it.`,
    `${name} ${is}. ${cta}`,
    `${name} ${is}. ${listen}, then practise it.`,
  );
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/pronounce/${w.slug}` },
    openGraph: openGraph(full, description, `/pronounce/${w.slug}`, "article"),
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
  const guides = postsFeaturing(w.slug);
  const sameUsUk = w.us.ipa === w.uk.ipa;
  const stressIdx = w.us.syllables.findIndex((s) => s.stressed);
  const about = w.note || w.description;

  const url = `${SITE_URL}/pronounce/${w.slug}`;
  const answer = `${w.word} is pronounced ${say}. IPA: /${w.us.ipa}/ (American), /${w.uk.ipa}/ (British).`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: `How to pronounce ${name}`,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        about: {
          "@type": "DefinedTerm",
          name: w.word,
          ...(about ? { description: about } : {}),
          ...(w.source ? { sameAs: w.source } : {}),
          inDefinedTermSet: { "@type": "DefinedTermSet", name: `${SITE_NAME}: ${categories[w.category]}`, url: `${SITE_URL}/words/${w.category}` },
        },
        ...(w.audio
          ? {
              audio: {
                "@type": "AudioObject",
                name: `${w.word} pronunciation recording`,
                contentUrl: w.audio.mp3,
                encodingFormat: "audio/mpeg",
                url: w.audio.page,
                license: "https://commons.wikimedia.org/wiki/Commons:Licensing",
              },
            }
          : {}),
      },
      // Google stopped showing FAQ rich results, but Bing and AI answer engines still read
      // FAQPage as a clean question/answer pair, and Google ignores it harmlessly.
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: `How do you pronounce ${name}?`,
            acceptedAnswer: { "@type": "Answer", text: answer },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: categories[w.category], item: `${SITE_URL}/words/${w.category}` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  };

  return (
    <article>
      <JsonLd data={jsonLd} />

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

      {guides.length > 0 && (
        <section className="section">
          <h2>Read more</h2>
          <ul className="guides">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link href={`/blog/${g.slug}#${w.slug}`}>{g.title}</Link>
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
