// Decision #126 (spec docs/superpowers/specs/2026-12-01-adverb-verb-design.md):
// adverb + verb pairs ("strikt ablehnen"). collocation-lab's
// `colloc export-adverb-verbs` proposes; database/reviews/adverb_verbs.tsv
// decides, one verdict per line, read by Claude and gated by the user. Columns,
// tab-separated, no header:
//
//   verdict  verb  adverb  phrase  ll  pair_freq
//
// "?" is unreviewed; loading refuses a file that still has one. The example
// sentences come from the export's adverb_verb_candidate_examples.tsv, copied
// to data/adverb_verb_examples.tsv:
//
//   verb  adverb  rank  sentence  adverb_surface  verb_surface

export type AdverbVerdict = 'keep' | 'drop' | '?';

export interface AdverbReviewLine {
  verdict: AdverbVerdict;
  verb: string;      // the lab verb lemma, "sich treffen" for a reflexive one
  adverb: string;    // as written ("näher", "am besten")
  phrase: string;    // "sich regelmäßig treffen", "fest überzeugt"
  score: number;     // LL
  frequency: number;
}

export interface AdverbExampleRow {
  verb: string;
  adverb: string;
  rank: number;
  sentence: string;
  adverbSurface: string;
  verbSurface: string;
}

const NUMBER = /^[0-9]+(\.[0-9]+)?$/;
const COUNT = /^[0-9]+$/;

function parseLine(raw: string): AdverbReviewLine | null {
  const fields = raw.split('\t');
  if (fields.length !== 6) return null;
  const [verdict, verb, adverb, phrase, score, frequency] = fields;
  if (verdict !== 'keep' && verdict !== 'drop' && verdict !== '?') return null;
  if (!verb || !adverb || !phrase || !NUMBER.test(score) || !COUNT.test(frequency)) return null;
  return { verdict, verb, adverb, phrase, score: Number(score), frequency: Number(frequency) };
}

/** Throws on the first broken or repeated line: the file is edited by hand, so a typo must not be skipped. */
export function parseAdverbReview(text: string): AdverbReviewLine[] {
  const lines: AdverbReviewLine[] = [];
  const seen = new Set<string>();
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    if (!raw.trim()) continue;
    const line = parseLine(raw);
    if (line === null) throw new Error(`adverb review line ${index + 1} is malformed: ${JSON.stringify(raw)}`);
    const key = `${line.verb}\t${line.adverb}`;
    if (seen.has(key)) throw new Error(`adverb review line ${index + 1} repeats an earlier one: ${JSON.stringify(raw)}`);
    seen.add(key);
    lines.push(line);
  }
  return lines;
}

/** The kept lines; throws unless every line is reviewed and some are kept. */
export function keptPairs(lines: AdverbReviewLine[]): AdverbReviewLine[] {
  const unreviewed = lines.filter((line) => line.verdict === '?').length;
  if (unreviewed > 0) throw new Error(`${unreviewed} unreviewed adverb lines - refusing to load`);
  const kept = lines.filter((line) => line.verdict === 'keep');
  if (kept.length === 0) throw new Error('no kept lines - refusing to replace the live adverbs');
  return kept;
}

export function parseAdverbExampleLine(line: string): AdverbExampleRow | null {
  const fields = line.split('\t');
  if (fields.length !== 6) return null;
  const [verb, adverb, rank, sentence, adverbSurface, verbSurface] = fields;
  if (!verb || !adverb || !COUNT.test(rank) || !sentence || !adverbSurface || !verbSurface) return null;
  return { verb, adverb, rank: Number(rank), sentence, adverbSurface, verbSurface };
}
