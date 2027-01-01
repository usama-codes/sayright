import { linked, type TextPart } from "@/lib/linked";

/**
 * Hand-written notes for UK place pages: the usual slip, and where the name comes from.
 * Origins are from each place's Wikipedia article (linked on the page). [[slug]] becomes a
 * link to another word page.
 */
const NOTES: Record<string, { say: string; why: string }> = {
  bedale: {
    say: "Start with “bee”, not “bed”, and finish with a clear “dale”. The stress is on “bee”.",
    why: "It looks like one of the Yorkshire dales, but old records have Bedell or Bedhal, from “Beda's halh”: a corner of land belonging to someone called Beda.",
  },
  beccles: {
    say: "Two syllables, rhyming with “freckles”. The double c is a plain k sound.",
    why: "The Domesday Book of 1086 has it as Becles. It probably comes from Old English words for a pasture on a stream.",
  },
  bewdley: {
    say: "The first part rhymes with “feud”: “byood”, then a quick “lee”. Don't say “bowd” or split it as “bew-dley”.",
    why: "By the 14th century the town was known as Beau lieu, French for “beautiful place”. English turned “beau” into “byoo”, as it did in “beauty”.",
  },
  brewood: {
    say: "One syllable, exactly like the word “brood”. It isn't “brew-wood”.",
    why: "The Domesday Book of 1086 already spelled it Breude. The name probably joins a Celtic word for a hill with the Old English for “wood”, and the two have run together in speech.",
  },
  "chatham-kent": {
    say: "There's no “th” sound. Say “chat”, then a quick “um”.",
    why: "The t and the h belong to different words. The first part is a Celtic word for woodland and the second is Old English “ham”, a settlement. In 1086 it was written Ceteham. [[masham]] splits the same way.",
  },
  cowes: {
    say: "One syllable, exactly like the animals. It isn't “cow-ess”.",
    why: "It really is about cows. Two sandbanks at the mouth of the River Medina were called Estcowe and Westcowe because they were thought to look like them, and the towns on either side took the name.",
  },
  dudley: {
    say: "The first part rhymes with “mud” in standard British English. In the town itself you'll hear the vowel of “good” instead: “dood-lee”, with a short “oo”.",
    why: "It comes from the Old English Duddan Leah, “Dudda's clearing”. The “-ley” ending is always a light “lee”.",
  },
  "egremont-cumbria": {
    say: "Stress the start: “EG”. The ending is a quick “munt”, not a French-sounding “mon”.",
    why: "The name is French, though: it comes from Old French aigremont, “pointed hill”. English speakers put the stress at the front, as they do with most place names.",
  },
  flitwick: {
    say: "The w is silent, so it's “flit” plus “ick”.",
    why: "The town sits on the River Flit, and the Domesday Book of 1086 calls it a hamlet on the River Flitt. Many English names ending in “-wick” have lost the w: [[warwick]], [[keswick-cumbria]], [[smethwick]] and [[alnwick]] all do the same.",
  },
  lechlade: {
    say: "“Letch”, with the ch of “church”, then “laid”. There's no k sound.",
    why: "“Lech” is the River Leach, which joins the Thames near here. “Lade” is an old word for either a river crossing or a watercourse; experts disagree on which was meant.",
  },
  "market-weighton": {
    say: "“Weighton” is “WEE-tun”. It doesn't sound like “weight”, and the gh is silent.",
    why: "The Domesday Book of 1086 lists it as Wicstun, so the “eigh” spelling is a later arrival and a poor guide to the sound.",
  },
  masham: {
    say: "“Mass”, then “um”. There's no “sh” in it, so it doesn't start like “mash”.",
    why: "The s and the h belong to different words: it was Mæssa's Ham, the homestead of someone called Mæssa. [[chatham-kent]] hides the same kind of join.",
  },
  middleham: {
    say: "Three light syllables: “mid-ul-um”. The h is silent.",
    why: "It means just what it says, the middle “ham” or settlement. The ending shrinks to “um”, as it does in [[masham]] and [[swaffham]].",
  },
  penkridge: {
    say: "Two syllables. The n is the “ng” sound you make in “pink”, and the ending is “ridge” with a k in front.",
    why: "It looks like “the ridge on the River Penk”, but the name is older than that. It goes back to the Celtic penn-crug, “chief hill or mound”, and the river was named after the place.",
  },
  pershore: {
    say: "Stress the start: “PUR”. The ending is “shore”, said lightly.",
    why: "It comes from the Old English perscora, a slope or bank where osiers (willows) grow. The town sits between the River Avon and a ridge.",
  },
  ponteland: {
    say: "Three syllables, with the stress on the middle one: “pon-TEE-lund”. It isn't “pont-land”.",
    why: "Split it as Pont-eland rather than Ponte-land. It means “island in the Pont” or “farmland by the Pont”, after the river that runs through it.",
  },
  southam: {
    say: "It starts like “south”, but the th buzzes, as in “breathe”. Then a quick “um”.",
    why: "It's from the Old English for “south village”. Not every “South-” name keeps the vowel: [[southwick-hampshire]] starts like “southern” instead.",
  },
  swaffham: {
    say: "The a is the one in “swan”, so it starts “swoff”. The h is silent.",
    why: "The second half is Old English “ham”, a homestead; the first is probably someone's name. An a after a w often turns into a short o in English, as in “swap” and “wash”.",
  },
  tonbridge: {
    say: "“Ton” is said like the weight, the same as “tun”. It doesn't rhyme with “on”.",
    why: "The town was spelled Tunbridge until 1870. The spelling changed and the sound didn't.",
  },
  "totton-and-eling": {
    say: "Totton rhymes with “cotton”. Eling sounds exactly like Ealing in London: “EE-ling”.",
    why: "Totton was the farm of someone called Totta, and was written Totinctone in 985. The parish is named after both places.",
  },
};

export function placeNote(slug: string): { say: TextPart[]; why: TextPart[] } | null {
  const note = NOTES[slug];
  return note ? { say: linked(note.say), why: linked(note.why) } : null;
}
