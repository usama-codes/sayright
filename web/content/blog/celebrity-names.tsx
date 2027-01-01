import Link from "next/link";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-celebrity-names",
  title: "How to pronounce celebrity names: Timothée, Joaquin, Giannis and more",
  metaTitle: "How to pronounce celebrity names: Timothée, Joaquin & more",
  description:
    "Timothée Chalamet, Joaquin Phoenix, Ralph Fiennes, Giannis Antetokounmpo, Luka Dončić: how to pronounce the famous names people most often get wrong.",
  published: "2026-12-18",
  category: "names",
  intro: (
    <>
      <p>
        Actors, musicians and athletes now come from everywhere, and their names come with them. Some
        follow the rules of their own language (Joaquin, Timothée), some follow old English habits that
        nobody would guess (Ralph Fiennes), and some just have more syllables than you&apos;re ready for
        (Antetokounmpo).
      </p>
      <p>
        Here&apos;s how to say 15 of the most looked-up famous names, as the people themselves say them.
      </p>
    </>
  ),
  entries: [
    {
      slug: "timothee",
      body: (
        <p>
          tee-moh-TAY. The French form of Timothy, with the stress on the final é. Timothée Chalamet&apos;s
          surname is SHAL-uh-may.
        </p>
      ),
    },
    {
      slug: "joaquin",
      body: (
        <p>
          wah-KEEN. In Spanish the J is a breathy h-like sound that English speakers hear as a w here. Not
          &ldquo;JO-uh-kwin&rdquo;.
        </p>
      ),
    },
    {
      slug: "ralph-fiennes",
      body: (
        <p>
          rayf fynz. &ldquo;Ralph&rdquo; as &ldquo;Rafe&rdquo; is an old upper-class English pronunciation,
          and &ldquo;Fiennes&rdquo; rhymes with &ldquo;fines&rdquo;.
        </p>
      ),
    },
    {
      slug: "saoirse-ronan",
      body: (
        <p>
          SUR-shuh ROH-nuhn. The actress has corrected interviewers on it many times. For more Irish names,
          see <Link href="/blog/how-to-pronounce-irish-names">how to pronounce Irish names</Link>.
        </p>
      ),
    },
    {
      slug: "zendaya",
      body: <p>zen-DAY-uh, three syllables, stress on the middle.</p>,
    },
    {
      slug: "rami-malek",
      body: <p>RAH-mee MAL-ik. The stress in Malek is on the first syllable.</p>,
    },
    {
      slug: "charlize-theron",
      body: (
        <p>
          shar-LEEZ THAIR-un. The &ldquo;Th&rdquo; in Theron is a th sound in English (in Afrikaans it&apos;s
          a plain t), and the stress is on the first syllable.
        </p>
      ),
    },
    {
      slug: "beyonce",
      body: <p>bee-YON-say. Three syllables, stress in the middle.</p>,
    },
    {
      slug: "rihanna",
      body: <p>ree-AN-uh. The middle is the &ldquo;a&rdquo; of &ldquo;Anna&rdquo;, not &ldquo;ree-AH-nuh&rdquo;.</p>,
    },
    {
      slug: "cara-delevingne",
      body: <p>KAH-ruh del-uh-VEEN. The &ldquo;-ingne&rdquo; ending is just &ldquo;-een&rdquo;.</p>,
    },
    {
      slug: "giannis-antetokounmpo",
      body: (
        <p>
          YAH-nis ahn-teh-tuh-KOOM-poh. YAH-nis is the Greek form of John. Break the surname into
          five beats and put the weight on KOOM. (He&apos;s called &ldquo;the Greek
          Freak&rdquo; partly because nobody could say the surname.)
        </p>
      ),
    },
    {
      slug: "luka-doncic",
      body: (
        <p>
          LOO-kuh DON-chich. The č and ć in Slovenian are both &ldquo;ch&rdquo; sounds, so it&apos;s not
          &ldquo;DON-sick&rdquo;.
        </p>
      ),
    },
    {
      slug: "joel-embiid",
      body: <p>joh-EL em-BEED. Two syllables in each name, stress on the second of each.</p>,
    },
    {
      slug: "nguyen",
      body: (
        <p>
          The most common Vietnamese surname. The usual English approximation is <b>win</b>; in Vietnamese
          it starts with an &ldquo;ng&rdquo; sound (as at the end of &ldquo;sing&rdquo;), closer to
          &ldquo;ngwin&rdquo;.
        </p>
      ),
    },
    {
      slug: "hakeem-olajuwon",
      body: <p>hah-KEEM uh-LY-zhoo-on. The J in Olajuwon is a soft &ldquo;zh&rdquo;, and the stress is on LY.</p>,
    },
  ],
  sections: [
    {
      heading: "When in doubt, ask",
      body: (
        <p>
          The right pronunciation of a name is whatever its owner uses, which can differ from the
          &ldquo;rules&rdquo; of the language it comes from. If you&apos;re going to say someone&apos;s name
          on a podcast, in a speech or in a meeting, it&apos;s worth checking. Hundreds more are in the{" "}
          <Link href="/words/names">names A–Z</Link>, and if one&apos;s missing you can{" "}
          <Link href="/suggest">suggest it</Link>.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce Timothée Chalamet?",
      a: "tee-moh-TAY SHAL-uh-may. Timothée is the French form of Timothy, stressed on the final syllable.",
    },
    {
      q: "How do you pronounce Ralph Fiennes?",
      a: "Rafe Fines (rayf fynz). 'Ralph' as 'Rafe' is an old upper-class English pronunciation.",
    },
    {
      q: "How do you pronounce Giannis Antetokounmpo?",
      a: "YAH-nis ahn-teh-tuh-KOOM-poh. Giannis is the Greek form of John.",
    },
  ],
};

export default post;
