// The candidate rule for the prepositions of nouns and adjectives ("Angst
// vor", "stolz auf"; decision #106). Offline only: the candidates go to the
// review file, and only lines kept there are loaded (wordPrepositionsReview.ts).
// The counts come from collocation-lab's `colloc export-government`.

export type WordClass = 'noun' | 'adjective';

/** One line of head_prepositions.tsv; what the numbers mean is in the lab's government.py. */
export interface HeadPrepositionRow {
  wordClass: WordClass;
  head: string;
  preposition: string;
  count: number;
  acc: number;
  dat: number;
  headUses: number;
  headPps: number;
  prepPps: number;
  classPps: number;
}

export interface LemmaInfo {
  pos: string;
  frequency: number;
}

export interface Candidate {
  wordClass: WordClass;
  head: string;
  preposition: string;
  case: 'Akkusativ' | 'Dativ' | null;
  count: number;
}

export const MIN_HEAD_FREQ = 20;
const MIN_COUNT = 20;
export const MAX_LINES = 2;

// Shares in percent, so every comparison is on whole numbers. Use = part of
// all uses of the head, share = part of its phrases, lift = share over the
// preposition's rate in the word class.
interface Thresholds { usePercent: number; sharePercent: number; lift: number }
const FIRST_LINE: Thresholds = { usePercent: 5, sharePercent: 15, lift: 3 };
// Only next to exactly one first line: Frage (zu) nach, Freude (an) über.
const SECOND_LINE: Thresholds = { usePercent: 3, sharePercent: 10, lift: 5 };

const MIN_CASES = 3;
const MIN_CASE_PERCENT = 80;

// The preposition sets of #99, copied from
// backend/src/domain/governedPrepositions.ts: the packages share no code.
// A preposition outside both (per, the genitive ones) is never a candidate.
const FIXED_CASE: Record<string, 'Akkusativ' | 'Dativ'> = {
  für: 'Akkusativ', um: 'Akkusativ', durch: 'Akkusativ', gegen: 'Akkusativ', ohne: 'Akkusativ',
  aus: 'Dativ', bei: 'Dativ', mit: 'Dativ', nach: 'Dativ', seit: 'Dativ', von: 'Dativ',
  zu: 'Dativ', außer: 'Dativ', gegenüber: 'Dativ',
};
const TWO_WAY = new Set(['an', 'auf', 'in', 'über', 'unter', 'vor', 'hinter', 'neben', 'zwischen']);

const NEVER = new Set(['seit', 'ohne', 'bei', 'durch', 'neben', 'außer']);
// "von" mostly stands for a genitive, "aus" for an origin (Athlet aus).
const NEVER_FOR_NOUNS = new Set(['von', 'aus']);
// "für" after these is part of a name (Landesamt für ...).
const INSTITUTION = /(amt|ministerium|institut|zentrum|schule|archiv|museum|behörde|verband|stiftung)$/i;

const LETTERS = /^\p{L}+$/u;

export function parseHeadPrepositionLine(line: string): HeadPrepositionRow | null {
  const fields = line.split('\t');
  if (fields.length !== 10) return null;
  const [wordClass, head, preposition, ...numbers] = fields;
  if (wordClass !== 'noun' && wordClass !== 'adjective') return null;
  if (!head || !preposition || !numbers.every((n) => /^[0-9]+$/.test(n))) return null;
  const [count, acc, dat, headUses, headPps, prepPps, classPps] = numbers.map(Number);
  return { wordClass, head, preposition, count, acc, dat, headUses, headPps, prepPps, classPps };
}

/** Whether a line may say this: a one-case preposition has its case, a two-way one any or none. */
export function isPossibleCase(preposition: string, kase: Candidate['case']): boolean {
  return TWO_WAY.has(preposition) || (preposition in FIXED_CASE && FIXED_CASE[preposition] === kase);
}

function caseOf(row: HeadPrepositionRow): Candidate['case'] {
  const fixed = FIXED_CASE[row.preposition];
  if (fixed) return fixed;
  const cases = row.acc + row.dat;
  if (cases < MIN_CASES) return null;
  if (row.acc * 100 >= MIN_CASE_PERCENT * cases) return 'Akkusativ';
  if (row.dat * 100 >= MIN_CASE_PERCENT * cases) return 'Dativ';
  return null;
}

function isHead({ wordClass, head }: HeadPrepositionRow, lemmas: Map<string, LemmaInfo>): boolean {
  const lemma = lemmas.get(head);
  if (!lemma || lemma.frequency < MIN_HEAD_FREQ) return false;
  // spaCy files many adjectives under ADV (stolz, wichtig; #79).
  return wordClass === 'noun' ? lemma.pos === 'NOUN' : ['ADJ', 'ADV'].includes(lemma.pos) && LETTERS.test(head);
}

function isAllowed({ wordClass, head, preposition }: HeadPrepositionRow, kase: Candidate['case']): boolean {
  if (!(preposition in FIXED_CASE) && !TWO_WAY.has(preposition)) return false;
  if (NEVER.has(preposition)) return false;
  if (preposition === 'in' && kase !== 'Akkusativ') return false; // "Haus in" is a place, "Einblick in" is not
  if (wordClass === 'adjective') return true;
  return !NEVER_FOR_NOUNS.has(preposition) && !(preposition === 'für' && INSTITUTION.test(head));
}

function reaches(row: HeadPrepositionRow, { usePercent, sharePercent, lift }: Thresholds): boolean {
  return (
    row.count >= MIN_COUNT &&
    row.count * 100 >= usePercent * row.headUses &&
    row.count * 100 >= sharePercent * row.headPps &&
    // lift = (count / headPps) / (prepPps / classPps), cross-multiplied as in #99.
    row.count * row.classPps >= lift * row.headPps * row.prepPps
  );
}

/** At most two candidate prepositions per head, the more frequent first. */
export function candidates(rows: HeadPrepositionRow[], lemmas: Map<string, LemmaInfo>): Candidate[] {
  const byHead = new Map<string, { row: HeadPrepositionRow; case: Candidate['case'] }[]>();
  for (const row of rows) {
    const kase = caseOf(row);
    if (!isHead(row, lemmas) || !isAllowed(row, kase)) continue;
    const key = `${row.wordClass}\t${row.head}`;
    byHead.set(key, [...(byHead.get(key) ?? []), { row, case: kase }]);
  }

  const kept: Candidate[] = [];
  for (const options of byHead.values()) {
    options.sort((a, b) => b.row.count - a.row.count || a.row.preposition.localeCompare(b.row.preposition, 'de'));
    const firsts = options.filter(({ row }) => reaches(row, FIRST_LINE));
    const seconds =
      firsts.length === 1
        ? options.filter((option) => option !== firsts[0] && reaches(option.row, SECOND_LINE)).slice(0, 1)
        : [];
    const lines = options.filter((option) => firsts.includes(option) || seconds.includes(option));
    for (const { row, case: kase } of lines.slice(0, MAX_LINES)) {
      kept.push({ wordClass: row.wordClass, head: row.head, preposition: row.preposition, case: kase, count: row.count });
    }
  }
  return kept.sort(
    (a, b) =>
      a.wordClass.localeCompare(b.wordClass) || a.head.localeCompare(b.head, 'de') ||
      (a.head < b.head ? -1 : a.head > b.head ? 1 : 0) || b.count - a.count,
  );
}
