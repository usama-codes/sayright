import Link from "next/link";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-tech-and-car-brands",
  title: "How to pronounce tech and car brands: Hyundai, Huawei, Xiaomi, Nike",
  metaTitle: "How to pronounce tech and car brands: Hyundai to Xiaomi",
  description:
    "Hyundai, Huawei, Xiaomi, Nvidia, Porsche, Volkswagen, Nike: how to pronounce the tech and car brand names people argue about, with American and British IPA.",
  published: "2026-12-18",
  category: "brands",
  intro: (
    <>
      <p>
        Global brands travel faster than their pronunciations. A Korean carmaker, a Chinese phone maker
        and a German sportswear company all end up being said a dozen different ways in English, and
        sometimes the company itself picks a version for English-speaking markets that differs from the
        original.
      </p>
      <p>
        Here are 15 tech and car brands, with the pronunciation the company or most English speakers use,
        and a note on the original where it helps.
      </p>
    </>
  ),
  entries: [
    {
      slug: "hyundai",
      body: (
        <p>
          HUN-day, rhyming with &ldquo;Sunday&rdquo;. That&apos;s what Hyundai&apos;s own US advertising
          uses. In Korean it&apos;s closer to &ldquo;hyun-deh&rdquo;, and in the UK you&apos;ll often hear
          &ldquo;high-UN-dye&rdquo;, but HUN-day is the company&apos;s choice.
        </p>
      ),
    },
    {
      slug: "huawei",
      body: (
        <p>
          WAH-way is the common English version. In Mandarin it&apos;s closer to &ldquo;hwah-way&rdquo;, with
          a light h at the start. Not &ldquo;HOO-ah-way&rdquo;.
        </p>
      ),
    },
    {
      slug: "xiaomi",
      body: (
        <p>
          SHOW-mee. In Mandarin, &ldquo;x&rdquo; is a sound close to &ldquo;sh&rdquo;, and
          &ldquo;iao&rdquo; rhymes with &ldquo;how&rdquo;. It means &ldquo;little millet&rdquo;.
        </p>
      ),
    },
    {
      slug: "nvidia",
      body: (
        <p>
          en-VID-ee-uh. The name comes from <i>invidia</i>, Latin for envy, so the N is said &ldquo;en&rdquo;.
        </p>
      ),
    },
    {
      slug: "qualcomm",
      body: <p>KWAHL-kom. A blend of &ldquo;quality&rdquo; and &ldquo;communications&rdquo;; stress the first syllable.</p>,
    },
    {
      slug: "asus",
      body: (
        <p>
          AY-soos. The name comes from Pegasus, and the company says &ldquo;AY-soos&rdquo;, not
          &ldquo;AY-suss&rdquo; or &ldquo;AH-soos&rdquo;.
        </p>
      ),
    },
    {
      slug: "lenovo",
      body: <p>luh-NOH-voh. Stress the middle syllable.</p>,
    },
    {
      slug: "nike",
      body: (
        <p>
          NY-kee, two syllables. It&apos;s named after the Greek goddess of victory. &ldquo;Nyke&rdquo;, to
          rhyme with &ldquo;bike&rdquo;, is common in the UK but isn&apos;t the company&apos;s pronunciation.
        </p>
      ),
    },
    {
      slug: "adidas",
      body: (
        <p>
          The German original stresses the first syllable, AH-dee-dahs (the name comes from founder
          Adi Dassler), and that&apos;s the version shown here. Many Americans say uh-DEE-dus; both are
          widely understood.
        </p>
      ),
    },
    {
      slug: "ikea",
      body: (
        <p>
          eye-KEE-uh in English. In Swedish it&apos;s ee-KAY-uh. The name is an acronym of founder Ingvar
          Kamprad&apos;s initials and where he grew up.
        </p>
      ),
    },
    {
      slug: "porsche",
      body: <p>PORSH-uh, two syllables: the final e of the German surname is pronounced.</p>,
    },
    {
      slug: "volkswagen",
      body: (
        <p>
          VOHLKS-vah-guhn, as shown here, or VOHLKS-wag-uhn: both are common in English. In German, w is
          a v sound and the V an f: FOLKS-vah-gen. The name means &ldquo;people&apos;s car&rdquo;.
        </p>
      ),
    },
    {
      slug: "renault",
      body: <p>ruh-NOH in English. The final t is silent, as in most French names.</p>,
    },
    {
      slug: "chevrolet",
      body: (
        <p>
          shev-ruh-LAY. Named after the Swiss-born racer Louis Chevrolet, so the ch is a soft
          &ldquo;sh&rdquo; and the t is silent.
        </p>
      ),
    },
    {
      slug: "toyota",
      body: <p>toy-OH-tuh in English. In Japanese all syllables carry roughly equal weight: toh-yoh-tah.</p>,
    },
  ],
  sections: [
    {
      heading: "More brands",
      body: (
        <p>
          For fashion, watch and champagne houses, see{" "}
          <Link href="/blog/how-to-pronounce-luxury-brand-names">how to pronounce luxury brand names</Link>.
          The full list is in the <Link href="/words/brands">brand names A–Z</Link>.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce Hyundai?",
      a: "HUN-day, rhyming with Sunday. That's the pronunciation Hyundai uses in its own US advertising.",
    },
    {
      q: "How do you pronounce Xiaomi?",
      a: "SHOW-mee. In Mandarin, 'x' is close to 'sh' and 'iao' rhymes with 'how'.",
    },
    {
      q: "Is it 'Nike' or 'Nikey'?",
      a: "NY-kee, two syllables. The brand is named after Nike, the Greek goddess of victory.",
    },
  ],
};

export default post;
