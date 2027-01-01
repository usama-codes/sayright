import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-irish-names",
  title: "How to pronounce Irish names: Saoirse, Niamh, Siobhán and more",
  metaTitle: "How to pronounce Irish names: Saoirse, Niamh and Siobhán",
  description:
    "Saoirse, Niamh, Siobhán, Aoife, Oisín, Sinéad: how to pronounce popular Irish names, and the spelling rules of Irish that make them make sense.",
  published: "2026-12-18",
  category: "names",
  intro: (
    <>
      <p>
        Irish names look baffling to English readers because they&apos;re spelled with the rules of the
        Irish language, not English. Once you know a couple of those rules (&ldquo;mh&rdquo; and
        &ldquo;bh&rdquo; make a v sound, &ldquo;s&rdquo; before e or i is &ldquo;sh&rdquo;), names like
        Niamh and Siobhán stop looking like typos.
      </p>
      <p>
        Here are 14 popular Irish names, as they&apos;re usually said in Ireland. Pronunciation varies by
        region (Donegal, Connemara and Cork each have their own), and the best guide is always how the
        person themselves says it.
      </p>
    </>
  ),
  entries: [
    {
      slug: "saoirse",
      body: (
        <p>
          SEER-shuh or SUR-shuh: both are heard, and Saoirse Ronan says SUR-shuh. It means
          &ldquo;freedom&rdquo;. The &ldquo;aoi&rdquo; is a single vowel, and the &ldquo;rse&rdquo; ends in
          &ldquo;shuh&rdquo; because an s next to i or e is &ldquo;sh&rdquo; in Irish.
        </p>
      ),
    },
    {
      slug: "niamh",
      body: (
        <p>
          One syllable: <b>neev</b>. &ldquo;Nia&rdquo; is &ldquo;nee&rdquo;, and &ldquo;mh&rdquo; is a v
          sound.
        </p>
      ),
    },
    {
      slug: "siobhan",
      body: (
        <p>
          shi-VAWN. The &ldquo;S&rdquo; is &ldquo;sh&rdquo; because it&apos;s next to an i, and the
          &ldquo;bh&rdquo; is a v. It&apos;s the Irish form of Joan.
        </p>
      ),
    },
    {
      slug: "aoife",
      body: (
        <p>
          EE-fuh. The &ldquo;aoi&rdquo; group is said &ldquo;ee&rdquo; in most of Ireland, and the f is
          a plain f.
        </p>
      ),
    },
    {
      slug: "sinead",
      body: (
        <p>
          shi-NAYD. The accent on the é (a <i>síneadh fada</i>) makes it a long &ldquo;ay&rdquo;. Think of
          the singer Sinéad O&apos;Connor.
        </p>
      ),
    },
    {
      slug: "oisin",
      body: (
        <p>
          uh-SHEEN or oh-SHEEN. The &ldquo;s&rdquo; between two i&apos;s is &ldquo;sh&rdquo;, and the í
          is a long &ldquo;ee&rdquo;. In legend, Oisín was the poet son of Fionn mac Cumhaill.
        </p>
      ),
    },
    {
      slug: "darragh",
      body: (
        <p>
          DARR-uh. The &ldquo;gh&rdquo; at the end is silent (or a very soft breath in Irish).
        </p>
      ),
    },
    {
      slug: "aisling",
      body: (
        <p>
          ASH-ling. It means &ldquo;dream&rdquo; or &ldquo;vision&rdquo;, and the &ldquo;s&rdquo; before
          the i is &ldquo;sh&rdquo; again.
        </p>
      ),
    },
    {
      slug: "diarmaid",
      body: (
        <p>
          DEER-mid or DUR-mid. The anglicised spelling is Dermot, which shows you roughly how it sounds.
        </p>
      ),
    },
    {
      slug: "deirdre",
      body: (
        <p>
          DEER-druh. A heroine of Irish legend; two syllables, and the second r is light.
        </p>
      ),
    },
    {
      slug: "eamonn",
      body: <p>AY-mun. The Irish form of Edmund. The &ldquo;ea&rdquo; is &ldquo;ay&rdquo;.</p>,
    },
    {
      slug: "ciara",
      body: (
        <p>
          KEER-uh in Ireland. The &ldquo;C&rdquo; is always hard in Irish. (In the US, the singer Ciara
          says see-AIR-uh, so that version is also common there.)
        </p>
      ),
    },
    {
      slug: "catriona",
      body: (
        <p>
          kuh-TREE-uh-nuh, the Scottish Gaelic form of Catherine. The Irish version,{" "}
          <Say slug="caitriona-balfe">Caitríona</Say>, as in the actress Caitríona Balfe, is often shortened
          to kuh-TREE-nuh.
        </p>
      ),
    },
    {
      slug: "hozier",
      body: (
        <p>
          Not a traditional name but often looked up: the Irish singer Andrew Hozier-Byrne says HOH-zee-er.
        </p>
      ),
    },
  ],
  sections: [
    {
      heading: "Three Irish spelling rules that explain almost everything",
      body: (
        <ol>
          <li>
            <b>bh and mh make a v sound</b> (sometimes w): <Say slug="siobhan" />, <Say slug="niamh" />.
          </li>
          <li>
            <b>s next to e or i is &ldquo;sh&rdquo;</b>: <Say slug="sinead" />, <Say slug="oisin" />,{" "}
            <Say slug="aisling" />.
          </li>
          <li>
            <b>Vowel groups are one sound</b>: &ldquo;aoi&rdquo; in <Say slug="aoife" bare /> and{" "}
            <Say slug="saoirse" bare /> is a single vowel, not three. The fada (the accent mark, as in
            é or í) makes a vowel long.
          </li>
        </ol>
      ),
    },
    {
      heading: "More names",
      body: (
        <p>
          For famous people&apos;s names like Timothée Chalamet and Giannis Antetokounmpo, see{" "}
          <Link href="/blog/how-to-pronounce-celebrity-names">how to pronounce celebrity names</Link>.
          Browse every name in the <Link href="/words/names">names A–Z</Link>.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce Saoirse?",
      a: "SUR-shuh or SEER-shuh. Saoirse Ronan says SUR-shuh. The name means 'freedom' in Irish.",
    },
    {
      q: "How do you pronounce Niamh?",
      a: "Neev, one syllable. In Irish, 'mh' is pronounced as a v.",
    },
    {
      q: "Why is 'bh' pronounced like a v in Irish names?",
      a: "In Irish, an h after a consonant softens it (a process called lenition). b and m with an h after them become a v or w sound, which is why Siobhán is shi-VAWN.",
    },
  ],
};

export default post;
