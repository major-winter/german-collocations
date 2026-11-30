// Decision #111. Production once ran the 100K words with data computed from
// the 1M package: no error, wrong scores. These checks make such a mix fail.

// Measured: 95.8 % and 98.5 % of word_pos.tsv and word_lemma.tsv match the
// words they were made from; 20 % match the words of the other package.
const MIN_MATCH_SHARE = 0.9;

export interface MatchCount {
  matched: number;
  total: number;
}

export function requireCorpusPrefix(env: Record<string, string | undefined>): string {
  const prefix = env.CORPUS_PREFIX?.trim();
  if (!prefix) {
    throw new Error("CORPUS_PREFIX is not set (the corpus the database is built from, e.g. deu_news_2025_1M)");
  }
  return prefix;
}

export async function wordMatches(
  lines: AsyncIterable<string>,
  isLoadedWord: (word: string) => boolean,
): Promise<MatchCount> {
  let matched = 0;
  let total = 0;
  for await (const line of lines) {
    if (!line.trim()) continue;
    total += 1;
    if (isLoadedWord(line.split("\t", 1)[0])) matched += 1;
  }
  return { matched, total };
}

export function assertSameCorpus({ matched, total }: MatchCount, file: string): void {
  if (total === 0) throw new Error(`${file} is empty`);
  if (matched / total < MIN_MATCH_SHARE) {
    throw new Error(
      `${file}: only ${((100 * matched) / total).toFixed(1)} % of its lines are in the words table. ` +
        "It was made from another corpus package; nothing was loaded.",
    );
  }
}

/** Compares loaded words with the lines of a package's words file, by id. */
export async function assertWordsFromCorpus(
  loaded: Map<number, string>,
  wordsFileLines: AsyncIterable<string>,
  file: string,
): Promise<void> {
  if (loaded.size === 0) throw new Error("no words are loaded");
  let same = 0;
  for await (const line of wordsFileLines) {
    const [id, word] = line.split("\t", 2);
    if (loaded.get(Number(id)) === word) same += 1;
  }
  if (same !== loaded.size) {
    throw new Error(`${loaded.size - same} of ${loaded.size} loaded words are not in ${file} under their id: another corpus package is loaded`);
  }
}
