import type { Client } from "pg";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const MIGRATIONS_DIR = path.join(import.meta.dirname, "..", "migrations");

async function applyMigration(client: Client, filename: string): Promise<void> {
  const sql = await readFile(path.join(MIGRATIONS_DIR, filename), "utf8");
  try {
    await client.query("BEGIN");
    await client.query(sql);
    await client.query("INSERT INTO schema_migrations (filename) VALUES ($1)", [filename]);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  }
}

/** Applies every pending migration, in file name order. */
export async function migrate(client: Client, log: (message: string) => void): Promise<void> {
  await client.query(`
  CREATE TABLE IF NOT EXISTS schema_migrations (
    filename    text primary key,
    applied_at  timestamptz not null default now()
  )
`);
  const { rows } = await client.query<{ filename: string }>("SELECT filename FROM schema_migrations");
  const applied = new Set(rows.map((r) => r.filename));
  const pending = (await readdir(MIGRATIONS_DIR))
    .filter((f) => f.endsWith(".sql"))
    .filter((f) => !applied.has(f))
    .sort();

  if (pending.length === 0) {
    log("No pending migrations.");
    return;
  }
  for (const filename of pending) {
    log(`Applying ${filename}`);
    await applyMigration(client, filename);
  }
  log(`Applied ${pending.length} migration(s).`);
}
