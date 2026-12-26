import type { VerbGapPractice } from "@collocations/types";
import type { LabVerbPair } from "../domain/collocations.ts";
import { MIN_GAP_VERBS, toVerbGapPractice } from "../domain/verbGap.ts";
import { lookupCandidates, pageSide } from "../domain/verbNounPhrases.ts";
import type { PractiseVerbs } from "./ports/in/PractiseVerbs.ts";
import type { PracticeStore } from "./ports/out/PracticeStore.ts";

// Decision #137: verb-gap practice, from the pairs and sentences the noun's
// page already shows.
export class PractiseVerbsService implements PractiseVerbs {
  #store: PracticeStore;
  constructor(store: PracticeStore) {
    this.#store = store;
  }

  async practise(word: string): Promise<VerbGapPractice | null> {
    const headword = await this.#store.resolveHeadword(word);
    if (headword === null || pageSide(headword.pos) !== "noun") return null;
    // The same order as the page (#60), so both are about the same lab noun.
    for (const noun of lookupCandidates(word, headword.lemma?.text ?? null)) {
      const pagePairs = await this.#store.findPagePairs("noun", noun);
      if (pagePairs.length > 0) return this.#practiceOf(noun, pagePairs);
    }
    return null;
  }

  /** Whether `practise` has a round for this lab noun; `pagePairs` are the ones its page just read. */
  async isAvailable(noun: string, pagePairs: LabVerbPair[]): Promise<boolean> {
    return (await this.#practiceOf(noun, pagePairs)) !== null;
  }

  async #practiceOf(noun: string, pagePairs: LabVerbPair[]): Promise<VerbGapPractice | null> {
    // Most nouns are small: no query when the page alone rules a round out.
    if (pagePairs.filter((pair) => pair.relation === "obj" && pair.examples.length > 0).length < MIN_GAP_VERBS) return null;
    const objectPairs = await this.#store.findObjectPairs(noun);
    const formsByVerb = await this.#store.findFormsOfVerbs(objectPairs.map((pair) => pair.verb));
    return toVerbGapPractice(pagePairs, objectPairs, formsByVerb);
  }
}
