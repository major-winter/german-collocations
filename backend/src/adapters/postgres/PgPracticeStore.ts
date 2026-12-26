import type { Pool } from "pg";
import type { VerbForms } from "@collocations/types";
import type { Headword } from "../../application/ports/out/CollocationStore.ts";
import type { PracticeStore } from "../../application/ports/out/PracticeStore.ts";
import type { CheckPair } from "../../domain/collocationCheck.ts";
import type { LabVerbPair } from "../../domain/collocations.ts";
import type { OblPair } from "../../domain/prepositionCheck.ts";
import type { PageSide } from "../../domain/verbNounPhrases.ts";
import { PgCollocationCheckStore } from "./PgCollocationCheckStore.ts";
import { PgCollocationStore } from "./PgCollocationStore.ts";
import { resolveHeadword } from "./headword.ts";

// Decision #140: ranks 11-30 hold more parser artefacts than the page may show (#60),
// but the practice's own sentence rules leave most of them out.
const PRACTICE_PAIRS_PER_RELATION = 30;

// Driven adapter for the gap practices (#137, #139). The pairs come from the page's
// and the check's own queries, so all three always agree on them.
export class PgPracticeStore implements PracticeStore {
  #pool: Pool;
  #page: PgCollocationStore;
  #check: PgCollocationCheckStore;
  constructor(pool: Pool) {
    this.#pool = pool;
    this.#page = new PgCollocationStore(pool);
    this.#check = new PgCollocationCheckStore(pool);
  }

  resolveHeadword(word: string): Promise<Headword | null> {
    return resolveHeadword(this.#pool, word);
  }

  findPagePairs(side: PageSide, word: string): Promise<LabVerbPair[]> {
    return this.#page.findLabVerbPairs(side, word);
  }

  findPracticePairs(side: PageSide, word: string): Promise<LabVerbPair[]> {
    return this.#page.findLabVerbPairs(side, word, PRACTICE_PAIRS_PER_RELATION);
  }

  findObjectPairs(noun: string): Promise<CheckPair[]> {
    return this.#check.findObjectPairs(noun);
  }

  // Through the primary key (relation, verb, ...), one range per pair.
  async findOblPairs(pairs: { verb: string; noun: string }[]): Promise<OblPair[]> {
    const result = await this.#pool.query<OblPair>(
      `SELECT p.verb, p.prep, p.noun, p.phrase_noun AS "phraseNoun", p.score, p.pair_freq AS "pairFreq",
              p.noun_share AS "nounShare", p.pmi, p.phrase_case AS "phraseCase"
       FROM (SELECT DISTINCT * FROM unnest($1::text[], $2::text[]) AS asked(verb, noun)) asked
       JOIN lab_verb_pairs p ON p.relation = 'obl' AND p.verb = asked.verb AND p.noun = asked.noun
       ORDER BY p.score DESC, p.verb, p.noun, p.prep`,
      [pairs.map((pair) => pair.verb), pairs.map((pair) => pair.noun)],
    );
    return result.rows;
  }

  async findFormsOfVerbs(verbs: string[]): Promise<Map<string, VerbForms>> {
    const result = await this.#pool.query<VerbForms & { verb: string }>(
      `SELECT verb, praesens, praeteritum, partizip, hilfsverb FROM verb_forms WHERE verb = ANY($1::text[])`,
      [verbs],
    );
    return new Map(result.rows.map(({ verb, ...forms }) => [verb, forms]));
  }
}
