import { test } from "node:test";
import assert from "node:assert/strict";
import type { CollocationEntry } from "@collocations/types";
import { mergeSections, toVerbNounPairs, type LabVerbPair } from "./collocations.ts";

function pair(overrides: Partial<LabVerbPair>): LabVerbPair {
  return {
    relation: "obl", verb: "treffen", prep: "von", noun: "Kugel", phraseNoun: "von einer Kugel",
    nounArticle: "die", score: 10, pairFreq: 5, examples: [], ...overrides,
  };
}

const passiveExamples = [
  { sentence: "Er wurde von einer Kugel getroffen.", verbSurface: "getroffen", nounSurface: "Kugel" },
  { sentence: "Sie wurden von Kugeln getroffen.", verbSurface: "getroffen", nounSurface: "Kugeln" },
];

test("a passive-only von pair reads as a passive phrase with voice passive (#95)", () => {
  const [verbPage] = toVerbNounPairs([pair({ examples: passiveExamples })], "verb");
  assert.equal(verbPage.voice, "passive");
  assert.equal(verbPage.phrase, "von einer Kugel getroffen werden");
  assert.equal(verbPage.chip, "von einer Kugel");

  const [nounPage] = toVerbNounPairs([pair({ examples: passiveExamples })], "noun");
  assert.equal(nounPage.chip, "von einer … getroffen werden");
  assert.equal(nounPage.partner, "treffen");
});

test("an active pair keeps its phrase, voice active, reflexive false (#95)", () => {
  const [p] = toVerbNounPairs(
    [pair({ prep: "in", phraseNoun: "ins Schwarze", noun: "Schwarze", examples: [
      { sentence: "Er traf ins Schwarze.", verbSurface: "traf", nounSurface: "Schwarze" },
      { sentence: "Sie trifft ins Schwarze.", verbSurface: "trifft", nounSurface: "Schwarze" },
    ] })],
    "verb",
  );
  assert.equal(p.voice, "active");
  assert.equal(p.reflexive, false);
  assert.equal(p.phrase, "ins Schwarze treffen");
});

test("a reflexive lab verb sets reflexive and is never passive (#95)", () => {
  const [p] = toVerbNounPairs([pair({ verb: "sich treffen", examples: passiveExamples })], "verb");
  assert.equal(p.reflexive, true);
  assert.equal(p.voice, "active");
  assert.equal(p.phrase, "sich von einer Kugel treffen");
});

test("an own-form example comes first, look-alikes last, nothing dropped (#95)", () => {
  const [p] = toVerbNounPairs(
    [pair({ relation: "obj", verb: "treffen", prep: "", noun: "Sturm", phraseNoun: "Sturm", examples: [
      { sentence: "Der neue Stürmer ...", verbSurface: "trifft", nounSurface: "Stürmer" },
      { sentence: "Der Sturm traf Kuba.", verbSurface: "traf", nounSurface: "Sturm" },
    ] })],
    "noun",
  );
  assert.deepEqual(p.examples.map((e) => e.sentence), ["Der Sturm traf Kuba.", "Der neue Stürmer ..."]);
});

test("a verb page marks a feste Wendung; a noun page and a free adjunct do not (#105)", () => {
  const unit = pair({ verb: "stehen", prep: "zu", noun: "Verfügung", phraseNoun: "zur Verfügung", pairFreq: 6323 });
  assert.equal(toVerbNounPairs([unit], "verb")[0].fest, true);
  assert.equal(toVerbNounPairs([unit], "noun")[0].fest, undefined);
  const free = pair({ verb: "geben", prep: "in", noun: "Land", phraseNoun: "im Land", pairFreq: 177 });
  assert.equal(toVerbNounPairs([free], "verb")[0].fest, undefined);
});

test("a dative pair on a verb page has no nominative article in its chip (#107)", () => {
  const dative = pair({ relation: "dat", verb: "nachgehen", prep: "", noun: "Frage", phraseNoun: "der Frage", nounArticle: "die" });
  const [verbPage] = toVerbNounPairs([dative], "verb");
  assert.equal(verbPage.chip, "der Frage");
  assert.equal(verbPage.chipArticle, null);
  assert.equal(verbPage.phrase, "der Frage nachgehen");
  assert.equal(verbPage.phraseNoun, "Frage");
  const [nounPage] = toVerbNounPairs([dative], "noun");
  assert.equal(nounPage.chip, "nachgehen");
});

// Decision #108: the case of the phrase, with the preposition it belongs to.
test("the phrase case carries the pair's preposition for obl and none for obj and dat (#108)", () => {
  const phraseCaseOf = (overrides: Partial<LabVerbPair>) => toVerbNounPairs([pair(overrides)], "verb")[0].phraseCase;
  assert.deepEqual(
    phraseCaseOf({ relation: "obj", prep: "", noun: "Entscheidung", phraseNoun: "Entscheidungen", phraseCase: "Akkusativ" }),
    { preposition: null, case: "Akkusativ" },
  );
  assert.deepEqual(
    phraseCaseOf({ prep: "auf", noun: "Frage", phraseNoun: "auf die Frage", phraseCase: "Akkusativ" }),
    { preposition: "auf", case: "Akkusativ" },
  );
  assert.deepEqual(
    phraseCaseOf({ relation: "dat", prep: "", noun: "Frage", phraseNoun: "der Frage", phraseCase: "Dativ" }),
    { preposition: null, case: "Dativ" },
  );
});

test("a passive agent pair keeps its phrase case (#108)", () => {
  const [p] = toVerbNounPairs([pair({ examples: passiveExamples, phraseCase: "Dativ" })], "verb");
  assert.equal(p.voice, "passive");
  assert.deepEqual(p.phraseCase, { preposition: "von", case: "Dativ" });
});

test("a pair whose case is not settled, or has no such field, has phraseCase null (#108)", () => {
  assert.equal(toVerbNounPairs([pair({ phraseCase: null })], "noun")[0].phraseCase, null);
  assert.equal(toVerbNounPairs([pair({})], "noun")[0].phraseCase, null);
});

test("a pair of a relation this version does not know is left out, the others stay (#117)", () => {
  const unknown = pair({ relation: "gen" as LabVerbPair["relation"] });
  for (const side of ["noun", "verb"] as const) {
    assert.equal(toVerbNounPairs([unknown, pair({})], side).length, 1);
  }
  const inherited = pair({ relation: "toString" as LabVerbPair["relation"] });
  assert.deepEqual(toVerbNounPairs([inherited], "verb"), []);
});

test("only a prepositional pair can be a passive agent (#95)", () => {
  const [p] = toVerbNounPairs([pair({ relation: "obj", phraseNoun: "die Kugel", examples: passiveExamples })], "verb");
  assert.equal(p.voice, "active");
});

test("only a verb page's chip names its article (#69)", () => {
  const object = pair({ relation: "obj", prep: "", phraseNoun: "die Kugel" });
  assert.equal(toVerbNounPairs([object], "verb")[0].chipArticle, "die");
  assert.equal(toVerbNounPairs([object], "noun")[0].chipArticle, null);
});

test("neighbours and attributes show their examples in reading order; lab pairs keep their rank (#119, #60)", () => {
  const examples = [
    { sentence: "Der junge Mann von nebenan kommt heute.", searchWord: "Mann", collocateWord: "junge" },
    { sentence: "Da kommt ein junger Mann.", searchWord: "Mann", collocateWord: "junger" },
  ];
  const entry = (section: CollocationEntry["section"]): CollocationEntry =>
    ({ word: "x", cooccurrence: 5, significance: 1, section, examples });
  const given = [entry("other"), entry("adjective")];
  const before = structuredClone(given);
  const merged = mergeSections([given[0]], [given[1]], "noun");
  assert.deepEqual(given, before);
  assert.deepEqual(merged.map(({ examples: _, ...rest }) => rest), before.map(({ examples: _, ...rest }) => rest));
  assert.deepEqual(merged.map((e) => e.examples), [[examples[1], examples[0]], [examples[1], examples[0]]]);

  const ranked = [
    { sentence: "Er ging ins Schwarze und traf dann ins Schwarze.", verbSurface: "traf", nounSurface: "Schwarze" },
    { sentence: "Er traf das Schwarze gut.", verbSurface: "traf", nounSurface: "Schwarze" },
  ];
  const [lab] = toVerbNounPairs([pair({ prep: "in", phraseNoun: "ins Schwarze", noun: "Schwarze", examples: ranked })], "verb");
  assert.deepEqual(lab.examples.map((e) => e.sentence), ranked.map((e) => e.sentence));
});
