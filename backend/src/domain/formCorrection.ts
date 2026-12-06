// Decision #124: a usual pair typed in the wrong case ("auf der Antwort
// warten") was answered "✓ Üblich" with the right form shown silently. From
// the case the pair's phrase shows (#108), the noun's gender (#69) and its
// declension (#121), this names the corrected words. It keeps the learner's
// kind of article ("der" -> "die", never "eine") and contractions ("zur" ->
// "zum"). Where it cannot be sure, it says nothing (#109): no case, an
// unknown noun form, or an adjective between article and noun, whose ending
// it would also have to fix. After a two-way preposition ("an", "in", ...)
// a form right in either case passes - "an die Wand hängen" and "auf der
// Straße gehen" are right, with another meaning than the pair's (spot check)
// - unless the verb governs the preposition in one case (`governed`:
// "warten auf", "teilnehmen an").

import type { CaseForms, CheckFormCorrection, NounDeclension } from "@collocations/types";
import { prepositionOf } from "./collocationCheck.ts";

export type RequiredCase = "Akkusativ" | "Dativ";
export type Gender = "der" | "die" | "das";
type NounNumber = "singular" | "plural";

export interface NounGrammar {
  gender: Gender;
  declension: NounDeclension;
}

/** The typed words from the preposition or article to the noun, and the same words in the required case. */
export type FormCorrection = CheckFormCorrection;

const DEFINITE: Record<RequiredCase, Record<Gender | "plural", string>> = {
  Akkusativ: { der: "den", die: "die", das: "das", plural: "die" },
  Dativ: { der: "dem", die: "der", das: "dem", plural: "den" },
};
// The endings of "ein", "kein" and the possessives.
const EIN_ENDING: Record<RequiredCase, Record<Gender | "plural", string>> = {
  Akkusativ: { der: "en", die: "e", das: "", plural: "e" },
  Dativ: { der: "em", die: "er", das: "em", plural: "en" },
};

const DEFINITE_FORMS = new Set(["der", "die", "das", "den", "dem", "des"]);
const EIN_TYPE = /^(ein|kein|mein|dein|sein|ihr|unser|euer|eur)(e|en|em|er|es)?$/;

// A contraction is a preposition with a definite article.
const CONTRACTED: Record<string, [string, string]> = {
  am: ["an", "dem"], ans: ["an", "das"], im: ["in", "dem"], ins: ["in", "das"], beim: ["bei", "dem"],
  vom: ["von", "dem"], zum: ["zu", "dem"], zur: ["zu", "der"], aufs: ["auf", "das"], fürs: ["für", "das"],
  ums: ["um", "das"], übers: ["über", "das"], durchs: ["durch", "das"], unters: ["unter", "das"],
  unterm: ["unter", "dem"], vors: ["vor", "das"], vorm: ["vor", "dem"], hinters: ["hinter", "das"],
  hinterm: ["hinter", "dem"],
};
const CONTRACTION_OF = new Map(Object.entries(CONTRACTED).map(([c, [p, a]]) => [`${p} ${a}`, c]));

// A verb governs a two-way preposition when one case has this share of at
// least this many of its uses in the corpus (spot check 2026-12-03: "warten
// auf" 0.93, "setzen auf" 0.93; "hängen an" 0.83, "gehen auf" 0.82).
export const GOVERNED_MIN_SHARE = 0.9;
export const GOVERNED_MIN_USES = 50;

const TWO_WAY = new Set(["an", "auf", "hinter", "in", "neben", "über", "unter", "vor", "zwischen"]);
/** Whether a preposition takes the accusative or the dative by meaning. */
export function isTwoWay(preposition: string): boolean {
  return TWO_WAY.has(preposition);
}

const OTHER_CASE: Record<RequiredCase, RequiredCase> = { Akkusativ: "Dativ", Dativ: "Akkusativ" };

type Article = { kind: "definite" } | { kind: "ein"; stem: string };

function articleOf(token: string): Article | null {
  const t = token.toLowerCase();
  if (DEFINITE_FORMS.has(t)) return { kind: "definite" };
  const m = EIN_TYPE.exec(t);
  return m ? { kind: "ein", stem: m[1] === "eur" ? "euer" : m[1] } : null;
}

/** The article in the required case, or null ("ein" has no plural). */
function inflect(article: Article, required: RequiredCase, slot: Gender | "plural"): string | null {
  if (article.kind === "definite") return DEFINITE[required][slot];
  if (article.stem === "ein" && slot === "plural") return null;
  const ending = EIN_ENDING[required][slot];
  // "euer" drops its e before an ending: "eure", "eurem".
  return article.stem === "euer" && ending !== "" ? `eur${ending}` : article.stem + ending;
}

const caseKey = (required: RequiredCase): keyof CaseForms => (required === "Akkusativ" ? "akkusativ" : "dativ");
const sameCapital = (typed: string, word: string) =>
  typed[0] === typed[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word;

/**
 * The correction for the noun phrase ending at `nounIndex`, or null when it
 * is right or cannot be judged.
 */
export function correctForm(
  tokens: string[],
  nounIndex: number,
  required: RequiredCase,
  grammar: NounGrammar,
  governed = false,
): FormCorrection | null {
  const correction = correctIn(tokens, nounIndex, required, grammar);
  if (correction === null || governed) return correction;
  const preposition = prepositionOf(correction.typed.split(" ")[0]);
  if (preposition !== null && TWO_WAY.has(preposition) && correctIn(tokens, nounIndex, OTHER_CASE[required], grammar) === null) {
    return null;
  }
  return correction;
}

function correctIn(
  tokens: string[],
  nounIndex: number,
  required: RequiredCase,
  grammar: NounGrammar,
): FormCorrection | null {
  if (nounIndex < 0) return null;
  const noun = tokens[nounIndex];
  const before = tokens[nounIndex - 1];
  const contraction = before === undefined ? undefined : CONTRACTED[before.toLowerCase()];
  const article = before === undefined || contraction ? null : articleOf(before);

  let start = nounIndex;
  if (contraction) start = nounIndex - 1;
  else if (article) start = prepositionOf(tokens[nounIndex - 2] ?? "") !== null ? nounIndex - 2 : nounIndex - 1;
  else if (before !== undefined && prepositionOf(before) !== null) start = nounIndex - 1;
  else if (nounIndex >= 2 && (articleOf(tokens[nounIndex - 2]) || prepositionOf(tokens[nounIndex - 2]) !== null)) {
    return null; // an adjective between article and noun
  }

  const typedArticle: Article | null = contraction ? { kind: "definite" } : article;
  const { singular, plural } = grammar.declension;
  const lower = noun.toLowerCase();
  const numbers = ([["singular", singular], ["plural", plural]] as const).filter(
    ([, cells]) => cells !== null && Object.values(cells).some((f) => f.toLowerCase() === lower),
  );
  if (numbers.length === 0) return null;

  const fixes: { number: NounNumber; article: string | null; noun: string }[] = [];
  for (const [number, cells] of numbers) {
    const slot = number === "plural" ? "plural" : grammar.gender;
    const wanted = typedArticle === null ? null : inflect(typedArticle, required, slot);
    if (typedArticle !== null && wanted === null) continue;
    const typedArticleText = contraction ? contraction[1] : article ? before!.toLowerCase() : null;
    const nounForm = cells![caseKey(required)];
    if (wanted === typedArticleText && nounForm.toLowerCase() === lower) return null; // already right
    fixes.push({ number, article: wanted, noun: nounForm });
  }
  // Prefer the number whose noun form is already right: only the article changes.
  const fix = fixes.find((f) => f.noun.toLowerCase() === lower) ?? fixes[0];
  if (fix === undefined) return null;

  const corrected = tokens.slice(start, nounIndex + 1);
  corrected[corrected.length - 1] = fix.noun;
  if (contraction) {
    const contracted = CONTRACTION_OF.get(`${contraction[0]} ${fix.article}`);
    if (contracted === undefined) return null; // "zu" + "den": no contraction to offer
    corrected[0] = sameCapital(before!, contracted);
  } else if (article) {
    corrected[corrected.length - 2] = sameCapital(before!, fix.article!);
  }
  return { typed: tokens.slice(start, nounIndex + 1).join(" "), corrected: corrected.join(" "), case: required };
}
