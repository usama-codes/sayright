import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, openGraph } from "@/lib/site";
import { regions, wordsInRegion } from "@/lib/regions";
import { byInitial, categories, displayName, mainReading, wordsInCategory } from "@/lib/words";

type Params = { params: Promise<{ category: string }> };

// Only real categories exist; anything else is a real 404 (no soft-404s for SEO).
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(categories).map((category) => ({ category }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const name = categories[category];
  if (!name) return {};
  const title = `How to pronounce ${name.toLowerCase()}: A–Z`;
  const description = `${wordsInCategory(category).length.toLocaleString("en")} ${name.toLowerCase()} people often mispronounce, A to Z. Hear each one, then record yourself and see which sounds to fix.`;
  return {
    title,
    description,
    alternates: { canonical: `/words/${category}` },
    openGraph: openGraph(title, description, `/words/${category}`),
  };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const name = categories[category];
  if (!name) notFound();
  const groups = byInitial(wordsInCategory(category));
  const url = `${SITE_URL}/words/${category}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": url,
        url,
        name: `How to pronounce ${name.toLowerCase()}`,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <header className="headword">
        <p className="crumbs">
          <Link href="/">Home</Link>
        </p>
        <h1>
          How to pronounce <b>{name.toLowerCase()}</b>
        </h1>
        <p className="gloss">
          {wordsInCategory(category).length.toLocaleString("en")} entries. Each shows where the
          stress falls, gives American and British IPA, and lets you check your own pronunciation.
        </p>
      </header>

      {category === "places" && (
        <section className="section">
          <h2>UK places by area</h2>
          <ul className="neighbours">
            {Object.entries(regions).map(([slug, label]) => (
              <li key={slug}>
                <Link href={`/words/places/${slug}`}>{label}</Link> ({wordsInRegion(slug).length})
              </li>
            ))}
          </ul>
          <p>
            Think you know them? <Link href="/quiz/british-place-names">Take the British place names quiz</Link>.
          </p>
        </section>
      )}

      <nav aria-label="Jump to letter">
        <ul className="letters">
          {groups.map(([letter]) => (
            <li key={letter}>
              <a href={`#${letter}`}>{letter}</a>
            </li>
          ))}
        </ul>
      </nav>

      {groups.map(([letter, list]) => (
        <section key={letter} id={letter} className="letter-group" aria-label={letter}>
          <h2>{letter}</h2>
          <ul className="entries">
            {list.map((w) => (
              <li key={w.slug}>
                <Link href={`/pronounce/${w.slug}`}>{displayName(w)}</Link>
                <span className="resp">{mainReading(w).respelling}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
