import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-luxury-brand-names",
  title: "How to pronounce luxury brand names: Hermès, Givenchy, Moët and more",
  metaTitle: "How to pronounce luxury brands: Hermès, Givenchy, Moët",
  description:
    "Hermès, Givenchy, Moët, Louboutin, Loewe, Porsche: how to pronounce the fashion, watch and champagne brands people most often get wrong.",
  published: "2026-12-18",
  category: "brands",
  intro: (
    <>
      <p>
        Luxury brands are mostly named after their founders, and those founders were mostly French,
        Italian, German or Swiss. That&apos;s why the names are so easy to fumble in English: silent
        letters, letters that aren&apos;t silent when you&apos;d expect them to be, and stress in
        unfamiliar places.
      </p>
      <p>
        Here&apos;s how to say 15 of the trickiest, as they&apos;re usually said in English, with notes on
        how the original language does it where that differs.
      </p>
    </>
  ),
  entries: [
    {
      slug: "hermes",
      body: (
        <p>
          air-MEZ. The H is silent, the stress is on the second syllable, and the final s is pronounced.
          That&apos;s the opposite of most French words, which is exactly why people get it wrong. Not
          &ldquo;HER-meez&rdquo; (that&apos;s the Greek god).
        </p>
      ),
    },
    {
      slug: "givenchy",
      body: (
        <p>
          zhee-vahn-SHEE. A soft &ldquo;zh&rdquo; (as in &ldquo;measure&rdquo;) at the start, a nasal
          &ldquo;vahn&rdquo; in the middle, and &ldquo;shee&rdquo; at the end. Not &ldquo;giv-EN-chee&rdquo;.
        </p>
      ),
    },
    {
      slug: "moet",
      body: (
        <p>
          moh-WET. The t is pronounced, because Claude Moët&apos;s family was of Dutch origin. Many English
          speakers say &ldquo;moh-AY&rdquo;, assuming the name is French; the house itself says the t.
        </p>
      ),
    },
    {
      slug: "veuve-clicquot",
      body: (
        <p>
          vurv klee-KOH. &ldquo;Veuve&rdquo; is French for widow (Barbe-Nicole Clicquot ran the house
          after her husband died) and rhymes roughly with &ldquo;curve&rdquo; without the r. The
          &ldquo;-quot&rdquo; is just &ldquo;koh&rdquo;.
        </p>
      ),
    },
    {
      slug: "dom-perignon",
      body: (
        <p>
          dom peh-ree-NYON. The &ldquo;gn&rdquo; is the &ldquo;ny&rdquo; sound in &ldquo;canyon&rdquo;, and
          the final syllable is stressed.
        </p>
      ),
    },
    {
      slug: "louboutin",
      body: (
        <p>
          loo-boo-TAN, with a French nasal on the last syllable: the n is more of a nasal colour than a
          full consonant.
        </p>
      ),
    },
    {
      slug: "loewe",
      body: (
        <p>
          loh-EH-vay, three syllables. The Spanish house was founded by a German, Enrique Loewe Roessberg,
          and the name is said the Spanish way. Not &ldquo;low&rdquo; or &ldquo;loo-ee&rdquo;.
        </p>
      ),
    },
    {
      slug: "balenciaga",
      body: (
        <p>
          buh-len-see-AH-guh. Founded by the Spanish designer Cristóbal Balenciaga; stress the
          &ldquo;AH&rdquo;.
        </p>
      ),
    },
    {
      slug: "cartier",
      body: (
        <p>
          KAR-tee-ay in English. French speakers stress the last syllable, kar-TYAY; either is
          understood. The final r is silent.
        </p>
      ),
    },
    {
      slug: "chanel",
      body: <p>shuh-NEL. Two syllables, stress on the second, rhymes with &ldquo;bell&rdquo;. Not &ldquo;CHAN-el&rdquo;.</p>,
    },
    {
      slug: "bulgari",
      body: (
        <p>
          BOOL-guh-ree, stress on the first syllable. The brand stylises its name as BVLGARI, Roman
          style, but the V is a U.
        </p>
      ),
    },
    {
      slug: "porsche",
      body: (
        <p>
          PORSH-uh, two syllables. The final e is pronounced, because it&apos;s a German surname
          (Ferdinand Porsche), and German doesn&apos;t have silent final e&apos;s. &ldquo;Porsh&rdquo; is
          the most common mistake.
        </p>
      ),
    },
    {
      slug: "lamborghini",
      body: (
        <p>
          lam-bor-GEE-nee. In Italian, &ldquo;gh&rdquo; is a hard g, so it&apos;s &ldquo;GEE&rdquo; as in
          &ldquo;geese&rdquo;, never a soft &ldquo;jee&rdquo;.
        </p>
      ),
    },
    {
      slug: "tag-heuer",
      body: (
        <p>
          tag HOY-er. &ldquo;Heuer&rdquo; is a Swiss-German surname; &ldquo;eu&rdquo; in German sounds like
          &ldquo;oy&rdquo;.
        </p>
      ),
    },
    {
      slug: "swarovski",
      body: (
        <p>
          swuh-ROF-skee. The Austrian crystal company keeps the Slavic &ldquo;-ovski&rdquo; ending, said
          &ldquo;ROF-skee&rdquo; with the v devoiced to an f.
        </p>
      ),
    },
  ],
  sections: [
    {
      heading: "Quick rules for European brand names",
      body: (
        <ul>
          <li>
            <b>French:</b> final consonants are usually silent (<Say slug="veuve-clicquot" bare />), the
            last syllable takes the stress, and h is never pronounced. <Say slug="hermes" bare /> is the
            famous exception on the final s.
          </li>
          <li>
            <b>Italian:</b> &ldquo;gh&rdquo; and &ldquo;ch&rdquo; are hard (<Say slug="lamborghini" bare />,{" "}
            <Say slug="bruschetta" bare />), and every final vowel is said.
          </li>
          <li>
            <b>German:</b> &ldquo;eu&rdquo; is &ldquo;oy&rdquo;, w is close to v, and final e is a syllable
            (<Say slug="porsche" bare />).
          </li>
        </ul>
      ),
    },
    {
      heading: "More brand names",
      body: (
        <p>
          For tech and car brands like Hyundai, Huawei and Xiaomi, see{" "}
          <Link href="/blog/how-to-pronounce-tech-and-car-brands">how to pronounce tech and car brands</Link>.
          The full list is in the <Link href="/words/brands">brand names A–Z</Link>.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce Hermès?",
      a: "air-MEZ, with a silent H, stress on the second syllable and the final s pronounced. IPA: /ɛrˈmɛz/.",
    },
    {
      q: "Is the t in Moët silent?",
      a: "No. Moët is pronounced moh-WET with the t sounded, because the Moët family was of Dutch origin. 'Moh-AY' is a common mistake.",
    },
    {
      q: "How do you pronounce Porsche?",
      a: "PORSH-uh, two syllables. The final e is pronounced because Porsche is a German surname.",
    },
  ],
};

export default post;
