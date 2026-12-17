import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const vowels: [string, string, string][] = [
  ["iː", "fleece, see", "long ee"],
  ["ɪ", "kit, sit", "short i"],
  ["e / ɛ", "dress, bed", "short e"],
  ["æ", "trap, cat", "short a"],
  ["ɑː", "father, palm", "long ah"],
  ["ɒ", "lot, hot (UK)", "short o, lips rounded"],
  ["ɔː", "thought, law", "aw"],
  ["ʊ", "foot, put", "short oo"],
  ["uː", "goose, too", "long oo"],
  ["ʌ", "strut, cup", "short u"],
  ["ɜː / ɝ", "nurse, bird", "er (US with r)"],
  ["ə", "about, sofa", "schwa: the relaxed 'uh'"],
  ["ɚ", "letter (US)", "schwa with r"],
  ["eɪ", "face, day", "ay"],
  ["aɪ", "price, my", "eye"],
  ["ɔɪ", "choice, boy", "oy"],
  ["oʊ / əʊ", "goat, no", "oh (US / UK)"],
  ["aʊ", "mouth, now", "ow"],
];

const consonants: [string, string][] = [
  ["θ", "thin, bath"],
  ["ð", "this, mother"],
  ["ʃ", "she, wish"],
  ["ʒ", "measure, genre"],
  ["tʃ", "church"],
  ["dʒ", "judge"],
  ["ŋ", "sing, finger"],
  ["j", "yes (not 'j'!)"],
  ["ɹ / r", "red"],
  ["ɾ", "the quick 'd' in US 'water'"],
];

const post: Post = {
  slug: "how-to-read-ipa",
  title: "How to read IPA: a quick guide to pronunciation symbols",
  description:
    "A plain-English guide to the International Phonetic Alphabet for English: the vowel and consonant symbols, stress marks, and American vs British differences.",
  published: "2026-12-18",
  intro: (
    <>
      <p>
        Dictionaries, Wikipedia and every page on this site show pronunciations like{" "}
        <span className="ipa">/ˈwʊstɚʃɚ/</span>. That&apos;s the International Phonetic Alphabet (IPA): one
        symbol for each sound, so a word can only be read one way. English spelling can&apos;t do that
        (think of &ldquo;ough&rdquo; in though, through, tough and cough), which is exactly why IPA is
        worth ten minutes of your time.
      </p>
      <p>
        This guide covers only the symbols you need for English, and gives an everyday word for each.
      </p>
    </>
  ),
  sections: [
    {
      heading: "Slashes, stress marks and length",
      body: (
        <ul>
          <li>
            <b>/slashes/</b> mean &ldquo;this is a pronunciation&rdquo;, not a spelling.
          </li>
          <li>
            <span className="ipa">ˈ</span> (a high tick) marks the start of the <b>stressed</b> syllable,
            the loud, long one. In <span className="ipa">/ɪˈpɪtəmi/</span> (
            <Say slug="epitome" bare />) it&apos;s on &ldquo;pit&rdquo;.
          </li>
          <li>
            <span className="ipa">ˌ</span> (a low tick) marks a weaker, secondary stress.
          </li>
          <li>
            <span className="ipa">ː</span> (two little triangles) means the vowel is <b>long</b>:{" "}
            <span className="ipa">iː</span> in &ldquo;see&rdquo; versus <span className="ipa">ɪ</span> in
            &ldquo;sit&rdquo;.
          </li>
        </ul>
      ),
    },
    {
      heading: "English vowel symbols",
      body: (
        <>
          <p>Vowels are where IPA pays off most, because English spells them so inconsistently.</p>
          <div className="table-wrap">
            <table className="ipa-table">
              <thead>
                <tr>
                  <th scope="col">Symbol</th>
                  <th scope="col">As in</th>
                  <th scope="col">Think of it as</th>
                </tr>
              </thead>
              <tbody>
                {vowels.map(([sym, ex, note]) => (
                  <tr key={sym}>
                    <td className="ipa">{sym}</td>
                    <td>{ex}</td>
                    <td>{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The most important one is <span className="ipa">ə</span>, the schwa. It&apos;s the most common
            vowel in English and appears in almost every unstressed syllable: the &ldquo;a&rdquo; in
            &ldquo;about&rdquo;, the &ldquo;o&rdquo; in &ldquo;lemon&rdquo;. Getting unstressed syllables to
            relax into schwa is a big part of sounding natural.
          </p>
        </>
      ),
    },
    {
      heading: "Consonant symbols that aren't obvious",
      body: (
        <>
          <p>
            Most consonants (p, b, t, d, k, g, f, v, s, z, h, m, n, l, w) are written as you&apos;d
            expect. These are the ones that aren&apos;t:
          </p>
          <div className="table-wrap">
            <table className="ipa-table">
              <thead>
                <tr>
                  <th scope="col">Symbol</th>
                  <th scope="col">As in</th>
                </tr>
              </thead>
              <tbody>
                {consonants.map(([sym, ex]) => (
                  <tr key={sym}>
                    <td className="ipa">{sym}</td>
                    <td>{ex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Watch out for <span className="ipa">j</span>: in IPA it&apos;s the &ldquo;y&rdquo; of
            &ldquo;yes&rdquo;, not the &ldquo;j&rdquo; of &ldquo;jam&rdquo; (that&apos;s{" "}
            <span className="ipa">dʒ</span>).
          </p>
        </>
      ),
    },
    {
      heading: "American vs British IPA",
      body: (
        <>
          <p>The same word often has two transcriptions. The main differences:</p>
          <ul>
            <li>
              <b>The r after vowels.</b> American English pronounces it, British English (in most accents)
              doesn&apos;t: US <span className="ipa">/ˈwʊstɚʃɚ/</span>, UK{" "}
              <span className="ipa">/ˈwʊstəʃə/</span> for <Say slug="worcestershire" bare />.
            </li>
            <li>
              <b>The &ldquo;o&rdquo; in lot.</b> British has a rounded <span className="ipa">ɒ</span>;
              American usually has <span className="ipa">ɑː</span>. Compare US and UK for{" "}
              <Say slug="doxycycline" bare />.
            </li>
            <li>
              <b>The &ldquo;oh&rdquo; in goat.</b> US <span className="ipa">oʊ</span>, UK{" "}
              <span className="ipa">əʊ</span>.
            </li>
            <li>
              <b>The flapped t.</b> In American English, a t between vowels often becomes a quick{" "}
              <span className="ipa">ɾ</span>, so &ldquo;water&rdquo; sounds like &ldquo;wadder&rdquo;.
            </li>
          </ul>
          <p>
            Every word page on SayRight shows both, and the practice box has a US/UK switch so you can
            check yourself against either.
          </p>
        </>
      ),
    },
    {
      heading: "Try it",
      body: (
        <p>
          Read <span className="ipa">/ˈkɜːnəl/</span> using the tables above, then check your answer:
          it&apos;s <Say slug="colonel" />. For a harder one, try <Say slug="sphygmomanometer" bare />. If you
          want to see exactly which sounds you&apos;re getting right, record yourself on{" "}
          <Link href="/">any word page</Link> and SayRight will compare your sounds against the IPA,
          symbol by symbol.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "What does the ' mark mean in IPA?",
      a: "The raised vertical mark (ˈ) comes before the stressed syllable. A lowered mark (ˌ) marks secondary stress.",
    },
    {
      q: "What is the upside-down e in IPA?",
      a: "That's the schwa (ə), the relaxed 'uh' vowel heard in unstressed syllables like the 'a' in 'about'. It's the most common vowel sound in English.",
    },
    {
      q: "Why do American and British IPA look different?",
      a: "Because the accents differ: American English pronounces r after vowels, uses a different vowel in words like 'lot', and says 'goat' with oʊ rather than əʊ.",
    },
  ],
};

export default post;
