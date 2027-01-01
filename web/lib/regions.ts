import data from "@/data/words.json";
import { allWords, mainReading, type Word } from "@/lib/words";

/**
 * UK region pages (/words/places/<region>). Names and the county grouping come from
 * REGIONS in api/scripts/build_words.py; the intros are written here.
 */
export const regions = data.regions as Record<string, string>;

// [[slug]] becomes a link to the word page followed by its British respelling.
const INTROS: Record<string, string> = {
  "bedfordshire-cambridgeshire":
    "Silent letters are the thing to watch here. [[flitwick]] has no w sound, and [[arlesey]] loses its middle syllable. [[wisbech]] ends like “beech”, and the “Neots” in [[st-neots]] starts with “knee”.",
  "cheshire-merseyside":
    "Most of these are close to their spelling, with a few traps. The K in [[knutsford]] is silent, and [[alsager]] ends in a j sound, not a hard g. [[maghull]] is stressed at the end.",
  cornwall:
    "Cornish names come from a different language, so English spelling rules don't help much. [[fowey]] is one syllable, [[looe]] sounds like “loo”, and the stress often falls late, as in [[penzance]], [[redruth]] and [[marazion]].",
  devon:
    "Devon's river-mouth towns all end in a quick “muhth”, never “mouth”: [[exmouth]], [[sidmouth]], [[dartmouth-devon]]. The surprise is [[teignmouth]], where “Teign” becomes “tin”, although [[kingsteignton]] up the road keeps its “stayn”.",
  dorset:
    "The first syllable causes most of the trouble in Dorset. [[beaminster]] starts with “bem”, not “beam”, [[swanage]] starts like “swan”, and [[gillingham-dorset]] has a hard g, unlike the Gillingham in Kent.",
  "east-midlands":
    "Leicestershire has the famous one, [[leicester]], but its neighbours are just as tricky. [[loughborough]] has two different sounds for “ough”, and [[southwell-nottinghamshire]] is often said with a short first vowel by people who live there.",
  essex:
    "Essex names tend to lose their middles. [[coggeshall]] is down to two syllables, and [[witham]] has a plain t with no “th”. [[billericay]] goes the other way: say all four syllables, with the stress on the third.",
  "gloucestershire-wiltshire":
    "[[gloucester]] is two syllables, but [[cirencester]] is usually said much as it's spelled. In Wiltshire, [[salisbury]] has no i sound, and the l in [[calne]] is silent for many speakers.",
  "greater-manchester":
    "[[altrincham]] has no “ch” in it at all: the ending is “ing-uhm”. [[bury-greater-manchester]] usually sounds like “berry”, [[horwich]] drops its w, and [[stalybridge]] is stressed on the bridge.",
  hampshire:
    "[[southwick-hampshire]] has a silent w and starts like “southern”, while [[gosport]] and [[lymington]] are said as they look. Across the water on the Isle of Wight, [[cowes]] is exactly the word “cows”.",
  hertfordshire:
    "The county town, [[hertford]], starts like “heart”. [[hoddesdon]] is only two syllables, and the “ches” in [[cheshunt]] has a z sound.",
  kent:
    "[[gillingham-kent]] starts with a j sound, unlike the Gillingham in Dorset. [[folkestone]] has a silent l, and [[tonbridge]] begins like “ton”, the weight.",
  "lancashire-cumbria":
    "[[keswick-cumbria]] has a silent w, and [[sedbergh]] ends in a quick “buh”. [[rawtenstall]] and [[colne]] are worth hearing before you say them, and [[morecambe]] is just two syllables.",
  lincolnshire:
    "[[louth-lincolnshire]] rhymes with “mouth”, and the second l in [[lincoln-england]] is silent. [[wragby]] has a silent w, and [[skegness]] is stressed at the end.",
  london:
    "London's silent letters catch out visitors every day. [[chiswick]] has no w, [[isleworth]] starts like “eye”, and [[tottenham]] is two syllables. [[southall]] starts like “south”, while the h in [[thames]] does nothing.",
  norfolk:
    "Norfolk has some of the biggest gaps between spelling and sound in England. [[wymondham]] and [[hunstanton]] each lose a whole syllable, and [[acle]] and [[swaffham]] are rarely guessed right first time.",
  "north-east-england":
    "[[alnwick]] is the classic: no l and no w. The w in [[berwick-upon-tweed]] is silent too, [[prudhoe]] ends in a quick “uh”, and [[ponteland]] is stressed in the middle.",
  "scotland-wales-northern-ireland":
    "[[edinburgh]] ends in “buh-ruh”, not “berg”. There are two Bangors with different endings: [[bangor-gwynedd]] in Wales and [[bangor-county-down]] in Northern Ireland. [[wrexham]] has a silent w.",
  shropshire:
    "People have argued about [[shrewsbury]] for generations: both “SHROHZ-bree” and “SHROOZ-bree” are heard. [[oswestry]] is stressed at the start, and [[broseley]] has a z sound in the middle.",
  somerset:
    "[[frome]] rhymes with “room”, not “Rome”. [[keynsham]] starts like “cane”, and [[clevedon]] is two syllables.",
  staffordshire:
    "[[brewood]] is the one to know: two syllables on paper, one out loud. [[rugeley]] starts like “rouge” with a j sound, and [[hednesford]] loses its d.",
  suffolk:
    "[[aldeburgh]] ends in “buh-ruh”, like Edinburgh. [[bungay]] has a hard g, [[dunwich]] has no w, and [[leiston]] starts like “lay”.",
  surrey:
    "[[godalming]] is stressed on “god”, and its second syllable almost disappears. [[reigate]] starts like “rye”, and [[caterham]] starts like “Kate”.",
  sussex:
    "[[lewes]] is two syllables, just like the name Lewis. [[steyning]] starts like “sten”, and [[arundel]] is stressed at the start.",
  "thames-valley":
    "[[reading-berkshire]] is “red-ing”, never “reed-ing”, and [[slough]] rhymes with “cow”. [[bicester]] follows the Leicester pattern, [[beaconsfield]] starts like “beckon”, and the l in [[olney-buckinghamshire]] is silent.",
  "west-midlands":
    "[[warwick]] and [[smethwick]] both have a silent w, and [[worcester-england]] is two syllables. [[wednesbury]] loses its d, and [[southam]] starts like “south” with a buzzing th.",
  yorkshire:
    "The “gh” in [[keighley]] turns into a “th”, which nobody guesses. [[masham]] has no “sh” sound, [[knaresborough]] has a silent k, and [[brough-east-riding-of-yorkshire]] rhymes with “rough”.",
};

export type IntroPart = string | Word;

export function regionIntro(region: string): IntroPart[] {
  const text = INTROS[region];
  if (!text) throw new Error(`lib/regions.ts: no intro for region "${region}"`);
  return text.split(/\[\[(.+?)\]\]/).map((part, i) => {
    if (i % 2 === 0) return part;
    const w = wordsInRegion(region).find((r) => r.slug === part);
    if (!w) throw new Error(`lib/regions.ts: "${part}" is not a place in "${region}"`);
    return w;
  });
}

export function wordsInRegion(region: string): Word[] {
  return allWords()
    .filter((w) => w.region === region)
    .sort((a, b) => a.word.localeCompare(b.word));
}

// Spelling patterns: shown only for places whose respelling really follows the rule.
const PATTERNS: { spelling: string; rule: string; ends: RegExp; sounds: RegExp }[] = [
  { spelling: "-ham", rule: "is a quick “uhm”. The h is usually silent.", ends: /ham$/i, sounds: /uhm$/i },
  { spelling: "-borough and -burgh", rule: "is “buh-ruh” or “bruh”, never “berg”.", ends: /(borough|brough|burgh)$/i, sounds: /(buh-ruh|bruh)$/i },
  { spelling: "-mouth", rule: "is “muhth”, not “mouth”.", ends: /mouth$/i, sounds: /muhth$/i },
  { spelling: "-wick and -wich", rule: "often lose the w.", ends: /(wick|wich)$/i, sounds: /[^w]i(k|ch)$/i },
  { spelling: "-cester", rule: "shrinks to “stuh”.", ends: /cester$/i, sounds: /stuh$/i },
  { spelling: "-ford", rule: "is an unstressed “fuhd”.", ends: /ford$/i, sounds: /fuhd$/i },
  { spelling: "-bury", rule: "is “buh-ree” or “bree”.", ends: /.bury$/i, sounds: /-b(uh-)?ree$/i },
  { spelling: "-worth", rule: "is usually a light “wuhth”.", ends: /worth$/i, sounds: /wuhth$/i },
];

export function regionPatterns(region: string): { spelling: string; rule: string; places: Word[] }[] {
  const list = wordsInRegion(region);
  return PATTERNS.map(({ spelling, rule, ends, sounds }) => ({
    spelling,
    rule,
    places: list.filter((w) => ends.test(w.word) && sounds.test(mainReading(w).respelling)),
  })).filter((p) => p.places.length > 0);
}
