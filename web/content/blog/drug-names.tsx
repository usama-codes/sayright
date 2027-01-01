import Link from "next/link";
import Say from "@/components/blog/Say";
import type { Post } from "@/lib/blog";

const post: Post = {
  slug: "how-to-pronounce-common-drug-names",
  title: "How to pronounce common drug names: a guide for patients and students",
  metaTitle: "How to pronounce common drug names: a simple guide",
  description:
    "How to say ibuprofen, levothyroxine, semaglutide, quetiapine and other common medicines, plus the drug-name endings that tell you where the stress goes.",
  published: "2026-12-18",
  category: "medical",
  intro: (
    <>
      <p>
        Drug names are built to be unambiguous on a prescription, not easy to say. They&apos;re long,
        full of unusual consonant clusters, and the stress often lands somewhere unexpected. That
        matters: if you&apos;re a patient asking a pharmacist about your medicine, a nursing or pharmacy
        student presenting on rounds, or a carer reading a label over the phone, getting the name right
        helps you be understood the first time.
      </p>
      <p>
        Below are 17 commonly prescribed and over-the-counter medicines, with the stressed syllable,
        American and British IPA, and a tip for each. This is a pronunciation guide only, not medical
        advice.
      </p>
    </>
  ),
  entries: [
    {
      slug: "ibuprofen",
      body: (
        <p>
          eye-byoo-PROH-fuhn. Four syllables with the stress on the third. Starts with &ldquo;eye&rdquo;,
          not &ldquo;ih&rdquo;.
        </p>
      ),
    },
    {
      slug: "paracetamol",
      body: (
        <p>
          The name used for acetaminophen (Tylenol) outside the US. Stress the third syllable:
          pa-ruh-SEE-tuh-mol. Americans who mainly know it as acetaminophen often stress the first.
        </p>
      ),
    },
    {
      slug: "levothyroxine",
      body: (
        <p>
          A thyroid hormone, and a mouthful: lee-voh-thy-ROK-seen. Break it into its parts:
          &ldquo;levo&rdquo; (left-handed form) + &ldquo;thyroxine&rdquo; (the hormone). The stress falls
          on &ldquo;rox&rdquo;.
        </p>
      ),
    },
    {
      slug: "amlodipine",
      body: (
        <p>
          am-LOH-di-peen. A blood pressure medicine; the &ldquo;-dipine&rdquo; ending is shared by
          nifedipine and the other calcium-channel blockers of its type.
        </p>
      ),
    },
    {
      slug: "omeprazole",
      body: (
        <p>
          oh-MEP-ruh-zohl, stress on the second syllable. The ending &ldquo;-prazole&rdquo; marks a
          proton-pump inhibitor (lansoprazole, pantoprazole, esomeprazole).
        </p>
      ),
    },
    {
      slug: "amoxicillin",
      body: (
        <p>
          uh-mok-si-SIL-in. Like every penicillin, the stress lands on &ldquo;-cil-&rdquo;. Not
          &ldquo;amoxy-SILL-un&rdquo; with an extra syllable, and not &ldquo;a-MOX-i-cillin&rdquo;.
        </p>
      ),
    },
    {
      slug: "doxycycline",
      body: (
        <p>
          dok-si-SY-kleen. The &ldquo;-cycline&rdquo; ending (as in tetracycline) is said SY-kleen, with
          the stress on SY.
        </p>
      ),
    },
    {
      slug: "semaglutide",
      body: (
        <p>
          The active ingredient in Ozempic and Wegovy. Say sem-AG-loo-tide: stress on the second
          syllable, and &ldquo;-tide&rdquo; rhymes with &ldquo;side&rdquo;. Tirzepatide and liraglutide
          share the same ending.
        </p>
      ),
    },
    {
      slug: "quetiapine",
      body: (
        <p>
          kwi-TY-uh-peen. The &ldquo;que&rdquo; is &ldquo;kwi&rdquo;, and the stress is on the
          &ldquo;TY&rdquo; that follows. Brand name Seroquel.
        </p>
      ),
    },
    {
      slug: "bupropion",
      body: (
        <p>
          byoo-PROH-pee-on. Four syllables; people often squash the end to &ldquo;-pron&rdquo;, but the
          &ldquo;pee-on&rdquo; is two beats.
        </p>
      ),
    },
    {
      slug: "cetirizine",
      body: (
        <p>
          The antihistamine in Zyrtec: se-TIR-i-zeen. Stress on the second syllable, which rhymes with
          &ldquo;tear&rdquo; (the kind you cry).
        </p>
      ),
    },
    {
      slug: "fluoxetine",
      body: (
        <p>
          floo-OK-suh-teen, the generic name for Prozac. The &ldquo;-oxetine&rdquo; ending is also in
          duloxetine and paroxetine.
        </p>
      ),
    },
    {
      slug: "warfarin",
      body: (
        <p>
          WOR-fuh-rin. Named after WARF (the Wisconsin Alumni Research Foundation, which funded its
          development) plus &ldquo;-arin&rdquo; from coumarin, so the first syllable is &ldquo;war&rdquo;.
        </p>
      ),
    },
    {
      slug: "naproxen",
      body: <p>nuh-PROK-suhn. Stress on the middle; the first syllable is a quick, unstressed &ldquo;nuh&rdquo;.</p>,
    },
    {
      slug: "heparin",
      body: <p>HEP-uh-rin. Three short syllables, stress at the front. Named from the Greek for liver.</p>,
    },
    {
      slug: "simvastatin",
      body: (
        <p>
          SIM-vuh-stat-in, stress on the first syllable. Every statin ends in &ldquo;-statin&rdquo;,
          said &ldquo;stat-in&rdquo; and never &ldquo;stay-tin&rdquo;.
        </p>
      ),
    },
    {
      slug: "metoprolol",
      body: (
        <p>
          me-TOH-pruh-lol. Every beta blocker ends in &ldquo;-olol&rdquo;, said &ldquo;-uh-lol&rdquo;;
          compare <Say slug="propranolol" />.
        </p>
      ),
    },
  ],
  sections: [
    {
      heading: "Drug-name endings that help",
      body: (
        <>
          <p>
            Generic drug names are built from official stems that tell you the drug class. Learning the
            common ones helps with pronunciation, too, because each stem is usually said the same way:
          </p>
          <ul>
            <li>
              <b>-olol</b> (beta blockers): <Say slug="metoprolol" />, <Say slug="propranolol" />
            </li>
            <li>
              <b>-prazole</b> (proton-pump inhibitors): <Say slug="omeprazole" />
            </li>
            <li>
              <b>-statin</b> (cholesterol): <Say slug="simvastatin" />
            </li>
            <li>
              <b>-cillin</b> (penicillins), stressed on SIL: <Say slug="amoxicillin" />,{" "}
              <Say slug="ampicillin" />
            </li>
            <li>
              <b>-cycline</b> (tetracyclines), stressed on SY: <Say slug="doxycycline" />,{" "}
              <Say slug="tetracycline" />
            </li>
            <li>
              <b>-glutide / -tide</b> (GLP-1 and other peptides): <Say slug="semaglutide" />
            </li>
            <li>
              <b>-dipine</b> (calcium-channel blockers): <Say slug="amlodipine" />,{" "}
              <Say slug="nifedipine" />
            </li>
          </ul>
        </>
      ),
    },
    {
      heading: "Practise before your appointment",
      body: (
        <p>
          Every medicine above links to a page where you can hear it and record yourself saying it, with
          feedback on each sound. There are nearly 300 more in the{" "}
          <Link href="/words/medical">medical terms A–Z</Link>, from{" "}
          <Say slug="sphygmomanometer" bare /> to <Say slug="ophthalmologist" bare />.
        </p>
      ),
    },
  ],
  faq: [
    {
      q: "How do you pronounce semaglutide?",
      a: "sem-AG-loo-tide, with the stress on the second syllable. IPA: /sɛˈmæɡlʊtaɪd/.",
    },
    {
      q: "How do you pronounce levothyroxine?",
      a: "lee-voh-thy-ROK-seen, with the main stress on 'rox'. IPA: /ˌliːvoʊθaɪˈrɑːksiːn/.",
    },
    {
      q: "Is it paracetamol or acetaminophen?",
      a: "They're the same medicine. Acetaminophen is the name used in the US, Canada and Japan; paracetamol is used in the UK, Europe, Australia and most other countries.",
    },
  ],
};

export default post;
