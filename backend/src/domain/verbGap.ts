// Decision #137: verb-gap practice on a noun page. A pair's own example
// sentence with the verb blanked ("Der Rat hat eine Entscheidung ___."), and
// the forms that grade a typed answer. Pure functions. A wrong card costs a
// learner more than a missing one, so every doubtful sentence is left out.

import type { GapVerb, VerbForms, VerbGap, VerbGapPractice } from "@collocations/types";
import { MIN_USUAL_PMI } from "./checkEvidence.ts";
import { SEPARABLE_PARTICLES, isDeterminer, isSubjectError, looksAttributive, prepositionOf, type CheckPair } from "./collocationCheck.ts";
import type { LabVerbPair } from "./collocations.ts";
import { isOwnForm } from "./ownForm.ts";
import { phraseOf } from "./verbNounPhrases.ts";
import type { PairExample } from "./voice.ts";

/** Fewer different verbs than this make no round. */
export const MIN_GAP_VERBS = 3;
/** Four words or fewer are mostly headlines and fragments (#119). */
const MIN_SENTENCE_WORDS = 5;
const MAX_SENTENCE_WORDS = 16;

const REFLEXIVE_PREFIX = "sich ";
const WORD = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
const FULL_SENTENCE = /^[\p{Lu}\p{N}„"»].*[.!?]["“«]?$/u;
const CLAUSE_END = /^\s*(?:[.,;:!?)–"“«]|(?:und|oder|aber|sowie)\s|$)/;
// After these a regular du-form needs an extra letter or none ("arbeitest",
// "liest"); no form is better than a misspelled one that counts as right.
const NO_PLAIN_DU_FORM = /[tdsßzx]t$/;

const EMPTY_BRACKET = /\(\P{L}*\)/u;
const BROKEN_ICH = /^ich $/i;

// Verbs that never make a good "object + verb" card, found by reading the
// cards of the whole dev corpus (2026-12-27, #137). Add one when a learner or
// a reviewer finds another.
const NEVER_ASKED = new Set([
  // Another verb's form read as this one: "gehört" (hören), "geboten" (bieten),
  // "gedacht" (gedenken), "getraut" (trauen), "misst" (messen), "trügen" (tragen),
  // "wog" (wiegen), "gewährt" (gewähren).
  "gehören", "gebieten", "denken", "getrauen", "missen", "trügen", "wägen", "währen",
  // No accusative object: a measure ("liegt zwei Punkte vor"), a genitive, or
  // the subject after all ("ein Unfall ist passiert").
  "stehen", "liegen", "hängen", "fehlen", "siegen", "arbeiten", "schlafen", "zögern", "reifen", "bedürfen", "passieren",
  // Only with a word the phrase does not show ("Gäste willkommen heißen").
  "heißen",
]);

const isSeparable = (forms: VerbForms) => forms.praesens.includes(" ");

/**
 * The forms of a verb that are one written word: the four from Wiktionary (#94)
 * and the regular ones they settle. A separable verb gives only its infinitive
 * and participle: "teilt" alone is "teilen", not "mitteilen".
 */
export function inflectedForms(verb: string, forms: VerbForms): string[] {
  if (isSeparable(forms)) return [...new Set([verb, forms.partizip])];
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

interface Token {
  text: string;
  start: number;
  end: number;
}

function tokensIn(sentence: string): Token[] {
  return [...sentence.matchAll(WORD)].map((match) => ({
    text: match[0],
    start: match.index,
    end: match.index + match[0].length,
  }));
}

function hasBalancedQuotes(sentence: string): boolean {
  const count = (pattern: RegExp) => (sentence.match(pattern) ?? []).length;
  return count(/["“”„«»]/g) % 2 === 0 && count(/\(/g) === count(/\)/g);
}

/** "nimmt … an.": the parser may have read a separable verb as its base. */
function endsClauseInParticle(sentence: string, tokens: Token[]): boolean {
  return tokens.some((token) => SEPARABLE_PARTICLES.has(token.text) && CLAUSE_END.test(sentence.slice(token.end)));
}

// "um eine Entscheidung zu treffen": the noun is still the object.
const INFINITIVE_OPENERS = new Set(["um", "ohne", "statt", "anstatt"]);

/** "um Verständnis bitten", "vom schnellen Wandel geprägt": the parser took the noun for the object. */
function isInPrepositionalPhrase(tokens: Token[], nounIndex: number, verbIndex: number): boolean {
  let index = nounIndex - 1;
  while (
    index >= 0 && index !== verbIndex && prepositionOf(tokens[index].text) === null &&
    (isDeterminer(tokens[index].text) || (isLowercase(tokens[index].text) && looksAttributive(tokens[index].text)))
  ) index--;
  if (index < 0 || index === verbIndex) return false;
  const opener = tokens[index].text.toLowerCase();
  if (INFINITIVE_OPENERS.has(opener) && tokens[verbIndex - 1]?.text === "zu") return false;
  return prepositionOf(opener) !== null;
}

const isLowercase = (word: string) => word === word.toLowerCase();

function gapOf(pair: LabVerbPair, example: PairExample, forms: string[]): VerbGap | null {
  const { sentence, verbSurface, nounSurface } = example;
  if (EMPTY_BRACKET.test(sentence)) return null; // the corpus lost a link or a name here
  if (!FULL_SENTENCE.test(sentence) || !hasBalancedQuotes(sentence) || !isOwnForm(pair.noun, nounSurface)) return null;

  const tokens = tokensIn(sentence);
  if (tokens.length < MIN_SENTENCE_WORDS || tokens.length > MAX_SENTENCE_WORDS) return null;
  if (endsClauseInParticle(sentence, tokens)) return null;

  // Any second form of the verb would give the answer away or make the gap ambiguous.
  const known = new Set(forms.map((form) => form.toLowerCase()));
  const verbTokens = tokens.filter((token) => known.has(token.text.toLowerCase()));
  const nounTokens = tokens.filter((token) => token.text === nounSurface);
  if (verbTokens.length !== 1 || verbTokens[0].text !== verbSurface || nounTokens.length !== 1) return null;
  if (isInPrepositionalPhrase(tokens, tokens.indexOf(nounTokens[0]), tokens.indexOf(verbTokens[0]))) return null;

  const [{ start, end }] = verbTokens;
  if (verbSurface === pair.verb && BROKEN_ICH.test(sentence.slice(0, start))) return null; // "Ich übernehmen"
  return {
    verb: pair.verb,
    before: sentence.slice(0, start),
    answer: verbSurface,
    after: sentence.slice(end),
    nounWord: nounSurface,
    phrase: phraseOf(pair.relation, pair.verb, pair.phraseNoun, pair.noun),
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
 * sentence. `pagePairs` are the pairs its page shows, `objectPairs` all its
 * object pairs, `formsByVerb` what verb_forms knows (a verb without a row is
 * mostly a broken lemma, so it is neither asked nor called usual).
 */
export function toVerbGapPractice(
  pagePairs: LabVerbPair[],
  objectPairs: CheckPair[],
  formsByVerb: ReadonlyMap<string, VerbForms>,
): VerbGapPractice | null {
  const verbs: GapVerb[] = [];
  for (const { verb } of objectPairs.filter(isUsual)) {
    const forms = formsByVerb.get(verb);
    if (forms && takesObject(verb, forms)) verbs.push({ verb, forms: inflectedForms(verb, forms) });
  }
  const formsOfUsual = new Map(verbs.map((entry) => [entry.verb, entry.forms]));

  const gaps = pagePairs.flatMap((pair) => {
    const forms = formsOfUsual.get(pair.verb);
    if (pair.relation !== "obj" || !forms || isSeparable(formsByVerb.get(pair.verb)!)) return [];
    return pair.examples.map((example) => gapOf(pair, example, forms)).filter((gap) => gap !== null);
  });
  if (new Set(gaps.map((gap) => gap.verb)).size < MIN_GAP_VERBS) return null;
  return { noun: pagePairs[0].noun, gaps, verbs };
}
