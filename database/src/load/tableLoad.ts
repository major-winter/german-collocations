// Every table is filled through here (decision #113): batching, the rules for
// bad rows, and the transaction. A source only says how a line becomes a row.

const BATCH_SIZE = 1000;

/** What a load needs of pg's Client. */
export interface LoadClient {
  query<Row extends object = object>(text: string, values?: unknown[]): Promise<{ rows: Row[] }>;
}

/**
 * malformed: the line is broken. missing: its word or lemma is not loaded.
 * filtered: left out on purpose (a stopword), never an error.
 */
export type Unloaded = 'malformed' | 'missing' | 'filtered';

export interface TableLoad {
  /** Names the source in messages. */
  name: string;
  table: string;
  columns: readonly string[];
  lines: AsyncIterable<string> | Iterable<string>;
  read: (line: string) => readonly unknown[] | Unloaded;
  /** Share of lines that may be missing, from a measurement. Default 0. */
  maxMissingShare?: number;
  /** The number of lines the source's manifest records. */
  expectedLines?: number;
  mayBeEmpty?: boolean;
}

export interface LoadCounts {
  lines: number;
  loaded: number;
  missing: number;
  filtered: number;
}

/**
 * Inserts every line of one source. Throws on a malformed line, a duplicate
 * key, too many missing rows or no rows at all; the caller owns the
 * transaction or the fresh database that makes a throw harmless.
 */
export async function loadTable(client: LoadClient, load: TableLoad): Promise<LoadCounts> {
  const { name, table, columns } = load;
  const counts: LoadCounts = { lines: 0, loaded: 0, missing: 0, filtered: 0 };
  let batch: (readonly unknown[])[] = [];

  const flush = async () => {
    if (batch.length === 0) return;
    const placeholders = batch
      .map((_, r) => `(${columns.map((_, c) => `$${r * columns.length + c + 1}`).join(', ')})`)
      .join(', ');
    await client.query(`INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders}`, batch.flat());
    counts.loaded += batch.length;
    batch = [];
  };

  for await (const line of load.lines) {
    if (!line.trim()) continue;
    counts.lines += 1;
    const row = load.read(line);
    if (row === 'malformed') {
      throw new Error(`${name}: malformed line ${counts.lines}: ${line.slice(0, 200)}`);
    }
    if (row === 'missing' || row === 'filtered') {
      counts[row] += 1;
      continue;
    }
    batch.push(row);
    if (batch.length >= BATCH_SIZE) await flush();
  }
  await flush();

  if (load.expectedLines !== undefined && counts.lines !== load.expectedLines) {
    throw new Error(`${name}: read ${counts.lines} lines, manifest says ${load.expectedLines}`);
  }
  const limit = load.maxMissingShare ?? 0;
  if (counts.missing > counts.lines * limit) {
    throw new Error(
      `${name}: ${counts.missing} of ${counts.lines} lines have no loaded word, lemma or pair ` +
        `(${((100 * counts.missing) / counts.lines).toFixed(2)} %, limit ${100 * limit} %)`,
    );
  }
  if (counts.loaded === 0 && !load.mayBeEmpty) throw new Error(`${name}: no rows to load`);
  return counts;
}

/**
 * Replaces the rows of some tables in one transaction. DELETE, not TRUNCATE,
 * which would lock readers out: the site keeps reading the old rows until
 * COMMIT, and a failed load changes nothing.
 */
export async function replaceTables(
  client: LoadClient,
  tables: readonly string[],
  load: () => Promise<void>,
): Promise<void> {
  await client.query('BEGIN');
  try {
    for (const table of tables) await client.query(`DELETE FROM ${table}`);
    await load();
    await client.query('COMMIT');
  } catch (err) {
    // A lost connection rolls back by itself and must not hide the first error.
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  }
}
