import type { VerbGapPractice } from "@collocations/types";

// Driving (inbound) port: verb-gap practice for a noun (#137).
export interface PractiseVerbs {
  /** null when the word is unknown, no noun, or has too few good sentences. */
  practise(word: string): Promise<VerbGapPractice | null>;
}
