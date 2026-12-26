import { test } from "node:test";
import assert from "node:assert/strict";
import type { VerbForms } from "@collocations/types";
import type { CheckPair } from "./collocationCheck.ts";
import type { LabVerbPair } from "./collocations.ts";
import { MIN_GAP_VERBS, inflectedForms, toVerbGapPractice } from "./verbGap.ts";

const TREFFEN: VerbForms = { praesens: "trifft", praeteritum: "traf", partizip: "getroffen", hilfsverb: "haben" };
const FAELLEN: VerbForms = { praesens: "fällt", praeteritum: "fällte", partizip: "gefällt", hilfsverb: "haben" };
const PRUEFEN: VerbForms = { praesens: "prüft", praeteritum: "prüfte", partizip: "geprüft", hilfsverb: "haben" };
const MITTEILEN: VerbForms = { praesens: "teilt mit", praeteritum: "teilte mit", partizip: "mitgeteilt", hilfsverb: "haben" };
const FALLEN: VerbForms = { praesens: "fällt", praeteritum: "fiel", partizip: "gefallen", hilfsverb: "sein" };

function pagePair(verb: string, sentence: string, verbSurface: string, options: Partial<LabVerbPair> = {}): LabVerbPair {
  return {
    relation: "obj", verb, prep: "", noun: "Entscheidung", phraseNoun: "eine Entscheidung", nounArticle: "die",
    score: 100, pairFreq: 50, examples: [{ sentence, verbSurface, nounSurface: "Entscheidung" }], ...options,
  };
}

function objectPair(verb: string, options: Partial<CheckPair> = {}): CheckPair {
  return {
    verb, noun: "Entscheidung", phraseNoun: "eine Entscheidung", score: 100, pairFreq: 50, nounShare: 0.2, pmi: 6,
    phraseCase: null, subjectScore: null, verbObjectShare: null, ...options,
  };
}

const PAGE = [
  pagePair("treffen", "Der Rat hat gestern eine Entscheidung getroffen.", "getroffen"),
  pagePair("fällen", "Das Gericht fällte am Montag eine Entscheidung.", "fällte"),
  pagePair("prüfen", "Der Verein prüft nun diese Entscheidung.", "prüft"),
];
const OBJECTS = [objectPair("treffen"), objectPair("fällen"), objectPair("prüfen")];
const FORMS = new Map([
  ["treffen", TREFFEN], ["fällen", FAELLEN], ["prüfen", PRUEFEN], ["mitteilen", MITTEILEN], ["fallen", FALLEN],
]);

/** The gaps when the first page pair is replaced; the round then has two other verbs, plus one more. */
function gapsWith(pair: LabVerbPair, objects: CheckPair[] = OBJECTS) {
  const filler = pagePair("begründen", "Die Ministerin begründete gestern ihre Entscheidung.", "begründete");
  const forms = new Map([
    ...FORMS,
    ["begründen", { praesens: "begründet", praeteritum: "begründete", partizip: "begründet", hilfsverb: "haben" } as VerbForms],
  ]);
  const practice = toVerbGapPractice([pair, PAGE[1], PAGE[2], filler], [...objects, objectPair("begründen")], forms);
  assert.ok(practice);
  return practice.gaps.filter((gap) => gap.verb === pair.verb);
}

const treffenIn = (sentence: string, verbSurface = "getroffen", nounSurface = "Entscheidung") =>
  gapsWith(pagePair("treffen", sentence, verbSurface, { examples: [{ sentence, verbSurface, nounSurface }] }));

test("a sentence is split around its verb, with the noun, the pair's phrase and the written form", () => {
  const practice = toVerbGapPractice(PAGE, OBJECTS, FORMS);
  assert.deepEqual(practice?.gaps[0], {
    verb: "treffen",
    before: "Der Rat hat gestern eine Entscheidung ",
    answer: "getroffen",
    after: ".",
    nounWord: "Entscheidung",
    phrase: "eine Entscheidung treffen",
    particle: null,
  });
  assert.equal(practice?.noun, "Entscheidung");
});

test("fewer than MIN_GAP_VERBS different verbs is no practice", () => {
  assert.equal(MIN_GAP_VERBS, 3);
  assert.equal(toVerbGapPractice(PAGE.slice(0, 2), OBJECTS, FORMS), null);
  assert.equal(toVerbGapPractice([], [], FORMS), null);
});

test("every good sentence of a verb is kept, but they count as one verb", () => {
  const second = { sentence: "Wir treffen morgen eine Entscheidung.", verbSurface: "treffen", nounSurface: "Entscheidung" };
  const both = { ...PAGE[0], examples: [...PAGE[0].examples, second] };
  assert.equal(toVerbGapPractice([both, PAGE[1], PAGE[2]], OBJECTS, FORMS)?.gaps.length, 4);
  assert.equal(toVerbGapPractice([both, PAGE[1]], OBJECTS, FORMS), null);
});

test("inflectedForms derives the common forms of a strong and a weak verb", () => {
  assert.deepEqual(new Set(inflectedForms("treffen", TREFFEN)), new Set([
    "treffen", "trifft", "traf", "getroffen", "treffe", "trefft", "triffst", "trafen",
  ]));
  const weak = inflectedForms("prüfen", PRUEFEN);
  for (const form of ["prüfe", "prüfst", "prüft", "prüften", "geprüft"]) assert.ok(weak.includes(form), form);
});

test("inflectedForms never invents a misspelled du-form after a t, d or s sound", () => {
  const halten = inflectedForms("halten", { praesens: "hält", praeteritum: "hielt", partizip: "gehalten", hilfsverb: "haben" });
  assert.ok(!halten.includes("hälst"));
  const lesen = inflectedForms("lesen", { praesens: "liest", praeteritum: "las", partizip: "gelesen", hilfsverb: "haben" });
  assert.ok(!lesen.includes("liesst"));
});

test("a separable verb has its forms with the particle, never the bare ones of its base", () => {
  const forms = inflectedForms("mitteilen", MITTEILEN);
  for (const form of ["mitteilen", "mitgeteilt", "mitzuteilen", "mitteilt", "mitteilte", "mitteilten", "teilt mit", "teilte mit"]) {
    assert.ok(forms.includes(form), form);
  }
  assert.ok(!forms.includes("teilt") && !forms.includes("teilen"));
});

test("the grading list holds the noun's usual object verbs with their forms", () => {
  const practice = toVerbGapPractice(PAGE, [...OBJECTS, objectPair("mitteilen")], FORMS);
  assert.deepEqual(practice?.verbs.map((entry) => entry.verb), ["treffen", "fällen", "prüfen", "mitteilen"]);
  assert.ok(practice?.verbs[3].forms.includes("mitgeteilt"));
});

test("a subject error, a chance pair, a reflexive pair and an unknown verb are never called usual", () => {
  const practice = toVerbGapPractice(PAGE, [
    ...OBJECTS,
    objectPair("fallen", { subjectScore: 900, verbObjectShare: 0.15 }),
    objectPair("mitteilen", { pmi: 0.8 }),
    objectPair("sich mitteilen"),
    objectPair("bederfen"),
  ], FORMS);
  assert.deepEqual(practice?.verbs.map((entry) => entry.verb), ["treffen", "fällen", "prüfen"]);
});

test("a pair the check would not call usual is no gap", () => {
  const fallen = pagePair("fallen", "Heute fällt in Berlin eine Entscheidung.", "fällt");
  assert.deepEqual(gapsWith(fallen, [...OBJECTS, objectPair("fallen", { subjectScore: 900, verbObjectShare: 0.15 })]), []);
});

const mitteilenIn = (sentence: string, verbSurface: string) =>
  gapsWith(pagePair("mitteilen", sentence, verbSurface), [...OBJECTS, objectPair("mitteilen")]);

test("a separable verb is a gap where it is one written word, and names its particle (#140)", () => {
  const [gap] = mitteilenIn("Der Rat hat gestern die Entscheidung mitgeteilt.", "mitgeteilt");
  assert.deepEqual([gap.verb, gap.answer, gap.particle], ["mitteilen", "mitgeteilt", "mit"]);
  assert.equal(mitteilenIn("Er sagt, dass der Rat die Entscheidung mitteilt.", "mitteilt").length, 1);
  assert.equal(mitteilenIn("Der Rat kam, um die Entscheidung mitzuteilen.", "mitzuteilen").length, 1);
});

test("a separable verb written in two parts, or twice, is no gap (#140)", () => {
  assert.deepEqual(mitteilenIn("Der Rat teilt morgen die Entscheidung mit.", "teilt"), []);
  assert.deepEqual(mitteilenIn("Er will mitteilen, was die Entscheidung schon mitgeteilt hat.", "mitgeteilt"), []);
});

test("a verb whose forms are its separable twin's is neither asked nor called usual (#140)", () => {
  const umgeben: VerbForms = { praesens: "gibt um", praeteritum: "gab um", partizip: "umgegeben", hilfsverb: "haben" };
  const pair = pagePair("umgeben", "Viele Fragen umgeben bis heute diese Entscheidung.", "umgeben");
  const practice = toVerbGapPractice([pair, ...PAGE], [objectPair("umgeben"), ...OBJECTS], new Map([...FORMS, ["umgeben", umgeben]]));
  assert.ok(practice);
  assert.ok(![...practice.gaps, ...practice.verbs].some((entry) => entry.verb === "umgeben"));
});

test("a participle after sein describes the noun as a subject, so it is no gap (#140)", () => {
  assert.deepEqual(treffenIn("Die Entscheidung ist nach langer Zeit getroffen."), []);
  assert.deepEqual(treffenIn("Seit Montag waren Entscheidung und Plan getroffen, sagt er."), []);
  assert.equal(treffenIn("Die Entscheidung ist gestern im Rat getroffen worden.").length, 1);
  assert.equal(treffenIn("Es war klar, dass er die Entscheidung getroffen hat.").length, 1);
  assert.equal(treffenIn("Die Entscheidung wurde gestern im Rat getroffen.").length, 1);
});

test("the possessive sein does not make a state of a verb whose present is its participle (#140)", () => {
  const own = (sentence: string) => gapsWith(pagePair("begründen", sentence, "begründet")).filter((gap) => gap.answer === "begründet");
  assert.equal(own("Der Rat begründet heute sein Urteil und seine Entscheidung.").length, 1);
  assert.deepEqual(own("Diese wichtige Entscheidung muss gut begründet sein."), []);
});

test("reflexive and non-object pairs are no gap", () => {
  const sentence = "Der Rat hat gestern eine Entscheidung getroffen.";
  assert.deepEqual(gapsWith(pagePair("sich treffen", sentence, "getroffen")), []);
  assert.deepEqual(gapsWith(pagePair("treffen", sentence, "getroffen", { relation: "nsubj" })), []);
});

test("the blanked word must be a form of the verb", () => {
  assert.deepEqual(treffenIn("Der Rat hat die Entscheidung betroffen gemacht.", "betroffen"), []);
});

test("a sentence with the verb or the noun twice is no gap", () => {
  assert.deepEqual(treffenIn("Sie hat getroffen, was als Entscheidung getroffen wurde."), []);
  assert.deepEqual(treffenIn("Wir treffen die Entscheidung, die er nie getroffen hat."), []);
  assert.deepEqual(treffenIn("Diese Entscheidung ist die beste Entscheidung, die er getroffen hat."), []);
});

test("a clause that ends in a particle is no gap: the verb may be a separable one", () => {
  assert.deepEqual(treffenIn("Die Entscheidung trifft bald bei uns ein.", "trifft"), []);
  assert.deepEqual(treffenIn("Die Entscheidung trifft bald ein, sagt er.", "trifft"), []);
  assert.equal(treffenIn("Er trifft bei uns nie eine Entscheidung.", "trifft").length, 1);
});

test("fragments, long sentences and text that is no full sentence are no gap", () => {
  assert.deepEqual(treffenIn("Jetzt Entscheidung getroffen."), []);
  assert.deepEqual(treffenIn(`Der Rat hat ${"nach langer Zeit ".repeat(5)}eine Entscheidung getroffen.`), []);
  assert.deepEqual(treffenIn("Der Rat hat gestern eine Entscheidung getroffen"), []);
  assert.deepEqual(treffenIn("hat der Rat gestern eine Entscheidung getroffen."), []);
  assert.deepEqual(treffenIn("„Der Rat hat gestern eine Entscheidung getroffen."), []);
});

test("a verb at the start of a question can be blanked", () => {
  assert.deepEqual(treffenIn("Treffen Sie heute noch eine Entscheidung?", "Treffen").map((gap) => [gap.before, gap.answer]), [["", "Treffen"]]);
});

test("umlauts next to the gap are part of their word", () => {
  assert.deepEqual(treffenIn("Der Rat übertraf gestern jede frühere Entscheidung.", "traf"), []);
});

test("a verb with the perfect in sein is neither asked nor called usual: its noun is a misread subject", () => {
  const sterben: VerbForms = { praesens: "stirbt", praeteritum: "starb", partizip: "gestorben", hilfsverb: "sein" };
  const pair = pagePair("sterben", "Auf der Straße ist die Entscheidung gestorben.", "gestorben");
  const practice = toVerbGapPractice([pair, ...PAGE], [objectPair("sterben"), ...OBJECTS], new Map([...FORMS, ["sterben", sterben]]));
  assert.deepEqual(new Set(practice?.gaps.map((gap) => gap.verb)), new Set(["treffen", "fällen", "prüfen"]));
  assert.ok(!practice?.verbs.some((entry) => entry.verb === "sterben"));
});

test("a lemma the lab mostly misreads is neither asked nor called usual", () => {
  // "Temperatur missen" is "messen": both write "misst".
  const missen: VerbForms = { praesens: "misst", praeteritum: "misste", partizip: "gemisst", hilfsverb: "haben" };
  const pair = pagePair("missen", "Der Arzt misst jeden Morgen die Entscheidung.", "misst");
  const practice = toVerbGapPractice([pair, ...PAGE], [objectPair("missen"), ...OBJECTS], new Map([...FORMS, ["missen", missen]]));
  assert.ok(!practice?.gaps.some((gap) => gap.verb === "missen"));
  assert.ok(!practice?.verbs.some((entry) => entry.verb === "missen"));
});

test("a sentence with an emptied bracket or a broken ich-form is no gap", () => {
  assert.deepEqual(treffenIn("Der Rat () hat gestern eine Entscheidung getroffen."), []);
  assert.deepEqual(treffenIn("Der Rat (…) hat gestern eine Entscheidung getroffen."), []);
  assert.deepEqual(treffenIn("Ich treffen heute noch keine Entscheidung.", "treffen"), []);
  assert.equal(treffenIn("Welche Entscheidung soll ich treffen?", "treffen").length, 1);
});

test("a noun inside a prepositional phrase is no object, so no gap", () => {
  assert.deepEqual(treffenIn("Alle wurden von der schnellen Entscheidung hart getroffen."), []);
  assert.deepEqual(treffenIn("Alle wurden vom Rat und um Entscheidung getroffen."), []);
});

test("um, ohne and statt before a zu-infinitive are no such phrase", () => {
  assert.equal(treffenIn("Er kam, um eine wichtige Entscheidung zu treffen.", "treffen").length, 1);
  assert.equal(treffenIn("Er ging, ohne eine Entscheidung zu treffen.", "treffen").length, 1);
  assert.equal(treffenIn("Für den Rat hat er gestern eine Entscheidung getroffen.").length, 1);
});
