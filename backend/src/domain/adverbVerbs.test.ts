import { test } from "node:test";
import assert from "node:assert/strict";
import type { CollocationEntry } from "@collocations/types";
import { toAdverbVerbPairs, withoutAdverbDuplicates, type AdverbVerbRow } from "./adverbVerbs.ts";

const row = (overrides: Partial<AdverbVerbRow> = {}): AdverbVerbRow => ({
  verb: "ablehnen", adverb: "strikt", phrase: "strikt ablehnen", score: 812.5, pairFreq: 140,
  examples: [{ sentence: "Der Großteil lehnt das strikt ab.", adverbSurface: "strikt", verbSurface: "lehnt" }],
  ...overrides,
});

test("a row becomes a pair; the sentence highlights the verb and the adverb as written", () => {
  assert.deepEqual(toAdverbVerbPairs([row()]), [
    {
      adverb: "strikt", phrase: "strikt ablehnen", reflexive: false, score: 812.5, frequency: 140,
      examples: [{ sentence: "Der Großteil lehnt das strikt ab.", searchWord: "lehnt", collocateWord: "strikt" }],
    },
  ]);
});

test("a reflexive verb's pair says so", () => {
  assert.equal(toAdverbVerbPairs([row({ verb: "sich treffen", adverb: "regelmäßig", phrase: "sich regelmäßig treffen" })])[0].reflexive, true);
});

const entry = (word: string, section: CollocationEntry["section"]): CollocationEntry => ({
  word, cooccurrence: 5, significance: 8, section, examples: [],
});

test("an adjective or other-word partner that is also a shown adverb is left out, and nothing else", () => {
  const collocations = [entry("Strikt", "adjective"), entry("heftig", "adjective"), entry("strikt", "other"), entry("strikt", "noun")];
  assert.deepEqual(
    withoutAdverbDuplicates(collocations, toAdverbVerbPairs([row()])).map((e) => `${e.word}/${e.section}`),
    ["heftig/adjective", "strikt/noun"],
  );
});

test("without adverbs the partners are unchanged", () => {
  const collocations = [entry("strikt", "adjective")];
  assert.equal(withoutAdverbDuplicates(collocations, []), collocations);
});
