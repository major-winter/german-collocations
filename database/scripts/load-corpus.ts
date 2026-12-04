import { requireCorpusPrefix } from '../src/corpus.ts';
import { loadCorpus } from '../src/load/corpusLoad.ts';

// Laptop only (decision #113): builds TARGET_DATABASE beside the database
// DATABASE_URL names. Production gets a dump of the result and a swap of names.

// Node as a container's PID 1 ignores both without a handler.
const stop = new AbortController();
for (const name of ['SIGINT', 'SIGTERM'] as const) {
  process.once(name, () => stop.abort(new Error(`stopped by ${name}`)));
}

async function main(): Promise<void> {
  const liveUrl = process.env.DATABASE_URL;
  if (!liveUrl) throw new Error('DATABASE_URL is not set');
  await loadCorpus({
    liveUrl,
    target: process.env.TARGET_DATABASE || 'collocations_new',
    dataDir: process.env.DATA_DIR ?? '/data',
    prefix: requireCorpusPrefix(process.env),
    signal: stop.signal,
  });
}

main().catch((err: unknown) => {
  console.error('load-corpus failed:', err);
  process.exitCode = 1;
});
