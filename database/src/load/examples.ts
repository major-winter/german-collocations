// Example sentences for adjacent word pairs, ranked for simplicity instead of
// gated by a threshold (decision #50): a pair with only awkward matches keeps
// its least awkward ones. A single clause comes first, then fewer words.

const MAX_EXAMPLES = 3;

export interface AdjacentPair {
  leftWordId: number;
  rightWordId: number;
  leftWord: string;
  rightWord: string;
}

export interface Simplicity {
  wordCount: number;
  clauseCount: number;
}

interface Candidate extends Simplicity {
  sentenceId: number;
  sentence: string;
}

export interface ChosenExamples {
  sentences: Map<number, string>;
  examples: [leftWordId: number, rightWordId: number, sentenceId: number][];
}

/** sentence_simplicity.tsv (tools/pos-tagging): sentence id, word count, clause count. */
export async function parseSimplicity(
  lines: AsyncIterable<string> | Iterable<string>,
  name: string,
): Promise<Map<number, Simplicity>> {
  const scores = new Map<number, Simplicity>();
  for await (const line of lines) {
    if (!line.trim()) continue;
    const match = /^(\d+)\t(\d+)\t(\d+)$/.exec(line);
    if (!match) throw new Error(`${name}: malformed line: ${line.slice(0, 200)}`);
    scores.set(Number(match[1]), { wordCount: Number(match[2]), clauseCount: Number(match[3]) });
  }
  if (scores.size === 0) throw new Error(`${name}: no scores`);
  return scores;
}

function tokensOf(sentence: string): string[] {
  return sentence
    .split(/\s+/)
    .map((token) => token.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter((token) => token.length > 0);
}

function compare(a: Simplicity, b: Simplicity): number {
  return a.clauseCount - b.clauseCount || a.wordCount - b.wordCount;
}

/** Keeps the best few, best first; an equal newcomer does not replace. */
function keepBest(best: Candidate[], candidate: Candidate): void {
  if (best.length === MAX_EXAMPLES) {
    if (compare(candidate, best[MAX_EXAMPLES - 1]) >= 0) return;
    best.pop();
  }
  best.push(candidate);
  best.sort(compare);
}

/**
 * Reads the whole sentences file: a better example can come anywhere in it.
 * A pair is directional (Leipzig's co_n.txt), so the right word must directly
 * follow the left one. Every sentence needs a score; a file scored for another
 * package stops the load.
 */
export async function bestExamples(
  pairs: readonly AdjacentPair[],
  sentenceLines: AsyncIterable<string> | Iterable<string>,
  simplicity: ReadonlyMap<number, Simplicity>,
  name: string,
): Promise<ChosenExamples> {
  const byLeft = new Map<string, Map<string, AdjacentPair>>();
  for (const pair of pairs) {
    const rights = byLeft.get(pair.leftWord) ?? new Map<string, AdjacentPair>();
    rights.set(pair.rightWord, pair);
    byLeft.set(pair.leftWord, rights);
  }

  const best = new Map<AdjacentPair, Candidate[]>();
  let read = 0;
  for await (const line of sentenceLines) {
    if (!line.trim()) continue;
    const tab = line.indexOf('\t');
    const sentenceId = Number(line.slice(0, tab));
    if (tab <= 0 || !Number.isInteger(sentenceId)) throw new Error(`${name}: malformed line: ${line.slice(0, 200)}`);
    const score = simplicity.get(sentenceId);
    if (!score) throw new Error(`${name}: sentence ${sentenceId} has no simplicity score`);
    read += 1;

    const sentence = line.slice(tab + 1);
    const tokens = tokensOf(sentence);
    const matched = new Set<AdjacentPair>();
    for (let i = 0; i < tokens.length - 1; i++) {
      const pair = byLeft.get(tokens[i])?.get(tokens[i + 1]);
      if (!pair || matched.has(pair)) continue;
      matched.add(pair);
      const candidates = best.get(pair) ?? [];
      keepBest(candidates, { sentenceId, sentence, ...score });
      best.set(pair, candidates);
    }
  }
  if (read !== simplicity.size) {
    throw new Error(`${name}: ${read} sentences, but ${simplicity.size} simplicity scores`);
  }

  const chosen: ChosenExamples = { sentences: new Map(), examples: [] };
  for (const pair of pairs) {
    for (const { sentenceId, sentence } of best.get(pair) ?? []) {
      chosen.sentences.set(sentenceId, sentence);
      chosen.examples.push([pair.leftWordId, pair.rightWordId, sentenceId]);
    }
  }
  return chosen;
}
