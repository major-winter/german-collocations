import { Client } from 'pg';
import type { Source } from './sourceTables.ts';
import { replaceTables } from './tableLoad.ts';

/** Replaces one source's tables on the database DATABASE_URL names. */
export async function runSource(source: Source): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await replaceTables(client, source.tables, async () => {
      const counts = await source.load(client, process.env.DATA_DIR ?? '/data');
      const rows = counts.map((c) => c.loaded.toLocaleString()).join(' + ');
      console.log(`done: ${rows} rows loaded; replaced ${source.tables.join(', ')}`);
    });
  } finally {
    await client.end();
  }
}

/** A loader script: run, and fail the process on any error. */
export function runSourceScript(source: Source): void {
  runSource(source).catch((err: unknown) => {
    console.error(`${source.tables.join(', ')}: load failed, the old rows are unchanged:`, err);
    process.exitCode = 1;
  });
}
