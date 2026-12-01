import { requireCorpusPrefix } from '../src/corpus.ts';
import { loadCorpus } from '../src/load/corpusLoad.ts';

// Laptop only (decision #113): builds TARGET_DATABASE beside the database
// DATABASE_URL names. Production gets a dump of the result and a swap of names.

async function main(): Promise<void> {
  const liveUrl = process.env.DATABASE_URL;
  if (!liveUrl) throw new Error('DATABASE_URL is not set');
  await loadCorpus({
    liveUrl,
    target: process.env.TARGET_DATABASE || 'collocations_new',
    dataDir: process.env.DATA_DIR ?? '/data',
    prefix: requireCorpusPrefix(process.env),
  });
}

main().catch((err: unknown) => {
  console.error('load-corpus failed:', err);
  process.exitCode = 1;
});
