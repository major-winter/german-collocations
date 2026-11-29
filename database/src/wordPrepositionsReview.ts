import { isPossibleCase, MAX_LINES } from './wordPrepositions.ts';
import type { Candidate, WordClass } from './wordPrepositions.ts';

// The review file of decision #106, database/reviews/word_prepositions.tsv:
// the rule in wordPrepositions.ts proposes, a verdict here decides. Columns,
// tab-separated, no header, an empty case when the corpus does not settle it:
//
//   verdict  word_class  head  prep  case  count
//
// "?" is unreviewed; loading refuses a file that still has one.

export type Verdict = 'keep' | 'drop' | '?';

export interface ReviewLine extends Candidate {
  verdict: Verdict;
}

export interface WordPrepositionRow {
  wordClass: WordClass;
  head: string;
  rank: number;
  preposition: string;
  case: Candidate['case'];
}

// Above this share of vanished lines an export is treated as broken.
const MAX_REMOVED_SHARE = 0.2;

const keyOf = (line: Candidate) => `${line.wordClass}\t${line.head}\t${line.preposition}`;

function parseLine(line: string): ReviewLine | null {
  const fields = line.split('\t');
  if (fields.length !== 6) return null;
  const [verdict, wordClass, head, preposition, kase, count] = fields;
  if (verdict !== 'keep' && verdict !== 'drop' && verdict !== '?') return null;
  if (wordClass !== 'noun' && wordClass !== 'adjective') return null;
  if (!head || !preposition || !/^[0-9]+$/.test(count)) return null;
  if (kase !== '' && kase !== 'Akkusativ' && kase !== 'Dativ') return null;
  // The file is edited by hand, and a wrong case is what it must never teach.
  if (!isPossibleCase(preposition, kase === '' ? null : kase)) return null;
  return { verdict, wordClass, head, preposition, case: kase === '' ? null : kase, count: Number(count) };
}

/** Throws on the first broken or repeated line: the file is edited by hand, so a typo must not be skipped. */
export function parseReview(text: string): ReviewLine[] {
  const lines: ReviewLine[] = [];
  const seen = new Set<string>();
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    const line = parseLine(raw);
    if (line === null) throw new Error(`review line ${index + 1} is malformed: ${JSON.stringify(raw)}`);
    if (seen.has(keyOf(line))) throw new Error(`review line ${index + 1} repeats an earlier one: ${JSON.stringify(raw)}`);
    seen.add(keyOf(line));
    lines.push(line);
  }
  return lines;
}

/** Throws when an export would throw away verdicts: a truncated counts file or a half-loaded database. */
export function assertFewRemoved(oldCount: number, removedCount: number, foundCount: number): void {
  if (foundCount === 0) throw new Error('no candidates found - the review file is left alone');
  if (removedCount > oldCount * MAX_REMOVED_SHARE) {
    throw new Error(`${removedCount} of ${oldCount} reviewed lines would be removed - the review file is left alone`);
  }
}

export function formatReview(lines: ReviewLine[]): string {
  return lines
    .map((l) => `${[l.verdict, l.wordClass, l.head, l.preposition, l.case ?? '', l.count].join('\t')}\n`)
    .join('');
}

/** The found candidates, each with its earlier verdict unless its case changed. */
export function mergeReview(
  old: ReviewLine[],
  found: Candidate[],
): { lines: ReviewLine[]; added: ReviewLine[]; recased: ReviewLine[]; removed: ReviewLine[] } {
  const before = new Map(old.map((line) => [keyOf(line), line]));
  const added: ReviewLine[] = [];
  const recased: ReviewLine[] = [];
  const lines = found.map((candidate): ReviewLine => {
    const earlier = before.get(keyOf(candidate));
    before.delete(keyOf(candidate));
    if (earlier && earlier.case === candidate.case) return { ...candidate, verdict: earlier.verdict };
    const line: ReviewLine = { ...candidate, verdict: '?' };
    (earlier ? recased : added).push(line);
    return line;
  });
  return { lines, added, recased, removed: [...before.values()] };
}

/** The kept lines as table rows; throws unless every line is reviewed and some are kept. */
export function loadableRows(lines: ReviewLine[]): WordPrepositionRow[] {
  const unreviewed = lines.filter((line) => line.verdict === '?').length;
  if (unreviewed > 0) throw new Error(`${unreviewed} unreviewed lines - refusing to load`);
  const kept = lines.filter((line) => line.verdict === 'keep').sort((a, b) => b.count - a.count);
  if (kept.length === 0) throw new Error('no kept lines - refusing to replace the live prepositions');

  const ranks = new Map<string, number>();
  return kept.map(({ wordClass, head, preposition, case: kase }) => {
    const key = `${wordClass}\t${head}`;
    const rank = (ranks.get(key) ?? 0) + 1;
    if (rank > MAX_LINES) throw new Error(`more than ${MAX_LINES} kept lines for ${wordClass} ${head}`);
    ranks.set(key, rank);
    return { wordClass, head, rank, preposition, case: kase };
  });
}
