import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Client } from 'pg';
import { candidates, MIN_HEAD_FREQ, parseHeadPrepositionLine, type LemmaInfo } from '../src/wordPrepositions.ts';
import { assertFewRemoved, formatReview, mergeReview, parseReview, type ReviewLine } from '../src/wordPrepositionsReview.ts';

const MAX_MALFORMED_SHARE = 0.01;

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not set');
  }
  return url;
}

/** The review file's text; '' only when there is no file yet. Any other read error must not lose verdicts. */
async function readReview(reviewPath: string): Promise<string> {
  try {
    return await readFile(reviewPath, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return '';
    throw err;
  }
}

/**
 * Merges the candidates of head_prepositions.tsv (collocation-lab,
 * `colloc export-government`) into the review file - decision #106. Laptop
 * only; reads the dev database for the lemmas. The VM only loads kept lines.
 */
async function run(): Promise<void> {
  const countsPath = path.join(process.env.DATA_DIR ?? '/data', 'head_prepositions.tsv');
  const reviewPath = path.join(process.env.REVIEWS_DIR ?? '/reviews', 'word_prepositions.tsv');

  const parsed = (await readFile(countsPath, 'utf8')).split('\n').filter((l) => l.trim()).map(parseHeadPrepositionLine);
  const rows = parsed.filter((row) => row !== null);
  const malformed = parsed.length - rows.length;
  if (rows.length === 0 || malformed > rows.length * MAX_MALFORMED_SHARE) {
    throw new Error(`${countsPath}: ${rows.length} rows, ${malformed} malformed lines - the review file is left alone`);
  }
  const old = parseReview(await readReview(reviewPath));

  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  try {
    const { rows: lemmaRows } = await client.query<{ lemma: string } & LemmaInfo>(
      `SELECT l.lemma, p.pos, f.frequency::float8 AS frequency
       FROM lemmas l
       JOIN lemma_dominant_pos p ON p.lemma_id = l.id
       JOIN lemma_frequency f ON f.lemma_id = l.id
       WHERE f.frequency >= $1`,
      [MIN_HEAD_FREQ],
    );
    if (lemmaRows.length === 0) throw new Error('the database has no lemmas - the review file is left alone');
    const lemmas = new Map(lemmaRows.map(({ lemma, pos, frequency }) => [lemma, { pos, frequency }]));

    const { lines, added, recased, removed } = mergeReview(old, candidates(rows, lemmas));
    assertFewRemoved(old.length, removed.length, lines.length);
    await writeFile(`${reviewPath}.tmp`, formatReview(lines));
    await rename(`${reviewPath}.tmp`, reviewPath);

    const show = (line: ReviewLine) => `${line.verdict} ${line.wordClass} ${line.head} ${line.preposition}`;
    console.log(`${lines.length} candidates: ${added.length} new, ${recased.length} with a changed case, ${removed.length} gone`);
    for (const line of removed) console.log(`gone: ${show(line)}`);
    for (const line of recased) console.log(`changed case: ${show(line)}`);
    console.log(`${rows.filter((row) => !lemmas.has(row.head)).length} of ${rows.length} count rows have no app lemma`);
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('export-word-prepositions failed:', err);
  process.exitCode = 1;
});
