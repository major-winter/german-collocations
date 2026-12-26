import { test } from "node:test";
import assert from "node:assert/strict";
import type { VerbForms } from "@collocations/types";
import type { LabVerbPair } from "../domain/collocations.ts";
import { PractisePrepositionsService } from "./PractisePrepositionsService.ts";
import type { PracticeStore } from "./ports/out/PracticeStore.ts";

const weak = (stem: string): VerbForms => ({ praesens: `${stem}t`, praeteritum: `${stem}te`, partizip: `ge${stem}t`, hilfsverb: "haben" });
const FORMS: Record<string, VerbForms> = { sorgen: weak("sorg"), wehren: weak("wehr"), drohen: weak("droh"), warten: weak("wart") };

function pair(verb: string, prep: string, noun: string, sentence: string, verbSurface: string): LabVerbPair {
  return {
    relation: "obl", verb, prep, noun, phraseNoun: `${prep} ${noun}`, nounArticle: null, score: 90, pairFreq: 9,
    examples: [{ sentence, verbSurface, nounSurface: noun }],
  };
}
const NOUN_PAGE = [
  pair("sorgen", "für", "Kritik", "Das Urteil sorgt heute für Kritik.", "sorgt"),
  pair("sich wehren", "gegen", "Kritik", "Der Rat wehrt sich gegen Kritik.", "wehrt"),
  pair("drohen", "mit", "Kritik", "Der Rat droht ihm mit Kritik.", "droht"),
];
const VERB_PAGE = [
  pair("sorgen", "für", "Ruhe", "Das Urteil sorgt heute für Ruhe.", "sorgt"),
  pair("sorgen", "für", "Streit", "Das Urteil sorgt heute für Streit.", "sorgt"),
  pair("sorgen", "mit", "Mut", "Der Rat sorgt sich mit Mut.", "sorgt"),
];

/** In-memory store with one noun page and one verb page, whose pages are one pair short (#140); counts its pair queries. */
function memoryStore(nounPairs = NOUN_PAGE) {
  const queries: string[] = [];
  const store: PracticeStore = {
    resolveHeadword: async (word) => {
      if (word === "Kritik" || word === "Kritiken") return { lemma: { id: 1, text: "Kritik" }, pos: "NOUN" };
      if (word === "sorgen") return { lemma: { id: 2, text: "sorgen" }, pos: "VERB" };
      if (word === "schnell") return { lemma: { id: 3, text: "Kritik" }, pos: "ADJ" };
      return null;
    },
    findPagePairs: async (side, word) => (await store.findPracticePairs(side, word)).slice(0, 2),
    findPracticePairs: async (side, word) => (side === "noun" && word === "Kritik" ? nounPairs : side === "verb" && word === "sorgen" ? VERB_PAGE : []),
    findObjectPairs: async () => assert.fail("the object pairs are the verb practice's"),
    findOblPairs: async (asked) => {
      queries.push("oblPairs");
      return [...NOUN_PAGE, ...VERB_PAGE].filter((known) => asked.some(({ verb, noun }) => verb === known.verb && noun === known.noun))
        .map(({ verb, prep, noun, phraseNoun }) => ({ verb, prep, noun, phraseNoun, score: 90, pairFreq: 9, nounShare: 0.1, pmi: 7, phraseCase: null }));
    },
    findFormsOfVerbs: async (verbs) => new Map(verbs.map((verb) => [verb, FORMS[verb]])),
  };
  return { store, queries };
}
const service = new PractisePrepositionsService(memoryStore().store);

test("a noun gets the prepositions of its verbs, also asked by an inflected form", async () => {
  const practice = await service.practise("Kritiken");
  assert.equal(practice?.word, "Kritik");
  assert.deepEqual(practice?.gaps.map((gap) => [gap.verb, gap.answer]), [["sorgen", "für"], ["sich wehren", "gegen"], ["drohen", "mit"]]);
});

test("a verb gets the prepositions of its nouns", async () => {
  const practice = await service.practise("sorgen");
  assert.deepEqual(practice?.gaps.map((gap) => [gap.answer, gap.nounWord]), [["für", "Ruhe"], ["für", "Streit"], ["mit", "Mut"]]);
});

test("an unknown word and a word that is neither noun nor verb have no practice", async () => {
  assert.equal(await service.practise("zzz"), null);
  assert.equal(await service.practise("schnell"), null);
});

test("isAvailable judges the practice's own pairs, without another query when they are too few", async () => {
  const { store, queries } = memoryStore(NOUN_PAGE.slice(1));
  assert.equal(await new PractisePrepositionsService(store).isAvailable("noun", "Kritik"), false);
  assert.deepEqual(queries, []);
  assert.equal(await service.isAvailable("noun", "Kritik"), true);
  assert.equal(await service.isAvailable("verb", "sorgen"), true);
});
