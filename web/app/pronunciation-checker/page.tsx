import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PronunciationChecker from "@/components/PronunciationChecker";
import { MAX_TEXT } from "@/lib/checker";
import { SITE_NAME, SITE_URL, openGraph } from "@/lib/site";

const PATH = "/pronunciation-checker";
const TITLE = "Free pronunciation checker online";
const DESCRIPTION =
  "Type any English word, say it into your mic and see which sounds you got right and which to fix. American or British. Free, no sign-up.";

// The first is ready to record on arrival. Each has a sound learners often swap or drop.
const EXAMPLES = ["thorough", "world", "very", "sheep", "comfortable", "clothes", "Worcestershire"];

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
      "@type": "WebApplication",
      "@id": `${SITE_URL}${PATH}`,
      name: `${SITE_NAME} pronunciation checker`,
      url: `${SITE_URL}${PATH}`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser with a microphone)",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: DESCRIPTION,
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

export default function CheckerPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <header className="headword">
        <h1>
          Free online <b>pronunciation checker</b>
        </h1>
        <p className="gloss">
          Type a word, press Record and say it. You&apos;ll see each sound you made next to the one you
          were aiming for.
        </p>
      </header>

      <PronunciationChecker initial={EXAMPLES[0]} examples={EXAMPLES} />

      <section className="section prose">
        <h2>How to check your pronunciation</h2>
        <ol>
          <li>Type an English word, a name or a short phrase of up to {MAX_TEXT} characters.</li>
          <li>Pick American or British, then press “Hear it” to listen first.</li>
          <li>Press Record, allow the microphone and say it once. You have five seconds.</li>
          <li>Look at the sounds marked as different or left out, read the tip and try again.</li>
        </ol>
      </section>

      <section className="section prose">
        <h2>What the score means</h2>
        <p>
          The score out of 100 is how closely your sounds match the target, one by one. In our tests,
          recordings of native speakers averaged 95, so treat 85 and above as good, not as a near miss.
          One wrong sound costs more in a short word than in a long one.
        </p>
        <p>
          It checks sounds only. It doesn&apos;t score which syllable you stress, your rhythm or your
          intonation, so listen for those yourself. Background noise can also make it mishear you. If a
          result looks wrong, move closer to the mic and record again.
        </p>
      </section>

      <section className="section prose">
        <h2>Sounds worth checking first</h2>
        <ul>
          <li>
            <b>th</b>, as in “think” and “this”: often said as t, s, d or z. Your tongue should rest
            between your teeth.
          </li>
          <li>
            <b>v and w</b>, as in “very” and “wine”: for v, your top teeth touch your lower lip. For w,
            they don&apos;t.
          </li>
          <li>
            <b>Short i and long ee</b>, as in “ship” and “sheep”: the first is relaxed, the second is
            longer, with spread lips.
          </li>
          <li>
            <b>r and l</b>, as in “rural” and “world”: your tongue tip touches the ridge behind your top
            teeth for l, and touches nothing for r.
          </li>
        </ul>
        <p>
          Results use phonetic symbols. Our <Link href="/blog/how-to-read-ipa">guide to reading IPA</Link>{" "}
          explains each one, and the{" "}
          <Link href="/blog/commonly-mispronounced-english-words">most commonly mispronounced words</Link> are a
          good place to practise.
        </p>
      </section>

      <section className="section prose">
        <h2>Common questions</h2>
        <h3>Is it really free?</h3>
        <p>Yes. There&apos;s no account, no trial and no daily limit.</p>
        <h3>What happens to my recording?</h3>
        <p>It&apos;s sent to our server to be checked, then deleted. We never store it.</p>
        <h3>Can it check names?</h3>
        <p>
          Yes. Names, brands and places in our <Link href="/">dictionary</Link> are checked against their
          real pronunciation. For any other name, the checker works it out from the spelling, which can
          be wrong, so press “Hear it” first.
        </p>
        <h3>Can it check a whole sentence?</h3>
        <p>
          Only a short one that you can say in five seconds. Single words give the clearest feedback.
        </p>
        <h3>Why isn&apos;t the microphone working?</h3>
        <p>
          Your browser has probably blocked it. Open the site settings next to the address bar, allow the
          microphone and press Record again.
        </p>
      </section>
    </>
  );
}
