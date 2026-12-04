import type { CollocationExample } from "@collocations/types";

// Decision #119: the order of a partner's up to three example sentences. The
// shorter one is easier to read, but four words or fewer are mostly headlines
// and fragments ("Na junger Mann!"), so they come last. The last keys make the
// order the same on every request, whatever order the rows arrive in.

const MAX_FRAGMENT_WORDS = 4;

function isFragment(sentence: string): boolean {
  return sentence.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length <= MAX_FRAGMENT_WORDS;
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function inReadingOrder(examples: readonly CollocationExample[]): CollocationExample[] {
  return [...examples].sort(
    (a, b) =>
      Number(isFragment(a.sentence)) - Number(isFragment(b.sentence)) ||
      a.sentence.length - b.sentence.length ||
      compareText(a.sentence, b.sentence) ||
      compareText(a.searchWord, b.searchWord) ||
      compareText(a.collocateWord, b.collocateWord),
  );
}
