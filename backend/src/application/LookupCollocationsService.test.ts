import { test } from "node:test";
import assert from "node:assert/strict";
import type { CollocationStore, Headword } from "./ports/out/CollocationStore.ts";
import type { CollocationEntry } from "@collocations/types";
import type { LabVerbPair } from "../domain/collocations.ts";
import { LookupCollocationsService, PARTICLE_VERB_LIMIT } from "./LookupCollocationsService.ts";

// The use case runs against an in-memory adapter - no database needed.
function fakeStore(overrides: Partial<CollocationStore> = {}): CollocationStore {
  return {
    resolveHeadword: async (word) =>
      word === "Kritik" || word === "Kritiken"
        ? { lemma: { id: 10, text: "Kritik" }, pos: "NOUN" }
        : null,
    findAdjacencyCollocations: async () => [],
    findAdjectiveAttributes: async () => [],
    findLabVerbPairs: async () => [],
    findVerbForms: async () => null,
    findNounForms: async () => null,
    findNounDeclension: async () => null,
    findCompounds: async () => [],
    findAdjectiveForms: async () => null,
    findGovernedPrepositions: async () => ({ rows: [], globalTotal: 0 }),
    findWordPrepositions: async () => [],
    findAdverbVerbs: async () => [],
    findParticleVerbs: async () => null,
    ...overrides,
  };
}

function entry(word: string, section: CollocationEntry["section"]): CollocationEntry {
  return { word, cooccurrence: 5, significance: 8, section, examples: [] };
}

test("an unknown word is null", async () => {
  const service = new LookupCollocationsService(fakeStore());
  assert.equal(await service.lookup("zzz"), null);
});

test("a word without a lemma still gets its lab pairs", async () => {
  const pair: LabVerbPair = {
    relation: "obj", verb: "üben", prep: "", noun: "Kritik", phraseNoun: "Kritik", nounArticle: "die",
    score: 1, pairFreq: 2, examples: [],
  };
  const service = new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: null, pos: "NOUN" }),
      findLabVerbPairs: async (_side, lemma) => (lemma === "Kritik" ? [pair] : []),
    }),
  );
  const result = await service.lookup("Kritik");
  assert.deepEqual(result?.collocations, []);
  assert.equal(result?.verbNounPairs?.pairs[0].phrase, "Kritik üben");
  assert.equal(result?.verbNounPairs?.article, "die");
});

test("falls back from the searched word to its lemma for lab pairs", async () => {
  const asked: string[] = [];
  const service = new LookupCollocationsService(
    fakeStore({
      findLabVerbPairs: async (_side, lemma) => {
        asked.push(lemma);
        return [];
      },
    }),
  );
  const result = await service.lookup("Kritiken");
  assert.deepEqual(asked, ["Kritiken", "Kritik"]);
  assert.equal(result?.verbNounPairs?.lemma, "Kritik");
});

test("a verb page asks for the forms of the lemma that matched, without sich (#94)", async () => {
  const pair: LabVerbPair = {
    relation: "obj", verb: "sich befinden", prep: "", noun: "Ort", phraseNoun: "Ort", nounArticle: "der",
    score: 1, pairFreq: 2, examples: [],
  };
  const asked: string[] = [];
  const forms = { praesens: "befindet", praeteritum: "befand", partizip: "befunden", hilfsverb: "haben" as const };
  const service = new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 1, text: "befinden" }, pos: "VERB" }),
      findLabVerbPairs: async (_side, lemma) => (lemma === "befinden" ? [pair] : []),
      findVerbForms: async (lemma) => {
        asked.push(lemma);
        return forms;
      },
    }),
  );
  const result = await service.lookup("befinden");
  assert.deepEqual(asked, ["befinden"]);
  assert.deepEqual(result?.verbNounPairs?.forms, forms);
});

test("a noun page never asks for verb forms (#94)", async () => {
  const service = new LookupCollocationsService(
    fakeStore({ findVerbForms: async () => { throw new Error("must not be called"); } }),
  );
  const result = await service.lookup("Kritik");
  assert.equal(result?.verbNounPairs?.forms, null);
});

test("a verb page returns its governed prepositions (#99)", async () => {
  const asked: number[] = [];
  const service = new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 7, text: "warten" }, pos: "VERB" }),
      findGovernedPrepositions: async (id) => {
        asked.push(id);
        return {
          rows: [{ preposition: "auf", case: "Akkusativ", count: 100, prepositionTotal: 1000 }],
          globalTotal: 1_000_000,
        };
      },
    }),
  );
  const result = await service.lookup("warten");
  assert.deepEqual(asked, [7]);
  assert.deepEqual(result?.rektion, [{ preposition: "auf", case: "Akkusativ" }]);
});

test("a noun page and a word without a lemma have no Rektion and never ask the store (#99)", async () => {
  const failing = { findGovernedPrepositions: async () => { throw new Error("must not be called"); } };
  const noun = await new LookupCollocationsService(fakeStore(failing)).lookup("Kritik");
  assert.deepEqual(noun?.rektion, []);
  const noLemma = await new LookupCollocationsService(
    fakeStore({ ...failing, resolveHeadword: async () => ({ lemma: null, pos: "VERB" }) }),
  ).lookup("warten");
  assert.deepEqual(noLemma?.rektion, []);
});

test("a noun page returns its prepositions, asked by the lemma the page resolved to (#106)", async () => {
  const asked: string[][] = [];
  const result = await new LookupCollocationsService(
    fakeStore({
      findWordPrepositions: async (...args) => {
        asked.push(args);
        return [{ preposition: "an", case: "Dativ" }];
      },
    }),
  ).lookup("Kritiken");
  assert.deepEqual(asked, [["noun", "Kritik"]]);
  assert.deepEqual(result?.rektion, [{ preposition: "an", case: "Dativ" }]);
});

test("a noun without a lemma still gets its prepositions (#106)", async () => {
  const result = await new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: null, pos: "NOUN" }),
      findWordPrepositions: async () => [{ preposition: "an", case: "Dativ" }],
    }),
  ).lookup("Kritik");
  assert.deepEqual(result?.rektion, [{ preposition: "an", case: "Dativ" }]);
});

test("a page that is neither noun nor verb asks as an adjective, by its lemma (#106)", async () => {
  const asked: string[][] = [];
  const result = await new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 8, text: "stolz" }, pos: "ADV" }),
      findWordPrepositions: async (...args) => {
        asked.push(args);
        return [{ preposition: "auf", case: "Akkusativ" }];
      },
    }),
  ).lookup("stolze");
  assert.deepEqual(asked, [["adjective", "stolz"]]);
  assert.deepEqual(result?.rektion, [{ preposition: "auf", case: "Akkusativ" }]);
});

test("a verb page, and a page without a side or lemma, never ask for word prepositions (#106)", async () => {
  const failing = { findWordPrepositions: async () => { throw new Error("must not be called"); } };
  const heads: Headword[] = [{ lemma: { id: 7, text: "warten" }, pos: "VERB" }, { lemma: null, pos: "ADV" }];
  for (const head of heads) {
    const service = new LookupCollocationsService(fakeStore({ ...failing, resolveHeadword: async () => head }));
    assert.deepEqual((await service.lookup("x"))?.rektion, []);
  }
});

test("a noun page drops the adjacency verb section in favour of lab pairs", async () => {
  const service = new LookupCollocationsService(
    fakeStore({
      findAdjacencyCollocations: async () => [
        entry("üben", "verb"),
        entry("scharf", "other"),
      ],
    }),
  );
  const result = await service.lookup("Kritik");
  assert.deepEqual(result?.collocations.map((c) => c.word), ["scharf"]);
});

test("a noun page returns the forms of the lab noun that matched (#101)", async () => {
  const asked: string[] = [];
  const forms = { genitiv: null, plural: "Kritiken", keinPlural: false };
  const service = new LookupCollocationsService(
    fakeStore({
      findNounForms: async (lemma) => {
        asked.push(lemma);
        return forms;
      },
    }),
  );
  const result = await service.lookup("Kritiken");
  assert.deepEqual(asked, ["Kritik"]);
  assert.deepEqual(result?.nounForms, forms);
  assert.equal(result?.adjectiveForms, null);
});

test("a noun page without a lemma still gets its forms (#101)", async () => {
  const service = new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: null, pos: "NOUN" }),
      findNounForms: async (lemma) => ({ genitiv: null, plural: lemma + "n", keinPlural: false }),
    }),
  );
  assert.equal((await service.lookup("Kritik"))?.nounForms?.plural, "Kritikn");
});

test("a verb page asks for neither noun nor adjective forms (#101)", async () => {
  const failing = {
    findNounForms: async () => { throw new Error("must not be called"); },
    findAdjectiveForms: async () => { throw new Error("must not be called"); },
  };
  const result = await new LookupCollocationsService(
    fakeStore({ ...failing, resolveHeadword: async () => ({ lemma: { id: 1, text: "warten" }, pos: "VERB" }) }),
  ).lookup("warten");
  assert.equal(result?.nounForms, null);
  assert.equal(result?.adjectiveForms, null);
});

test("an adjective page returns the degrees of the dominant lemma, and never asks for noun forms (#101)", async () => {
  const asked: string[] = [];
  const service = new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 3, text: "gut" }, pos: "ADV" }),
      findNounForms: async () => { throw new Error("must not be called"); },
      findAdjectiveForms: async (lemma) => {
        asked.push(lemma);
        return { komparativ: "besser", superlativ: "am besten" };
      },
    }),
  );
  const result = await service.lookup("besser");
  assert.deepEqual(asked, ["gut"]);
  assert.deepEqual(result?.adjectiveForms, { komparativ: "besser", superlativ: "am besten" });
  assert.equal(result?.nounForms, null);
});

// Noun declension (Decision #121, spec docs/superpowers/specs/2026-12-03-noun-declension-design.md)
test("a noun page asks for the declension by the lab lemma", async () => {
  const asked: string[] = [];
  const cases = {
    nominativ: "Auto", akkusativ: "Auto", dativ: "Auto", genitiv: "Autos",
  };
  const declension = { singular: cases, plural: null };
  const service = new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 11, text: "Auto" }, pos: "NOUN" }),
      findNounDeclension: async (lemma) => {
        asked.push(lemma);
        return declension;
      },
    }),
  );
  const result = await service.lookup("Autos");
  assert.deepEqual(asked, ["Auto"]);
  assert.deepEqual(result?.declension, declension);
});

test("a verb page and a non-noun page never ask for a declension", async () => {
  const failing = { findNounDeclension: async () => { throw new Error("must not be called"); } };
  const verb = await new LookupCollocationsService(
    fakeStore({ ...failing, resolveHeadword: async () => ({ lemma: { id: 1, text: "warten" }, pos: "VERB" }) }),
  ).lookup("warten");
  assert.equal(verb?.declension, null);
  const adj = await new LookupCollocationsService(
    fakeStore({ ...failing, resolveHeadword: async () => ({ lemma: { id: 3, text: "gut" }, pos: "ADV" }) }),
  ).lookup("besser");
  assert.equal(adj?.declension, null);
});

test("an unknown lemma has no forms and a lemma-less adjective page asks nothing (#101)", async () => {
  const result = await new LookupCollocationsService(fakeStore()).lookup("Kritik");
  assert.equal(result?.nounForms, null);
  assert.equal(result?.adjectiveForms, null);
  const noLemma = await new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: null, pos: "ADJ" }),
      findAdjectiveForms: async () => { throw new Error("must not be called"); },
    }),
  ).lookup("gut");
  assert.equal(noLemma?.adjectiveForms, null);
});

const compoundRows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ lemma: `Zusammen${i}vertrag`, frequency: 100 - i }));

test("a noun page returns its compounds, asked by the lemma the page resolved to (#104)", async () => {
  const asked: Array<[string, number]> = [];
  const service = new LookupCollocationsService(
    fakeStore({
      findCompounds: async (lemma, limit) => {
        asked.push([lemma, limit]);
        return compoundRows(5);
      },
    }),
  );
  const result = await service.lookup("Kritiken");
  assert.deepEqual(asked, [["Kritik", 24]]);
  assert.equal(result?.compounds?.length, 5);
});

test("fewer than three compounds is no section (#104)", async () => {
  const two = new LookupCollocationsService(fakeStore({ findCompounds: async () => compoundRows(2) }));
  assert.equal((await two.lookup("Kritik"))?.compounds, null);
  const three = new LookupCollocationsService(fakeStore({ findCompounds: async () => compoundRows(3) }));
  assert.equal((await three.lookup("Kritik"))?.compounds?.length, 3);
});

test("a verb page never asks for compounds (#104)", async () => {
  const result = await new LookupCollocationsService(
    fakeStore({
      findCompounds: async () => { throw new Error("must not be called"); },
      resolveHeadword: async () => ({ lemma: { id: 1, text: "warten" }, pos: "VERB" }),
    }),
  ).lookup("warten");
  assert.equal(result?.compounds, null);
});

test("a noun with no lab pairs still gets its compounds, asked by its own lemma (#104)", async () => {
  const asked: string[] = [];
  const result = await new LookupCollocationsService(
    fakeStore({
      findLabVerbPairs: async () => [],
      findCompounds: async (lemma) => {
        asked.push(lemma);
        return compoundRows(4);
      },
    }),
  ).lookup("Kritik");
  assert.deepEqual(result?.verbNounPairs?.pairs, []); // the page has a pairs object, just an empty one
  assert.deepEqual(asked, ["Kritik"]);
  assert.equal(result?.compounds?.length, 4);
});

const adverbRow = (adverb: string, verb = "ablehnen") => ({
  verb, adverb, phrase: `${adverb} ablehnen`, score: 100, pairFreq: 20,
  examples: [{ sentence: `Er lehnt das ${adverb} ab.`, adverbSurface: adverb, verbSurface: "lehnt" }],
});

test("a verb page gets its adverbs, asked without sich, and loses the same words from the adjacency groups (#126)", async () => {
  const asked: unknown[][] = [];
  const result = await new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 3, text: "ablehnen" }, pos: "VERB" }),
      findAdjacencyCollocations: async () => [entry("strikt", "adjective"), entry("kategorisch", "other"), entry("Antrag", "noun"), entry("klar", "adjective")],
      findAdverbVerbs: async (...args) => {
        asked.push(args);
        return [adverbRow("strikt"), adverbRow("kategorisch")];
      },
    }),
  ).lookup("ablehnen");
  assert.deepEqual(asked, [["ablehnen", 3, 30]]);
  assert.deepEqual(result?.adverbVerbs?.lemma, "ablehnen");
  assert.deepEqual(result?.adverbVerbs?.pairs.map((p) => p.adverb), ["strikt", "kategorisch"]);
  // The verb page's "noun" adjacency section is superseded by the lab (#60); the adjectives keep "klar".
  assert.deepEqual(result?.collocations.map((c) => c.word), ["klar"]);
});

test("a verb without adverbs has null, and other pages never ask (#126)", async () => {
  const none = await new LookupCollocationsService(
    fakeStore({ resolveHeadword: async () => ({ lemma: { id: 3, text: "sein" }, pos: "VERB" }) }),
  ).lookup("sein");
  assert.equal(none?.adverbVerbs, null);

  const failing = { findAdverbVerbs: async () => { throw new Error("must not be called"); } };
  const heads: Headword[] = [{ lemma: { id: 10, text: "Kritik" }, pos: "NOUN" }, { lemma: { id: 8, text: "stolz" }, pos: "ADV" }, { lemma: null, pos: "ADV" }];
  for (const head of heads) {
    const result = await new LookupCollocationsService(fakeStore({ ...failing, resolveHeadword: async () => head })).lookup("x");
    assert.equal(result?.adverbVerbs, null);
  }
});

test("a verb page gets its particle-verb family, asked by the page's verb (#130)", async () => {
  const asked: unknown[][] = [];
  const family = { base: "stellen", verbs: [{ verb: "darstellen", particle: "dar", frequency: 4544 }] };
  const result = await new LookupCollocationsService(
    fakeStore({
      resolveHeadword: async () => ({ lemma: { id: 3, text: "vorstellen" }, pos: "VERB" }),
      findParticleVerbs: async (...args) => {
        asked.push(args);
        return family;
      },
    }),
  ).lookup("vorstellen");
  assert.deepEqual(asked, [["vorstellen", PARTICLE_VERB_LIMIT]]);
  assert.equal(PARTICLE_VERB_LIMIT, 24);
  assert.deepEqual(result?.particleVerbs, family);
});

test("a verb without a family has null, and other pages never ask (#130)", async () => {
  const none = await new LookupCollocationsService(
    fakeStore({ resolveHeadword: async () => ({ lemma: { id: 3, text: "sein" }, pos: "VERB" }) }),
  ).lookup("sein");
  assert.equal(none?.particleVerbs, null);

  const failing = { findParticleVerbs: async () => { throw new Error("must not be called"); } };
  const heads: Headword[] = [{ lemma: { id: 10, text: "Kritik" }, pos: "NOUN" }, { lemma: { id: 8, text: "stolz" }, pos: "ADV" }, { lemma: null, pos: "ADV" }];
  for (const head of heads) {
    const result = await new LookupCollocationsService(fakeStore({ ...failing, resolveHeadword: async () => head })).lookup("x");
    assert.equal(result?.particleVerbs, null);
  }
});

const KRITIK_UEBEN: LabVerbPair = {
  relation: "obj", verb: "üben", prep: "", noun: "Kritik", phraseNoun: "Kritik", nounArticle: "die",
  score: 1, pairFreq: 2, examples: [],
};

test("a noun page says that it has a practice, asked with its lab noun (#137)", async () => {
  const asked: [string, string][] = [];
  const service = new LookupCollocationsService(
    fakeStore({ findLabVerbPairs: async (_side, lemma) => (lemma === "Kritik" ? [KRITIK_UEBEN] : []) }),
    { isAvailable: async (side, noun) => { asked.push([side, noun]); return true; } },
  );
  assert.equal((await service.lookup("Kritiken"))?.verbNounPairs?.practice, true);
  assert.deepEqual(asked, [["noun", "Kritik"]]);
});

test("without a round, on a verb page or without pairs the page has no practice (#137)", async () => {
  const withPair = fakeStore({ findLabVerbPairs: async () => [KRITIK_UEBEN] });
  const none = new LookupCollocationsService(withPair, { isAvailable: async () => false });
  assert.equal((await none.lookup("Kritik"))?.verbNounPairs?.practice, false);
  const never = { isAvailable: () => assert.fail("asked") };
  const verbPage = new LookupCollocationsService(
    { ...withPair, resolveHeadword: async () => ({ lemma: { id: 1, text: "üben" }, pos: "VERB" }) }, never,
  );
  assert.equal((await verbPage.lookup("üben"))?.verbNounPairs?.practice, false);
  assert.equal((await new LookupCollocationsService(fakeStore(), never).lookup("Kritik"))?.verbNounPairs?.practice, false);
});

test("noun and verb pages say whether they have a preposition practice, asked with their lab word (#139)", async () => {
  const no = { isAvailable: async () => false };
  const asked: [string, string][] = [];
  const yes = { isAvailable: async (side: string, word: string) => { asked.push([side, word]); return true; } };
  const store = fakeStore({ findLabVerbPairs: async (_side, lemma) => (lemma === "Kritiken" ? [] : [KRITIK_UEBEN]) });
  assert.equal((await new LookupCollocationsService(store, no, yes).lookup("Kritiken"))?.verbNounPairs?.prepositionPractice, true);
  const verbStore = { ...store, resolveHeadword: async () => ({ lemma: { id: 1, text: "üben" }, pos: "VERB" }) };
  assert.equal((await new LookupCollocationsService(verbStore, no, yes).lookup("üben"))?.verbNounPairs?.prepositionPractice, true);
  assert.deepEqual(asked, [["noun", "Kritik"], ["verb", "üben"]]);
  assert.equal((await new LookupCollocationsService(store, yes, no).lookup("Kritik"))?.verbNounPairs?.prepositionPractice, false);
});
