import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "commonly-mispronounced-english-words",
  title: "17 commonly mispronounced English words (and how to say them)",
  metaTitle: "17 commonly mispronounced English words and how to say them",
  description:
    "Colonel, epitome, hyperbole, segue, mischievous: the everyday English words people most often get wrong, with stress, IPA and why they sound that way.",
  published: "2026-12-18",
  category: "tricky",
  intro: (
    <>
      <p>
        Some English words are hard because they&apos;re long. These are hard because the spelling
        actively lies to you. Most of them came into English from French, Greek or Old English and kept
        a spelling that stopped matching the sound centuries ago. Others are words people learn by
        reading long before they ever hear them said aloud.
      </p>
      <p>
        Here are 17 of the most commonly mispronounced, with the stressed syllable in capitals, American
        and British IPA, and a short note on the usual mistake.
      </p>
    </>
  ),
  entries: [
    {
      slug: "colonel",
      body: (
        <p>
          Sounds exactly like &ldquo;kernel&rdquo;. English borrowed the French <i>coronel</i> (with an r)
          and later changed the spelling to the Italian-style <i>colonel</i>, but the r pronunciation
          stuck.
        </p>
      ),
    },
    {
      slug: "epitome",
      body: (
        <p>
          Four syllables, ending in &ldquo;-mee&rdquo;: i-PIT-uh-mee. It&apos;s Greek, like{" "}
          <Say slug="hyperbole" />, where a final &ldquo;e&rdquo; is its own syllable. Never
          &ldquo;EP-i-tome&rdquo;.
        </p>
      ),
    },
    {
      slug: "hyperbole",
      body: (
        <p>
          hy-PUR-buh-lee, stress on the second syllable. Not &ldquo;HYPER-bowl&rdquo;, which is the
          single most common reading-only mistake in English.
        </p>
      ),
    },
    {
      slug: "segue",
      body: (
        <p>
          SEG-way, identical to the two-wheeled scooter. It&apos;s an Italian musical term meaning
          &ldquo;it follows&rdquo;.
        </p>
      ),
    },
    {
      slug: "choir",
      body: (
        <p>
          KWY-er, like &ldquo;quire&rdquo;. The &ldquo;ch&rdquo; is a hard k, as in other Greek-origin
          words like chorus and chord.
        </p>
      ),
    },
    {
      slug: "february",
      body: (
        <p>
          The careful form is FEB-roo-air-ee, with both r&apos;s. Most speakers drop the first one and say
          FEB-yoo-air-ee. Dictionaries list both, so neither is wrong, but the first r is worth knowing
          about.
        </p>
      ),
    },
    {
      slug: "mischievous",
      body: (
        <p>
          Three syllables: MIS-chi-vuhs. There&apos;s no i before the final &ldquo;-ous&rdquo;, so
          &ldquo;mis-CHEE-vee-us&rdquo; adds a syllable that isn&apos;t in the word.
        </p>
      ),
    },
    {
      slug: "sixth",
      body: (
        <p>
          Not a spelling problem but a mouth problem: k, s and th all in a row. Say &ldquo;six&rdquo;, then
          slide the tongue forward between the teeth for the th. Don&apos;t drop it to &ldquo;sikth&rdquo;
          or &ldquo;sixt&rdquo;.
        </p>
      ),
    },
    {
      slug: "rural",
      body: (
        <p>
          Two r sounds separated by a very short vowel make this one of the hardest English words, even
          for native speakers. Keep it to two syllables: ROOR-uhl. Saying it slowly a few times helps more
          than anything.
        </p>
      ),
    },
    {
      slug: "squirrel",
      body: (
        <p>
          The American and British versions genuinely differ. Americans say something close to one
          syllable, SKWURL; British speakers keep two, SKWIR-uhl. Pick the accent you want and use the
          accent switch on the practice page.
        </p>
      ),
    },
    {
      slug: "anemone",
      body: (
        <p>
          uh-NEM-uh-nee, four syllables, stress on the second. Think &ldquo;enemy&rdquo; with an
          &ldquo;uh&rdquo; in front.
        </p>
      ),
    },
    {
      slug: "wednesday",
      body: (
        <p>
          WENZ-day. The first d is silent and the middle e disappears. The spelling remembers the god
          Woden (&ldquo;Woden&apos;s day&rdquo;); the pronunciation moved on.
        </p>
      ),
    },
    {
      slug: "genre",
      body: (
        <p>
          ZHAHN-ruh. It starts with the &ldquo;zh&rdquo; sound in &ldquo;measure&rdquo;, not a j, and
          the n is barely there: a French nasal.
        </p>
      ),
    },
    {
      slug: "debris",
      body: (
        <p>
          duh-BREE. The s is silent, as in a lot of French loanwords. British speakers sometimes stress
          the first syllable: DEB-ree.
        </p>
      ),
    },
    {
      slug: "facade",
      body: (
        <p>
          fuh-SAHD. The c is soft (it was originally written <i>façade</i>, with a cedilla), so it&apos;s
          never &ldquo;fuh-KADE&rdquo;.
        </p>
      ),
    },
    {
      slug: "quay",
      body: (
        <p>
          Said exactly like <b>key</b>. A quay is a harbour platform, and the spelling comes from an old
          French form of the word.
        </p>
      ),
    },
    {
      slug: "mauve",
      body: (
        <p>
          Rhymes with &ldquo;grove&rdquo;: mohv. Some Americans say &ldquo;mawv&rdquo;, but the long-o
          version is standard on both sides of the Atlantic.
        </p>
      ),
    },
  ],
  sections: [
    {
      heading: "Why English spelling lets you down",
      body: (
        <>
          <p>
            English spelling was largely fixed by printers in the 1400s and 1500s, right in the middle of
            the Great Vowel Shift, when the long vowels of English were changing. The spellings froze; the
            sounds kept moving. Add centuries of borrowing from French, Latin and Greek, each with its own
            spelling habits, and you get words like <Say slug="colonel" bare /> and{" "}
            <Say slug="quay" bare />.
          </p>
          <p>
            The practical lesson: if you learned a word from reading, check it before you say it in a
            meeting. Every word above has a practice page where you can hear it and record yourself, and
            the full list is in <Link href="/words/tricky">tricky English words</Link>.
          </p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "Why is colonel pronounced 'kernel'?",
      a: "English borrowed the word from French 'coronel', pronounced with an r. The spelling was later changed to match the Italian 'colonnello', but the r pronunciation stayed.",
    },
    {
      q: "How do you pronounce epitome?",
      a: "i-PIT-uh-mee, four syllables with stress on the second. IPA: /ɪˈpɪtəmi/.",
    },
    {
      q: "Is the first r in February silent?",
      a: "It can be. Both FEB-roo-air-ee and FEB-yoo-air-ee are accepted by major dictionaries; the second is more common in everyday speech.",
    },
  ],
};

export default post;
