import { Client } from 'pg';
import type { Source } from './sourceTables.ts';
import { replaceTables, type LoadCounts } from './tableLoad.ts';

/** Replaces one source's tables on the database DATABASE_URL names. */
async function runSource(source: Source): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const tables = source.tables.join(', ');
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    let counts: LoadCounts[] = [];
    let committing = false;
    try {
      await replaceTables(client, source.tables, async () => {
        counts = await source.load(client, process.env.DATA_DIR ?? '/data');
        committing = true;
      });
    } catch (err) {
      const outcome = committing ? 'COMMIT failed, check which rows are there' : 'the old rows are unchanged';
      throw new Error(`${tables}: load failed, ${outcome}`, { cause: err });
    }
    console.log(`done: ${counts.map((c) => c.loaded.toLocaleString('en-US')).join(' + ')} rows loaded; replaced ${tables}`);
    try {
      for (const note of (await source.report?.(client)) ?? []) console.log(note);
      for (const table of source.tables) await client.query(`VACUUM ANALYZE ${table}`);
    } catch (err) {
      throw new Error(`${tables}: the new rows are live, but the report or VACUUM ANALYZE failed`, { cause: err });
    }
  } finally {
    await client.end().catch(() => {});
  }
}

/** A loader script: run, and fail the process on any error. */
export function runSourceScript(source: Source): void {
  runSource(source).catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  });
}
