// Parsing for the three files `colloc export` (collocation-lab) writes -
// decisions #60 and #69, docs/decisions.md. All are tab-separated, no header:
//
//   lab_verb_pairs.tsv          relation verb prep noun phrase_noun score pair_freq [pmi noun_share [phrase_case]]
//   lab_verb_pair_examples.tsv  relation verb prep noun rank sentence verb_surface noun_surface
//   lab_noun_genders.tsv        noun article
//
// pmi and noun_share (decision #102) are optional: an export from before
// the lab wrote them has 7 columns and loads as NULL (the lookup then shows
// the pair); 9 columns carry both. A 10th column (decision #108) is the case of
// the phrase, "Akkusativ", "Dativ" or empty for none; an older export loads NULL.
// Any other count is malformed.
// prep is empty unless relation is 'obl'; a 'dat' phrase_noun is the written
// dative ("der Frage", #107). A malformed line parses to
// null; load-lab-verb-pairs.ts counts those and refuses the whole load
// when there are too many (assertLoadable), rather than half-replacing
// the live pairs with a truncated or garbled export.
//
// lab_verb_pairs.manifest, written last by the export, holds all three
// files' line counts ("pairs\t<n>\nexamples\t<n>\ngenders\t<n>\n"). A file cut short at a
// line boundary (an interrupted copy) has no malformed lines, so only
// the manifest catches it (assertMatchesManifest).

export const RELATIONS = ['obj', 'dat', 'obl', 'nsubj'] as const;
export type Relation = (typeof RELATIONS)[number];

export interface LabVerbPairRow {
  relation: Relation;
  verb: string;
  prep: string;
  noun: string;
  phraseNoun: string;
  score: number;
  pairFreq: number;
  /** log2 of pair_freq over its chance level; null in an export without it. */
  pmi: number | null;
  /** pair_freq / the noun's uses in that relation; null in an export without it. */
  nounShare: number | null;
  /** The case the phrase's written forms show (#108); null when not settled or in an older export. */
  phraseCase: PhraseCase | null;
}

export const PHRASE_CASES = ['Akkusativ', 'Dativ'] as const;
export type PhraseCase = (typeof PHRASE_CASES)[number];

export interface LabVerbPairExampleRow {
  relation: Relation;
  verb: string;
  prep: string;
  noun: string;
  rank: number;
  sentence: string;
  verbSurface: string;
  nounSurface: string;
}

export const ARTICLES = ['der', 'die', 'das'] as const;
export type Article = (typeof ARTICLES)[number];

export interface LabNounGenderRow {
  noun: string;
  article: Article;
}

// Above this share of malformed lines the export is treated as broken.
const MAX_MALFORMED_SHARE = 0.01;

function isRelation(value: string): value is Relation {
  return (RELATIONS as readonly string[]).includes(value);
}

function parseInteger(value: string): number | null {
  return /^\d+$/.test(value) ? Number.parseInt(value, 10) : null;
}

function parseScore(value: string): number | null {
  const score = Number(value);
  return value.trim() !== '' && Number.isFinite(score) ? score : null;
}

export function parsePairLine(line: string): LabVerbPairRow | null {
  const fields = line.split('\t');
  if (fields.length !== 7 && fields.length !== 9 && fields.length !== 10) return null;

  const [relation, verb, prep, noun, phraseNoun, scoreText, pairFreqText, pmiText, nounShareText, caseText] = fields;
  const score = parseScore(scoreText);
  const pairFreq = parseInteger(pairFreqText);
  if (!isRelation(relation) || !verb || !noun || score === null || pairFreq === null) return null;

  if (fields.length === 7) {
    return { relation, verb, prep, noun, phraseNoun, score, pairFreq, pmi: null, nounShare: null, phraseCase: null };
  }
  const pmi = parseScore(pmiText);
  const nounShare = parseScore(nounShareText);
  if (pmi === null || nounShare === null) return null;
  if (caseText !== undefined && caseText !== '' && !(PHRASE_CASES as readonly string[]).includes(caseText)) return null;
  const phraseCase = caseText ? (caseText as PhraseCase) : null;
  return { relation, verb, prep, noun, phraseNoun, score, pairFreq, pmi, nounShare, phraseCase };
}

export function parseGenderLine(line: string): LabNounGenderRow | null {
  const fields = line.split('\t');
  if (fields.length !== 2) return null;

  const [noun, article] = fields;
  if (!noun || !(ARTICLES as readonly string[]).includes(article)) return null;
  return { noun, article: article as Article };
}

export function parseExampleLine(line: string): LabVerbPairExampleRow | null {
  const fields = line.split('\t');
  if (fields.length !== 8) return null;

  const [relation, verb, prep, noun, rankText, sentence, verbSurface, nounSurface] = fields;
  const rank = parseInteger(rankText);
  if (!isRelation(relation) || !verb || !noun || rank === null || !sentence) return null;

  return { relation, verb, prep, noun, rank, sentence, verbSurface, nounSurface };
}

/** Throws unless the pairs file is worth replacing the live pairs with. */
export function assertLoadable(pairCount: number, malformedCount: number): void {
  if (pairCount === 0) {
    throw new Error('no pairs in the export - refusing to replace the live pairs');
  }
  if (malformedCount > pairCount * MAX_MALFORMED_SHARE) {
    throw new Error(
      `${malformedCount.toLocaleString()} malformed lines against ${pairCount.toLocaleString()} pairs ` +
        `(over ${MAX_MALFORMED_SHARE * 100}%) - refusing to load a broken export`,
    );
  }
}

export interface LabVerbPairsManifest {
  pairs: number;
  examples: number;
  genders: number;
}

export function parseManifest(text: string): LabVerbPairsManifest | null {
  const counts = new Map<string, number | null>();
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    const [name, countText] = line.split('\t');
    counts.set(name, countText === undefined ? null : parseInteger(countText));
  }
  const pairs = counts.get('pairs');
  const examples = counts.get('examples');
  const genders = counts.get('genders');
  if (pairs == null || examples == null || genders == null) return null;
  return { pairs, examples, genders };
}

/** Throws unless all three files have exactly the line counts the manifest records. */
export function assertMatchesManifest(
  manifest: LabVerbPairsManifest,
  pairLines: number,
  exampleLines: number,
  genderLines: number,
): void {
  const mismatches = [
    ['pairs', pairLines, manifest.pairs],
    ['examples', exampleLines, manifest.examples],
    ['genders', genderLines, manifest.genders],
  ].filter(([, read, expected]) => read !== expected);
  if (mismatches.length > 0) {
    throw new Error(
      mismatches
        .map(([name, read, expected]) =>
          `${name}: read ${read.toLocaleString('en-US')} lines, manifest says ${expected.toLocaleString('en-US')}`)
        .join('; ') + ' - refusing to load an incomplete export',
    );
  }
}
