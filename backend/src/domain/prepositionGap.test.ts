import { test } from "node:test";
import assert from "node:assert/strict";
import type { VerbForms } from "@collocations/types";
import type { LabVerbPair } from "./collocations.ts";
import type { OblPair } from "./prepositionCheck.ts";
import { toPrepositionGapPractice } from "./prepositionGap.ts";

const FORMS = new Map<string, VerbForms>([
  ["stehen", { praesens: "steht", praeteritum: "stand", partizip: "gestanden", hilfsverb: "beide" }],
  ["stoßen", { praesens: "stößt", praeteritum: "stieß", partizip: "gestoßen", hilfsverb: "beide" }],
  ["sorgen", { praesens: "sorgt", praeteritum: "sorgte", partizip: "gesorgt", hilfsverb: "haben" }],
  ["wehren", { praesens: "wehrt", praeteritum: "wehrte", partizip: "gewehrt", hilfsverb: "haben" }],
  ["umgehen", { praesens: "geht um", praeteritum: "ging um", partizip: "umgegangen", hilfsverb: "sein" }],
  ["loben", { praesens: "lobt", praeteritum: "lobte", partizip: "gelobt", hilfsverb: "haben" }],
]);

function pagePair(verb: string, prep: string, phraseNoun: string, sentence: string, verbSurface: string, options: Partial<LabVerbPair> = {}): LabVerbPair {
  return {
    relation: "obl", verb, prep, noun: "Kritik", phraseNoun, nounArticle: "die", score: 100, pairFreq: 50, phraseCase: null,
    examples: [{ sentence, verbSurface, nounSurface: "Kritik" }], ...options,
  };
}

function oblPair(verb: string, prep: string, options: Partial<OblPair> = {}): OblPair {
  return { verb, prep, noun: "Kritik", phraseNoun: `${prep} Kritik`, score: 100, pairFreq: 50, nounShare: 0.2, pmi: 7, phraseCase: null, ...options };
}

const PAGE = [
  pagePair("stehen", "in", "in der Kritik", "Der Verein steht seit Jahren in der Kritik.", "steht", { phraseCase: "Dativ" }),
  pagePair("stoßen", "auf", "auf Kritik", "Der Plan stieß im Rat auf heftige Kritik.", "stieß"),
  pagePair("sorgen", "für", "für Kritik", "Das Urteil sorgte gestern für Kritik.", "sorgte"),
];
const PAIRS = [oblPair("stehen", "in"), oblPair("stoßen", "auf"), oblPair("sorgen", "für")];

/** The gaps of one more pair, next to a page that always has a round. */
function gapsOf(pair: LabVerbPair, pairs: OblPair[] = [oblPair(pair.verb, pair.prep)]) {
  const practice = toPrepositionGapPractice("Kritik", [pair, ...PAGE], [...pairs, ...PAIRS], FORMS);
  assert.ok(practice);
  return practice.gaps.slice(0, practice.gaps.length - PAGE.length);
}
const sichWehren = (sentence: string, verbSurface = "wehrt") =>
  gapsOf(pagePair("sich wehren", "gegen", "gegen die Kritik", sentence, verbSurface));

test("the preposition in front of the noun is blanked, with the pair's phrase and case", () => {
  assert.deepEqual(toPrepositionGapPractice("Kritik", PAGE, PAIRS, FORMS)?.gaps[0], {
    verb: "stehen",
    before: "Der Verein steht seit Jahren ",
    answer: "in",
    after: " der Kritik.",
    nounWord: "Kritik",
    phrase: "in der Kritik stehen",
    preposition: "in",
    case: "Dativ",
    alsoUsual: [],
  });
});

test("adjectives, articles and numbers may stand between the preposition and the noun", () => {
  assert.equal(sichWehren("Er wehrt sich gegen diese sehr harte, unfaire Kritik.").length, 1);
  assert.equal(sichWehren("Er wehrt sich gegen 12 Punkte der Kritik.").length, 0);
  assert.equal(sichWehren("Er wehrt sich gegen zwei Kritik.").length, 1);
});

test("a contraction is the answer as written, with its preposition", () => {
  const pair = pagePair("stehen", "zu", "zur Kritik", "Die Pläne stehen heute zur Kritik.", "stehen");
  assert.deepEqual(gapsOf(pair).map((gap) => [gap.answer, gap.preposition]), [["zur", "zu"]]);
});

test("a phrase at the start of the sentence is no gap: mostly a free adjunct", () => {
  assert.deepEqual(sichWehren("Gegen die Kritik wehrt er sich seit Jahren."), []);
  assert.deepEqual(sichWehren("„Gegen die Kritik wehrt er sich seit Jahren.“"), []);
});

test("a sentence that shows another case than the pair's phrase is no gap", () => {
  const inKritik = (phraseCase: "Akkusativ" | "Dativ", sentence: string) =>
    gapsOf(pagePair("stehen", "in", "in Kritik", sentence, "steht", { phraseCase })).length;
  assert.equal(inKritik("Dativ", "Er steht heute in die Kritik."), 0);
  assert.equal(inKritik("Dativ", "Er steht heute ins Kritik."), 0);
  assert.equal(inKritik("Akkusativ", "Er steht heute in der Kritik."), 0);
  assert.equal(inKritik("Akkusativ", "Er steht heute in keinem Kritik."), 0);
  assert.equal(inKritik("Akkusativ", "Er steht heute im Kritik."), 0);
  assert.equal(inKritik("Akkusativ", "Er steht heute in die Kritik."), 1);
  assert.equal(inKritik("Dativ", "Er steht heute in unserer Kritik."), 1);
  // "den" is an accusative or a dative plural, and a bare noun shows nothing.
  assert.equal(inKritik("Dativ", "Er steht heute in den Kritik."), 1);
  assert.equal(inKritik("Dativ", "Er steht heute in Kritik."), 1);
});

test("another preposition, a clause border or none in front of the noun is no gap", () => {
  assert.deepEqual(sichWehren("Er wehrt sich mit aller Kritik."), []);
  assert.deepEqual(sichWehren("Er wehrt sich gegen alle – neue Kritik kommt."), []);
  assert.deepEqual(sichWehren("Er wehrt sich nun, Kritik gibt es genug."), []);
});

test("other prepositions the check calls usual with the same verb and noun are named", () => {
  const pair = pagePair("umgehen", "mit", "mit Kritik", "Sie kann gut mit Kritik umgehen.", "umgehen");
  const [gap] = gapsOf(pair, [
    oblPair("umgehen", "mit"), oblPair("umgehen", "bei", { score: 40 }),
    oblPair("umgehen", "in", { score: 9 }), oblPair("umgehen", "nach", { score: 40, pmi: 0.5 }),
  ]);
  assert.deepEqual(gap.alsoUsual, ["bei"]);
});

test("a loose pair is no gap: a free adjunct takes many prepositions", () => {
  const pair = pagePair("sich wehren", "gegen", "gegen Kritik", "Er wehrt sich gegen Kritik.", "wehrt");
  assert.deepEqual(gapsOf(pair, [oblPair("sich wehren", "gegen", { pmi: 4 })]), []);
  assert.deepEqual(gapsOf(pair, [oblPair("sich wehren", "gegen", { score: 9 })]), []);
  assert.deepEqual(gapsOf(pair, []), []);
});

test("time prepositions, passive agents and other relations are no gap", () => {
  assert.deepEqual(gapsOf(pagePair("sorgen", "seit", "seit Kritik", "Er sorgt sich seit der Kritik.", "sorgt")), []);
  assert.deepEqual(gapsOf(pagePair("sorgen", "für", "Kritik", "Er sorgt heute für die Kritik.", "sorgt", { relation: "obj" })), []);
  const agent = pagePair("loben", "von", "von der Kritik", "", "", {
    examples: [
      { sentence: "Der Film wurde von der Kritik gelobt.", verbSurface: "gelobt", nounSurface: "Kritik" },
      { sentence: "Sie wurde von der Kritik sehr gelobt.", verbSurface: "gelobt", nounSurface: "Kritik" },
    ],
  });
  assert.deepEqual(gapsOf(agent), []);
});

test("the verb must be one of its own forms: this drops misread lemmas", () => {
  assert.deepEqual(sichWehren("Er bewehrt sich gegen die Kritik.", "bewehrt"), []);
  assert.deepEqual(gapsOf(pagePair("bederfen", "in", "in Kritik", "Es bedarf der Hilfe in Kritik.", "bedarf")), []);
});

test("a verb the lab mostly misreads, or whose phrase is never whole, is no gap", () => {
  const forms = new Map([...FORMS, ["missen", { praesens: "misst", praeteritum: "misste", partizip: "gemisst", hilfsverb: "haben" } as VerbForms]]);
  const pair = pagePair("missen", "in", "in der Kritik", "Er misst zwei Meter in der Kritik.", "misst");
  const practice = toPrepositionGapPractice("Kritik", [pair, ...PAGE], [oblPair("missen", "in"), ...PAIRS], forms);
  assert.ok(!practice?.gaps.some((gap) => gap.verb === "missen"));
});

test("a preposition with one case only shows it, and a sentence that breaks it is no gap", () => {
  const pair = (sentence: string) => pagePair("umgehen", "mit", "mit Kritik", sentence, "umgehen");
  assert.deepEqual(gapsOf(pair("Sie kann gut mit Kritik umgehen.")).map((gap) => gap.case), ["Dativ"]);
  assert.deepEqual(gapsOf(pair("Sie kann gut mit die Kritik umgehen.")), []);
});

test("a verb and preposition that need a third word are no gap", () => {
  // "mit dem Fall zu tun haben" is not "mit dem Fall tun".
  const forms = new Map([...FORMS, ["tun", { praesens: "tut", praeteritum: "tat", partizip: "getan", hilfsverb: "haben" } as VerbForms]]);
  const pair = pagePair("tun", "mit", "mit der Kritik", "Das hat nichts mit der Kritik zu tun.", "tun");
  const practice = toPrepositionGapPractice("Kritik", [pair, ...PAGE], [oblPair("tun", "mit"), ...PAIRS], forms);
  assert.ok(!practice?.gaps.some((gap) => gap.verb === "tun"));
});

test("a separable verb needs its particle in the sentence, a simple verb none", () => {
  const umgehen = (sentence: string, surface: string) => gapsOf(pagePair("umgehen", "mit", "mit Kritik", sentence, surface)).length;
  assert.equal(umgehen("Er geht gelassen mit Kritik um.", "geht"), 1);
  assert.equal(umgehen("Er lernte, mit Kritik umzugehen.", "umzugehen"), 1);
  assert.equal(umgehen("Ich weiß, wie man mit Kritik umgeht.", "umgeht"), 1);
  assert.equal(umgehen("Er geht gern mit Kritik aus.", "geht"), 0);
  assert.deepEqual(sichWehren("Er wehrt sich gegen Kritik ab."), []);
});

test("a noun or verb needs three pairs and two different prepositions", () => {
  assert.equal(toPrepositionGapPractice("Kritik", PAGE.slice(0, 2), PAIRS, FORMS), null);
  const same = PAGE.map((pair) => ({
    ...pair, prep: "in", examples: [{ ...pair.examples[0], sentence: pair.examples[0].sentence.replace(/ (auf|für) /, " in ") }],
  }));
  const pairs = PAIRS.map((pair) => ({ ...pair, prep: "in" }));
  assert.equal(toPrepositionGapPractice("Kritik", same, pairs, FORMS), null);
  assert.ok(toPrepositionGapPractice("Kritik", PAGE, PAIRS, FORMS));
});
