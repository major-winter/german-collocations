import type { PrepositionGapPractice } from "@collocations/types";
import type { LabVerbPair } from "../domain/collocations.ts";
import { MIN_GAP_PAIRS, toPrepositionGapPractice } from "../domain/prepositionGap.ts";
import { lookupCandidates, pageSide } from "../domain/verbNounPhrases.ts";
import type { PractisePrepositions } from "./ports/in/PractisePrepositions.ts";
import type { PracticeStore } from "./ports/out/PracticeStore.ts";

// Decision #139: preposition-gap practice, from the pairs and sentences the
// noun's or verb's page already shows.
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
      if (pagePairs.length > 0) return this.#practiceOf(candidate, pagePairs);
    }
    return null;
  }

  /** Whether `practise` has a round for this lab word; `pagePairs` are the ones its page just read. */
  async isAvailable(word: string, pagePairs: LabVerbPair[]): Promise<boolean> {
    return (await this.#practiceOf(word, pagePairs)) !== null;
  }

  async #practiceOf(word: string, pagePairs: LabVerbPair[]): Promise<PrepositionGapPractice | null> {
    // Most words are small: no query when the page alone rules a round out.
    const candidates = pagePairs.filter((pair) => pair.relation === "obl" && pair.examples.length > 0);
    if (candidates.length < MIN_GAP_PAIRS) return null;
    const [oblPairs, formsByVerb] = await Promise.all([
      this.#store.findOblPairs(candidates),
      this.#store.findFormsOfVerbs([...new Set(candidates.map((pair) => pair.verb.replace(/^sich /, "")))]),
    ]);
    return toPrepositionGapPractice(word, candidates, oblPairs, formsByVerb);
  }
}
