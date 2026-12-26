import type { VerbForms } from "@collocations/types";
import type { CheckPair } from "../../../domain/collocationCheck.ts";
import type { LabVerbPair } from "../../../domain/collocations.ts";
import type { Headword } from "./CollocationStore.ts";

// Driven (outbound) port for verb-gap practice (#137), narrow like the check's.
export interface PracticeStore {
  /** null when the corpus doesn't have the word at all. */
  resolveHeadword(word: string): Promise<Headword | null>;
  /** The pairs the noun's page shows, with their examples (#60). */
  findPagePairs(noun: string): Promise<LabVerbPair[]>;
  /** All of the noun's object pairs, best-first (#70). */
  findObjectPairs(noun: string): Promise<CheckPair[]>;
  /** The labelled forms (#94) of each verb that has them, by lemma. */
  findFormsOfVerbs(verbs: string[]): Promise<Map<string, VerbForms>>;
}
