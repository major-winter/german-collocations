import { createReadStream } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { isNonAlphabetic, isStopword } from '../filters.ts';
import { bestExamples, parseSimplicity, type AdjacentPair } from './examples.ts';
import { loadTable, type LoadClient, type LoadCounts } from './tableLoad.ts';

// The 15 tables that come from one corpus package. Only corpusLoad.ts calls
// these, on a fresh database and in its order (decision #113).

export interface Corpus {
  client: LoadClient;
  dataDir: string;
  /** e.g. deu_news_2025_1M */
  prefix: string;
}

export function linesOf(filePath: string): AsyncIterable<string> {
  return createInterface({ input: createReadStream(filePath, 'utf8'), crlfDelay: Infinity });
}

function integer(text: string | undefined): number | null {
  return text !== undefined && /^\d+$/.test(text) ? Number(text) : null;
}

function isExcluded(word: string): boolean {
  return isNonAlphabetic(word) || isStopword(word);
}

// A word the tagger produced but Leipzig did not (it tokenizes "unter Druck"
// differently). Measured on deu_news_2025_1M, 2026-12-01: 1.48 % of
// word_pos.tsv and 1.55 % of word_lemma.tsv; 77 % with the words of 100K.
const MAX_UNKNOWN_WORDS = 0.02;
// "eu", an adjective lemma that word_lemma.tsv does not have: 0.03 %.
const MAX_UNKNOWN_ADJECTIVES = 0.001;

export async function loadWordsAndCollocations({ client, dataDir, prefix }: Corpus): Promise<LoadCounts[]> {
  const loaded = new Set<number>();
  const excluded = new Set<number>();
  const words = await loadTable(client, {
    name: `${prefix}-words.txt`,
    table: 'words',
    columns: ['id', 'word', 'frequency'],
    lines: linesOf(path.join(dataDir, `${prefix}-words.txt`)),
    read: (line) => {
      const [idText, word, frequencyText, ...rest] = line.split('\t');
      const id = integer(idText);
      const frequency = integer(frequencyText);
      if (id === null || frequency === null || !word || rest.length > 0) return 'malformed';
      if (isExcluded(word)) {
        excluded.add(id);
        return 'filtered';
      }
      loaded.add(id);
      return [id, word, frequency];
    },
  });

  const collocations = await loadTable(client, {
    name: `${prefix}-co_n.txt`,
    table: 'collocations',
    columns: ['left_word_id', 'right_word_id', 'cooccurrence', 'significance'],
    lines: linesOf(path.join(dataDir, `${prefix}-co_n.txt`)),
    read: (line) => {
      const fields = line.split('\t');
      const [left, right, cooccurrence] = fields.map(integer);
      const significance = Number(fields[3]);
      if (fields.length !== 4 || left === null || right === null || cooccurrence === null || !Number.isFinite(significance)) {
        return 'malformed';
      }
      if (loaded.has(left) && loaded.has(right)) return [left, right, cooccurrence, significance];
      const known = (id: number) => loaded.has(id) || excluded.has(id);
      return known(left) && known(right) ? 'filtered' : 'missing';
    },
  });
  return [words, collocations];
}

async function idsByText(client: LoadClient, table: 'words' | 'lemmas'): Promise<Map<string, number>> {
  const column = table === 'words' ? 'word' : 'lemma';
  const { rows } = await client.query<{ id: number; text: string }>(`SELECT id, ${column} AS text FROM ${table}`);
  return new Map(rows.map((row) => [row.text, row.id]));
}

export async function loadWordPos({ client, dataDir }: Corpus): Promise<LoadCounts[]> {
  const words = await idsByText(client, 'words');
  return [
    await loadTable(client, {
      name: 'word_pos.tsv',
      table: 'word_pos',
      columns: ['word_id', 'pos', 'count'],
      lines: linesOf(path.join(dataDir, 'word_pos.tsv')),
      maxMissingShare: MAX_UNKNOWN_WORDS,
      read: (line) => {
        const [word, pos, countText, ...rest] = line.split('\t');
        const count = integer(countText);
        if (!word || !pos || count === null || rest.length > 0) return 'malformed';
        const id = words.get(word);
        if (id !== undefined) return [id, pos, count];
        return isExcluded(word) ? 'filtered' : 'missing';
      },
    }),
  ];
}

export async function loadLemmas({ client, dataDir }: Corpus): Promise<LoadCounts[]> {
  const filePath = path.join(dataDir, 'word_lemma.tsv');
  const distinct = new Set<string>();
  for await (const line of linesOf(filePath)) {
    if (line.trim()) distinct.add(line.split('\t', 2)[1]);
  }
  const lemmaCounts = await loadTable(client, {
    name: 'lemmas of word_lemma.tsv',
    table: 'lemmas',
    columns: ['lemma'],
    lines: distinct,
    read: (lemma) => [lemma],
  });

  const words = await idsByText(client, 'words');
  const lemmas = await idsByText(client, 'lemmas');
  const wordLemmas = await loadTable(client, {
    name: 'word_lemma.tsv',
    table: 'word_lemmas',
    columns: ['word_id', 'lemma_id', 'count'],
    lines: linesOf(filePath),
    maxMissingShare: MAX_UNKNOWN_WORDS,
    read: (line) => {
      const [word, lemma, countText, ...rest] = line.split('\t');
      const count = integer(countText);
      if (!word || !lemma || count === null || rest.length > 0) return 'malformed';
      const wordId = words.get(word);
      const lemmaId = lemmas.get(lemma);
      if (wordId !== undefined && lemmaId !== undefined) return [wordId, lemmaId, count];
      return isExcluded(word) ? 'filtered' : 'missing';
    },
  });
  return [lemmaCounts, wordLemmas];
}

const TAGS_PER_LEMMA = `
  SELECT wdl.lemma_id, wp.pos, SUM(wp.count) AS count
  FROM word_pos wp
  JOIN word_dominant_lemma wdl ON wdl.word_id = wp.word_id
  GROUP BY wdl.lemma_id, wp.pos`;

/**
 * Tables, not views: re-aggregating word_dominant_lemma live timed out
 * (database/CLAUDE.md pitfall 3). Tied tags go alphabetically (#114); tied
 * lemmas of a word have no tie-break (database/CLAUDE.md pitfall 5).
 */
export async function deriveLemmaTables({ client }: Corpus): Promise<LoadCounts[]> {
  await client.query(`
    INSERT INTO word_dominant_lemma (word_id, lemma_id, count, share)
    SELECT DISTINCT ON (word_id)
      word_id, lemma_id, count, count::real / SUM(count) OVER (PARTITION BY word_id) AS share
    FROM word_lemmas
    ORDER BY word_id, count DESC`);
  await client.query(`
    INSERT INTO lemma_dominant_pos (lemma_id, pos, count, share)
    SELECT DISTINCT ON (lemma_id)
      lemma_id, pos, count, count::real / SUM(count) OVER (PARTITION BY lemma_id) AS share
    FROM (${TAGS_PER_LEMMA}) tags
    ORDER BY lemma_id, count DESC, pos`);
  // Decision #79; the same query as migration 019.
  await client.query(`
    INSERT INTO lemma_adjective_shares (lemma_id, adj_share, adv_share)
    SELECT lemma_id,
      coalesce(sum(count) FILTER (WHERE pos = 'ADJ'), 0)::real / sum(count),
      coalesce(sum(count) FILTER (WHERE pos = 'ADV'), 0)::real / sum(count)
    FROM (${TAGS_PER_LEMMA}) tags
    GROUP BY lemma_id
    HAVING sum(count) FILTER (WHERE pos = 'ADJ') > 0`);
  await client.query(`
    INSERT INTO lemma_frequency (lemma_id, frequency)
    SELECT wdl.lemma_id, SUM(w.frequency)
    FROM word_dominant_lemma wdl
    JOIN words w ON w.id = wdl.word_id
    GROUP BY wdl.lemma_id`);
  return [];
}

interface LemmaFile {
  file: string;
  table: string;
  /** The two lemma id columns, then the rest in file order. */
  columns: readonly string[];
  /** The last column is a count. */
  endsInCount: boolean;
  maxMissingShare?: number;
}

/** A file whose first two columns are lemma texts and whose others are kept as they are. */
async function loadLemmaFile({ client, dataDir }: Corpus, source: LemmaFile): Promise<LoadCounts[]> {
  const lemmas = await idsByText(client, 'lemmas');
  const { columns } = source;
  return [
    await loadTable(client, {
      name: source.file,
      table: source.table,
      columns,
      lines: linesOf(path.join(dataDir, source.file)),
      maxMissingShare: source.maxMissingShare,
      read: (line) => {
        const fields = line.split('\t');
        if (fields.length !== columns.length) return 'malformed';
        if (source.endsInCount && integer(fields.at(-1)) === null) return 'malformed';
        const first = lemmas.get(fields[0]);
        const second = lemmas.get(fields[1]);
        if (first === undefined || second === undefined) return 'missing';
        return [first, second, ...fields.slice(2)];
      },
    }),
  ];
}

export const loadLemmaCollocations = (corpus: Corpus) =>
  loadLemmaFile(corpus, {
    file: 'lemma_collocations.tsv',
    table: 'lemma_collocations',
    columns: ['left_lemma_id', 'right_lemma_id', 'cooccurrence'],
    endsInCount: true,
  });

export const loadVerbPrepositions = (corpus: Corpus) =>
  loadLemmaFile(corpus, {
    file: 'verb_preposition.tsv',
    table: 'verb_prepositions',
    columns: ['verb_lemma_id', 'preposition_lemma_id', 'grammatical_case', 'count'],
    endsInCount: true,
  });

export const loadAdjectiveAttributes = (corpus: Corpus) =>
  loadLemmaFile(corpus, {
    file: 'adjective_attribute.tsv',
    table: 'adjective_attributes',
    columns: ['noun_lemma_id', 'adjective_lemma_id', 'count'],
    endsInCount: true,
    maxMissingShare: MAX_UNKNOWN_ADJECTIVES,
  });

export const loadAdjectiveAttributeExamples = (corpus: Corpus) =>
  loadLemmaFile(corpus, {
    file: 'adjective_attribute_examples.tsv',
    table: 'adjective_attribute_examples',
    columns: ['noun_lemma_id', 'adjective_lemma_id', 'sentence', 'noun_surface', 'adjective_surface'],
    endsInCount: false,
    maxMissingShare: MAX_UNKNOWN_ADJECTIVES,
  });

export async function loadExamples({ client, dataDir, prefix }: Corpus): Promise<LoadCounts[]> {
  const { rows: pairs } = await client.query<AdjacentPair>(`
    SELECT c.left_word_id AS "leftWordId", c.right_word_id AS "rightWordId", w1.word AS "leftWord", w2.word AS "rightWord"
    FROM collocations c
    JOIN words w1 ON w1.id = c.left_word_id
    JOIN words w2 ON w2.id = c.right_word_id`);
  const simplicity = await parseSimplicity(
    linesOf(path.join(dataDir, 'sentence_simplicity.tsv')),
    'sentence_simplicity.tsv',
  );
  const sentencesFile = `${prefix}-sentences.txt`;
  const { sentences, examples } = await bestExamples(
    pairs,
    linesOf(path.join(dataDir, sentencesFile)),
    simplicity,
    sentencesFile,
  );

  return [
    await loadTable(client, {
      name: sentencesFile,
      table: 'sentences',
      columns: ['id', 'sentence'],
      lines: [...sentences.keys()].map(String),
      read: (id) => [Number(id), sentences.get(Number(id))],
    }),
    await loadTable(client, {
      name: `examples from ${sentencesFile}`,
      table: 'collocation_examples',
      columns: ['left_word_id', 'right_word_id', 'sentence_id'],
      lines: examples.map((_, i) => String(i)),
      read: (i) => examples[Number(i)],
    }),
  ];
}
