import type { PrepositionGapPractice } from "@collocations/types";

// Driving (inbound) port: preposition-gap practice for a noun or a verb (#139).
export interface PractisePrepositions {
  /** null when the word is unknown, neither noun nor verb, or has too few good sentences. */
  practise(word: string): Promise<PrepositionGapPractice | null>;
}
