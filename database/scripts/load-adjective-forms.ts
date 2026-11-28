import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import path from 'node:path';
import { Client } from 'pg';
import {
  assertAdjectiveFormsLoadable,
  parseAdjectiveFormsLine,
  type AdjectiveFormsRow,
} from '../src/adjectiveFormsTsv.ts';

const BATCH_SIZE = 1000;
const COLUMNS = ['adjective', 'komparativ', 'superlativ'];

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

async function insertBatch(client: Client, rows: AdjectiveFormsRow[]): Promise<void> {
  if (rows.length === 0) return;
  const placeholders = rows
    .map((_, r) => `(${COLUMNS.map((_, c) => `$${r * COLUMNS.length + c + 1}`).join(', ')})`)
    .join(', ');
  await client.query(
    `INSERT INTO adjective_forms (${COLUMNS.join(', ')}) VALUES ${placeholders} ON CONFLICT (adjective) DO NOTHING`,
    rows.flatMap((row) => [row.adjective, row.komparativ, row.superlativ]),
  );
}

/**
 * Replaces adjective_forms (migration 021) with adjective_forms.tsv, written
 * offline by tools/noun-forms/extract_noun_forms.py - decision #101. One
 * transaction, DELETE rather than TRUNCATE, like load-verb-forms.ts: the site
 * keeps reading the old forms until COMMIT, and an empty or broken file rolls
 * back.
 */
async function run(): Promise<void> {
  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  const filePath = path.join(getDataDir(), 'adjective_forms.tsv');

  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM adjective_forms');

    console.log(`loading adjective forms from ${filePath}`);
    const lines = createInterface({ input: createReadStream(filePath, 'utf8'), crlfDelay: Infinity });
    let batch: AdjectiveFormsRow[] = [];
    let read = 0;
    let malformed = 0;
    for await (const line of lines) {
      if (!line.trim()) continue;
      read += 1;
      const row = parseAdjectiveFormsLine(line);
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

    assertAdjectiveFormsLoadable(read - malformed, malformed);

    const { rows: loaded } = await client.query<{ n: string }>('SELECT count(*) AS n FROM adjective_forms');
    await client.query('COMMIT');

    console.log(`done: ${Number(loaded[0].n).toLocaleString()} adjective forms loaded, ${malformed} malformed lines`);
    await client.query('VACUUM ANALYZE adjective_forms');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('load-adjective-forms failed:', err);
  process.exitCode = 1;
});
