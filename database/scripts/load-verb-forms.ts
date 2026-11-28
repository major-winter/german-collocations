import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import path from 'node:path';
import { Client } from 'pg';
import { assertFormsLoadable, parseVerbFormsLine, type VerbFormsRow } from '../src/verbFormsTsv.ts';

const BATCH_SIZE = 1000;
const COLUMNS = ['verb', 'praesens', 'praeteritum', 'partizip', 'hilfsverb'];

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

async function insertBatch(client: Client, rows: VerbFormsRow[]): Promise<void> {
  if (rows.length === 0) return;
  const placeholders = rows
    .map((_, r) => `(${COLUMNS.map((_, c) => `$${r * COLUMNS.length + c + 1}`).join(', ')})`)
    .join(', ');
  await client.query(
    `INSERT INTO verb_forms (${COLUMNS.join(', ')}) VALUES ${placeholders} ON CONFLICT (verb) DO NOTHING`,
    rows.flatMap((row) => [row.verb, row.praesens, row.praeteritum, row.partizip, row.hilfsverb]),
  );
}

/**
 * Replaces verb_forms (migration 020) with verb_forms.tsv, written offline
 * by tools/verb-forms/extract_verb_forms.py - decision #94. One
 * transaction, DELETE rather than TRUNCATE, like load-lab-verb-pairs.ts: the
 * site keeps reading the old forms until COMMIT, and an empty or broken file
 * rolls back. Reports how many of the lab's verbs have no forms.
 */
async function run(): Promise<void> {
  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  const filePath = path.join(getDataDir(), 'verb_forms.tsv');

  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM verb_forms');

    console.log(`loading verb forms from ${filePath}`);
    const lines = createInterface({ input: createReadStream(filePath, 'utf8'), crlfDelay: Infinity });
    let batch: VerbFormsRow[] = [];
    let read = 0;
    let malformed = 0;
    for await (const line of lines) {
      if (!line.trim()) continue;
      read += 1;
      const row = parseVerbFormsLine(line);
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

    assertFormsLoadable(read - malformed, malformed);

    const { rows: loaded } = await client.query<{ n: string }>('SELECT count(*) AS n FROM verb_forms');
    const { rows: missing } = await client.query<{ verb: string }>(
      `SELECT DISTINCT regexp_replace(p.verb, '^sich ', '') AS verb
         FROM lab_verb_pairs p
        WHERE NOT EXISTS (SELECT 1 FROM verb_forms f WHERE f.verb = regexp_replace(p.verb, '^sich ', ''))`,
    );
    const { rows: labVerbs } = await client.query<{ n: string }>(
      `SELECT count(DISTINCT regexp_replace(verb, '^sich ', '')) AS n FROM lab_verb_pairs`,
    );
    await client.query('COMMIT');

    console.log(
      `done: ${Number(loaded[0].n).toLocaleString()} verb forms loaded, ${malformed} malformed lines; ` +
        `${missing.length.toLocaleString()} of ${Number(labVerbs[0].n).toLocaleString()} lab verbs have no forms` +
        (missing.length > 0 ? ` (e.g. ${missing.slice(0, 15).map((m) => m.verb).join(', ')})` : ''),
    );
    await client.query('VACUUM ANALYZE verb_forms');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('load-verb-forms failed:', err);
  process.exitCode = 1;
});
