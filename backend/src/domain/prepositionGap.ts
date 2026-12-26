// Decision #139: preposition-gap practice on noun and verb pages. A pair's own
// example sentence with the preposition blanked ("Der Plan stieß ___ Kritik.").
// Pure functions. As in #137 every doubtful sentence is left out.

import type { PrepositionGap, PrepositionGapPractice, VerbForms } from "@collocations/types";
import { MIN_USUAL_PMI } from "./checkEvidence.ts";
import { isDeterminer, looksAttributive, prepositionOf } from "./collocationCheck.ts";
import type { LabVerbPair } from "./collocations.ts";
import { FIXED_CASE } from "./governedPrepositions.ts";
import { isOwnForm } from "./ownForm.ts";
import { endsClauseInParticle, practiceTokens, type Token } from "./practiceSentence.ts";
import { MIN_OBL_SCORE, PREPOSITION_SHARE_OF_BEST, type OblPair } from "./prepositionCheck.ts";
import { inflectedForms } from "./verbGap.ts";
import { phraseOf } from "./verbNounPhrases.ts";
import { isPassiveAgent, type PairExample } from "./voice.ts";

/** Fewer different pairs than this make no round. */
export const MIN_GAP_PAIRS = 3;
/** With one preposition only ("bestehen aus") the second gap would ask nothing. */
export const MIN_GAP_PREPOSITIONS = 2;
/**
 * Below this a phrase is mostly a free adjunct ("im Restaurant geben"), where
 * other prepositions fit as well. Read off the dev pairs in PMI bands (#139).
 */
export const MIN_GAP_PMI = 4.5;

// The prepositions a verb or a set phrase selects. Not seit, ab, bis, während:
// before a time each of them fits.
const ASKED = new Set([
  "an", "auf", "aus", "bei", "durch", "für", "gegen", "in", "mit", "nach", "über", "um", "unter", "von", "vor", "zu",
]);

const REFLEXIVE_PREFIX = "sich ";
const NUMBER = /^(?:\p{N}+|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)$/u;
const ONLY_COMMA = /^,?\s+$/;

// "misst" is "messen", "trügen" is "tragen" and so on (#137); with "lassen" the
// phrase lacks its other verb ("von einem Verein lassen": prüfen lassen).
const NEVER_ASKED = new Set(["missen", "trügen", "wägen", "währen", "getrauen", "gebieten", "lassen"]);

// "zu tun haben mit", "Gebrauch machen von", "angewiesen sein auf": the pair's phrase is not the expression.
const NOT_THE_EXPRESSION = new Set(["tun mit", "machen von", "anweisen auf"]);

const DATIVE_CONTRACTION = /^(?:am|im|beim|vom|zum|zur|unterm|vorm|hinterm)$/i;
const ACCUSATIVE_CONTRACTION = /^(?:ans|ins|aufs|fürs|ums|übers|durchs|unters|vors|hinters)$/i;
const DATIVE_ARTICLE = /^(?:der|dem|(?:ein|kein|mein|dein|sein|ihr|unser|euer|eur)(?:em|er))$/;
const ACCUSATIVE_ARTICLE = /^(?:die|das|(?:ein|kein|mein|dein|sein|ihr|unser|euer|eur)e?)$/;

/** The case the words after a preposition show; null when they do not ("den", an adjective, a bare noun). */
function shownCase(preposition: string, next: string): PrepositionGap["case"] {
  if (DATIVE_CONTRACTION.test(preposition) || DATIVE_ARTICLE.test(next)) return "Dativ";
  if (ACCUSATIVE_CONTRACTION.test(preposition) || ACCUSATIVE_ARTICLE.test(next)) return "Akkusativ";
  return null;
}

const pairKey = (pair: { verb: string; noun: string }) => `${pair.verb}\u0000${pair.noun}`;

/** Whether the sentence writes the verb as one of its own forms, a separable one with its particle. */
function showsVerb(verb: string, surface: string, forms: VerbForms, sentence: string, tokens: Token[]): boolean {
  const written = surface.toLowerCase();
  const isOneOf = (all: string[]) => all.some((form) => form.toLowerCase() === written);
  const [finite, particle] = forms.praesens.split(" ");
  if (!particle) return isOneOf(inflectedForms(verb, forms)) && !endsClauseInParticle(sentence, tokens);

  const base = verb.slice(particle.length);
  const baseForms = inflectedForms(base, { ...forms, praesens: finite, praeteritum: forms.praeteritum.split(" ")[0] })
    .filter((form) => form !== forms.partizip);
  if (isOneOf([verb, forms.partizip, `${particle}zu${base}`, ...baseForms.map((form) => particle + form)])) return true;
  const verbIndex = tokens.findIndex((token) => token.text === surface);
  return isOneOf(baseForms) && tokens.slice(verbIndex + 1).some((token) => token.text === particle);
}

/** The token of the noun's own preposition: only an article, a number and adjectives may stand between them. */
function prepositionBefore(sentence: string, tokens: Token[], nounIndex: number): Token | null {
  for (let index = nounIndex - 1; index >= 0; index--) {
    const token = tokens[index];
    if (!ONLY_COMMA.test(sentence.slice(token.end, tokens[index + 1].start))) return null;
    if (prepositionOf(token.text) !== null) return token;
    const isLowercase = token.text === token.text.toLowerCase();
    if (!isDeterminer(token.text) && !NUMBER.test(token.text) && !(isLowercase && looksAttributive(token.text))) return null;
  }
  return null;
}

function gapOf(pair: LabVerbPair, example: PairExample, forms: VerbForms, alsoUsual: string[]): PrepositionGap | null {
  const { sentence, verbSurface, nounSurface } = example;
  const tokens = practiceTokens(sentence);
  if (tokens === null || !isOwnForm(pair.noun, nounSurface)) return null;
  if (tokens.filter((token) => token.text === nounSurface).length !== 1) return null;
  if (!showsVerb(pair.verb.replace(REFLEXIVE_PREFIX, ""), verbSurface, forms, sentence, tokens)) return null;

  const preposition = prepositionBefore(sentence, tokens, tokens.findIndex((token) => token.text === nounSurface));
  if (preposition === null || prepositionOf(preposition.text) !== pair.prep) return null;
  // At the start of a sentence it is mostly a free adjunct ("Nach der Saison verließ er …").
  if (preposition === tokens[0]) return null;
  // "auf eine Plattform hochgeladen" must not teach "auf der Plattform hochladen".
  const shown = shownCase(preposition.text, tokens[tokens.indexOf(preposition) + 1].text);
  const expected = pair.phraseCase ?? FIXED_CASE[pair.prep] ?? null;
  if (shown && expected && shown !== expected) return null;
  return {
    verb: pair.verb,
    before: sentence.slice(0, preposition.start),
    answer: preposition.text,
    after: sentence.slice(preposition.end),
    nounWord: nounSurface,
    phrase: phraseOf(pair.relation, pair.verb, pair.phraseNoun, pair.noun),
    preposition: pair.prep,
    case: expected,
    alsoUsual,
  };
}

/** What the check calls usual (#76, #123) among the pairs of one verb and noun. */
function usualOf(pairs: OblPair[]): OblPair[] {
  const best = Math.max(...pairs.map((pair) => pair.score));
  return pairs.filter(
    (pair) =>
      pair.score >= MIN_OBL_SCORE && pair.score >= PREPOSITION_SHARE_OF_BEST * best &&
      (pair.pmi === null || pair.pmi >= MIN_USUAL_PMI),
  );
}

/**
 * The practice for one noun or verb, or null when it has too few pairs with a
 * good sentence. `pagePairs` are the pairs its page shows, `oblPairs` every
 * prepositional pair of the same verbs and nouns, `formsByVerb` what verb_forms
 * knows, without "sich " (a verb without a row is mostly a broken lemma).
 */
export function toPrepositionGapPractice(
  word: string,
  pagePairs: LabVerbPair[],
  oblPairs: OblPair[],
  formsByVerb: ReadonlyMap<string, VerbForms>,
): PrepositionGapPractice | null {
  const byPair = new Map<string, OblPair[]>();
  for (const pair of oblPairs) byPair.set(pairKey(pair), [...(byPair.get(pairKey(pair)) ?? []), pair]);
  const gaps = pagePairs.flatMap((pair) => {
    if (pair.relation !== "obl" || !ASKED.has(pair.prep) || isPassiveAgent(pair.prep, pair.verb, pair.examples)) return [];
    const forms = formsByVerb.get(pair.verb.replace(REFLEXIVE_PREFIX, ""));
    const usual = usualOf(byPair.get(pairKey(pair)) ?? []);
    const own = usual.find((other) => other.prep === pair.prep);
    if (NOT_THE_EXPRESSION.has(`${pair.verb} ${pair.prep}`) || NEVER_ASKED.has(pair.verb.replace(REFLEXIVE_PREFIX, ""))) return [];
    if (!forms || !own || own.pmi === null || own.pmi < MIN_GAP_PMI) return [];
    const alsoUsual = usual.filter((other) => other !== own).map((other) => other.prep);
    return pair.examples.map((example) => gapOf(pair, example, forms, alsoUsual)).filter((gap) => gap !== null);
  });
  if (new Set(gaps.map((gap) => gap.phrase)).size < MIN_GAP_PAIRS) return null;
  if (new Set(gaps.map((gap) => gap.preposition)).size < MIN_GAP_PREPOSITIONS) return null;
  return { word, gaps };
}
