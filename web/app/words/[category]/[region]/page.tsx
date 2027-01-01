import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import LinkedText from "@/components/LinkedText";
import { SITE_NAME, SITE_URL, fitting, openGraph } from "@/lib/site";
import { regionIntro, regionPatterns, regions, wordsInRegion } from "@/lib/regions";
import { categories, displayName, mainReading, type Word } from "@/lib/words";

type Params = { params: Promise<{ category: string; region: string }> };

// Only places have regions; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(regions).map((region) => ({ category: "places", region }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { region } = await params;
  const name = regions[region];
  if (!name) return {};
  const list = wordsInRegion(region);
  const heading = `How to pronounce ${name} place names`;
  const title = fitting(60, `${heading} | ${SITE_NAME}`, heading, `${name} place names`);
  const examples = regionIntro(region)
    .filter((p): p is Word => typeof p !== "string")
    .slice(0, 3)
    .map((w) => `${w.word} (${mainReading(w).respelling})`);
  const lead = `How to say ${list.length} ${name} place names`;
  const description = fitting(
    160,
    `${lead}: ${examples.join(", ")} and more. Hear each one and check your own pronunciation.`,
    `${lead}: ${examples.slice(0, 2).join(", ")} and more. Hear each one and check yours.`,
    `${lead}. Hear each one and check your own pronunciation.`,
  );
  const path = `/words/places/${region}`;
  return { title: { absolute: title }, description, alternates: { canonical: path }, openGraph: openGraph(heading, description, path) };
}

function Place({ w }: { w: Word }) {
  return (
    <>
      <Link href={`/pronounce/${w.slug}`}>{w.word}</Link> ({mainReading(w).respelling})
    </>
  );
}

export default async function RegionPage({ params }: Params) {
  const { region } = await params;
  const name = regions[region];
  if (!name) notFound();
  const list = wordsInRegion(region);
  const patterns = regionPatterns(region);
  const url = `${SITE_URL}/words/places/${region}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: `How to pronounce ${name} place names`,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: categories.places, item: `${SITE_URL}/words/places` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <header className="headword">
        <p className="crumbs">
          <Link href="/words/places">{categories.places}</Link>
        </p>
        <h1>
          How to pronounce <b>{name}</b> place names
        </h1>
        <p className="gloss">
          <LinkedText parts={regionIntro(region)} />
        </p>
      </header>

      <section className="section">
        <h2>
          {list.length} places in {name}
        </h2>
        <ul className="entries">
          {list.map((w) => (
            <li key={w.slug}>
              <Link href={`/pronounce/${w.slug}`}>{displayName(w)}</Link>
              <span className="resp">{mainReading(w).respelling}</span>
            </li>
          ))}
        </ul>
        <p className="fine">
          Respellings show British pronunciation, with the stressed syllable in capitals. Open a place to
          hear it and check your own.
        </p>
        <p>
          <Link href="/quiz/british-place-names">Test yourself with the British place names quiz</Link>
        </p>
      </section>

      {patterns.length > 0 && (
        <section className="section">
          <h2>Spelling patterns to know</h2>
          <ul className="guides">
            {patterns.map((p) => (
              <li key={p.spelling}>
                <b>{p.spelling}</b> {p.rule}{" "}
                {p.places.slice(0, 4).map((w, i) => (
                  <span key={w.slug}>
                    {i > 0 && ", "}
                    <Place w={w} />
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="section">
        <h2>Other areas</h2>
        <ul className="neighbours">
          {Object.entries(regions)
            .filter(([slug]) => slug !== region)
            .map(([slug, label]) => (
              <li key={slug}>
                <Link href={`/words/places/${slug}`}>{label}</Link>
              </li>
            ))}
        </ul>
      </section>
    </>
  );
}
