import type { Pool } from "pg";
import type { VerbForms } from "@collocations/types";
import type { Headword } from "../../application/ports/out/CollocationStore.ts";
import type { PracticeStore } from "../../application/ports/out/PracticeStore.ts";
import type { CheckPair } from "../../domain/collocationCheck.ts";
import type { LabVerbPair } from "../../domain/collocations.ts";
import { PgCollocationCheckStore } from "./PgCollocationCheckStore.ts";
import { PgCollocationStore } from "./PgCollocationStore.ts";
import { resolveHeadword } from "./headword.ts";

// Driven adapter for verb-gap practice (#137). The pairs come from the page's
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

  findPagePairs(noun: string): Promise<LabVerbPair[]> {
    return this.#page.findLabVerbPairs("noun", noun);
  }

  findObjectPairs(noun: string): Promise<CheckPair[]> {
    return this.#check.findObjectPairs(noun);
  }

  async findFormsOfVerbs(verbs: string[]): Promise<Map<string, VerbForms>> {
    const result = await this.#pool.query<VerbForms & { verb: string }>(
      `SELECT verb, praesens, praeteritum, partizip, hilfsverb FROM verb_forms WHERE verb = ANY($1::text[])`,
      [verbs],
    );
    return new Map(result.rows.map(({ verb, ...forms }) => [verb, forms]));
  }
}
