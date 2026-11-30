import { test } from "node:test";
import assert from "node:assert/strict";
import { toVerbNounPairs, type LabVerbPair } from "./collocations.ts";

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
