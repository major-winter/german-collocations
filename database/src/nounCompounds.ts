// The rule behind noun_compounds (decision #104, spec
// 2026-11-29-wortfamilie-compounds-design.md). Pure: it sees only a map of
// noun lemma -> corpus frequency, so export-noun-compounds.ts and the tests
// share one definition.
//
// A noun lemma C is a compound of head H when C ends with H (lower-cased
// first letter), the rest of C, minus one optional Fugen element, is a noun
// lemma of enough frequency and at least three letters (or the prefix plus a
// final -e is, Miet- for Miete), and H is a frequent
// noun of at least four letters. Known false positives (Hochzeit under Zeit,
// Auswahl under Wahl) are about 1 in 20 and accepted.

export const MIN_COMPOUND_FREQ = 15;
export const MIN_PREFIX_FREQ = 10;
export const MIN_HEAD_FREQ = 50;
export const MIN_PREFIX_LETTERS = 3;
export const MIN_HEAD_LETTERS = 4;
export const FUGEN = ['', 's', 'n', 'e', 'en', 'es', 'er'];

export interface CompoundSplit {
  head: string;
  prefix: string;
}

const ALPHABETIC = /^\p{L}+$/u;

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Every head the compound can be read as, given the noun lemmas and their frequencies. */
export function findHeads(compound: string, nouns: ReadonlyMap<string, number>): CompoundSplit[] {
  if (!ALPHABETIC.test(compound)) return [];
  const found: CompoundSplit[] = [];
  for (let k = MIN_PREFIX_LETTERS; compound.length - k >= MIN_HEAD_LETTERS; k += 1) {
    const tail = compound.slice(k);
    if (tail.charAt(0) !== tail.charAt(0).toLowerCase()) continue;
    const head = capitalise(tail);
    if ((nouns.get(head) ?? 0) < MIN_HEAD_FREQ) continue;
    const prefix = compound.slice(0, k);
    const isNoun = (lemma: string) => (nouns.get(capitalise(lemma)) ?? 0) >= MIN_PREFIX_FREQ;
    const prefixFits =
      FUGEN.some((fugen) => {
        if (!prefix.endsWith(fugen)) return false;
        const stem = prefix.slice(0, prefix.length - fugen.length);
        return stem.length >= MIN_PREFIX_LETTERS && isNoun(stem);
      }) ||
      // Miet- for Miete, Schul- for Schule: the prefix drops a final -e. Tried
      // on the bare prefix only, never after a Fugen element is stripped.
      (prefix.length >= MIN_PREFIX_LETTERS && isNoun(`${prefix}e`));
    if (prefixFits) found.push({ head, prefix });
  }
  return found;
}
