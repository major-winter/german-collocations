import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { LookupCollocationsService } from "../../application/LookupCollocationsService.ts";
import { PgCollocationStore } from "./PgCollocationStore.ts";
import { openTestDatabase, seeder } from "./testDatabase.ts";

// Decision #67: the collocation rules that live in SQL, tested through the
// inbound port against a real Postgres. These assert what a learner gets
// back for a word, not which queries run, so they hold while the
// CollocationStore port behind them changes shape.

const db = await openTestDatabase();
const lookup = new LookupCollocationsService(new PgCollocationStore(db.pool));
let seed = seeder(db.pool);

beforeEach(async () => {
  await db.reset();
  seed = seeder(db.pool);
});
after(() => db.close());

function partners(collocations: { word: string; section: string }[]): [string, string][] {
  return collocations.map((c) => [c.word, c.section]);
}

test("an unknown word is not found", async () => {
  assert.equal(await lookup.lookup("Kritik"), null);
});

test("partners from either side, strongest first, each under its word class", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("scharf", { pos: "ADJ" });
  await seed.word("berechtigt", { pos: "ADJ" });
  await seed.word("an", { pos: "ADP" });
  await seed.collocation("scharf", "Kritik", 20);
  await seed.collocation("berechtigt", "Kritik", 5);
  await seed.collocation("Kritik", "an", 10);

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(partners(result!.collocations), [
    ["scharf", "adjective"],
    ["an", "preposition"],
    ["berechtigt", "adjective"],
  ]);
});

test("a proper noun is never a partner (#57)", async () => {
  await seed.word("Präsident", { pos: "NOUN" });
  await seed.word("Trump", { pos: "PROPN" });
  await seed.word("neu", { pos: "ADJ" });
  await seed.collocation("Präsident", "Trump", 50);
  await seed.collocation("neu", "Präsident", 5);

  const result = await lookup.lookup("Präsident");
  assert.deepEqual(partners(result!.collocations), [["neu", "adjective"]]);
});

test("a partner below the logDice floor is left out (#43)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  // logDice = 14 + log2(2 * 5 / (100 + 100000)) ≈ 0.7, far below 6.3
  await seed.word("selten", { pos: "ADJ", frequency: 100000 });
  await seed.collocation("selten", "Kritik", 5);

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(result!.collocations, []);
});

test("a partner seen next to the headword fewer than 3 times is left out (#79)", async () => {
  // Two rare lemmas: one shared sentence already gives a high logDice
  // (14 + log2(2 / (50 + 3)) ≈ 9.3), so only a count floor stops it.
  await seed.word("Nebel", { pos: "NOUN", frequency: 50 });
  await seed.word("zartrosa", { pos: "ADJ", frequency: 3 });
  await seed.word("Niesel", { pos: "NOUN", frequency: 3 });
  await seed.word("Frost", { pos: "NOUN", frequency: 40 });
  await seed.collocation("zartrosa", "Nebel", 1);
  await seed.collocation("Nebel", "Niesel", 2);
  await seed.collocation("Nebel", "Frost", 3);

  const result = await lookup.lookup("Nebel");
  assert.deepEqual(partners(result!.collocations), [["Frost", "noun"]]);
});

test("an adjective the tagger often reads as an adverb still goes under 'adjective' (#79)", async () => {
  // "dicht": attributive "dichter Nebel" is ADJ, predicative "ist dicht" is ADV.
  await seed.word("Nebel", { pos: "NOUN" });
  await seed.word("dicht", { pos: "ADV", posShare: 0.55 });
  await seed.adjectiveShares("dicht", { adj: 0.41, adv: 0.55 });
  await seed.collocation("dicht", "Nebel", 19);

  const result = await lookup.lookup("Nebel");
  assert.deepEqual(partners(result!.collocations), [["dicht", "adjective"]]);
});

test("so on a noun page it is replaced by the attributive adjectives, not repeated under 'other' (#79)", async () => {
  await seed.word("Nebel", { pos: "NOUN" });
  await seed.word("dicht", { pos: "ADV", posShare: 0.55 });
  await seed.adjectiveShares("dicht", { adj: 0.41, adv: 0.55 });
  await seed.collocation("dicht", "Nebel", 19);
  await seed.adjectiveAttribute("Nebel", "dicht", 19);

  const result = await lookup.lookup("Nebel");
  assert.deepEqual(
    result!.collocations.map((c) => [c.word, c.section, c.cooccurrence]),
    [["dicht", "adjective", 19]],
  );
  // the attribute entry (share-ranked), not the adjacency one (logDice-ranked)
  assert.ok(result!.collocations[0].significance <= 1);
});

test("a real adverb stays under 'other', even with a few stray ADJ tags (#79)", async () => {
  await seed.word("Regen", { pos: "NOUN" });
  await seed.word("zeitweise", { pos: "ADV", posShare: 0.97 });
  await seed.adjectiveShares("zeitweise", { adj: 0.03, adv: 0.97 });
  await seed.collocation("zeitweise", "Regen", 10);

  const result = await lookup.lookup("Regen");
  assert.deepEqual(partners(result!.collocations), [["zeitweise", "other"]]);
});

test("at most 10 partners per word class, so one class can't crowd out another", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  for (let i = 1; i <= 12; i++) {
    await seed.word(`adjektiv${i}`, { pos: "ADJ" });
    await seed.collocation(`adjektiv${i}`, "Kritik", 10 + i);
  }
  await seed.word("auch", { pos: "ADV" });
  await seed.collocation("Kritik", "auch", 3);

  const result = await lookup.lookup("Kritik");
  const adjectives = result!.collocations.filter((c) => c.section === "adjective").map((c) => c.word);
  assert.equal(adjectives.length, 10);
  assert.equal(adjectives[0], "adjektiv12");
  assert.ok(!adjectives.includes("adjektiv1") && !adjectives.includes("adjektiv2"));
  assert.ok(result!.collocations.some((c) => c.word === "auch" && c.section === "other"));
});

test("a partner whose word class is unclear goes under 'other' (#36)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("gut", { pos: "ADJ", posShare: 0.6 });
  await seed.collocation("gut", "Kritik", 20);

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(partners(result!.collocations), [["gut", "other"]]);
});

test("up to 3 examples, with the surface words actually in each sentence (#44, #45)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("Kritiken", { lemma: "Kritik", pos: "NOUN" });
  await seed.word("scharf", { pos: "ADJ" });
  await seed.word("scharfe", { lemma: "scharf", pos: "ADJ" });
  await seed.collocation("scharf", "Kritik", 20);
  await seed.collocationExample("scharfe", "Kritiken", "Es gab scharfe Kritiken.");
  await seed.collocationExample("scharfe", "Kritik", "Sie übte scharfe Kritik.");
  await seed.collocationExample("scharf", "Kritik", "Das war scharf Kritik.");
  await seed.collocationExample("scharfe", "Kritik", "Noch eine scharfe Kritik.");

  const result = await lookup.lookup("Kritik");
  const [scharf] = result!.collocations;
  assert.equal(scharf.word, "scharf");
  // The first three by sentence id, in reading order (#119).
  assert.deepEqual(scharf.examples, [
    { sentence: "Das war scharf Kritik.", searchWord: "Kritik", collocateWord: "scharf" },
    { sentence: "Es gab scharfe Kritiken.", searchWord: "Kritiken", collocateWord: "scharfe" },
    { sentence: "Sie übte scharfe Kritik.", searchWord: "Kritik", collocateWord: "scharfe" },
  ]);
});

test("attributive adjectives replace the adjacent-word adjectives on a noun page (#54)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("scharf", { pos: "ADJ" });
  await seed.word("heftig", { pos: "ADJ" });
  await seed.word("leise", { pos: "ADJ" });
  await seed.collocation("scharf", "Kritik", 20);
  await seed.adjectiveAttribute("Kritik", "heftig", 5);
  await seed.adjectiveAttribute("Kritik", "leise", 2); // below the count floor of 3
  await seed.adjectiveAttributeExample("Kritik", "heftig", "Es hagelte heftige Kritik.", {
    noun: "Kritik",
    adjective: "heftige",
  });

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(partners(result!.collocations), [["heftig", "adjective"]]);
  assert.deepEqual(result!.collocations[0].examples, [
    { sentence: "Es hagelte heftige Kritik.", searchWord: "Kritik", collocateWord: "heftige" },
  ]);
});

test("an adjective page lists the nouns it modifies, by share (#54)", async () => {
  await seed.word("scharf", { pos: "ADJ" });
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("Messer", { pos: "NOUN" });
  await seed.adjectiveAttribute("Kritik", "scharf", 6);
  await seed.adjectiveAttribute("Messer", "scharf", 4);

  const result = await lookup.lookup("scharf");
  assert.deepEqual(partners(result!.collocations), [
    ["Kritik", "noun"],
    ["Messer", "noun"],
  ]);
  assert.equal(result!.verbNounPairs, null);
});

test("a noun page gets its lab pairs, with up to 3 examples in rank order (#60)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.labPair("üben", "Kritik", { score: 20 });
  await seed.labPair("stehen", "Kritik", { relation: "obl", prep: "in", phraseNoun: "in der Kritik", score: 15 });
  for (const rank of [2, 1, 4, 3]) {
    await seed.labPairExample("üben", "Kritik", rank, `Satz ${rank}.`, { verb: "übte", noun: "Kritik" });
  }

  const result = await lookup.lookup("Kritik");
  const pairs = result!.verbNounPairs!;
  assert.equal(pairs.side, "noun");
  assert.deepEqual(
    pairs.pairs.map((p) => [p.relation, p.chip, p.phrase]),
    [
      ["obj", "üben", "Kritik üben"],
      ["obl", "in der … stehen", "in der Kritik stehen"],
    ],
  );
  assert.deepEqual(
    pairs.pairs[0].examples.map((e) => [e.sentence, e.searchWord, e.collocateWord]),
    [
      ["Satz 1.", "Kritik", "übte"],
      ["Satz 2.", "Kritik", "übte"],
      ["Satz 3.", "Kritik", "übte"],
    ],
  );
});

test("a verb page carries the verb's forms, a noun page none (#94)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await seed.word("Entscheidung", { pos: "NOUN" });
  await seed.labPair("treffen", "Entscheidung");
  await seed.verbForms("treffen", { praesens: "trifft", praeteritum: "traf", partizip: "getroffen", hilfsverb: "haben" });

  const verb = await lookup.lookup("treffen");
  assert.deepEqual(verb!.verbNounPairs!.forms, {
    praesens: "trifft", praeteritum: "traf", partizip: "getroffen", hilfsverb: "haben",
  });
  const noun = await lookup.lookup("Entscheidung");
  assert.equal(noun!.verbNounPairs!.forms, null);
});

test("a noun page carries the noun's forms, with and without a plural (#101)", async () => {
  await seed.word("Wort", { pos: "NOUN" });
  await seed.word("Menschheit", { pos: "NOUN" });
  await seed.word("Frage", { pos: "NOUN" });
  await seed.labPair("sagen", "Wort");
  await seed.labPair("retten", "Menschheit");
  await seed.labPair("stellen", "Frage");
  await seed.nounForms("Wort", { genitiv: "Wortes", plural: "Worte / Wörter" });
  await seed.nounForms("Menschheit", { keinPlural: true });

  assert.deepEqual((await lookup.lookup("Wort"))!.nounForms, {
    genitiv: "Wortes", plural: "Worte / Wörter", keinPlural: false,
  });
  assert.deepEqual((await lookup.lookup("Menschheit"))!.nounForms, {
    genitiv: null, plural: null, keinPlural: true,
  });
  assert.equal((await lookup.lookup("Frage"))!.nounForms, null);
  assert.equal((await lookup.lookup("Wort"))!.adjectiveForms, null);
});

test("declension comes from noun_declensions, plural null when singular-only", async () => {
  await seed.word("Tisch", { pos: "NOUN" });
  await seed.word("Montag", { pos: "NOUN" });
  await seed.word("Frage", { pos: "NOUN" });
  await seed.labPair("decken", "Tisch");
  await seed.labPair("verschieben", "Montag");
  await seed.labPair("stellen", "Frage");
  await seed.nounDeclension("Tisch", {
    sg: ["Tisch", "Tisch", "Tisch", "Tisches"],
    pl: ["Tische", "Tische", "Tischen", "Tische"],
  });
  await seed.nounDeclension("Montag", { sg: ["Montag", "Montag", "Montag", "Montags"] });

  assert.deepEqual((await lookup.lookup("Tisch"))!.declension, {
    singular: { nominativ: "Tisch", akkusativ: "Tisch", dativ: "Tisch", genitiv: "Tisches" },
    plural: { nominativ: "Tische", akkusativ: "Tische", dativ: "Tischen", genitiv: "Tische" },
  });
  assert.deepEqual((await lookup.lookup("Montag"))!.declension, {
    singular: { nominativ: "Montag", akkusativ: "Montag", dativ: "Montag", genitiv: "Montags" },
    plural: null,
  });
  assert.equal((await lookup.lookup("Frage"))!.declension, null);
});

test("a noun page carries its compounds by frequency, limited, and none below three (#104)", async () => {
  await seed.word("Vertrag", { pos: "NOUN" });
  await seed.word("Angst", { pos: "NOUN" });
  await seed.word("treffen", { pos: "VERB" });
  await seed.labPair("schließen", "Vertrag");
  for (let i = 0; i < 30; i += 1) await seed.nounCompound("Vertrag", `Test${i}vertrag`, 20 + i);
  await seed.nounCompound("Vertrag", "Aavertrag", 49); // ties with Test29 on frequency, then alphabetical
  await seed.nounCompound("Angst", "Todesangst", 40);
  await seed.nounCompound("Angst", "Prüfungsangst", 30);

  const vertrag = (await lookup.lookup("Vertrag"))!.compounds!;
  assert.equal(vertrag.length, 24);
  assert.deepEqual(vertrag.slice(0, 2), [
    { lemma: "Aavertrag", frequency: 49 },
    { lemma: "Test29vertrag", frequency: 49 },
  ]);
  assert.equal((await lookup.lookup("Angst"))!.compounds, null);
  assert.equal((await lookup.lookup("treffen"))!.compounds, null);
});

test("an adjective page carries its degrees, found by its dominant lemma (#101)", async () => {
  await seed.word("besser", { lemma: "gut", pos: "ADV", posShare: 0.55 });
  await seed.word("gut", { pos: "ADV", posShare: 0.55 });
  await seed.adjectiveForms("gut", "besser", "am besten");

  const result = await lookup.lookup("besser");
  assert.deepEqual(result!.adjectiveForms, { komparativ: "besser", superlativ: "am besten" });
  assert.equal(result!.nounForms, null);
  assert.equal((await lookup.lookup("gut"))!.adjectiveForms?.superlativ, "am besten");
});

test("a verb page has neither noun nor adjective forms (#101)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await seed.labPair("treffen", "Entscheidung");
  const verb = await lookup.lookup("treffen");
  assert.equal(verb!.nounForms, null);
  assert.equal(verb!.adjectiveForms, null);
});

test("a verb without a forms row has forms null (#94)", async () => {
  await seed.word("stellen", { pos: "VERB" });
  await seed.labPair("stellen", "Frage");
  assert.equal((await lookup.lookup("stellen"))!.verbNounPairs!.forms, null);
});

test("forms are found for a verb that only has reflexive pairs (#94)", async () => {
  await seed.word("befinden", { pos: "VERB" });
  await seed.labPair("sich befinden", "Ort");
  await seed.verbForms("befinden", { praesens: "befindet", praeteritum: "befand", partizip: "befunden", hilfsverb: "haben" });
  assert.equal((await lookup.lookup("befinden"))!.verbNounPairs!.forms?.praeteritum, "befand");
});

test("a pair with passive examples reads as a passive phrase, on both pages (#95)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await seed.word("Kugel", { pos: "NOUN" });
  await seed.labPair("treffen", "Kugel", { relation: "obl", prep: "von", phraseNoun: "von einer Kugel" });
  await seed.labPair("treffen", "Schwarze", { relation: "obl", prep: "in", phraseNoun: "ins Schwarze" });
  const passive = ["Er wurde von einer Kugel getroffen.", "Sie wurden von Kugeln getroffen."];
  for (const [i, sentence] of passive.entries()) {
    await seed.labPairExample("treffen", "Kugel", i + 1, sentence, { verb: "getroffen", noun: "Kugel" }, "obl", "von");
  }
  await seed.labPairExample("treffen", "Schwarze", 1, "Er traf ins Schwarze.", { verb: "traf", noun: "Schwarze" }, "obl", "in");

  const verb = (await lookup.lookup("treffen"))!.verbNounPairs!.pairs;
  const kugel = verb.find((p) => p.chip === "von einer Kugel")!;
  assert.equal(kugel.voice, "passive");
  assert.equal(kugel.phrase, "von einer Kugel getroffen werden");
  assert.equal(verb.find((p) => p.chip === "ins Schwarze")!.voice, "active");
  assert.equal(verb.find((p) => p.chip === "ins Schwarze")!.phrase, "ins Schwarze treffen");

  const noun = (await lookup.lookup("Kugel"))!.verbNounPairs!.pairs;
  assert.equal(noun[0].chip, "von einer … getroffen werden");
  assert.equal(noun[0].partner, "treffen");
});

test("an example with the noun's own form comes before a look-alike (#95)", async () => {
  await seed.word("Sturm", { pos: "NOUN" });
  await seed.labPair("treffen", "Sturm", { relation: "nsubj" });
  await seed.labPairExample("treffen", "Sturm", 1, "Der neue Stürmer traf fünf Mal.", { verb: "traf", noun: "Stürmer" }, "nsubj");
  await seed.labPairExample("treffen", "Sturm", 2, "Neben Jamaika traf der Sturm Kuba.", { verb: "traf", noun: "Sturm" }, "nsubj");

  const [pair] = (await lookup.lookup("Sturm"))!.verbNounPairs!.pairs;
  assert.deepEqual(pair.examples.map((e) => e.sentence), [
    "Neben Jamaika traf der Sturm Kuba.",
    "Der neue Stürmer traf fünf Mal.",
  ]);
});

test("reflexive marks a lab verb with sich (#95)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await seed.labPair("sich treffen", "Freund", { relation: "obl", prep: "mit", phraseNoun: "mit Freunden" });
  await seed.labPair("treffen", "Entscheidung");
  const pairs = (await lookup.lookup("treffen"))!.verbNounPairs!.pairs;
  assert.deepEqual(pairs.map((p) => [p.relation, p.reflexive]).sort(), [["obj", false], ["obl", true]]);
});

test("a verb page also finds the verb's reflexive pairs (#60)", async () => {
  await seed.word("stellen", { pos: "VERB" });
  await seed.labPair("stellen", "Frage", { score: 10 });
  await seed.labPair("sich stellen", "Frage", { score: 12 });
  await seed.labPair("einstellen", "Arbeit", { score: 30 });

  const result = await lookup.lookup("stellen");
  assert.deepEqual(
    result!.verbNounPairs!.pairs.map((p) => [p.chip, p.phrase]),
    [
      ["sich Frage", "sich Frage stellen"],
      ["Frage", "Frage stellen"],
    ],
  );
});

test("at most 10 lab pairs per relation", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  for (let i = 1; i <= 12; i++) {
    await seed.labPair(`verb${i}`, "Kritik", { score: i });
  }
  await seed.labPair("kommen", "Kritik", { relation: "nsubj", score: 1 });

  const result = await lookup.lookup("Kritik");
  const pairs = result!.verbNounPairs!.pairs;
  const objects = pairs.filter((p) => p.relation === "obj");
  assert.equal(objects.length, 10);
  assert.equal(objects[0].partner, "verb12");
  assert.equal(pairs.filter((p) => p.relation === "nsubj").length, 1);
});

test("an inflected word falls back to its lemma's lab pairs (#60)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("Kritiken", { lemma: "Kritik", pos: "NOUN" });
  await seed.labPair("üben", "Kritik");

  const result = await lookup.lookup("Kritiken");
  assert.equal(result!.verbNounPairs!.lemma, "Kritik");
  assert.equal(result!.verbNounPairs!.pairs.length, 1);
});

test("a noun page never shows adjacent verbs, even with no lab pairs (#60)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("üben", { pos: "VERB" });
  await seed.collocation("Kritik", "üben", 20);

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(result!.collocations, []);
  assert.deepEqual(result!.verbNounPairs, { side: "noun", lemma: "Kritik", article: null, pairs: [], forms: null, practice: false, prepositionPractice: false });
});

test("a verb page shows each noun's article on its chip (#69)", async () => {
  await seed.word("stellen", { pos: "VERB" });
  await seed.labPair("stellen", "Frage", { phraseNoun: "Fragen", score: 20 });
  await seed.labPair("stellen", "Ahnung", { score: 10 });
  await seed.labNounGender("Frage", "die");

  const pairs = (await lookup.lookup("stellen"))!.verbNounPairs!;
  assert.deepEqual(
    pairs.pairs.map((p) => [p.chip, p.chipArticle, p.phrase]),
    [
      ["die Frage", "die", "Fragen stellen"],
      ["Ahnung", null, "Ahnung stellen"],
    ],
  );
  assert.equal(pairs.article, null);
});

test("a noun page carries the headword's article and the written noun (#69)", async () => {
  await seed.word("Entscheidung", { pos: "NOUN" });
  await seed.labPair("treffen", "Entscheidung", { phraseNoun: "Entscheidungen" });
  await seed.labNounGender("Entscheidung", "die");

  const pairs = (await lookup.lookup("Entscheidung"))!.verbNounPairs!;
  assert.equal(pairs.article, "die");
  assert.equal(pairs.pairs[0].phrase, "Entscheidungen treffen");
  assert.equal(pairs.pairs[0].phraseNoun, "Entscheidungen");
});

// Decision #99: the Rektion line. Rates are relative to the whole table, so
// the seed has a second verb that spreads over the same prepositions.
async function seedRektion(): Promise<void> {
  await seed.word("warten", { pos: "VERB" });
  await seed.word("stehen", { pos: "VERB" });
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.word("auf", { pos: "ADP" });
  await seed.word("in", { pos: "ADP" });
  await seed.word("an", { pos: "ADP" });
  await seed.verbPreposition("warten", "auf", "Akkusativ", 120);
  await seed.verbPreposition("warten", "auf", "Dativ", 10);
  await seed.verbPreposition("warten", "in", "Dativ", 20);
  await seed.verbPreposition("stehen", "auf", "Dativ", 100);
  await seed.verbPreposition("stehen", "in", "Dativ", 2000);
  await seed.verbPreposition("stehen", "an", "Dativ", 100);
}

test("a verb page carries its governed preposition with the case (#99)", async () => {
  await seedRektion();
  const result = await lookup.lookup("warten");
  assert.deepEqual(result!.rektion, [{ preposition: "auf", case: "Akkusativ" }]);
});

test("a verb with no clear preposition, and a noun page, have no Rektion (#99)", async () => {
  await seedRektion();
  assert.deepEqual((await lookup.lookup("stehen"))!.rektion, []);
  assert.deepEqual((await lookup.lookup("Kritik"))!.rektion, []);
});

test("the store reads rows by lemma id and returns nothing for an unknown verb (#99)", async () => {
  await seedRektion();
  const store = new PgCollocationStore(db.pool);
  const { rows } = await db.pool.query<{ id: number }>("SELECT id FROM lemmas WHERE lemma = 'warten'");
  const data = await store.findGovernedPrepositions(rows[0].id);
  assert.deepEqual(
    data.rows.map((r) => [r.preposition, r.case, r.count, r.prepositionTotal]),
    [
      ["auf", "Akkusativ", 120, 230],
      ["in", "Dativ", 20, 2020],
      ["auf", "Dativ", 10, 230],
    ],
  );
  assert.equal(data.globalTotal, 2350);
  assert.deepEqual(await store.findGovernedPrepositions(999999), { rows: [], globalTotal: 0 });
});

test("a noun page carries its prepositions in rank order, with a null case kept (#106)", async () => {
  await seed.word("Schwerpunkt", { pos: "NOUN" });
  await seed.wordPreposition("noun", "Schwerpunkt", 2, "für", "Akkusativ");
  await seed.wordPreposition("noun", "Schwerpunkt", 1, "auf", null);
  assert.deepEqual((await lookup.lookup("Schwerpunkt"))!.rektion, [
    { preposition: "auf", case: null },
    { preposition: "für", case: "Akkusativ" },
  ]);
});

test("an adjective page tagged ADV carries its preposition (#106)", async () => {
  await seed.word("stolz", { pos: "ADV" });
  await seed.wordPreposition("adjective", "stolz", 1, "auf", "Akkusativ");
  assert.deepEqual((await lookup.lookup("stolz"))!.rektion, [{ preposition: "auf", case: "Akkusativ" }]);
});

test("a spelling that is both noun and adjective shows only its page's class (#106)", async () => {
  await seed.word("Gut", { pos: "NOUN" });
  await seed.wordPreposition("noun", "Gut", 1, "an", "Dativ");
  await seed.wordPreposition("adjective", "Gut", 1, "für", "Akkusativ");
  assert.deepEqual((await lookup.lookup("Gut"))!.rektion, [{ preposition: "an", case: "Dativ" }]);
});

test("a noun without reviewed prepositions has none (#106)", async () => {
  await seed.word("Haus", { pos: "NOUN" });
  await seed.wordPreposition("noun", "Angst", 1, "vor", "Dativ");
  assert.deepEqual((await lookup.lookup("Haus"))!.rektion, []);
});

// Decision #102: a frequent but unbound obj or nsubj pair is hidden after
// the top-10 cut. PMI >= 4.5 or the verb carrying >= 10 % of the noun's uses
// keeps a pair; no numbers (an older export) keeps it too.

const chips = (pairs: { chip: string }[]) => pairs.map((p) => p.chip);

test("a pair below the PMI floor and the share rescue is hidden on the noun page and the verb page (#102)", async () => {
  await seed.word("Frau", { pos: "NOUN" });
  await seed.word("angreifen", { pos: "VERB" });
  await seed.labPair("angreifen", "Frau", { score: 85, pmi: 3.2, nounShare: 0.008 });
  await seed.labPair("pflücken", "Frau", { score: 40, pmi: 6, nounShare: 0.002 });

  const nounPage = await lookup.lookup("Frau");
  assert.deepEqual(chips(nounPage!.verbNounPairs!.pairs), ["pflücken"]);

  await seed.labPair("angreifen", "Ziel", { score: 50, pmi: 7, nounShare: 0.05 });
  const verbPage = await lookup.lookup("angreifen");
  assert.deepEqual(verbPage!.verbNounPairs!.pairs.map((p) => p.partner), ["Ziel"]);
});

test("a light verb the noun is mostly used with stays despite a low PMI (#102)", async () => {
  await seed.word("Kind", { pos: "NOUN" });
  await seed.labPair("haben", "Kind", { score: 900, pmi: 2.2, nounShare: 0.22 });
  await seed.labPair("sehen", "Kind", { score: 800, pmi: 2.2, nounShare: 0.0999 });

  const result = await lookup.lookup("Kind");
  assert.deepEqual(chips(result!.verbNounPairs!.pairs), ["haben"]);
});

test("the thresholds themselves keep a pair (#102)", async () => {
  await seed.word("Kind", { pos: "NOUN" });
  await seed.labPair("a", "Kind", { score: 30, pmi: 4.5, nounShare: 0 });
  await seed.labPair("b", "Kind", { score: 20, pmi: 0, nounShare: 0.1 });

  const result = await lookup.lookup("Kind");
  assert.deepEqual(chips(result!.verbNounPairs!.pairs), ["a", "b"]);
});

test("just below both thresholds hides a pair (#102)", async () => {
  await seed.word("Kind", { pos: "NOUN" });
  await seed.labPair("a", "Kind", { score: 30, pmi: 4.499, nounShare: 0.0999 });
  await seed.labPair("b", "Kind", { score: 20, pmi: 4.5, nounShare: 0.0999 });
  await seed.labPair("c", "Kind", { score: 10, pmi: 4.499, nounShare: 0.1 });

  const result = await lookup.lookup("Kind");
  assert.deepEqual(chips(result!.verbNounPairs!.pairs), ["b", "c"]);
});

test("a reflexive pair is filtered like any other (#102)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await seed.labPair("sich treffen", "Freund", { score: 60, pmi: 2, nounShare: 0.01 });
  await seed.labPair("sich treffen", "Minister", { score: 50, pmi: 6, nounShare: 0.01 });

  const result = await lookup.lookup("treffen");
  assert.deepEqual(result!.verbNounPairs!.pairs.map((p) => p.partner), ["Minister"]);
});

test("a pair without pmi and noun share, from an older export, is shown (#102)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.labPair("üben", "Kritik", { score: 20 });

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(chips(result!.verbNounPairs!.pairs), ["üben"]);
});

test("the nsubj pairs are filtered like the obj pairs (#102)", async () => {
  await seed.word("Mensch", { pos: "NOUN" });
  await seed.labPair("sterben", "Mensch", { relation: "nsubj", score: 50, pmi: 2, nounShare: 0.01 });
  await seed.labPair("leben", "Mensch", { relation: "nsubj", score: 40, pmi: 5.5, nounShare: 0.01 });

  const result = await lookup.lookup("Mensch");
  assert.deepEqual(chips(result!.verbNounPairs!.pairs), ["leben"]);
});

test("an obl pair is never hidden by the rule (#102)", async () => {
  await seed.word("Kritik", { pos: "NOUN" });
  await seed.labPair("stehen", "Kritik", {
    relation: "obl", prep: "in", phraseNoun: "in der Kritik", score: 15, pmi: 1, nounShare: 0.001,
  });

  const result = await lookup.lookup("Kritik");
  assert.deepEqual(result!.verbNounPairs!.pairs.map((p) => p.relation), ["obl"]);
});

test("the cut comes first: a good pair at rank 11 does not fill a hole in the top 10 (#102)", async () => {
  await seed.word("Frau", { pos: "NOUN" });
  for (let i = 1; i <= 12; i++) {
    // verb12 is the strongest by score, verb1 the weakest.
    await seed.labPair(`verb${i}`, "Frau", { score: i + 20, pmi: 8, nounShare: 0.5 });
  }
  // One weak pair inside the first ten, with the best score of all.
  await seed.labPair("weak", "Frau", { score: 99, pmi: 1, nounShare: 0.001 });

  const result = await lookup.lookup("Frau");
  const objects = result!.verbNounPairs!.pairs.filter((p) => p.relation === "obj");
  // 13 pairs: the ten best are weak + verb12..verb4; verb3..verb1 are not pulled in.
  assert.deepEqual(chips(objects), ["verb12", "verb11", "verb10", "verb9", "verb8", "verb7", "verb6", "verb5", "verb4"]);
});

test("a verb page flags a feste Wendung, a free adjunct and a noun page do not (#105)", async () => {
  await seed.word("stehen", { pos: "VERB" });
  await seed.word("Verfügung", { pos: "NOUN" });
  await seed.labPair("stehen", "Verfügung", { relation: "obl", prep: "zu", phraseNoun: "zur Verfügung", pairFreq: 6323 });
  await seed.labPair("stehen", "Land", { relation: "obl", prep: "in", phraseNoun: "im Land", pairFreq: 177 });

  const verb = (await lookup.lookup("stehen"))!.verbNounPairs!.pairs;
  assert.equal(verb.find((p) => p.chip === "zur Verfügung")!.fest, true);
  assert.equal(verb.find((p) => p.chip === "im Land")!.fest, undefined);
  const noun = (await lookup.lookup("Verfügung"))!.verbNounPairs!.pairs;
  assert.equal(noun[0].fest, undefined);
});

test("a dative pair is stored and never hidden by the weak-pair rule, the same object pair is (#107)", async () => {
  await seed.word("Mensch", { pos: "NOUN" });
  await seed.labPair("helfen", "Mensch", { relation: "dat", phraseNoun: "den Menschen", pmi: 1, nounShare: 0.01 });
  await seed.labPair("helfen", "Mensch", { pmi: 1, nounShare: 0.01 });

  const result = await lookup.lookup("Mensch");
  const pairs = result!.verbNounPairs!.pairs;
  assert.deepEqual(pairs.map((p) => [p.relation, p.phrase]), [["dat", "den Menschen helfen"]]);
});

test("the relation constraint still refuses an unknown relation (#107)", async () => {
  await assert.rejects(
    seed.labPair("gedenken", "Opfer", { relation: "gen" as "dat" }),
    /lab_verb_pairs_relation_check/,
  );
});

test("the phrase case is read for both page sides, and is null for a pair without one (#108)", async () => {
  await seed.word("Frage", { pos: "NOUN" });
  await seed.word("antworten", { pos: "VERB" });
  await seed.labPair("antworten", "Frage", {
    relation: "obl", prep: "auf", phraseNoun: "auf die Frage", phraseCase: "Akkusativ",
  });
  await seed.labPair("nachgehen", "Frage", { relation: "dat", phraseNoun: "der Frage", phraseCase: "Dativ" });
  await seed.labPair("stellen", "Frage", { phraseNoun: "Fragen" });

  const noun = (await lookup.lookup("Frage"))!.verbNounPairs!.pairs;
  assert.deepEqual(
    noun.map((p) => [p.relation, p.phraseCase]).sort(),
    [["dat", { preposition: null, case: "Dativ" }], ["obj", null], ["obl", { preposition: "auf", case: "Akkusativ" }]],
  );
  const verb = (await lookup.lookup("antworten"))!.verbNounPairs!.pairs;
  assert.deepEqual(verb.map((p) => p.phraseCase), [{ preposition: "auf", case: "Akkusativ" }]);
});

// Decision #118. Twelve tied partners: the list holds ten, so the rule also
// decides who is in it. They are stored in an order no rule would give.
const TIED = ["d", "k", "a", "h", "l", "b", "f", "j", "c", "g", "e", "i"];
const FREQUENT = new Map([["k", 900], ["l", 800]]);
const TIED_RANKED = ["k", "l", "a", "b", "c", "d", "e", "f", "g", "h"];

async function wordsOf(headword: string): Promise<string[]> {
  return (await lookup.lookup(headword))!.collocations.map((c) => c.word);
}

/** Kritik with twelve attributive adjectives, each seen `count` times. */
async function tiedAdjectives(count: (word: string) => number): Promise<void> {
  await seed.word("Kritik", { pos: "NOUN" });
  for (const word of TIED) {
    await seed.word(word, { pos: "ADJ", frequency: FREQUENT.get(word) });
    await seed.adjectiveAttribute("Kritik", word, count(word));
  }
}

test("tied attributive adjectives: the more frequent first, then alphabetical (#118)", async () => {
  await tiedAdjectives(() => 5);
  assert.deepEqual(await wordsOf("Kritik"), TIED_RANKED);
});

test("a tied adjective without a frequency comes after those with one (#118)", async () => {
  await tiedAdjectives(() => 5);
  await db.pool.query(
    "DELETE FROM lemma_frequency f USING lemmas l WHERE l.id = f.lemma_id AND l.lemma IN ('a', 'b', 'c', 'k')",
  );
  assert.deepEqual(await wordsOf("Kritik"), ["l", "d", "e", "f", "g", "h", "i", "j", "a", "b"]);
});

test("the count decides before the frequency, also who makes the cut (#118)", async () => {
  await tiedAdjectives((word) => (FREQUENT.has(word) ? 4 : 5));
  assert.deepEqual(await wordsOf("Kritik"), ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]);
});

test("tied nouns of an adjective: the more frequent first, then alphabetical (#118)", async () => {
  await seed.word("scharf", { pos: "ADJ" });
  for (const word of TIED) {
    await seed.word(word, { pos: "NOUN", frequency: FREQUENT.get(word) });
    await seed.adjectiveAttribute(word, "scharf", 5);
  }
  assert.deepEqual(await wordsOf("scharf"), TIED_RANKED);
});

test("tied neighbours by logDice: the more frequent first, then alphabetical (#118)", async () => {
  await seed.word("heute", { pos: "ADV", frequency: 100 });
  for (const word of TIED) {
    // 10 / (100 + 100) = 20 / (100 + 300): the same logDice.
    const frequent = FREQUENT.has(word);
    await seed.word(word, { pos: "ADV", frequency: frequent ? 300 : 100 });
    await seed.collocation("heute", word, frequent ? 20 : 10);
  }
  assert.deepEqual(await wordsOf("heute"), TIED_RANKED);
});

test("logDice decides before the count, also who makes the cut (#118)", async () => {
  await seed.word("heute", { pos: "ADV", frequency: 100 });
  for (const word of TIED) {
    const weak = FREQUENT.has(word);
    await seed.word(word, { pos: "ADV", frequency: weak ? 900 : 100 });
    await seed.collocation("heute", word, weak ? 20 : 10);
  }
  assert.deepEqual(await wordsOf("heute"), ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]);
});

test("the same pair in both directions, seen equally often: one fixed order of its examples (#118)", async () => {
  await seed.word("immer", { pos: "ADV" });
  await seed.word("heute", { pos: "ADV" });
  // Seeded the other way round than the rule, which takes the lower lemma id on the left first.
  await seed.collocation("heute", "immer", 10);
  await seed.collocationExample("heute", "immer", "Heute immer.");
  await seed.collocation("immer", "heute", 10);
  await seed.collocationExample("immer", "heute", "Immer heute.");
  const examples = (await lookup.lookup("heute"))!.collocations.flatMap((c) => c.examples.map((e) => e.sentence));
  assert.deepEqual(examples, ["Immer heute.", "Heute immer."]);
});

// Decision #126: the reviewed adverbs, read by the verb and its reflexive.
async function adverbPair(verb: string, adverb: string, score: number, sentences: string[] = [`Sie ${adverb} ${verb}.`]) {
  await db.pool.query(
    "INSERT INTO adverb_verbs (verb, adverb, phrase, score, pair_freq) VALUES ($1, $2, $3, $4, 10)",
    [verb, adverb, `${adverb} ${verb}`, score],
  );
  for (const [i, sentence] of sentences.entries()) {
    await db.pool.query(
      "INSERT INTO adverb_verb_examples (verb, adverb, rank, sentence, adverb_surface, verb_surface) VALUES ($1, $2, $3, $4, $5, $6)",
      [verb, adverb, i + 1, sentence, adverb, "trifft"],
    );
  }
}

test("a verb page has its and its reflexive's best three adverbs, sentences in rank order (#126)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await adverbPair("treffen", "hart", 1500, ["Eins.", "Zwei.", "Drei.", "Vier."]);
  await adverbPair("sich treffen", "regelmäßig", 480);
  for (let i = 0; i < 3; i++) await adverbPair("treffen", `a${i}`, 100 - i);
  await adverbPair("trefflich", "gut", 9999);

  const adverbs = (await lookup.lookup("treffen"))!.adverbVerbs!;
  assert.equal(adverbs.lemma, "treffen");
  assert.deepEqual(adverbs.pairs.map((p) => p.adverb), ["hart", "regelmäßig", "a0"]);
  assert.deepEqual(adverbs.pairs[0].examples.map((e) => e.sentence), ["Eins.", "Zwei.", "Drei."]);
  assert.deepEqual(adverbs.pairs[0].examples[0], { sentence: "Eins.", searchWord: "trifft", collocateWord: "hart" });
  assert.equal(adverbs.pairs[1].reflexive, true);
});

test("an adverb under LL 30 is not shown, even when it would fill the three (#126)", async () => {
  await seed.word("vermissen", { pos: "VERB" });
  await adverbPair("vermissen", "schmerzlich", 300);
  await adverbPair("vermissen", "sehr", 30);
  await adverbPair("vermissen", "kaum", 29.9);
  assert.deepEqual((await lookup.lookup("vermissen"))!.adverbVerbs!.pairs.map((p) => p.adverb), ["schmerzlich", "sehr"]);
});

test("a noun page has no adverbs, nor a verb without any (#126)", async () => {
  await seed.word("Treffen", { pos: "NOUN" });
  await seed.word("sein", { pos: "VERB" });
  await adverbPair("Treffen", "hart", 10);
  assert.equal((await lookup.lookup("Treffen"))!.adverbVerbs, null);
  assert.equal((await lookup.lookup("sein"))!.adverbVerbs, null);
});

// Decision #130: the particle verbs that share the page's base verb.
async function particleVerb(verb: string, base: string, particle: string, frequency: number) {
  await db.pool.query("INSERT INTO particle_verbs (verb, base, particle, frequency) VALUES ($1, $2, $3, $4)", [verb, base, particle, frequency]);
}

test("a base verb's page lists its particle verbs, most frequent first (#130)", async () => {
  await seed.word("nehmen", { pos: "VERB" });
  await particleVerb("teilnehmen", "nehmen", "teil", 5296);
  await particleVerb("aufnehmen", "nehmen", "auf", 6588);
  await particleVerb("ansehen", "sehen", "an", 161);

  assert.deepEqual((await lookup.lookup("nehmen"))!.particleVerbs, {
    base: "nehmen",
    verbs: [
      { verb: "aufnehmen", particle: "auf", frequency: 6588 },
      { verb: "teilnehmen", particle: "teil", frequency: 5296 },
    ],
  });
});

test("a particle verb's page lists its siblings under its base, not itself (#130)", async () => {
  await seed.word("aufnehmen", { pos: "VERB" });
  await particleVerb("teilnehmen", "nehmen", "teil", 5296);
  await particleVerb("aufnehmen", "nehmen", "auf", 6588);

  assert.deepEqual((await lookup.lookup("aufnehmen"))!.particleVerbs, {
    base: "nehmen",
    verbs: [{ verb: "teilnehmen", particle: "teil", frequency: 5296 }],
  });
});

test("a verb without particle verbs, or the only one of its base, has none (#130)", async () => {
  await seed.word("treffen", { pos: "VERB" });
  await seed.word("kennenlernen", { pos: "VERB" });
  await particleVerb("kennenlernen", "lernen", "kennen", 438);
  assert.equal((await lookup.lookup("treffen"))!.particleVerbs, null);
  assert.equal((await lookup.lookup("kennenlernen"))!.particleVerbs, null);
});
