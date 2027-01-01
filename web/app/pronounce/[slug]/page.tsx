import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LinkedText from "@/components/LinkedText";
import PracticeWidget from "@/components/PracticeWidget";
import StressWord from "@/components/StressWord";
import { hardSoundsIn } from "@/lib/sounds";
import JsonLd from "@/components/JsonLd";
import { postsFeaturing } from "@/lib/blog";
import { SITE_NAME, SITE_URL, fitting, openGraph } from "@/lib/site";
import { placeNote } from "@/lib/place-notes";
import { regions } from "@/lib/regions";
import { allWords, categories, displayName, getWord, mainAccent, mainReading, relatedWords, shortGloss, type Word } from "@/lib/words";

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

const ACCENT = { us: "American", uk: "British" } as const;

/** Both accents, the page's main one first. */
function readings(w: Word) {
  const main = mainAccent(w);
  return ([main, main === "us" ? "uk" : "us"] as const).map((accent) => ({ accent, ...w[accent] }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const w = getWord(slug);
  if (!w) return {};
  const name = displayName(w);
  const say = w.hint || spoken(mainReading(w).syllables);
  // Search results cut titles near 60 characters and descriptions near 160, so take the
  // fullest wording that fits: drop the site name, then the respelling, then the gloss.
  const heading = `How to pronounce ${name}`;
  const full = `${heading} (${say})`;
  const title = fitting(60, `${full} | ${SITE_NAME}`, full, `${heading} | ${SITE_NAME}`, heading);
  const gloss = shortGloss(w);
  const accents =
    w.us.ipa === w.uk.ipa
      ? `/${w.us.ipa}/ in American and British English`
      : readings(w).map((r) => `/${r.ipa}/ (${ACCENT[r.accent]})`).join(", ");
  const is = w.hint || `is pronounced ${say}`;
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
  const main = mainReading(w);
  const say = spoken(main.syllables);
  const watch = hardSoundsIn(main.phonemes);
  const related = relatedWords(w);
  const guides = postsFeaturing(w.slug);
  const sameUsUk = w.us.ipa === w.uk.ipa;
  const region = w.region ? { name: regions[w.region], path: `/words/places/${w.region}` } : null;
  const stressIdx = main.syllables.findIndex((s) => s.stressed);
  // "ow" can be read as in "low"; say which one it is.
  const readsOw = main.syllables.some((s) => s.phonemes.includes("aʊ") && s.respell.includes("ow"));
  const note = placeNote(w.slug);
  const about = w.note || w.description;

  const url = `${SITE_URL}/pronounce/${w.slug}`;
  const answer = `${w.word} is pronounced ${say}${w.hint ? ` (${w.hint})` : ""}. IPA: ${readings(w).map((r) => `/${r.ipa}/ (${ACCENT[r.accent]})`).join(", ")}.`;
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
          ...(region ? [{ "@type": "ListItem", position: 3, name: region.name, item: `${SITE_URL}${region.path}` }] : []),
          { "@type": "ListItem", position: region ? 4 : 3, name, item: url },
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
          {region ? (
            <>
              {" "}
              · <Link href={region.path}>{region.name}</Link>
            </>
          ) : (
            w.qualifier && <> · {w.qualifier}</>
          )}
        </p>
        <h1>
          How to pronounce <b>{w.word}</b>
          {w.qualifier && <span className="fine"> ({w.qualifier})</span>}
        </h1>
        <StressWord syllables={main.syllables} />
        <ul className="readings">
          {readings(w)
            .slice(0, sameUsUk ? 1 : 2)
            .map((r, i) => (
              <li key={r.accent}>
                <span className="eyebrow">{sameUsUk ? "US & UK" : r.accent.toUpperCase()}</span>
                <span className="ipa">/{r.ipa}/</span>
                {i > 0 && r.respelling !== main.respelling && <span className="resp">{r.respelling}</span>}
              </li>
            ))}
        </ul>
        {(w.hint || readsOw) && (
          <p className="gloss">
            {w.hint ? `${w.word} ${w.hint}.` : "The “ow” here rhymes with “cow”."}
          </p>
        )}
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
        defaultAccent={mainAccent(w)}
      />

      {note && (
        <section className="section prose">
          <h2>How to say {w.word}</h2>
          <p>
            <LinkedText parts={note.say} />
          </p>
          <h2>Where the name comes from</h2>
          <p>
            <LinkedText parts={note.why} />
            {w.source && (
              <>
                {" "}
                <a href={w.source} rel="nofollow noopener" target="_blank">
                  Wikipedia
                </a>
              </>
            )}
          </p>
        </section>
      )}

      {main.syllables.length > 1 && (
        <section className="section">
          <h2>Where the stress goes</h2>
          <p>
            {w.word} has {main.syllables.length} syllables. The {ordinal(stressIdx + 1)} one,{" "}
            <b>{main.syllables[stressIdx]?.respell}</b>, is the loud one: say it longer and higher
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
          <h2>{region ? `More places in ${region.name}` : `Nearby in ${categories[w.category].toLowerCase()}`}</h2>
          <ul className="neighbours">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/pronounce/${r.slug}`}>{displayName(r)}</Link>
              </li>
            ))}
          </ul>
          {region && (
            <p>
              <Link href={region.path}>How to pronounce place names in {region.name}</Link>
            </p>
          )}
        </section>
      )}
    </article>
  );
}

function ordinal(n: number): string {
  return ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"][n] ?? `${n}th`;
}
