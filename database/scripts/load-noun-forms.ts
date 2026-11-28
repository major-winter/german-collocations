import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import path from 'node:path';
import { Client } from 'pg';
import { assertNounFormsLoadable, parseNounFormsLine, type NounFormsRow } from '../src/nounFormsTsv.ts';

const BATCH_SIZE = 1000;
const COLUMNS = ['noun', 'genitiv', 'plural', 'kein_plural'];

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

async function insertBatch(client: Client, rows: NounFormsRow[]): Promise<void> {
  if (rows.length === 0) return;
  const placeholders = rows
    .map((_, r) => `(${COLUMNS.map((_, c) => `$${r * COLUMNS.length + c + 1}`).join(', ')})`)
    .join(', ');
  await client.query(
    `INSERT INTO noun_forms (${COLUMNS.join(', ')}) VALUES ${placeholders} ON CONFLICT (noun) DO NOTHING`,
    rows.flatMap((row) => [row.noun, row.genitiv, row.plural, row.keinPlural]),
  );
}

/**
 * Replaces noun_forms (migration 021) with noun_forms.tsv, written offline by
 * tools/noun-forms/extract_noun_forms.py - decision #101. One transaction,
 * DELETE rather than TRUNCATE, like load-verb-forms.ts: the site keeps reading
 * the old forms until COMMIT, and an empty or broken file rolls back. Reports
 * how many of the lab's nouns have no forms.
 */
async function run(): Promise<void> {
  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  const filePath = path.join(getDataDir(), 'noun_forms.tsv');

  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM noun_forms');

    console.log(`loading noun forms from ${filePath}`);
    const lines = createInterface({ input: createReadStream(filePath, 'utf8'), crlfDelay: Infinity });
    let batch: NounFormsRow[] = [];
    let read = 0;
    let malformed = 0;
    for await (const line of lines) {
      if (!line.trim()) continue;
      read += 1;
      const row = parseNounFormsLine(line);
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

    assertNounFormsLoadable(read - malformed, malformed);

    const { rows: loaded } = await client.query<{ n: string }>('SELECT count(*) AS n FROM noun_forms');
    const { rows: missing } = await client.query<{ n: string }>(
      `SELECT count(*) AS n FROM lab_noun_genders g WHERE NOT EXISTS (SELECT 1 FROM noun_forms f WHERE f.noun = g.noun)`,
    );
    const { rows: labNouns } = await client.query<{ n: string }>('SELECT count(*) AS n FROM lab_noun_genders');
    await client.query('COMMIT');

    console.log(
      `done: ${Number(loaded[0].n).toLocaleString()} noun forms loaded, ${malformed} malformed lines; ` +
        `${Number(missing[0].n).toLocaleString()} of ${Number(labNouns[0].n).toLocaleString()} lab nouns have no forms`,
    );
    await client.query('VACUUM ANALYZE noun_forms');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('load-noun-forms failed:', err);
  process.exitCode = 1;
});
