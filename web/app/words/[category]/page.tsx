import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { byInitial, categories, displayName, wordsInCategory } from "@/lib/words";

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
  return {
    title: `How to pronounce ${name.toLowerCase()}: A–Z`,
    description: `${wordsInCategory(category).length} ${name.toLowerCase()} people often mispronounce, A to Z. Hear each one, then record yourself and see which sounds to fix.`,
    alternates: { canonical: `/words/${category}` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const name = categories[category];
  if (!name) notFound();
  const groups = byInitial(wordsInCategory(category));

  return (
    <>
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
                <span className="resp">{w.us.syllables.map((s) => (s.stressed ? s.respell.toUpperCase() : s.respell)).join("·")}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
