import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { allPosts, formatDate, readingMinutes } from "@/lib/blog";
import { SITE_NAME, SITE_URL, openGraph } from "@/lib/site";

const TITLE = "Pronunciation guides and articles";
const DESCRIPTION =
  "Guides to the names, brands, places, foods and medicines people mispronounce most, with American and British IPA and a free tool to check your own pronunciation.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: openGraph(TITLE, DESCRIPTION, "/blog"),
};

export default function BlogIndex() {
  const posts = allPosts();
  const url = `${SITE_URL}/blog`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${url}#blog`,
        url,
        name: `${SITE_NAME} pronunciation guides`,
        description: DESCRIPTION,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        blogPost: posts.map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          url: `${SITE_URL}/blog/${p.slug}`,
          datePublished: p.published,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Guides", item: url },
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
          Pronunciation <b>guides</b>
        </h1>
        <p className="gloss">{DESCRIPTION}</p>
      </header>

      <ul className="post-list">
        {posts.map((p) => (
          <li key={p.slug}>
            <h2>
              <Link href={`/blog/${p.slug}`}>{p.title}</Link>
            </h2>
            <p>{p.description}</p>
            <p className="fine">
              <time dateTime={p.published}>{formatDate(p.published)}</time> · {readingMinutes(p)} min read
              {p.entries?.length ? <> · {p.entries.length} words</> : null}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
