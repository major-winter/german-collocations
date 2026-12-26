import { test } from "node:test";
import assert from "node:assert/strict";
import type { VerbForms } from "@collocations/types";
import type { CheckPair } from "../domain/collocationCheck.ts";
import type { LabVerbPair } from "../domain/collocations.ts";
import { PractiseVerbsService } from "./PractiseVerbsService.ts";
import type { PracticeStore } from "./ports/out/PracticeStore.ts";

const SENTENCES: Record<string, [string, string, VerbForms]> = {
  treffen: ["Der Rat hat gestern eine Entscheidung getroffen.", "getroffen",
    { praesens: "trifft", praeteritum: "traf", partizip: "getroffen", hilfsverb: "haben" }],
  fällen: ["Das Gericht fällte am Montag eine Entscheidung.", "fällte",
    { praesens: "fällt", praeteritum: "fällte", partizip: "gefällt", hilfsverb: "haben" }],
  prüfen: ["Der Verein prüft nun diese Entscheidung.", "prüft",
    { praesens: "prüft", praeteritum: "prüfte", partizip: "geprüft", hilfsverb: "haben" }],
};

/** In-memory store: "Entscheidung" has three verbs; "Entscheidungen" is its plural, "schnell" an adjective. */
function memoryStore(): PracticeStore {
  const verbs = Object.keys(SENTENCES);
  return {
    resolveHeadword: async (word) => {
      if (word === "Entscheidung" || word === "Entscheidungen") return { lemma: { id: 1, text: "Entscheidung" }, pos: "NOUN" };
      if (word === "Entscheidungs") return { lemma: null, pos: "NOUN" };
      if (word === "schnell") return { lemma: { id: 2, text: "Entscheidung" }, pos: "ADJ" };
      return null;
    },
    findPagePairs: async (_side, noun) =>
      noun !== "Entscheidung" ? [] : verbs.map((verb): LabVerbPair => ({
        relation: "obj", verb, prep: "", noun, phraseNoun: "eine Entscheidung", nounArticle: "die", score: 9, pairFreq: 9,
        examples: [{ sentence: SENTENCES[verb][0], verbSurface: SENTENCES[verb][1], nounSurface: noun }],
      })),
    findObjectPairs: async (noun) =>
      noun !== "Entscheidung" ? [] : verbs.map((verb): CheckPair => ({
        verb, noun, phraseNoun: "eine Entscheidung", score: 9, pairFreq: 9, nounShare: null, pmi: null, phraseCase: null,
        subjectScore: null, verbObjectShare: null,
      })),
    findOblPairs: async () => [],
    findFormsOfVerbs: async (asked) => new Map(asked.map((verb) => [verb, SENTENCES[verb][2]])),
  };
}

const service = new PractiseVerbsService(memoryStore());

test("a noun gets its gaps", async () => {
  const practice = await service.practise("Entscheidung");
  assert.deepEqual(practice?.gaps.map((gap) => gap.answer), ["getroffen", "fällte", "prüft"]);
});

test("an inflected noun practises its lemma, like its page", async () => {
  assert.equal((await service.practise("Entscheidungen"))?.noun, "Entscheidung");
});

test("an unknown word, a word that is no noun and a noun without pairs have no practice", async () => {
  assert.equal(await service.practise("zzz"), null);
  assert.equal(await service.practise("schnell"), null);
  assert.equal(await service.practise("Entscheidungs"), null);
});

test("isAvailable says whether practise would give a round, from the page's own pairs", async () => {
  const pagePairs = await memoryStore().findPagePairs("noun", "Entscheidung");
  assert.equal(await service.isAvailable("Entscheidung", pagePairs), true);
  assert.equal(await service.isAvailable("Entscheidung", pagePairs.slice(1)), false);
});
