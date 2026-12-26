import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { LookupCollocationsService } from "../../application/LookupCollocationsService.ts";
import { PractiseVerbsService } from "../../application/PractiseVerbsService.ts";
import { PgCollocationStore } from "./PgCollocationStore.ts";
import { PgPracticeStore } from "./PgPracticeStore.ts";
import { openTestDatabase, seeder } from "./testDatabase.ts";

// Decision #137: verb-gap practice against a real Postgres (#67).

const db = await openTestDatabase();
const practice = new PractiseVerbsService(new PgPracticeStore(db.pool));
const pages = new LookupCollocationsService(new PgCollocationStore(db.pool), practice);

beforeEach(async () => {
  await db.reset();
  const seed = seeder(db.pool);
  await seed.word("Entscheidung", { pos: "NOUN" });
  await seed.word("Entscheidungen", { lemma: "Entscheidung", pos: "NOUN" });
  const verbs = [
    ["treffen", "trifft", "traf", "getroffen", "Der Rat hat gestern eine Entscheidung getroffen."],
    ["fällen", "fällt", "fällte", "gefällt", "Das Gericht hat am Montag eine Entscheidung gefällt."],
    ["prüfen", "prüft", "prüfte", "geprüft", "Der Verein hat nun diese Entscheidung geprüft."],
  ];
  for (const [position, [verb, praesens, praeteritum, partizip, sentence]] of verbs.entries()) {
    await seed.labPair(verb, "Entscheidung", { score: 900 - position, phraseNoun: "eine Entscheidung" });
    await seed.labPairExample(verb, "Entscheidung", 1, sentence, { verb: partizip, noun: "Entscheidung" });
    await seed.verbForms(verb, { praesens, praeteritum, partizip, hilfsverb: "haben" });
  }
  // A subject read as an object (#70): never usual.
  await seed.labPair("fallen", "Entscheidung", { score: 10 });
  await seed.labPair("fallen", "Entscheidung", { score: 500, pairFreq: 90, relation: "nsubj" });
});
after(() => db.close());

test("a noun's practice comes from its pairs, sentences and verb forms, best pair first", async () => {
  const result = await practice.practise("Entscheidungen");
  assert.equal(result?.noun, "Entscheidung");
  assert.deepEqual(result?.gaps.map((gap) => [gap.verb, gap.answer]), [["treffen", "getroffen"], ["fällen", "gefällt"], ["prüfen", "geprüft"]]);
  assert.deepEqual(result?.verbs.map((entry) => entry.verb), ["treffen", "fällen", "prüfen"]);
  assert.ok(result?.verbs[0].forms.includes("trifft"));
});

test("the noun page offers the practice exactly when there is one", async () => {
  assert.equal((await pages.lookup("Entscheidung"))?.verbNounPairs?.practice, true);
  await db.pool.query("DELETE FROM verb_forms WHERE verb = 'prüfen'");
  assert.equal((await pages.lookup("Entscheidung"))?.verbNounPairs?.practice, false);
  assert.equal(await practice.practise("Entscheidung"), null);
});
