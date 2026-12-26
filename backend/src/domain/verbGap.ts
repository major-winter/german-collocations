// Decision #137: verb-gap practice on a noun page. A pair's own example
// sentence with the verb blanked ("Der Rat hat eine Entscheidung ___."), and
// the forms that grade a typed answer. Pure functions. A wrong card costs a
// learner more than a missing one, so every doubtful sentence is left out.

import type { GapVerb, VerbForms, VerbGap, VerbGapPractice } from "@collocations/types";
import { MIN_USUAL_PMI } from "./checkEvidence.ts";
import { isDeterminer, isSubjectError, looksAttributive, prepositionOf, type CheckPair } from "./collocationCheck.ts";
import type { LabVerbPair } from "./collocations.ts";
import { isOwnForm } from "./ownForm.ts";
import { phraseOf } from "./verbNounPhrases.ts";
import { endsClauseInParticle, practiceTokens, type Token } from "./practiceSentence.ts";
import type { PairExample } from "./voice.ts";

/** Fewer different verbs than this make no round. */
export const MIN_GAP_VERBS = 3;

const REFLEXIVE_PREFIX = "sich ";
// After these a regular du-form needs an extra letter or none ("arbeitest",
// "liest"); no form is better than a misspelled one that counts as right.
const NO_PLAIN_DU_FORM = /[tdsßzx]t$/;

const BROKEN_ICH = /^ich $/i;

// Verbs that never make a good "object + verb" card, found by reading the
// cards of the whole dev corpus (2026-12-27, #137, #140). Add one when a learner or
// a reviewer finds another.
const NEVER_ASKED = new Set([
  // Another verb's form read as this one: "gehört" (hören), "geboten" (bieten),
  // "gedacht" (gedenken), "getraut" (trauen), "misst" (messen), "trügen" (tragen),
  // "wog" (wiegen), "gewährt" (gewähren).
  "gehören", "gebieten", "denken", "getrauen", "missen", "trügen", "wägen", "währen",
  // No accusative object: a measure ("liegt zwei Punkte vor"), a genitive, or
  // the subject after all ("ein Unfall ist passiert").
  "stehen", "liegen", "hängen", "fehlen", "siegen", "arbeiten", "schlafen", "zögern", "reifen", "bedürfen", "passieren",
  "teilnehmen", "zurückliegen", "andauern", "zusammenleben", "auflaufen", "mitreden", "wohnen", "sitzen", "kämpfen",
  "verkehren", "tauchen", "müssen", "anbraten", "entheben", "promovieren",
  // Only with a word the phrase does not show ("Gäste willkommen heißen").
  "heißen", "unterziehen",
  // verb_forms has the separable twin ("gibt um"), the corpus means the other one ("umgibt").
  "umgeben", "überbauen", "überziehen", "durchbrechen", "durchziehen",
]);

/** A separable verb's parts (#140): "mitteilen" is "mit", with "teilt" split off and "mitteilt" as one word. */
export interface SeparableForms {
  particle: string;
  /** Forms that need the particle elsewhere: "teilt", "teilte". */
  split: string[];
  /** Forms that are the whole verb: "mitteilen", "mitgeteilt", "mitzuteilen", "mitteilt". */
  oneWord: string[];
}

/** null when the verb is not separable. */
export function separableForms(verb: string, forms: VerbForms): SeparableForms | null {
  const [finite, particle] = forms.praesens.split(" ");
  if (!particle) return null;
  const base = verb.slice(particle.length);
  const split = inflectedForms(base, { ...forms, praesens: finite, praeteritum: forms.praeteritum.split(" ")[0] })
    .filter((form) => form !== forms.partizip);
  const joined = split.map((form) => particle + form);
  return { particle, split, oneWord: [...new Set([verb, forms.partizip, `${particle}zu${base}`, ...joined])] };
}

/**
 * The forms of a verb: the four from Wiktionary (#94) and the regular ones they
 * settle. "teilt" alone is "teilen", so a separable verb has "mitteilt" and "teilt mit".
 */
export function inflectedForms(verb: string, forms: VerbForms): string[] {
  const separable = separableForms(verb, forms);
  if (separable) return [...separable.oneWord, forms.praesens, forms.praeteritum];
  const { praesens, praeteritum, partizip } = forms;
  const stem = verb.replace(/e?n$/, "");
  const all = [verb, praesens, praeteritum, partizip, `${stem}e`];
  if (/eln$/.test(verb)) all.push(verb.replace(/eln$/, "le"));
  all.push(/[td]$/.test(stem) ? `${stem}et` : `${stem}t`);
  if (praesens.endsWith("t") && !NO_PLAIN_DU_FORM.test(praesens) && !/[td]$/.test(stem)) {
    all.push(`${praesens.slice(0, -1)}st`);
  }
  all.push(praeteritum.endsWith("e") ? `${praeteritum}n` : `${praeteritum}en`);
  return [...new Set(all)];
}

// "um eine Entscheidung zu treffen": the noun is still the object.
const INFINITIVE_OPENERS = new Set(["um", "ohne", "statt", "anstatt"]);

// "Die Karten waren vergriffen", "Vorsicht ist angebracht": a state, whose noun is
// the subject. With "worden" it is a passive, with "haben" or "werden" a verb form
// that has the noun as its object after all.
const SEIN_FORM = /^(?:ist|sind|war|waren|sei|seien|wäre|wären)$/i;
const OTHER_AUXILIARY = /^(?:worden|w[eiu]rd(?:e|en|est|et)?|würden?|ha(?:be|ben|t|tte|tten)|hätten?)$/i;
const CLAUSE_BREAK = /[,;:–]/;

/** Whether the participle at `verbIndex` stands with "sein" alone in its clause (#140). */
function describesState(sentence: string, tokens: Token[], verbIndex: number): boolean {
  const breaksAfter = (index: number) => CLAUSE_BREAK.test(sentence.slice(tokens[index].end, tokens[index + 1].start));
  let first = verbIndex;
  while (first > 0 && !breaksAfter(first - 1)) first--;
  let last = verbIndex;
  while (last < tokens.length - 1 && !breaksAfter(last)) last++;
  const clause = tokens.slice(first, last + 1).map((token) => token.text);
  // "sein" is the verb only at the end; before a noun it is the possessive ("verkauft sein Haus").
  const hasSein = clause.at(-1) === "sein" || clause.some((word) => SEIN_FORM.test(word));
  return hasSein && !clause.some((word) => OTHER_AUXILIARY.test(word));
}

/** "um Verständnis bitten", "vom schnellen Wandel geprägt": the parser took the noun for the object. */
function isInPrepositionalPhrase(tokens: Token[], nounIndex: number, verbIndex: number, isZuInfinitive: boolean): boolean {
  let index = nounIndex - 1;
  while (
    index >= 0 && index !== verbIndex && prepositionOf(tokens[index].text) === null &&
    (isDeterminer(tokens[index].text) || (isLowercase(tokens[index].text) && looksAttributive(tokens[index].text)))
  ) index--;
  if (index < 0 || index === verbIndex) return false;
  const opener = tokens[index].text.toLowerCase();
  if (INFINITIVE_OPENERS.has(opener) && isZuInfinitive) return false;
  return prepositionOf(opener) !== null;
}

const isLowercase = (word: string) => word === word.toLowerCase();

function gapOf(pair: LabVerbPair, example: PairExample, labelled: VerbForms): VerbGap | null {
  const { sentence, verbSurface, nounSurface } = example;
  const tokens = practiceTokens(sentence);
  if (tokens === null || !isOwnForm(pair.noun, nounSurface)) return null;
  if (endsClauseInParticle(sentence, tokens)) return null;

  // Any second form of the verb would give the answer away or make the gap ambiguous.
  // A separable verb is asked only as one word: "teilt … mit" would need two gaps (#140).
  const separable = separableForms(pair.verb, labelled);
  const forms = separable?.oneWord ?? inflectedForms(pair.verb, labelled);
  const known = new Set(forms.map((form) => form.toLowerCase()));
  const verbTokens = tokens.filter((token) => known.has(token.text.toLowerCase()));
  const nounTokens = tokens.filter((token) => token.text === nounSurface);
  if (verbTokens.length !== 1 || verbTokens[0].text !== verbSurface || nounTokens.length !== 1) return null;
  const verbIndex = tokens.indexOf(verbTokens[0]);
  const isZuInfinitive = separable
    ? verbSurface === `${separable.particle}zu${pair.verb.slice(separable.particle.length)}`
    : tokens[verbIndex - 1]?.text === "zu";
  if (isInPrepositionalPhrase(tokens, tokens.indexOf(nounTokens[0]), verbIndex, isZuInfinitive)) return null;
  if (verbSurface.toLowerCase() === labelled.partizip.toLowerCase() && describesState(sentence, tokens, verbIndex)) return null;

  const [{ start, end }] = verbTokens;
  if (verbSurface === pair.verb && BROKEN_ICH.test(sentence.slice(0, start))) return null; // "Ich übernehmen"
  return {
    verb: pair.verb,
    before: sentence.slice(0, start),
    answer: verbSurface,
    after: sentence.slice(end),
    nounWord: nounSurface,
    phrase: phraseOf(pair.relation, pair.verb, pair.phraseNoun, pair.noun),
    particle: separable?.particle ?? null,
  };
}

/**
 * A verb that takes the noun as its object at all. One with the perfect in
 * "sein" does not: "Motorradfahrer versterben" is a misread subject. That
 * costs a few real ones ("einen Weg gehen").
 */
function takesObject(verb: string, forms: VerbForms): boolean {
  return !verb.startsWith(REFLEXIVE_PREFIX) && forms.hilfsverb !== "sein" && !NEVER_ASKED.has(verb);
}

/** What the check calls usual (#70, #123): not a misread subject, and above chance. */
function isUsual(pair: CheckPair): boolean {
  return !isSubjectError(pair) && (pair.pmi === null || pair.pmi >= MIN_USUAL_PMI);
}

/**
 * The practice for one noun, or null when it has too few verbs with a good
 * sentence. `pairs` are its best pairs with their sentences, `objectPairs` all
 * its object pairs, `formsByVerb` what verb_forms knows (a verb without a row is
 * mostly a broken lemma, so it is neither asked nor called usual).
 */
export function toVerbGapPractice(
  pairs: LabVerbPair[],
  objectPairs: CheckPair[],
  formsByVerb: ReadonlyMap<string, VerbForms>,
): VerbGapPractice | null {
  const verbs: GapVerb[] = [];
  for (const { verb } of objectPairs.filter(isUsual)) {
    const forms = formsByVerb.get(verb);
    if (forms && takesObject(verb, forms)) verbs.push({ verb, forms: inflectedForms(verb, forms) });
  }
  const usual = new Set(verbs.map((entry) => entry.verb));

  const gaps = pairs.flatMap((pair) => {
    const forms = formsByVerb.get(pair.verb);
    if (pair.relation !== "obj" || !forms || !usual.has(pair.verb)) return [];
    return pair.examples.map((example) => gapOf(pair, example, forms)).filter((gap) => gap !== null);
  });
  if (new Set(gaps.map((gap) => gap.verb)).size < MIN_GAP_VERBS) return null;
  return { noun: pairs[0].noun, gaps, verbs };
}
