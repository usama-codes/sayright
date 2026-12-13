import type { Metadata } from "next";
import SuggestForm from "@/components/SuggestForm";
import { openGraph } from "@/lib/site";
import { allWords, displayName } from "@/lib/words";

const description =
  "Can't find the name, brand or place you need? Tell us and we'll add how to pronounce it, with American and British versions.";

export const metadata: Metadata = {
  title: "Suggest a word",
  description,
  alternates: { canonical: "/suggest" },
  openGraph: openGraph("Suggest a word", description, "/suggest"),
};

export default async function SuggestPage({ searchParams }: PageProps<"/suggest">) {
  const { word } = await searchParams;
  const initial = typeof word === "string" ? word.slice(0, 60) : "";
  const index = allWords().map((w) => ({ slug: w.slug, word: displayName(w) }));

  return (
    <>
      <header className="headword">
        <h1>
          <b>Suggest a word</b>
        </h1>
        <p className="gloss">
          Missing a name, brand, place or medicine? Tell us. The words people ask for most get added
          first, with American and British pronunciations and a practice recorder.
        </p>
      </header>
      <SuggestForm key={initial} index={index} initialWord={initial} />
    </>
  );
}
