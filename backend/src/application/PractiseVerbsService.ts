import type { VerbGapPractice } from "@collocations/types";
import { MIN_GAP_VERBS, toVerbGapPractice } from "../domain/verbGap.ts";
import { lookupCandidates, pageSide, type PageSide } from "../domain/verbNounPhrases.ts";
import type { PractiseVerbs } from "./ports/in/PractiseVerbs.ts";
import type { PracticeStore } from "./ports/out/PracticeStore.ts";

// Decision #137: verb-gap practice, from the noun's pairs and their sentences;
// more pairs than its page shows (#140).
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
      if (pagePairs.length > 0) return this.#practiceOf(noun);
    }
    return null;
  }

  /** Whether `practise` has a round for the lab noun its page shows. */
  async isAvailable(side: PageSide, noun: string): Promise<boolean> {
    return side === "noun" && (await this.#practiceOf(noun)) !== null;
  }

  async #practiceOf(noun: string): Promise<VerbGapPractice | null> {
    const pairs = await this.#store.findPracticePairs("noun", noun);
    // Most nouns are small: no more queries when the pairs alone rule a round out.
    if (pairs.filter((pair) => pair.relation === "obj" && pair.examples.length > 0).length < MIN_GAP_VERBS) return null;
    const objectPairs = await this.#store.findObjectPairs(noun);
    const formsByVerb = await this.#store.findFormsOfVerbs(objectPairs.map((pair) => pair.verb));
    return toVerbGapPractice(pairs, objectPairs, formsByVerb);
  }
}
