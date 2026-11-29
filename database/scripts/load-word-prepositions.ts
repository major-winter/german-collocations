import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Client } from 'pg';
import { loadableRows, parseReview, type WordPrepositionRow } from '../src/wordPrepositionsReview.ts';

const BATCH_SIZE = 1000;

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not set');
  }
  return url;
}

async function insertBatch(client: Client, rows: WordPrepositionRow[]): Promise<void> {
  const placeholders = rows
    .map((_, r) => `($${r * 5 + 1}, $${r * 5 + 2}, $${r * 5 + 3}, $${r * 5 + 4}, $${r * 5 + 5})`)
    .join(', ');
  await client.query(
    `INSERT INTO word_prepositions (word_class, head, rank, preposition, grammatical_case) VALUES ${placeholders}`,
    rows.flatMap((row) => [row.wordClass, row.head, row.rank, row.preposition, row.case]),
  );
}

/**
 * Replaces word_prepositions (migration 024) with the kept lines of
 * database/reviews/word_prepositions.tsv - decision #106. The file is part of
 * the image, so nothing is copied to the VM. A typo or an unreviewed line
 * stops the load before the database is touched; DELETE rather than TRUNCATE,
 * so the site keeps reading the old rows until COMMIT.
 */
async function run(): Promise<void> {
  const reviewsDir = process.env.REVIEWS_DIR ?? path.join(import.meta.dirname, '..', 'reviews');
  const filePath = path.join(reviewsDir, 'word_prepositions.tsv');
  console.log(`loading word prepositions from ${filePath}`);
  const rows = loadableRows(parseReview(await readFile(filePath, 'utf8')));

  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM word_prepositions');
    for (let i = 0; i < rows.length; i += BATCH_SIZE) await insertBatch(client, rows.slice(i, i + BATCH_SIZE));
    await client.query('COMMIT');
    console.log(`done: ${rows.length.toLocaleString()} prepositions loaded`);
    await client.query('VACUUM ANALYZE word_prepositions');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('load-word-prepositions failed:', err);
  process.exitCode = 1;
});
