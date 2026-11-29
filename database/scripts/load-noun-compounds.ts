import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import path from 'node:path';
import { Client } from 'pg';
import {
  assertNounCompoundsLoadable,
  parseNounCompoundsLine,
  type NounCompoundsRow,
} from '../src/nounCompoundsTsv.ts';

const BATCH_SIZE = 1000;

function getDataDir(): string {
  return process.env.DATA_DIR ?? '/data';
}

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not set');
  }
  return url;
}

async function insertBatch(client: Client, rows: NounCompoundsRow[]): Promise<void> {
  if (rows.length === 0) return;
  const placeholders = rows.map((_, r) => `($${r * 3 + 1}, $${r * 3 + 2}, $${r * 3 + 3})`).join(', ');
  await client.query(
    `INSERT INTO noun_compounds (head, compound, frequency) VALUES ${placeholders} ON CONFLICT (head, compound) DO NOTHING`,
    rows.flatMap((row) => [row.head, row.compound, row.frequency]),
  );
}

/**
 * Replaces noun_compounds (migration 023) with noun_compounds.tsv, written by
 * scripts/export-noun-compounds.ts - decision #104. One transaction, DELETE
 * rather than TRUNCATE, like load-noun-forms.ts: the site keeps reading the old
 * rows until COMMIT, and an empty or broken file rolls back.
 */
async function run(): Promise<void> {
  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  const filePath = path.join(getDataDir(), 'noun_compounds.tsv');

  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM noun_compounds');

    console.log(`loading noun compounds from ${filePath}`);
    const lines = createInterface({ input: createReadStream(filePath, 'utf8'), crlfDelay: Infinity });
    let batch: NounCompoundsRow[] = [];
    let read = 0;
    let malformed = 0;
    for await (const line of lines) {
      if (!line.trim()) continue;
      read += 1;
      const row = parseNounCompoundsLine(line);
      if (row === null) {
        malformed += 1;
        continue;
      }
      batch.push(row);
      if (batch.length >= BATCH_SIZE) {
        await insertBatch(client, batch);
        batch = [];
      }
    }
    await insertBatch(client, batch);

    assertNounCompoundsLoadable(read - malformed, malformed);

    const { rows: loaded } = await client.query<{ n: string; heads: string }>(
      'SELECT count(*) AS n, count(DISTINCT head) AS heads FROM noun_compounds',
    );
    await client.query('COMMIT');

    console.log(
      `done: ${Number(loaded[0].n).toLocaleString()} compounds of ${Number(loaded[0].heads).toLocaleString()} heads loaded, ` +
        `${malformed} malformed lines`,
    );
    await client.query('VACUUM ANALYZE noun_compounds');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('load-noun-compounds failed:', err);
  process.exitCode = 1;
});
