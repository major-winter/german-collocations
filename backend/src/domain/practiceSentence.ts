// Which corpus sentences can carry a gap, for every kind of practice (#137, #139).

import { SEPARABLE_PARTICLES } from "./collocationCheck.ts";

/** Four words or fewer are mostly headlines and fragments (#119). */
const MIN_SENTENCE_WORDS = 5;
const MAX_SENTENCE_WORDS = 16;

const WORD = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
const FULL_SENTENCE = /^[\p{Lu}\p{N}„"»].*[.!?]["“«]?$/u;
const CLAUSE_END = /^\s*(?:[.,;:!?)–"“«]|(?:und|oder|aber|sowie)\s|$)/;
const EMPTY_BRACKET = /\(\P{L}*\)/u;

export interface Token {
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
export function endsClauseInParticle(sentence: string, tokens: Token[]): boolean {
  return tokens.some((token) => SEPARABLE_PARTICLES.has(token.text) && CLAUSE_END.test(sentence.slice(token.end)));
}

/** The sentence's words, or null when it is broken, a fragment or too long. */
export function practiceTokens(sentence: string): Token[] | null {
  if (EMPTY_BRACKET.test(sentence)) return null; // the corpus lost a link or a name here
  if (!FULL_SENTENCE.test(sentence) || !hasBalancedQuotes(sentence)) return null;
  const tokens = tokensIn(sentence);
  return tokens.length < MIN_SENTENCE_WORDS || tokens.length > MAX_SENTENCE_WORDS ? null : tokens;
}
