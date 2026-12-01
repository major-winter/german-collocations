import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { LookupCollocationsService } from "../../application/LookupCollocationsService.ts";
import { SuggestLemmasService } from "../../application/SuggestLemmasService.ts";
import { PgCollocationStore } from "./PgCollocationStore.ts";
import { PgLemmaIndex } from "./PgLemmaIndex.ts";
import { openTestDatabase, seeder } from "./testDatabase.ts";

// Decision #116: the two readers of a lemma's word class share the adjective
// rule of #79 and differ, on purpose, in the 80 % a page asks for.

const db = await openTestDatabase();
const suggestions = new SuggestLemmasService(new PgLemmaIndex(db.pool));
const pages = new LookupCollocationsService(new PgCollocationStore(db.pool));
let seed = seeder(db.pool);

beforeEach(async () => {
  await db.reset();
  seed = seeder(db.pool);
});
after(() => db.close());

interface Tags {
  pos: string;
  posShare: number;
  adj?: number;
  adv?: number;
}

/** What each reader calls "partner", a lemma with these tags. */
async function classesOf({ pos, posShare, adj, adv }: Tags) {
  await seed.word("Kopf", { pos: "NUM" });
  await seed.word("partner", { pos, posShare });
  if (adj !== undefined && adv !== undefined) await seed.adjectiveShares("partner", { adj, adv });
  await seed.collocation("partner", "Kopf", 50);
  const [suggestion] = await suggestions.suggest("partner");
  const page = await pages.lookup("Kopf");
  return { suggestion: suggestion.wordClass, page: page?.collocations[0]?.section };
}

const ADJECTIVE_RULE: [string, Tags, boolean][] = [
  ["tagged ADV, both thresholds just met", { pos: "ADV", posShare: 0.75, adj: 0.05, adv: 0.75 }, true],
  ["tagged ADJ, below 80 % alone", { pos: "ADJ", posShare: 0.5, adj: 0.5, adv: 0.35 }, true],
  ["ADJ under 5 %", { pos: "ADV", posShare: 0.95, adj: 0.04, adv: 0.95 }, false],
  ["ADJ and ADV together under 80 %", { pos: "ADV", posShare: 0.6, adj: 0.19, adv: 0.6 }, false],
  ["no adjective shares", { pos: "ADV", posShare: 1 }, false],
  // Cannot occur: the dominant tag of such a lemma is ADJ or ADV. It shows that
  // neither reader puts a condition on the dominant tag before the rule.
  ["dominant tag ignored", { pos: "X", posShare: 0.1, adj: 0.5, adv: 0.4 }, true],
];

for (const [name, tags, adjective] of ADJECTIVE_RULE) {
  test(`one adjective rule (#79): ${name}`, async () => {
    const { suggestion, page } = await classesOf(tags);
    assert.deepEqual([suggestion, page], adjective ? ["adjective", "adjective"] : ["adverb", "other"]);
  });
}

for (const [pos, wordClass] of [["NOUN", "noun"], ["VERB", "verb"], ["AUX", "verb"], ["ADJ", "adjective"]] as const) {
  test(`only the page asks for 80 % dominance: ${pos}`, async () => {
    assert.deepEqual(await classesOf({ pos, posShare: 0.79 }), { suggestion: wordClass, page: "other" });
  });
  test(`at 80 % both name the class: ${pos}`, async () => {
    assert.deepEqual(await classesOf({ pos, posShare: 0.8 }), { suggestion: wordClass, page: wordClass });
  });
}

test("a name under 80 % is a name in the suggestions and 'other' on the page", async () => {
  assert.deepEqual(await classesOf({ pos: "PROPN", posShare: 0.79 }), { suggestion: "name", page: "other" });
});
