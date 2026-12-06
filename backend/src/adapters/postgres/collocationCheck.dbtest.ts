import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { CollocationCheck } from "@collocations/types";
import { CheckCollocationService } from "../../application/CheckCollocationService.ts";
import { PgCollocationCheckStore } from "./PgCollocationCheckStore.ts";
import { openTestDatabase, seeder } from "./testDatabase.ts";

// Decisions #70, #74: the collocation check through its inbound port,
// against a real Postgres (#67).

const db = await openTestDatabase();
const store = new PgCollocationCheckStore(db.pool);
const service = new CheckCollocationService(store);
let seed = seeder(db.pool);

beforeEach(async () => {
  await db.reset();
  seed = seeder(db.pool);
});
after(() => db.close());

function parsed(check: CollocationCheck) {
  assert.equal(check.parsed && check.relation, "obj");
  return check as Extract<CollocationCheck, { relation: "obj" | "dat" }>;
}
function amod(check: CollocationCheck) {
  assert.equal(check.parsed && check.relation, "amod");
  return check as Extract<CollocationCheck, { relation: "amod" }>;
}
const phrases = (check: CollocationCheck) => {
  assert.equal(check.parsed, true);
  return (check as Extract<CollocationCheck, { parsed: true }>).suggestions.map((s) => s.phrase);
};

async function entscheidung() {
  await seed.word("Entscheidung", { pos: "NOUN" });
  await seed.labPair("treffen", "Entscheidung", { score: 900, phraseNoun: "Entscheidungen" });
  await seed.labPair("fällen", "Entscheidung", { score: 500, phraseNoun: "eine Entscheidung" });
  await seed.labPair("begründen", "Entscheidung", { score: 300, phraseNoun: "die Entscheidung" });
  await seed.labPair("revidieren", "Entscheidung", { score: 100 });
  // "machen" is a known verb through another noun's example.
  await seed.labPair("machen", "Sport", { score: 500 });
  await seed.labPairExample("machen", "Sport", 1, "Wir machen Sport.", { verb: "machen", noun: "Sport" });
  await seed.labPairExample("machen", "Sport", 2, "Er macht Sport.", { verb: "macht", noun: "Sport" });
}

test("eine Entscheidung machen is not typical, with the noun's top three verbs", async () => {
  await entscheidung();
  const check = parsed(await service.check("eine  Entscheidung machen"));
  assert.equal(check.phrase, "eine Entscheidung machen");
  assert.equal(check.noun, "Entscheidung");
  assert.equal(check.verb, "machen");
  assert.equal(check.verbTyped, "machen");
  assert.equal(check.verdict, "unusual");
  assert.deepEqual(phrases(check), ["Entscheidungen treffen", "eine Entscheidung fällen", "die Entscheidung begründen"]);
});

test("Sport machen is usual, naming the stronger verb", async () => {
  await seed.word("Sport", { pos: "NOUN" });
  await seed.labPair("treiben", "Sport", { score: 900 });
  await seed.labPair("machen", "Sport", { score: 500 });
  const check = parsed(await service.check("Sport machen"));
  assert.equal(check.verdict, "usual");
  assert.equal(check.matched?.phrase, "Sport machen");
  assert.deepEqual(phrases(check), ["Sport treiben"]);
});

test("nimmt ein Foto reads nimmt as nehmen, never aufnehmen", async () => {
  await seed.word("Foto", { pos: "NOUN" });
  await seed.labPair("aufnehmen", "Foto", { score: 95 });
  await seed.labPair("nehmen", "Platz", { score: 900 });
  for (let rank = 1; rank <= 3; rank++) {
    await seed.labPairExample("nehmen", "Platz", rank, `Satz ${rank}.`, { verb: "nimmt", noun: "Platz" });
  }
  await seed.labPairExample("aufnehmen", "Foto", 1, "Sie nimmt ein Foto auf.", { verb: "nimmt", noun: "Foto" });
  const check = parsed(await service.check("nimmt ein Foto"));
  assert.equal(check.verb, "nehmen");
  assert.equal(check.verdict, "unusual");
});

test("the noun is found when both or neither words are capitalised", async () => {
  await entscheidung();
  assert.equal(parsed(await service.check("Macht eine Entscheidung")).noun, "Entscheidung");
  const lower = parsed(await service.check("eine entscheidung machen"));
  assert.equal(lower.noun, "Entscheidung");
  assert.equal(lower.verb, "machen");
});

test("a noun with a page but no object pairs gets noData", async () => {
  await seed.word("Dusche", { pos: "NOUN" });
  await seed.labPair("nehmen", "Platz", { score: 900 });
  const check = parsed(await service.check("eine Dusche nehmen"));
  assert.equal(check.noun, "Dusche");
  assert.equal(check.verdict, "noData");
});

test("the subject filter drops Entscheidung fallen but keeps Bus fahren", async () => {
  await seed.word("Bus", { pos: "NOUN" });
  await seed.labPair("fahren", "Bus", { score: 117, pairFreq: 18 });
  await seed.labPair("fahren", "Bus", { relation: "nsubj", score: 987, pairFreq: 115 });
  await seed.labPair("fahren", "Auto", { score: 800, pairFreq: 200 });
  assert.equal(parsed(await service.check("Bus fahren")).verdict, "usual");

  await entscheidung();
  // #123: chance predicts 3,000 x 0.0125 = 37.5 uses, so the missing pair is wrong.
  await seed.labPair("fallen", "Entscheidung", { score: 627, pairFreq: 60, pmi: 2, nounShare: 0.05 });
  await seed.labPair("überdenken", "Entscheidung", { score: 50, pairFreq: 30, pmi: 6, nounShare: 0.01 });
  await seed.labPair("fallen", "Entscheidung", { relation: "nsubj", score: 1987, pairFreq: 400 });
  const fallen = parsed(await service.check("die Entscheidung fallen"));
  assert.equal(fallen.verdict, "unusual");
  assert.ok(!phrases(fallen).includes("Entscheidung fallen"));
});

test("a phrase that is not noun + verb is not parsed", async () => {
  await entscheidung();
  await seed.word("Hallo", { pos: "INTJ" });
  assert.deepEqual(await service.check("Hallo Welt"), { parsed: false });
  assert.deepEqual(await service.check("Entscheidung"), { parsed: false });
});

test("with no attributive data, an adjective + noun search is not a check (#70 I1, narrowed by #74)", async () => {
  await seed.word("Hilfe", { pos: "NOUN" });
  await seed.labPair("leisten", "Hilfe", { score: 900 });
  assert.deepEqual(await service.check("erste Hilfe"), { parsed: false });
});

// Decision #74: adjective + noun from the #54 attributive data.
async function regen() {
  await seed.word("Regen", { pos: "NOUN" });
  await seed.word("Wind", { pos: "NOUN" });
  await seed.word("Arbeit", { pos: "NOUN" });
  for (const adjective of ["stark", "leicht", "heftig", "strömend", "dicht", "schwer", "kalt"]) {
    await seed.word(adjective, { pos: "ADJ" });
  }
  await seed.word("starker", { lemma: "stark", pos: "ADJ" });
  await seed.word("schwerer", { lemma: "schwer", pos: "ADJ" });
  const counts: [string, number][] = [
    ["stark", 30], ["leicht", 10], ["heftig", 8], ["strömend", 6], ["dicht", 5], ["schwer", 1], ["kalt", 2],
  ];
  for (const [adjective, count] of counts) {
    await seed.adjectiveAttribute("Regen", adjective, count);
    const written = adjective === "stark" ? "starken" : `${adjective}er`;
    await seed.adjectiveAttributeExample("Regen", adjective, `Es gab ${written} Regen.`, { noun: "Regen", adjective: written });
  }
  // Other written forms of "stark Regen": sentence-initial (counted
  // lowercase), and more often still with a non-lemma noun form.
  await seed.adjectiveAttributeExample("Regen", "stark", "Starker Regen fiel.", { noun: "Regen", adjective: "Starker" });
  await seed.adjectiveAttributeExample("Regen", "stark", "Starker Regen fällt.", { noun: "Regen", adjective: "Starker" });
  await seed.adjectiveAttributeExample("Regen", "stark", "Bei starken Regens.", { noun: "Regens", adjective: "starken" });
  await seed.adjectiveAttributeExample("Regen", "stark", "Wegen starken Regens.", { noun: "Regens", adjective: "starken" });
  await seed.adjectiveAttributeExample("Regen", "stark", "Trotz starken Regens.", { noun: "Regens", adjective: "starken" });
  // stark and schwer are common elsewhere: their totals make Regen pairs score low.
  await seed.adjectiveAttribute("Wind", "stark", 3000);
  await seed.adjectiveAttribute("Arbeit", "schwer", 4000);
}

test("the store counts the noun's full total and the adjective's other nouns", async () => {
  await regen();
  const { rows } = await db.pool.query<{ id: number; lemma: string }>("SELECT id, lemma FROM lemmas");
  const id = (lemma: string) => rows.find((r) => r.lemma === lemma)!.id;
  const counts = await store.findAdjectiveCounts(id("Regen"), id("schwer"));
  assert.equal(counts.nounTotal, 62);
  const byLemma = new Map(counts.pairs.map((p) => [p.adjective, p]));
  assert.deepEqual([...byLemma.keys()].sort(), ["dicht", "heftig", "leicht", "schwer", "stark", "strömend"]);
  assert.equal(byLemma.get("stark")?.adjectiveTotal, 3030);
  assert.equal(byLemma.get("schwer")?.count, 1);
  assert.deepEqual(await store.findAdjectiveLemma("starker"), { id: id("stark"), lemma: "stark", mostlyAdjective: true });
  assert.equal(await store.findAdjectiveLemma("regen"), null);
});

test("schwerer Regen is not typical, with the three most frequent usual pairs as written", async () => {
  await regen();
  const check = amod(await service.check("schwerer Regen"));
  assert.equal(check.noun, "Regen");
  assert.equal(check.adjective, "schwer");
  assert.equal(check.verdict, "unusual");
  assert.deepEqual(phrases(check), ["starker Regen", "leichter Regen", "heftiger Regen"]);
});

test("ein starker Regen is usual, written as the corpus most often writes it", async () => {
  await regen();
  const check = amod(await service.check("ein starker Regen"));
  assert.equal(check.verdict, "usual");
  // "starken Regens" is more frequent, but the noun's lemma form wins;
  // "Starker" at a sentence start counts as "starker".
  assert.deepEqual(check.matched, { phrase: "starker Regen", nounWord: "Regen", partnerWord: "starker" });
  // The most frequent usual pair: nothing is "noch häufiger".
  assert.deepEqual(phrases(check), []);
});

// Open item "odd suggestion forms": with the noun's gender, a pair is shown in
// the nominative singular when the corpus writes that adjective form.
test("schwierige Frage suggests the nominative singular, where the corpus writes it", async () => {
  await seed.word("Frage", { pos: "NOUN" });
  await seed.labNounGender("Frage", "die");
  await seed.nounDeclension("Frage", { sg: ["Frage", "Frage", "Frage", "Frage"], pl: ["Fragen", "Fragen", "Fragen", "Fragen"] });
  await seed.word("Arbeit", { pos: "NOUN" });
  for (const adjective of ["wichtig", "offen", "Berliner", "a", "b", "schwierig"]) await seed.word(adjective, { pos: "ADJ" });
  await seed.word("schwierige", { lemma: "schwierig", pos: "ADJ" });
  await seed.word("wichtige", { lemma: "wichtig", pos: "ADJ" }); // written 10 times
  await seed.word("offene", { lemma: "öffnen", pos: "VERB" });
  await seed.wordLemma("offene", "offen", 2); // below MIN_ATTESTED_FORM_USES
  const pairs: [string, number, string, string][] = [
    ["wichtig", 50, "wichtigen", "Fragen"], ["offen", 20, "offenen", "Fragen"], ["Berliner", 10, "Berliner", "Frage"],
    ["a", 5, "ae", "Frage"], ["b", 5, "be", "Frage"], ["schwierig", 1, "schwierige", "Frage"],
  ];
  for (const [adjective, count, written, noun] of pairs) {
    await seed.adjectiveAttribute("Frage", adjective, count);
    await seed.adjectiveAttributeExample("Frage", adjective, `Die ${written} ${noun}.`, { noun, adjective: written });
  }
  await seed.adjectiveAttribute("Arbeit", "schwierig", 4000); // common elsewhere: unusual with Frage

  const check = amod(await service.check("schwierige Frage"));
  assert.equal(check.verdict, "unusual");
  // "wichtige" is written often enough; "offene" is not, and "Berline" never:
  // those two stay as their examples write them.
  assert.deepEqual(phrases(check), ["wichtige Frage", "offenen Fragen", "Berliner Frage"]);
});

test("a noun with too few frequent adjectives gets noData", async () => {
  await seed.word("Kaffee", { pos: "NOUN" });
  await seed.word("stark", { pos: "ADJ" });
  await seed.word("heiß", { pos: "ADJ" });
  await seed.adjectiveAttribute("Kaffee", "heiß", 20);
  await seed.adjectiveAttribute("Kaffee", "stark", 2);
  const check = amod(await service.check("Kaffee stark"));
  assert.equal(check.verdict, "noData");
});

test("lange Zeit: the form's attributive lemma wins over its dominant adverb lemma", async () => {
  await seed.word("Zeit", { pos: "NOUN" });
  await seed.word("lang", { pos: "ADJ" });
  await seed.word("kurz", { pos: "ADJ" });
  await seed.word("lange", { pos: "ADV" }); // dominant lemma "lange", the adverb
  await seed.wordLemma("lange", "lang", 5);
  for (const [adjective, count] of [["lang", 40], ["kurz", 30], ["lange", 1]] as const) {
    await seed.adjectiveAttribute("Zeit", adjective, count);
  }
  for (const adjective of ["a", "b", "c"]) {
    await seed.word(adjective, { pos: "ADJ" });
    await seed.adjectiveAttribute("Zeit", adjective, 5);
  }
  await seed.adjectiveAttributeExample("Zeit", "lang", "Seit langer Zeit.", { noun: "Zeit", adjective: "langer" });
  const check = amod(await service.check("lange Zeit"));
  assert.equal(check.adjective, "lang");
  assert.equal(check.verdict, "usual");
  assert.equal(check.matched?.phrase, "langer Zeit");
});

test("macht eine Entscheidung stays a verb check, though tagger errors give machen attributive rows", async () => {
  await entscheidung();
  await seed.word("macht", { lemma: "machen", pos: "VERB" });
  for (const adjective of ["richtig", "schwer", "wichtig", "endgültig", "politisch"]) {
    await seed.word(adjective, { pos: "ADJ" });
    await seed.adjectiveAttribute("Entscheidung", adjective, 20);
  }
  await seed.adjectiveAttribute("Entscheidung", "machen", 3);
  const check = parsed(await service.check("macht eine Entscheidung"));
  assert.equal(check.verb, "machen");
  assert.equal(check.verdict, "unusual");
});

test("eine bekannte Frage: a form mostly tagged ADJ is the adjective, not the verb", async () => {
  await seed.word("Frage", { pos: "NOUN" });
  await seed.labPair("stellen", "Frage", { score: 900 });
  await seed.labPair("bekennen", "Schuld", { score: 50 });
  await seed.labPairExample("bekennen", "Schuld", 1, "Er bekannte seine Schuld.", { verb: "bekannte", noun: "Schuld" });
  await seed.word("bekannt", { pos: "ADJ" });
  await seed.word("bekannte", { lemma: "bekannt", pos: "ADJ" });
  for (const adjective of ["offen", "zentral", "wichtig", "entscheidend", "bekannt"]) {
    if (adjective !== "bekannt") await seed.word(adjective, { pos: "ADJ" });
    await seed.adjectiveAttribute("Frage", adjective, adjective === "bekannt" ? 1 : 20);
  }
  const check = amod(await service.check("eine bekannte Frage"));
  assert.equal(check.adjective, "bekannt");
});

// Decision #76: a verb with a prepositional noun, from the lab's obl pairs.
function oblCheck(check: CollocationCheck) {
  assert.equal(check.parsed && check.relation, "obl");
  return check as Extract<CollocationCheck, { relation: "obl" }>;
}

test("an einer Sitzung teilnehmen is usual (#76)", async () => {
  await seed.word("Sitzung", { pos: "NOUN" });
  await seed.labPair("teilnehmen", "Sitzung", { relation: "obl", prep: "an", phraseNoun: "an den Sitzungen", score: 1201 });
  await seed.labPair("einladen", "Sitzung", { relation: "obl", prep: "zu", phraseNoun: "zu den Sitzungen", score: 241 });
  const check = oblCheck(await service.check("an einer Sitzung teilnehmen"));
  assert.equal(check.noun, "Sitzung");
  assert.equal(check.verdict, "usual");
  assert.equal(check.matched?.phrase, "an den Sitzungen teilnehmen");
});

test("in Einsatz kommen is not typical and suggests zum Einsatz kommen", async () => {
  await seed.word("Einsatz", { pos: "NOUN" });
  await seed.labPair("kommen", "Einsatz", { relation: "obl", prep: "zu", phraseNoun: "zum Einsatz", score: 18761 });
  await seed.labPair("kommen", "Einsatz", { relation: "obl", prep: "in", phraseNoun: "in Einsatz", score: 1 });
  const check = oblCheck(await service.check("in Einsatz kommen"));
  assert.equal(check.verdict, "unusual");
  assert.equal(check.otherPreposition, true);
  assert.deepEqual(phrases(check), ["zum Einsatz kommen"]);
});

test("obj pairs do not answer an obl check", async () => {
  await seed.word("Sitzung", { pos: "NOUN" });
  await seed.labPair("leiten", "Sitzung", { score: 500 });
  const check = oblCheck(await service.check("an der Sitzung leiten"));
  assert.equal(check.verdict, "noData");
});

test("legt eine Pause ein still takes the object check", async () => {
  await seed.word("Pause", { pos: "NOUN" });
  await seed.labPair("einlegen", "Pause", { score: 900 });
  await seed.labPairExample("einlegen", "Pause", 1, "Er legt eine Pause ein.", { verb: "legt", noun: "Pause" });
  const check = parsed(await service.check("legt eine Pause ein"));
  assert.equal(check.verb, "einlegen");
  assert.equal(check.verdict, "usual");
});

test("the check still knows a pair the pages hide for a low PMI (#102)", async () => {
  await seed.word("Frau", { pos: "NOUN" });
  await seed.labPair("angreifen", "Frau", { score: 85, pmi: 3.2, nounShare: 0.008, phraseNoun: "eine Frau" });
  await seed.labPair("verletzen", "Frau", { score: 50, pmi: 7, nounShare: 0.05 });
  await seed.labPairExample("angreifen", "Frau", 1, "Sie griffen eine Frau an.", { verb: "griffen", noun: "Frau" });

  const check = parsed(await service.check("eine Frau angreifen"));
  assert.equal(check.verdict, "usual");
});

test("findDativePairs returns only dat pairs, best-first, without subject fields (#107)", async () => {
  await seed.labPair("nachgehen", "Frage", { relation: "dat", score: 10, phraseNoun: "der Frage" });
  await seed.labPair("sich widmen", "Frage", { relation: "dat", score: 30, phraseNoun: "der Frage" });
  await seed.labPair("ausweichen", "Frage", { relation: "dat", score: 10, phraseNoun: "der Frage" });
  await seed.labPair("stellen", "Frage", { score: 900 });
  await seed.labPair("kommen", "Frage", { relation: "nsubj", score: 900 });
  await seed.labPair("gehen", "Frage", { relation: "obl", prep: "um", score: 900 });
  await seed.labPair("zustimmen", "Vorschlag", { relation: "dat", score: 900 });

  const pairs = await store.findDativePairs("Frage");
  assert.deepEqual(pairs.map((p) => p.verb), ["sich widmen", "ausweichen", "nachgehen"]);
  assert.deepEqual(pairs[0], {
    verb: "sich widmen", noun: "Frage", phraseNoun: "der Frage", score: 30, pairFreq: 5, nounShare: null, pmi: null, phraseCase: null,
    subjectScore: null, verbObjectShare: null,
  });
});

test("der Versuchung widerstehen is usual through its dative pair (#107)", async () => {
  await seed.word("Versuchung", { pos: "NOUN" });
  await seed.labPair("widerstehen", "Versuchung", { relation: "dat", phraseNoun: "der Versuchung" });
  const check = await service.check("der Versuchung widerstehen");
  assert.ok(check.parsed && check.relation === "dat");
  assert.equal(check.verdict, "usual");
  assert.deepEqual(phrases(check), []);
});

// Decision #123.
test("findVerbShare reads the verb's chance share from PMI and noun share, per relation", async () => {
  // 0.2 / 2^3 = 0.025
  await seed.labPair("machen", "Sport", { pairFreq: 20, pmi: 3, nounShare: 0.2 });
  await seed.labPair("sprechen", "Vermieter", { relation: "obl", prep: "mit", pmi: 4, nounShare: 0.16 });
  // real columns: equal to about seven digits.
  const near = (actual: number | null, expected: number) => assert.ok(actual !== null && Math.abs(actual - expected) < 1e-7, `${actual}`);
  near(await store.findVerbShare("obj", "machen"), 0.025);
  near(await store.findVerbShare("obl", "sprechen"), 0.01);
  assert.equal(await store.findVerbShare("obl", "machen"), null);
  assert.equal(await store.findVerbShare("obj", "reden"), null);
});

test("Sport spielen at chance level is not confirmed, with the common partners", async () => {
  await seed.word("Sport", { pos: "NOUN" });
  await seed.labPair("treiben", "Sport", { score: 1233, pairFreq: 117, pmi: 8.77, nounShare: 0.2272 });
  await seed.labPair("spielen", "Sport", { score: 1.4, pairFreq: 5, pmi: 0.82, nounShare: 0.0097 });
  await seed.labPairExample("spielen", "Sport", 1, "Sie spielen Sport.", { verb: "spielen", noun: "Sport" });

  const check = parsed(await service.check("Sport spielen"));
  assert.equal(check.verdict, "notConfirmed");
  assert.equal(check.matched, null);
  assert.deepEqual(phrases(check), ["Sport treiben"]);
});

test("mit dem Vermieter reden is not confirmed: chance predicts no use", async () => {
  await seed.word("Vermieter", { pos: "NOUN" });
  await seed.labPair("sprechen", "Vermieter", {
    relation: "obl", prep: "mit", phraseNoun: "mit dem Vermieter", score: 44, pairFreq: 9, pmi: 4.83, nounShare: 0.1406,
  });
  await seed.labPair("reden", "Thema", { relation: "obl", prep: "über", score: 50, pairFreq: 30, pmi: 5, nounShare: 0.0048 });
  await seed.labPairExample("reden", "Thema", 1, "Wir reden über das Thema.", { verb: "reden", noun: "Thema" });

  const check = await service.check("mit dem Vermieter reden");
  assert.equal(check.parsed && check.relation, "obl");
  assert.equal((check as { verdict: string }).verdict, "notConfirmed");
  assert.deepEqual(phrases(check), ["mit dem Vermieter sprechen"]);
});

// Decision #124.
async function antwort() {
  await seed.word("Antwort", { pos: "NOUN" });
  await seed.labNounGender("Antwort", "die");
  await seed.nounDeclension("Antwort", { sg: ["Antwort", "Antwort", "Antwort", "Antwort"], pl: ["Antworten", "Antworten", "Antworten", "Antworten"] });
  await seed.labPair("warten", "Antwort", {
    relation: "obl", prep: "auf", phraseNoun: "auf eine Antwort", score: 900, phraseCase: "Akkusativ",
  });
  await seed.labPairExample("warten", "Antwort", 1, "Wir warten auf eine Antwort.", { verb: "warten", noun: "Antwort" });
  // "warten auf" governs the accusative: 93 % of 1,276 uses.
  await seed.word("warten", { pos: "VERB" });
  await seed.word("auf", { pos: "ADP" });
  await seed.verbPreposition("warten", "auf", "Akkusativ", 1182);
  await seed.verbPreposition("warten", "auf", "Dativ", 94);
}

test("findNounGrammar joins the gender and the declension; null without either", async () => {
  await antwort();
  await seed.nounDeclension("Bus", { sg: ["Bus", "Bus", "Bus", "Busses"] });
  const grammar = await store.findNounGrammar("Antwort");
  assert.equal(grammar?.gender, "die");
  assert.equal(grammar?.declension.plural?.dativ, "Antworten");
  assert.equal(await store.findNounGrammar("Bus"), null);
});

test("auf der Antwort warten is usual, with the article corrected", async () => {
  await antwort();
  const check = await service.check("auf der Antwort warten");
  assert.equal(check.parsed && check.relation, "obl");
  const obl = check as Extract<CollocationCheck, { relation: "obl" }>;
  assert.equal(obl.verdict, "usual");
  assert.deepEqual(obl.formCorrection, { typed: "auf der Antwort", corrected: "auf die Antwort", case: "Akkusativ" });

  const right = (await service.check("auf die Antwort warten")) as Extract<CollocationCheck, { relation: "obl" }>;
  assert.equal(right.formCorrection, null);
});

test("findGovernedCase: the case of a verb + preposition at 90 % of at least 50 uses", async () => {
  await seed.word("warten", { pos: "VERB" });
  await seed.word("gehen", { pos: "VERB" });
  await seed.word("hängen", { pos: "VERB" });
  await seed.word("auf", { pos: "ADP" });
  await seed.word("an", { pos: "ADP" });
  await seed.verbPreposition("warten", "auf", "Akkusativ", 1182);
  await seed.verbPreposition("warten", "auf", "Dativ", 94);
  await seed.verbPreposition("gehen", "auf", "Akkusativ", 1309);
  await seed.verbPreposition("gehen", "auf", "Dativ", 297);
  await seed.verbPreposition("hängen", "an", "Dativ", 40); // fixed, but too few uses
  assert.equal(await store.findGovernedCase("warten", "auf"), "Akkusativ");
  assert.equal(await store.findGovernedCase("gehen", "auf"), null);
  assert.equal(await store.findGovernedCase("hängen", "an"), null);
  assert.equal(await store.findGovernedCase("laufen", "auf"), null);
});

test("an die Antwort warten: a form right in the other case passes when the verb does not govern the preposition", async () => {
  await antwort();
  await seed.labPair("warten", "Antwort", { relation: "obl", prep: "an", phraseNoun: "an der Antwort", score: 500, phraseCase: "Dativ" });
  const check = (await service.check("an die Antwort warten")) as Extract<CollocationCheck, { relation: "obl" }>;
  assert.equal(check.verdict, "usual");
  assert.equal(check.formCorrection, null);
});

test("den Mann helfen is usual as a dative, with dem", async () => {
  await seed.word("Mann", { pos: "NOUN" });
  await seed.labNounGender("Mann", "der");
  await seed.nounDeclension("Mann", { sg: ["Mann", "Mann", "Mann", "Mannes"], pl: ["Männer", "Männer", "Männern", "Männer"] });
  await seed.labPair("helfen", "Mann", { relation: "dat", phraseNoun: "dem Mann", score: 500, phraseCase: "Dativ" });
  await seed.labPairExample("helfen", "Mann", 1, "Sie helfen dem Mann.", { verb: "helfen", noun: "Mann" });

  const check = (await service.check("den Mann helfen")) as Extract<CollocationCheck, { relation: "obj" | "dat" }>;
  assert.equal(check.relation, "dat");
  assert.deepEqual(check.formCorrection, { typed: "den Mann", corrected: "dem Mann", case: "Dativ" });
});
