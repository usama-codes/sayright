import { getWord, mainReading } from "@/lib/words";

/** A question as sent to the browser. `options[0]` is the right answer; the quiz reorders them. */
export type Question = { slug: string; word: string; where: string; options: string[]; why: string };

export const ROUND = 10;

// The right answer comes from the word data, so it always matches the word page. Names with more
// than one accepted pronunciation (Shrewsbury, Southwell, Hunstanton…) are left out on purpose.
// The first ten are the opening round, easiest first.
const POOL: { slug: string; wrong: [string, string]; why: string }[] = [
  { slug: "leicester", wrong: ["LY-ses-tuh", "LEE-ches-tuh"], why: "The “ice” in the middle is silent." },
  { slug: "edinburgh", wrong: ["ED-in-burg", "EE-din-burg"], why: "“-burgh” is a light “buh-ruh”, never “burg”." },
  { slug: "warwick", wrong: ["WAW-wik", "WAYR-wik"], why: "The second w is silent." },
  { slug: "slough", wrong: ["sluff", "sloh"], why: "It rhymes with “cow”." },
  { slug: "bicester", wrong: ["BY-ses-tuh", "BIK-es-tuh"], why: "It follows Leicester: “-cester” shrinks to “-ster”." },
  { slug: "frome", wrong: ["frohm", "FROH-mee"], why: "It rhymes with “room”." },
  { slug: "alnwick", wrong: ["AWLN-wik", "AL-nik"], why: "Both the l and the w are silent." },
  { slug: "keighley", wrong: ["KEE-lee", "KAY-lee"], why: "The “gh” is said as “th”." },
  { slug: "fowey", wrong: ["FOH-ee", "FOW-ee"], why: "It's one syllable and rhymes with “boy”." },
  { slug: "wymondham", wrong: ["WY-muhnd-uhm", "WIM-uhnd-ham"], why: "The middle of the word disappears, leaving two syllables." },
  { slug: "gloucester", wrong: ["GLOW-ses-tuh", "GLOO-ches-tuh"], why: "Two syllables, rhyming with “foster”." },
  { slug: "worcestershire", wrong: ["WAW-ses-tuh-shire", "WUR-ches-tuh-shuh"], why: "“Worces-” shrinks to “WOOS”, and “-shire” is a light “shuh”." },
  { slug: "loughborough", wrong: ["LOH-buh-ruh", "LOO-guh-buh-ruh"], why: "The first “ough” is “uff”, the second is “uh”." },
  { slug: "masham", wrong: ["MASH-uhm", "MAY-shuhm"], why: "The s and h belong to different words: Mæssa's Ham." },
  { slug: "cowes", wrong: ["KOW-iz", "KOH-iz"], why: "Exactly like the animals, in one syllable." },
  { slug: "brewood", wrong: ["BROO-wood", "BREE-wood"], why: "One syllable, like the word “brood”." },
  { slug: "teignmouth", wrong: ["TAYN-mouth", "TEEN-muhth"], why: "“Teign” becomes “tin”, and “-mouth” is “muhth”." },
  { slug: "ilfracombe", wrong: ["il-FRAK-ohm", "IL-fruh-kohm"], why: "“-combe” is “koom”, and the stress is at the start." },
  { slug: "aldeburgh", wrong: ["AWL-duh-burg", "AL-duh-burg"], why: "The “de” is silent and “-burgh” is “buh-ruh”." },
  { slug: "beaconsfield", wrong: ["BEE-kuhnz-feeld", "BAY-kuhnz-feeld"], why: "It starts like “beckon”, not “beacon”." },
  { slug: "flitwick", wrong: ["FLIT-wik", "FLYTE-wik"], why: "The w is silent." },
  { slug: "chiswick", wrong: ["CHIS-wik", "CHY-zik"], why: "The w is silent and the s is a z." },
  { slug: "ely-cambridgeshire", wrong: ["EE-ly", "EL-ee"], why: "It ends in “lee”, unlike the name Eli." },
  { slug: "beaminster", wrong: ["BEEM-in-stuh", "BAY-min-stuh"], why: "It starts with “bem”, not “beam”." },
  { slug: "lewes", wrong: ["looz", "LEE-wes"], why: "Two syllables, like the name Lewis." },
  { slug: "looe", wrong: ["LOO-ee", "loh"], why: "It sounds like “loo”." },
  { slug: "bewdley", wrong: ["BOWD-lee", "BED-lee"], why: "From the French “beau lieu”; “beau” sounds as it does in “beauty”." },
  { slug: "market-weighton", wrong: ["MAH-kit WAY-tuhn", "MAH-kit WY-tuhn"], why: "“Weighton” is “WEE-tun”, nothing like “weight”." },
  { slug: "tottenham", wrong: ["TOT-uhn-ham", "TOH-tuhn-uhm"], why: "Just two syllables." },
  { slug: "knaresborough", wrong: ["kuh-NAIRZ-burg", "NAH-res-burg"], why: "The k is silent and “-borough” is “buh-ruh”." },
  { slug: "isleworth", wrong: ["EYEL-wuhth", "IZ-luh-wuhth"], why: "Three syllables: the s is sounded, as a z." },
  { slug: "steyning", wrong: ["STAY-ning", "STY-ning"], why: "It starts with “sten”." },
  { slug: "morecambe", wrong: ["MAW-kaym", "MAW-ruh-kam"], why: "The ending is a quick “kuhm”." },
  { slug: "folkestone", wrong: ["FOHL-kuh-stohn", "FOLK-es-tuhn"], why: "The l is silent, as in “folk”." },
  { slug: "wisbech", wrong: ["WIS-bek", "WIZ-besh"], why: "It ends like “beech”." },
  { slug: "ponteland", wrong: ["PONT-luhnd", "PON-tuh-land"], why: "Three syllables, with the stress on “TEE”." },
];

export function quizQuestions(): Question[] {
  return POOL.map(({ slug, wrong, why }) => {
    const w = getWord(slug);
    if (!w) throw new Error(`lib/quiz.ts: unknown place "${slug}"`);
    const options = [mainReading(w).respelling, ...wrong];
    if (new Set(options.map((o) => o.toLowerCase())).size !== 3) throw new Error(`lib/quiz.ts: repeated option for "${slug}"`);
    return { slug, word: w.word, where: w.county ?? "", options, why };
  });
}
