import { Client } from "pg";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import path from "node:path";
import { requireCorpusPrefix } from "../src/corpus.ts";
import { isNonAlphabetic, isStopword } from "../src/filters.ts";

const DATA_DIR = process.env.DATA_DIR ?? "/data";
const BATCH_SIZE = 1000;

type WordRow = [id: number, word: string, frequency: number];
type CollocationRow = [
  leftWordId: number,
  rightWordId: number,
  cooccurrence: number,
  significance: number,
];

async function insertWordsBatch(
  client: Client,
  batch: WordRow[],
): Promise<void> {
  const placeholders = batch
    .map((_, i) => `($${i * 3 + 1}, $${i * 3 + 2}, $${i * 3 + 3})`)
    .join(", ");
  const values = batch.flat();

  await client.query(
    `INSERT INTO words (id, word, frequency)
     VALUES ${placeholders}
     ON CONFLICT DO NOTHING`,
    values,
  );
}

async function insertCollocationsBatch(
  client: Client,
  batch: CollocationRow[],
): Promise<void> {
  const placeholders = batch
    .map(
      (_, i) => `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`,
    )
    .join(", ");
  const values = batch.flat();

  await client.query(
    `INSERT INTO collocations (left_word_id, right_word_id, cooccurrence, significance)
     VALUES ${placeholders}
     ON CONFLICT DO NOTHING`,
    values,
  );
}

async function loadWords(
  client: Client,
  filePath: string,
): Promise<{ count: number; validIds: Set<number> }> {
  const rl = createInterface({
    input: createReadStream(filePath, "utf8"),
    crlfDelay: Infinity,
  });

  const batch: WordRow[] = [];
  const validIds = new Set<number>();
  let total = 0;

  for await (const line of rl) {
    if (!line.trim()) continue;
    const [id, word, frequency] = line.split("\t");
    if (isExcluded(word)) continue;

    const numId = Number(id);
    validIds.add(numId);
    batch.push([Number(id), word, Number(frequency)]);

    if (batch.length >= BATCH_SIZE) {
      await insertWordsBatch(client, batch);
      total += batch.length;
      batch.length = 0;
      if (total % 50000 === 0) console.log(`  ${total} words loaded...`);
    }
  }

  if (batch.length > 0) {
    await insertWordsBatch(client, batch);
    total += batch.length;
  }

  return {count :total, validIds};
}

function isExcluded(word: string): boolean {
  return isNonAlphabetic(word) || isStopword(word);
}

async function loadCollocations(
  client: Client,
  filePath: string,
  validIds: Set<number>,
): Promise<number> {
  const rl = createInterface({
    input: createReadStream(filePath, "utf8"),
    crlfDelay: Infinity,
  });

  const batch: CollocationRow[] = [];
  let total = 0;

  for await (const line of rl) {
    if (!line.trim()) continue;
    const [leftId, rightId, cooc, sig] = line.split("\t");
    if (!validIds.has(Number(leftId)) || !validIds.has(Number(rightId)))
      continue;
    batch.push([Number(leftId), Number(rightId), Number(cooc), Number(sig)]);

    if (batch.length >= BATCH_SIZE) {
      await insertCollocationsBatch(client, batch);
      total += batch.length;
      batch.length = 0;
      if (total % 50000 === 0) console.log(`  ${total} collocations loaded...`);
    }
  }

  if (batch.length > 0) {
    await insertCollocationsBatch(client, batch);
    total += batch.length;
  }

  return total;
}

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");

  const corpusPrefix = requireCorpusPrefix(process.env);
  const wordsFile = path.join(DATA_DIR, `${corpusPrefix}-words.txt`);
  const coFile = path.join(DATA_DIR, `${corpusPrefix}-co_n.txt`);

  const client = new Client({ connectionString: url });
  await client.connect();

  try {
    // Never on top of another load: ids differ between packages (#37, #111).
    const { rows } = await client.query<{ loaded: boolean }>("SELECT EXISTS (SELECT 1 FROM words) AS loaded");
    if (rows[0].loaded) throw new Error("words is not empty; a corpus load starts from an empty database (#37)");

    console.log("Loading words...");
    const { count: wordCount, validIds } = await loadWords(client, wordsFile);
    console.log(`Loaded ${wordCount} words.`);

    console.log("Loading collocations...");
    const coCount = await loadCollocations(client, coFile, validIds);
    console.log(`Loaded ${coCount} collocations.`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
