import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { LookupCollocationsService } from "../../application/LookupCollocationsService.ts";
import { PractisePrepositionsService } from "../../application/PractisePrepositionsService.ts";
import { PractiseVerbsService } from "../../application/PractiseVerbsService.ts";
import { PgCollocationStore } from "./PgCollocationStore.ts";
import { PgPracticeStore } from "./PgPracticeStore.ts";
import { openTestDatabase, seeder } from "./testDatabase.ts";

// Decision #137: verb-gap practice against a real Postgres (#67).

const db = await openTestDatabase();
const practice = new PractiseVerbsService(new PgPracticeStore(db.pool));
const prepositions = new PractisePrepositionsService(new PgPracticeStore(db.pool));
const pages = new LookupCollocationsService(new PgCollocationStore(db.pool), practice, prepositions);

let seed: ReturnType<typeof seeder>; // one per test: it numbers the words

beforeEach(async () => {
  await db.reset();
  seed = seeder(db.pool);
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

test("the practice reads 30 pairs per relation, the page 10 (#140)", async () => {
  // Ten better pairs without a sentence push the three verbs off the page.
  for (let rank = 0; rank < 10; rank++) await seed.labPair(`verb${rank}en`, "Entscheidung", { score: 2000 - rank });
  const page = (await pages.lookup("Entscheidung"))?.verbNounPairs;
  assert.equal(page?.pairs.filter((pair) => pair.relation === "obj").length, 10);
  assert.ok(!page?.pairs.some((pair) => pair.phrase.includes("treffen")));
  assert.equal(page?.practice, true);
  assert.deepEqual((await practice.practise("Entscheidung"))?.gaps.map((gap) => gap.verb), ["treffen", "fällen", "prüfen"]);

  for (let rank = 0; rank < 20; rank++) await seed.labPair(`fernverb${rank}en`, "Entscheidung", { score: 1500 - rank });
  assert.equal(await practice.practise("Entscheidung"), null);
  assert.equal((await pages.lookup("Entscheidung"))?.verbNounPairs?.practice, false);
});

// Decision #139: the same verbs' prepositional pairs with "Kritik".
async function seedKritik() {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("stoßen", { pos: "VERB" });
  const pairs = [
    ["stoßen", "stößt", "stieß", "gestoßen", "auf", "Der Plan stieß im Rat auf Kritik."],
    ["sorgen", "sorgt", "sorgte", "gesorgt", "für", "Das Urteil sorgte gestern für Kritik."],
    ["reagieren", "reagiert", "reagierte", "reagiert", "auf", "Der Rat reagierte gestern auf Kritik."],
  ];
  for (const [position, [verb, praesens, praeteritum, partizip, prep, sentence]] of pairs.entries()) {
    await seed.labPair(verb, "Kritik", { relation: "obl", prep, score: 900 - position, pmi: 7, phraseNoun: `${prep} Kritik` });
    await seed.labPairExample(verb, "Kritik", 1, sentence, { verb: praeteritum, noun: "Kritik" }, "obl", prep);
    await seed.verbForms(verb, { praesens, praeteritum, partizip, hilfsverb: "haben" });
  }
  // The rival preposition of one pair, and noise of another verb.
  await seed.labPair("reagieren", "Kritik", { relation: "obl", prep: "mit", score: 400, pmi: 6, phraseNoun: "mit Kritik" });
  await seed.labPair("stehen", "Kritik", { relation: "obl", prep: "in", score: 5, pmi: 6, phraseNoun: "in Kritik" });
}

test("a noun's preposition practice comes from its prepositional pairs, with the usual rivals (#139)", async () => {
  await seedKritik();
  const result = await prepositions.practise("Kritik");
  assert.deepEqual(result?.gaps.map((gap) => [gap.phrase, gap.answer, gap.alsoUsual]), [
    ["auf Kritik stoßen", "auf", []], ["für Kritik sorgen", "für", []], ["auf Kritik reagieren", "auf", ["mit"]],
  ]);
  assert.equal(await prepositions.practise("stoßen"), null); // one pair only
});

test("a page offers the preposition practice exactly when there is one (#139)", async () => {
  await seedKritik();
  assert.equal((await pages.lookup("Kritik"))?.verbNounPairs?.prepositionPractice, true);
  assert.equal((await pages.lookup("stoßen"))?.verbNounPairs?.prepositionPractice, false);
  assert.equal((await pages.lookup("Entscheidung"))?.verbNounPairs?.prepositionPractice, false);
});
