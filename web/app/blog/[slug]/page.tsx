import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import StressWord from "@/components/StressWord";
import { allPosts, formatDate, getPost, readingMinutes } from "@/lib/blog";
import { SITE_NAME, SITE_URL, fitting, openGraph } from "@/lib/site";
import { categories, getWord } from "@/lib/words";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) return {};
  return {
    // Long headlines go without the site name so search results show them whole.
    title: { absolute: p.metaTitle ?? fitting(60, `${p.title} | ${SITE_NAME}`, p.title) },
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      ...openGraph(p.title, p.description, `/blog/${p.slug}`, "article"),
      publishedTime: p.published,
      modifiedTime: p.updated ?? p.published,
    },
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const p = getPost(slug);
  if (!p) notFound();

  const url = `${SITE_URL}/blog/${p.slug}`;
  const entries = (p.entries ?? []).map((e) => {
    const w = getWord(e.slug);
    if (!w) throw new Error(`Blog "${p.slug}": unknown word slug "${e.slug}"`);
    return { ...e, w };
  });
  const more = allPosts().filter((o) => o.slug !== p.slug).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        mainEntityOfPage: url,
        url,
        headline: p.title,
        description: p.description,
        datePublished: p.published,
        dateModified: p.updated ?? p.published,
        inLanguage: "en",
        image: `${url}/opengraph-image`,
        author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
        publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
        ...(entries.length
          ? {
              about: entries.map(({ w }) => ({
                "@type": "DefinedTerm",
                name: w.word,
                url: `${SITE_URL}/pronounce/${w.slug}`,
              })),
            }
          : {}),
      },
      ...(entries.length
        ? [
            {
              "@type": "ItemList",
              name: p.title,
              numberOfItems: entries.length,
              itemListElement: entries.map(({ w }, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: w.word,
                url: `${SITE_URL}/pronounce/${w.slug}`,
              })),
            },
          ]
        : []),
      ...(p.faq?.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: p.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: p.title, item: url },
        ],
      },
    ],
  };

  return (
    <article className="post">
      <JsonLd data={jsonLd} />
      <header className="headword">
        <p className="crumbs">
          <Link href="/blog">Guides</Link>
          {p.category && categories[p.category] && (
            <>
              {" "}
              · <Link href={`/words/${p.category}`}>{categories[p.category]}</Link>
            </>
          )}
        </p>
        <h1 className="post-title">{p.title}</h1>
        <p className="fine">
          <time dateTime={p.updated ?? p.published}>{formatDate(p.updated ?? p.published)}</time> ·{" "}
          {readingMinutes(p)} min read
        </p>
      </header>

      <div className="prose">{p.intro}</div>

      {entries.length > 0 && (
        <nav className="toc" aria-label="Words in this guide">
          <span className="eyebrow">In this guide</span>
          <ol>
            {entries.map(({ w }) => (
              <li key={w.slug}>
                <a href={`#${w.slug}`}>{w.word}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {entries.map(({ w, body }, i) => {
        const sameUsUk = w.us.ipa === w.uk.ipa;
        return (
          <section key={w.slug} id={w.slug} className="entry">
            <h2>
              <span className="entry-n">{i + 1}.</span> {w.word}
            </h2>
            <StressWord syllables={w.us.syllables} size="md" />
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
            <div className="prose">{body}</div>
            <p className="entry-cta">
              <Link href={`/pronounce/${w.slug}`}>
                Hear {w.word} and check your pronunciation <span aria-hidden="true">→</span>
              </Link>
            </p>
          </section>
        );
      })}

      {p.sections?.map((s) => (
        <section key={s.heading} className="section prose">
          <h2>{s.heading}</h2>
          {s.body}
        </section>
      ))}

      {p.faq?.length ? (
        <section className="section prose faq">
          <h2>Frequently asked questions</h2>
          {p.faq.map((f) => (
            <div key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </section>
      ) : null}

      <aside className="post-cta">
        <h2>Say it, then see what you got wrong</h2>
        <p>
          Every word on {SITE_NAME} has a practice box: hear it, record yourself, and get sound-by-sound
          feedback in American or British English. Free, no sign-up, and recordings are never stored.
        </p>
        <Link className="btn" href={p.category ? `/words/${p.category}` : "/"}>
          {p.category && categories[p.category] ? `Browse all ${categories[p.category].toLowerCase()}` : "Try the checker"}
        </Link>
      </aside>

      <section className="section more-posts">
        <h2>More guides</h2>
        <ul>
          {more.map((o) => (
            <li key={o.slug}>
              <Link href={`/blog/${o.slug}`}>{o.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
