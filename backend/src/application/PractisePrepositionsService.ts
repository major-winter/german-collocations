import type { PrepositionGapPractice } from "@collocations/types";
import { MIN_GAP_PAIRS, toPrepositionGapPractice } from "../domain/prepositionGap.ts";
import { lookupCandidates, pageSide, type PageSide } from "../domain/verbNounPhrases.ts";
import type { PractisePrepositions } from "./ports/in/PractisePrepositions.ts";
import type { PracticeStore } from "./ports/out/PracticeStore.ts";

// Decision #139: preposition-gap practice, from the noun's or verb's pairs and
// their sentences; more pairs than its page shows (#140).
export class PractisePrepositionsService implements PractisePrepositions {
  #store: PracticeStore;
  constructor(store: PracticeStore) {
    this.#store = store;
  }

  async practise(word: string): Promise<PrepositionGapPractice | null> {
    const headword = await this.#store.resolveHeadword(word);
    const side = headword && pageSide(headword.pos);
    if (!side) return null;
    // The same order as the page (#60), so both are about the same lab word.
    for (const candidate of lookupCandidates(word, headword.lemma?.text ?? null)) {
      const pagePairs = await this.#store.findPagePairs(side, candidate);
      if (pagePairs.length > 0) return this.#practiceOf(side, candidate);
    }
    return null;
  }

  /** Whether `practise` has a round for the lab word its page shows. */
  async isAvailable(side: PageSide, word: string): Promise<boolean> {
    return (await this.#practiceOf(side, word)) !== null;
  }

  async #practiceOf(side: PageSide, word: string): Promise<PrepositionGapPractice | null> {
    // Most words are small: no more queries when the pairs alone rule a round out.
    const pairs = await this.#store.findPracticePairs(side, word);
    const candidates = pairs.filter((pair) => pair.relation === "obl" && pair.examples.length > 0);
    if (candidates.length < MIN_GAP_PAIRS) return null;
    const [oblPairs, formsByVerb] = await Promise.all([
      this.#store.findOblPairs(candidates),
      this.#store.findFormsOfVerbs([...new Set(candidates.map((pair) => pair.verb.replace(/^sich /, "")))]),
    ]);
    return toPrepositionGapPractice(word, candidates, oblPairs, formsByVerb);
  }
}
