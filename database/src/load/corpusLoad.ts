import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { Client } from 'pg';
import path from 'node:path';
import { migrate } from '../migrations.ts';
import {
  deriveLemmaTables,
  loadAdjectiveAttributeExamples,
  loadAdjectiveAttributes,
  loadExamples,
  loadLemmaCollocations,
  loadLemmas,
  loadVerbPrepositions,
  loadWordPos,
  loadWordsAndCollocations,
  type Corpus,
} from './corpusTables.ts';
import { assertOnePackage } from './samePackage.ts';
import { adjectiveForms, adverbVerbs, labVerbPairs, nounCompounds, nounDeclensions, nounForms, particleVerbs, reviewPath, verbForms, wordPrepositions } from './sourceTables.ts';
import type { Source } from './sourceTables.ts';
import type { LoadCounts } from './tableLoad.ts';

// Decision #113. One corpus load builds a whole database out of one package,
// beside the live one, so nothing of an earlier package can survive in it.

export interface CorpusStep {
  tables: readonly string[];
  /** The files it reads, in DATA_DIR; the corpus_loads row keeps their checksums. */
  files: (prefix: string) => string[];
  run: (corpus: Corpus) => Promise<LoadCounts[]>;
}

function sourceStep(source: Source, files: string[]): CorpusStep {
  return { tables: source.tables, files: () => files, run: ({ client, dataDir }) => source.load(client, dataDir) };
}

/** The order is the dependency order. */
export const CORPUS_STEPS: readonly CorpusStep[] = [
  {
    tables: ['words', 'collocations'],
    files: (p) => [`${p}-words.txt`, `${p}-co_n.txt`],
    run: loadWordsAndCollocations,
  },
  { tables: ['word_pos'], files: () => ['word_pos.tsv'], run: loadWordPos },
  { tables: ['lemmas', 'word_lemmas'], files: () => ['word_lemma.tsv'], run: loadLemmas },
  {
    tables: ['word_dominant_lemma', 'lemma_dominant_pos', 'lemma_adjective_shares', 'lemma_frequency'],
    files: () => [],
    run: deriveLemmaTables,
  },
  { tables: ['lemma_collocations'], files: () => ['lemma_collocations.tsv'], run: loadLemmaCollocations },
  { tables: ['verb_prepositions'], files: () => ['verb_preposition.tsv'], run: loadVerbPrepositions },
  { tables: ['adjective_attributes'], files: () => ['adjective_attribute.tsv'], run: loadAdjectiveAttributes },
  {
    tables: ['adjective_attribute_examples'],
    files: () => ['adjective_attribute_examples.tsv'],
    run: loadAdjectiveAttributeExamples,
  },
  {
    tables: ['sentences', 'collocation_examples'],
    files: (p) => [`${p}-sentences.txt`, 'sentence_simplicity.tsv'],
    run: loadExamples,
  },
  sourceStep(labVerbPairs, [
    'lab_verb_pairs.tsv', 'lab_verb_pair_examples.tsv', 'lab_noun_genders.tsv', 'lab_verb_pairs.manifest',
  ]),
  sourceStep(verbForms, ['verb_forms.tsv']),
  sourceStep(particleVerbs, []), // derived from the two above (#130)
  sourceStep(nounForms, ['noun_forms.tsv']),
  sourceStep(nounDeclensions, ['noun_declensions.tsv']),
  sourceStep(adjectiveForms, ['adjective_forms.tsv']),
  sourceStep(nounCompounds, ['noun_compounds.tsv']),
  sourceStep(wordPrepositions, []),
  sourceStep(adverbVerbs, ['adverb_verb_examples.tsv']),
];

export function databaseNameOf(url: string): string {
  return new URL(url).pathname.slice(1);
}

export function databaseUrl(url: string, database: string): string {
  const other = new URL(url);
  other.pathname = `/${database}`;
  return other.toString();
}

/** The name goes into SQL as an identifier and must not be the live database. */
export function assertTargetName(target: string, live: string): void {
  if (!/^collocations_[a-z0-9_]+$/.test(target)) {
    throw new Error(`"${target}" is not a target name; use collocations_<something>, e.g. collocations_new`);
  }
  if (target.endsWith('_test')) throw new Error(`"${target}" is not a target name; "_test" is for the database tests (#67)`);
  if (target === live) throw new Error(`"${target}" is the live database; a corpus load builds a new one beside it`);
}

async function withClient<T>(url: string, use: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ connectionString: url });
  // A cut connection also fails the query that runs on it; that error counts.
  client.on('error', () => {});
  await client.connect();
  try {
    return await use(client);
  } finally {
    await client.end().catch(() => {});
  }
}

async function sha256(filePath: string): Promise<string> {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(filePath)) hash.update(chunk as Buffer);
  return hash.digest('hex');
}

/** Before anything is created, so a missing file costs seconds, not minutes. */
async function checksums(dataDir: string, prefix: string): Promise<Record<string, string>> {
  const sums: Record<string, string> = {};
  for (const step of CORPUS_STEPS) {
    for (const file of step.files(prefix)) sums[file] = await sha256(path.join(dataDir, file));
  }
  sums['reviews/word_prepositions.tsv'] = await sha256(reviewPath('word_prepositions.tsv'));
  sums['reviews/adverb_verbs.tsv'] = await sha256(reviewPath('adverb_verbs.tsv'));
  return sums;
}

/** The only rows a load keeps: visitors' counts cannot be rebuilt (#72). */
async function carryUsageCounts(live: Client, target: Client): Promise<number> {
  const { rows } = await live.query<{ day: string; kind: string; count: number }>(
    'SELECT day::text, kind, count FROM usage_counts',
  );
  for (const row of rows) {
    await target.query('INSERT INTO usage_counts (day, kind, count) VALUES ($1, $2, $3)', [row.day, row.kind, row.count]);
  }
  return rows.length;
}

/** Compounds carry the lemma frequency they were exported with (#104). */
async function staleCompounds(client: Client): Promise<number> {
  const { rows } = await client.query<{ n: number }>(`
    SELECT count(*)::int AS n FROM noun_compounds c
    LEFT JOIN lemmas l ON l.lemma = c.compound
    LEFT JOIN lemma_frequency f ON f.lemma_id = l.id
    WHERE f.frequency IS DISTINCT FROM c.frequency`);
  return rows[0].n;
}

export interface CorpusLoadOptions {
  /** The live database on the same server; read for usage_counts, never written. */
  liveUrl: string;
  target: string;
  dataDir: string;
  prefix: string;
  log?: (message: string) => void;
  /** Aborting it stops the load and drops the target. */
  signal?: AbortSignal;
}

function aborted(signal: AbortSignal | undefined): Promise<never> {
  return new Promise((_, reject) => {
    if (signal?.aborted) reject(signal.reason);
    signal?.addEventListener('abort', () => reject(signal.reason));
  });
}

/** Creates the target and returns its oid. Fails if it exists: never on top of anything. */
async function createTarget(adminUrl: string, target: string): Promise<string> {
  return withClient(adminUrl, async (admin) => {
    const existing = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [target]);
    if (existing.rows.length > 0) {
      throw new Error(
        `${target} already exists. It is finished only if its corpus_loads table has a row; a killed load leaves one ` +
          `without. If you don't need it: DROP DATABASE ${target};`,
      );
    }
    await admin.query(`CREATE DATABASE "${target}"`);
    const { rows } = await admin.query<{ oid: string }>('SELECT oid::text FROM pg_database WHERE datname = $1', [target]);
    return rows[0].oid;
  });
}

/** Drops what this load created, and nothing that has taken its name since. */
async function dropTarget(adminUrl: string, target: string, oid: string): Promise<void> {
  await withClient(adminUrl, async (admin) => {
    const { rows } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1 AND oid::text = $2', [target, oid]);
    if (rows.length > 0) await admin.query(`DROP DATABASE "${target}" WITH (FORCE)`);
  });
}

async function fill(client: Client, options: CorpusLoadOptions, files: Record<string, string>): Promise<void> {
  const { liveUrl, dataDir, prefix, log = console.log } = options;
  await migrate(client, () => {});
  for (const step of CORPUS_STEPS) {
    const started = Date.now();
    const counts = await step.run({ client, dataDir, prefix });
    for (const table of step.tables) {
      const { rows } = await client.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${table}`);
      if (rows[0].n === 0) throw new Error(`${table} is empty after its step`);
      log(`${table}: ${rows[0].n.toLocaleString('en-US')} rows`);
    }
    const skipped = counts.map((c) => `${c.filtered} filtered, ${c.missing} unknown`).join('; ');
    log(`  ${((Date.now() - started) / 1000).toFixed(1)} s${skipped ? ` (${skipped})` : ''}`);
  }
  await assertOnePackage(client);

  const stale = await staleCompounds(client);
  if (stale > 0) {
    log(
      `NOTE: ${stale} noun_compounds rows do not match the lemmas. Run export-noun-compounds and load-noun-compounds ` +
        'after the swap: until then both work on the live database',
    );
  }
  const carried = await withClient(liveUrl, (live) => carryUsageCounts(live, client));
  log(`usage_counts: ${carried} rows carried over`);
  await client.query('VACUUM ANALYZE');
  await client.query('INSERT INTO corpus_loads (package, files) VALUES ($1, $2)', [prefix, JSON.stringify(files)]);
}

/**
 * Builds the target database. The row in corpus_loads is written last, so a
 * database without one is unfinished; a failed or stopped load drops what it
 * created. Only a killed one (SIGKILL) leaves it behind.
 */
export async function loadCorpus(options: CorpusLoadOptions): Promise<void> {
  const { liveUrl, target, dataDir, prefix, log = console.log, signal } = options;
  assertTargetName(target, databaseNameOf(liveUrl));
  const files = await checksums(dataDir, prefix);
  log(`checksums of ${Object.keys(files).length} files taken`);

  const adminUrl = databaseUrl(liveUrl, 'postgres');
  signal?.throwIfAborted();
  const oid = await createTarget(adminUrl, target);
  try {
    const filled = withClient(databaseUrl(liveUrl, target), (client) => fill(client, options, files));
    // On abort the drop below ends its connection; that failure has no listener.
    filled.catch(() => {});
    await Promise.race([filled, aborted(signal)]);
  } catch (err) {
    log(`failed, dropping ${target}`);
    await dropTarget(adminUrl, target, oid).catch((dropErr: unknown) => {
      log(`could not drop ${target}, drop it by hand: ${String(dropErr)}`);
    });
    throw err;
  }
  log(`done: ${target} holds ${prefix}`);
}
