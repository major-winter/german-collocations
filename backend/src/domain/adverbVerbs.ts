import type { AdverbVerbPair, CollocationEntry } from "@collocations/types";

// Decision #126: adverb + verb pairs ("strikt ablehnen") from the reviewed
// list. The user has not approved replacing the window-based "Adjektive" and
// "Sonstige" groups (spec, "Decisions of the user" 3): both stay, and only a
// word that is already a shown adverb is left out of them.

/** A pair as storage knows it, examples in rank order. */
export interface AdverbVerbRow {
  verb: string; // "ablehnen", or "sich treffen"
  adverb: string;
  phrase: string;
  score: number;
  pairFreq: number;
  examples: { sentence: string; adverbSurface: string; verbSurface: string }[];
}

export function toAdverbVerbPairs(rows: AdverbVerbRow[]): AdverbVerbPair[] {
  return rows.map((row) => ({
    adverb: row.adverb,
    phrase: row.phrase,
    reflexive: row.verb.startsWith("sich "),
    score: row.score,
    frequency: row.pairFreq,
    examples: row.examples.map((example) => ({
      sentence: example.sentence,
      searchWord: example.verbSurface,
      collocateWord: example.adverbSurface,
    })),
  }));
}

const DEDUPLICATED_SECTIONS = new Set<CollocationEntry["section"]>(["adjective", "other"]);

export function withoutAdverbDuplicates(collocations: CollocationEntry[], adverbs: AdverbVerbPair[]): CollocationEntry[] {
  if (adverbs.length === 0) return collocations;
  const shown = new Set(adverbs.map((pair) => pair.adverb.toLowerCase()));
  return collocations.filter((entry) => !(DEDUPLICATED_SECTIONS.has(entry.section) && shown.has(entry.word.toLowerCase())));
}
