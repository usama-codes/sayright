import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-food-words",
  title: "20 food words you might be mispronouncing at restaurants",
  description:
    "Gnocchi, pho, bruschetta, quinoa, açaí, charcuterie: how to pronounce the dishes and ingredients people most often get wrong when ordering.",
  published: "2026-12-18",
  category: "food",
  intro: (
    <>
      <p>
        Menus are full of words borrowed from Italian, French, Vietnamese, Greek, Spanish and Korean, and
        English speakers tend to read them as if they were English. Most of the time the waiter knows what
        you mean. But if you&apos;ve ever hesitated before ordering the bruschetta, this list is for you.
      </p>
      <p>
        These are the usual English pronunciations, which are often a little different from the original
        language. Where it helps, there&apos;s a note on the original.
      </p>
    </>
  ),
  entries: [
    {
      slug: "gnocchi",
      body: (
        <p>
          NYOH-kee in Italian; English speakers usually say NOH-kee. The g is silent either way, and
          &ldquo;cch&rdquo; is a hard k.
        </p>
      ),
    },
    {
      slug: "bruschetta",
      body: (
        <p>
          broo-SKET-uh. In Italian, &ldquo;sch&rdquo; is &ldquo;sk&rdquo;, so &ldquo;broo-SHET-uh&rdquo; is
          the classic mistake.
        </p>
      ),
    },
    {
      slug: "pho",
      body: (
        <p>
          Closer to <b>fuh</b> than &ldquo;foe&rdquo;. Vietnamese is tonal and the vowel is somewhere
          between &ldquo;fuh&rdquo; and &ldquo;fur&rdquo; without the r. &ldquo;Fuh&rdquo; is the closest
          easy English version.
        </p>
      ),
    },
    {
      slug: "quinoa",
      body: <p>KEEN-wah. Two syllables, from the Quechua word <i>kinwa</i>. Not &ldquo;kwin-OH-uh&rdquo;.</p>,
    },
    {
      slug: "acai",
      body: (
        <p>
          ah-sy-EE, three syllables. The Portuguese spelling is <i>açaí</i>: the cedilla makes the c an s,
          and the accent puts the stress on the last syllable.
        </p>
      ),
    },
    {
      slug: "espresso",
      body: <p>es-PRESS-oh. There&apos;s no x in it: &ldquo;expresso&rdquo; is the most common coffee-shop mistake.</p>,
    },
    {
      slug: "chipotle",
      body: (
        <p>
          chi-POHT-lay. The t comes before the l. Saying &ldquo;chi-POL-tay&rdquo; swaps them around.
        </p>
      ),
    },
    {
      slug: "sriracha",
      body: (
        <p>
          see-RAH-chah. In English the first r is usually dropped; in Thai it&apos;s closer to
          &ldquo;SEE-rah-chah&rdquo;.
        </p>
      ),
    },
    {
      slug: "croissant",
      body: (
        <p>
          kruh-SAHNT in everyday English. French is closer to kwah-SAHN, with no t; saying it fully French
          in an English café can sound affected, but both are fine.
        </p>
      ),
    },
    {
      slug: "gyro",
      body: (
        <p>
          YEE-roh. The Greek letter gamma before i is a y sound. &ldquo;JY-roh&rdquo; (like gyroscope) is
          common in the US but not how Greeks say it.
        </p>
      ),
    },
    {
      slug: "tzatziki",
      body: <p>tsah-TSEE-kee in Greek; zah-ZEE-kee is the easy English version.</p>,
    },
    {
      slug: "charcuterie",
      body: (
        <p>
          shar-KOO-tuh-ree. French for cooked or cured meats; four syllables, and &ldquo;ch&rdquo; is a soft
          &ldquo;sh&rdquo;.
        </p>
      ),
    },
    {
      slug: "bouillabaisse",
      body: (
        <p>
          BOO-yuh-bays. The Marseille fish stew. The &ldquo;ill&rdquo; is a y sound, as in many French
          words.
        </p>
      ),
    },
    {
      slug: "quesadilla",
      body: (
        <p>
          kay-suh-DEE-yuh. Spanish &ldquo;ll&rdquo; is a y sound, so it&apos;s never
          &ldquo;quesa-DILL-uh&rdquo;.
        </p>
      ),
    },
    {
      slug: "bulgogi",
      body: <p>bool-GOH-gee. Korean marinated beef; both g&apos;s are hard.</p>,
    },
    {
      slug: "mozzarella",
      body: (
        <p>
          mot-suh-REL-uh. Italian &ldquo;zz&rdquo; is &ldquo;ts&rdquo;. &ldquo;Mozz-uh-REL-uh&rdquo; is
          normal in English and nobody will blink, but now you know.
        </p>
      ),
    },
    {
      slug: "panna-cotta",
      body: <p>PAN-uh KOT-uh. Italian for &ldquo;cooked cream&rdquo;; double consonants are held slightly longer in Italian.</p>,
    },
    {
      slug: "creme-brulee",
      body: <p>krem broo-LAY. The final é is a clear &ldquo;ay&rdquo;, and the stress is on it.</p>,
    },
    {
      slug: "wagyu",
      body: (
        <p>
          WAHG-yoo. Japanese for &ldquo;Japanese cattle&rdquo;: &ldquo;wa&rdquo; (Japanese) +
          &ldquo;gyu&rdquo; (cattle). Not &ldquo;WAG-yoo&rdquo; with the &ldquo;a&rdquo; of &ldquo;wag&rdquo;.
        </p>
      ),
    },
    {
      slug: "meringue",
      body: <p>muh-RANG. The &ldquo;-ingue&rdquo; ending is just &ldquo;ang&rdquo;, rhyming with &ldquo;bang&rdquo;.</p>,
    },
  ],
  sections: [
    {
      heading: "Ordering with confidence",
      body: (
        <p>
          You don&apos;t need a perfect accent to order food; an understood English version is always
          fine. If you want to practise, each word above has a page where you can hear it and record
          yourself. There are over 200 more in the <Link href="/words/food">food and drink A–Z</Link>,
          including <Say slug="congee" />, <Say slug="seitan" /> and <Say slug="tahini" />.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce gnocchi?",
      a: "NOH-kee in everyday English, or NYOH-kee closer to Italian. The g is silent and 'cch' is a hard k.",
    },
    {
      q: "How do you pronounce pho?",
      a: "Closer to 'fuh' than 'foe'. The Vietnamese vowel sits between 'fuh' and 'fur' (without the r).",
    },
    {
      q: "Is it espresso or expresso?",
      a: "Espresso. There is no x in the word; 'expresso' is a common mispronunciation.",
    },
  ],
};

export default post;
