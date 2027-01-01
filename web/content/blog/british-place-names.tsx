import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-british-place-names",
  title: "How to pronounce British place names: 19 towns that trip everyone up",
  metaTitle: "How to pronounce British place names: 19 tricky towns",
  description:
    "Worcestershire, Leicester, Loughborough, Keighley: how to say the British place names visitors get wrong, plus the spelling rules that explain them.",
  published: "2026-12-18",
  category: "places",
  intro: (
    <>
      <p>
        British place names are famous for not sounding the way they look. Leicester has three
        syllables on paper and two out loud. Keighley has a &ldquo;gh&rdquo; that turns into
        &ldquo;th&rdquo;. And Worcestershire, the one that sends people reaching for the sauce bottle,
        squeezes five written syllables into three.
      </p>
      <p>
        The good news is that most of it follows a handful of patterns. Below are 19 towns, cities and
        rivers that catch out visitors (and plenty of Brits), each with where the stress falls and the
        American and British IPA. After the list there&apos;s a short guide to the spelling rules, so
        you can make a good guess at the ones that aren&apos;t here.
      </p>
    </>
  ),
  entries: [
    {
      slug: "worcestershire",
      body: (
        <p>
          Say it <b>WOOS-ter-sher</b>: three syllables, and the first one rhymes with &ldquo;puss&rdquo;.
          The &ldquo;orce&rdquo; collapses to a short &ldquo;oo&rdquo;, the &ldquo;ester&rdquo; becomes
          &ldquo;ter&rdquo;, and &ldquo;shire&rdquo; is unstressed &ldquo;sher&rdquo;, never
          &ldquo;shy-er&rdquo;. The county and the sauce are said the same way.
        </p>
      ),
    },
    {
      slug: "leicester",
      body: (
        <p>
          Two syllables: <b>LES-ter</b>, exactly like the name Lester. The middle &ldquo;ice&rdquo; is
          silent. The same goes for Leicestershire (LES-ter-sher) and Leicester Square in London.
        </p>
      ),
    },
    {
      slug: "gloucester",
      body: (
        <p>
          Same trick as Leicester: <b>GLOS-ter</b>, rhyming with &ldquo;Foster&rdquo;. The
          &ldquo;ouce&rdquo; is just a short &ldquo;o&rdquo;. Gloucester, Massachusetts is said the same
          way, as is the double-barrelled Gloucestershire.
        </p>
      ),
    },
    {
      slug: "edinburgh",
      body: (
        <p>
          The capital of Scotland ends in a soft &ldquo;-bruh&rdquo; or &ldquo;-burruh&rdquo;, never
          &ldquo;-burg&rdquo;. That &ldquo;burgh&rdquo; ending is a Scots spelling of
          &ldquo;borough&rdquo;, and it&apos;s said the same way. Stress the first syllable: ED-in-bruh.
        </p>
      ),
    },
    {
      slug: "thames",
      body: (
        <p>
          London&apos;s river is <b>temz</b>: the &ldquo;th&rdquo; is a plain &ldquo;t&rdquo; and the
          &ldquo;a&rdquo; is a short &ldquo;e&rdquo;. It rhymes with &ldquo;gems&rdquo;. (The town of
          Thame in Oxfordshire is &ldquo;tame&rdquo;.)
        </p>
      ),
    },
    {
      slug: "keighley",
      body: (
        <p>
          A West Yorkshire town said <b>KEETH-lee</b>. The &ldquo;gh&rdquo; here is pronounced as a
          &ldquo;th&rdquo;, a leftover from an older Yorkshire sound. Don&apos;t say
          &ldquo;KAY-lee&rdquo; or &ldquo;KEE-lee&rdquo;.
        </p>
      ),
    },
    {
      slug: "loughborough",
      body: (
        <p>
          <b>LUFF-bruh</b>. The &ldquo;ough&rdquo; in &ldquo;Lough&rdquo; is the &ldquo;uff&rdquo; of
          &ldquo;rough&rdquo;, and the &ldquo;borough&rdquo; ending shrinks to &ldquo;bruh&rdquo; or
          &ldquo;buh-ruh&rdquo;, as it does in almost every English town name.
        </p>
      ),
    },
    {
      slug: "bicester",
      body: (
        <p>
          An Oxfordshire town known for its outlet village. Say <b>BISS-ter</b>: like Leicester and
          Gloucester, the &ldquo;-cester&rdquo; ending is just &ldquo;-ster&rdquo;.
        </p>
      ),
    },
    {
      slug: "alnwick",
      body: (
        <p>
          <b>AN-ick</b>. Both the &ldquo;l&rdquo; and the &ldquo;w&rdquo; are silent. Alnwick Castle
          (Hogwarts in the first two Harry Potter films) is the town&apos;s best-known landmark.
        </p>
      ),
    },
    {
      slug: "warwick",
      body: (
        <p>
          <b>WORR-ick</b>, with the second &ldquo;w&rdquo; silent. The same rule gives you Berwick
          (BERR-ick), Chiswick (CHIZ-ick) and Norwich (NORR-idge).
        </p>
      ),
    },
    {
      slug: "shrewsbury",
      body: (
        <p>
          Shropshire&apos;s county town has two accepted pronunciations, and locals argue about them.
          <b> SHROHZ-bree</b> (rhymes with &ldquo;rose&rdquo;) is the traditional one, the one used at
          Shrewsbury School and the one shown here. <b>SHROOZ-bree</b> (rhymes with &ldquo;shrews&rdquo;)
          is also widely heard.
        </p>
      ),
    },
    {
      slug: "wymondham",
      body: (
        <p>
          A Norfolk market town said <b>WIN-dum</b>. The &ldquo;y&rdquo; is a short &ldquo;i&rdquo;, the
          &ldquo;o&rdquo; disappears, and &ldquo;-ham&rdquo; is just &ldquo;-um&rdquo;.
        </p>
      ),
    },
    {
      slug: "frome",
      body: (
        <p>
          The Somerset town is <b>froom</b>, rhyming with &ldquo;broom&rdquo;, not &ldquo;from&rdquo; or
          &ldquo;frohm&rdquo;.
        </p>
      ),
    },
    {
      slug: "slough",
      body: (
        <p>
          The Berkshire town (setting of the original <i>The Office</i>) rhymes with <b>cow</b>, not with
          &ldquo;rough&rdquo; or &ldquo;through&rdquo;. The IPA <span className="ipa">/slaʊ/</span> shows
          the &ldquo;ow&rdquo; of &ldquo;now&rdquo;.
        </p>
      ),
    },
    {
      slug: "bournemouth",
      body: (
        <p>
          <b>BORN-muth</b>. Nearly every English &ldquo;-mouth&rdquo; town (Portsmouth, Plymouth,
          Weymouth, Yarmouth) ends in an unstressed &ldquo;-muth&rdquo;, never &ldquo;-mowth&rdquo;.
        </p>
      ),
    },
    {
      slug: "stevenage",
      body: (
        <p>
          <b>STEE-vuh-nij</b>. It starts like the name Steven, and the &ldquo;-age&rdquo; is the
          unstressed &ldquo;-ij&rdquo; of &ldquo;village&rdquo;, not &ldquo;-ayj&rdquo;.
        </p>
      ),
    },
    {
      slug: "cirencester",
      body: (
        <p>
          This Cotswolds town is the classic trick question. The old local pronunciation,{" "}
          <b>SISS-i-ter</b>, is what dictionaries record and what&apos;s shown here. Today most people,
          including most residents, simply say <b>SY-ren-sest-er</b>, and both will be understood.
        </p>
      ),
    },
    {
      slug: "hunstanton",
      body: (
        <p>
          A Norfolk seaside town. Older locals say <b>HUN-stun</b>, which is the pronunciation shown
          here; visitors and many younger residents say it as spelled, HUN-stan-tun.
        </p>
      ),
    },
    {
      slug: "bury-st-edmunds",
      body: (
        <p>
          &ldquo;Bury&rdquo; is said <b>BERR-ee</b>, exactly like &ldquo;berry&rdquo; (and like the
          verb &ldquo;to bury&rdquo;), not &ldquo;byoo-ree&rdquo; or &ldquo;burr-ee&rdquo;. The
          &ldquo;St&rdquo; is a quick &ldquo;s&apos;nt&rdquo;: BERR-ee s&apos;nt ED-munds.
        </p>
      ),
    },
  ],
  sections: [
    {
      heading: "The rules behind British place names",
      body: (
        <>
          <p>Most of the strangeness comes from a few endings that wore down over centuries of use:</p>
          <ul>
            <li>
              <b>-cester</b> becomes <b>-ster</b>: <Say slug="leicester" />, <Say slug="gloucester" />,{" "}
              <Say slug="bicester" />, <Say slug="worcestershire" bare />.
            </li>
            <li>
              <b>-wick</b> and <b>-wich</b> lose the w: <Say slug="warwick" />, <Say slug="alnwick" />,
              Norwich, Greenwich (GREN-itch).
            </li>
            <li>
              <b>-mouth</b> is <b>-muth</b>: <Say slug="bournemouth" />, Plymouth, Portsmouth.
            </li>
            <li>
              <b>-ham</b> is <b>-um</b>, and the h vanishes: Birmingham, Tottenham, Fulham,{" "}
              <Say slug="wymondham" />.
            </li>
            <li>
              <b>-borough</b> and <b>-burgh</b> become <b>-bruh</b>: <Say slug="loughborough" />,
              Middlesbrough, <Say slug="edinburgh" />.
            </li>
            <li>
              <b>-shire</b> is unstressed <b>-sher</b> or <b>-shuh</b>, never &ldquo;shy-er&rdquo;:
              Yorkshire, Hampshire, Leicestershire.
            </li>
          </ul>
          <p>
            And when in doubt, put the stress on the first syllable. English place names almost always
            take it there.
          </p>
        </>
      ),
    },
    {
      heading: "Practise them out loud",
      body: (
        <p>
          Reading a respelling is one thing; saying it is another. Each name above links to a page where
          you can hear it and record yourself, and{" "}
          <Link href="/">SayRight</Link> will show you which individual sounds matched and which
          didn&apos;t. There are hundreds more in the <Link href="/words/places">places A–Z</Link>, including
          area guides to <Link href="/words/places/yorkshire">Yorkshire</Link>,{" "}
          <Link href="/words/places/devon">Devon</Link>, <Link href="/words/places/norfolk">Norfolk</Link>{" "}
          and <Link href="/words/places/london">London</Link>. Then test yourself with the{" "}
          <Link href="/quiz/british-place-names">British place names quiz</Link>.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce Worcestershire?",
      a: "WOOS-ter-sher, three syllables. The first syllable rhymes with 'puss', and the ending is an unstressed 'sher'. IPA: /ˈwʊstɚʃɚ/ (US), /ˈwʊstəʃə/ (UK).",
    },
    {
      q: "Why is Leicester pronounced 'Lester'?",
      a: "The Old English '-ceaster' ending (meaning a Roman fort) wore down over centuries of speech to '-ster', but the spelling kept the older form. Gloucester and Bicester follow the same pattern.",
    },
    {
      q: "Is the 'w' silent in Warwick and Norwich?",
      a: "Yes. In English place names ending in -wick or -wich, the w is usually silent: Warwick is WORR-ick and Norwich is NORR-idge.",
    },
  ],
};

export default post;
