import type { VerbNounRelation } from "@collocations/types";

// What the server does differently per verb-noun relation (decision #117):
// the one place to fill in for a new one. The page's names and order are the
// frontend's (lib/relationTraits.ts there). The check (#70, #76) asks the
// store for one relation at a time and decides between them itself.

export interface RelationTraits {
  /**
   * The noun phrase starts with the pair's preposition ("in der Kritik"). So the
   * noun page's chip and the case label (#108) show it, and the pair may be a
   * passive agent (#95) or a feste Wendung (#105).
   */
  preposition: boolean;
  /**
   * The noun is the verb's subject. The verb's own object is unknown, so "die
   * Kritik … sich richten", and "die Information (sich)" on a verb page's chip.
   */
  subject: boolean;
  /**
   * The noun on a verb page's chip. article: the lemma after its known article
   * ("die Frage", #69). written: as the corpus writes it ("der Frage", "in
   * Geduld"), because the known article is the nominative one (#107).
   */
  verbPageNoun: "article" | "written";
  /** A pair below #102's PMI is hidden. Why not for obl and dat: MIN_PAIR_PMI in PgCollocationStore. */
  pmiFilter: boolean;
}

export const RELATION_TRAITS: Record<VerbNounRelation, RelationTraits> = {
  obj: { preposition: false, subject: false, verbPageNoun: "article", pmiFilter: true },
  dat: { preposition: false, subject: false, verbPageNoun: "written", pmiFilter: false },
  obl: { preposition: true, subject: false, verbPageNoun: "written", pmiFilter: false },
  nsubj: { preposition: false, subject: true, verbPageNoun: "article", pmiFilter: true },
};
