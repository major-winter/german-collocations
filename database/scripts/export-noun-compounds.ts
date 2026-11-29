import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Client } from 'pg';
import {
  findHeads,
  FUGEN,
  MIN_COMPOUND_FREQ,
  MIN_HEAD_FREQ,
  MIN_HEAD_LETTERS,
  MIN_PREFIX_FREQ,
  MIN_PREFIX_LETTERS,
} from '../src/nounCompounds.ts';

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

/**
 * Writes noun_compounds.tsv and noun_compounds.manifest from the loaded corpus
 * lemmas - decision #104. Reads only; the rule itself is src/nounCompounds.ts,
 * so the tests and the export cannot disagree. Offline, on a laptop: the VM
 * only loads the file.
 */
async function run(): Promise<void> {
  const client = new Client({ connectionString: getDatabaseUrl() });
  await client.connect();
  try {
    // Noun lemmas of frequency >= the prefix floor (the lowest floor any role
    // needs), with whether a words row exists for the page link.
    const { rows } = await client.query<{ lemma: string; frequency: number; in_words: boolean }>(
      `SELECT l.lemma, f.frequency,
              EXISTS (SELECT 1 FROM words w WHERE w.word = l.lemma) AS in_words
       FROM lemmas l
       JOIN lemma_dominant_pos p ON p.lemma_id = l.id AND p.pos = 'NOUN' AND p.share >= 0.5
       JOIN lemma_frequency f ON f.lemma_id = l.id
       WHERE f.frequency >= $1`,
      [MIN_PREFIX_FREQ],
    );
    const nouns = new Map(rows.map((r) => [r.lemma, r.frequency]));

    const out: { head: string; compound: string; frequency: number }[] = [];
    let droppedNotInWords = 0;
    for (const row of rows) {
      if (row.frequency < MIN_COMPOUND_FREQ) continue;
      for (const { head } of findHeads(row.lemma, nouns)) {
        if (!row.in_words) {
          droppedNotInWords += 1;
          continue;
        }
        out.push({ head, compound: row.lemma, frequency: row.frequency });
      }
    }
    out.sort((a, b) => a.head.localeCompare(b.head, 'de') || b.frequency - a.frequency || a.compound.localeCompare(b.compound, 'de'));

    const tsv = out.map((r) => `${r.head}\t${r.compound}\t${r.frequency}\n`).join('');
    const tsvPath = path.join(getDataDir(), 'noun_compounds.tsv');
    await writeFile(tsvPath, tsv);
    const heads = new Set(out.map((r) => r.head)).size;
    const manifest = [
      `date=${new Date().toISOString().slice(0, 10)}`,
      `rows=${out.length}`,
      `heads=${heads}`,
      `md5=${createHash('md5').update(tsv).digest('hex')}`,
      `dropped_not_in_words=${droppedNotInWords}`,
      `min_compound_freq=${MIN_COMPOUND_FREQ}`,
      `min_prefix_freq=${MIN_PREFIX_FREQ}`,
      `min_head_freq=${MIN_HEAD_FREQ}`,
      `min_prefix_letters=${MIN_PREFIX_LETTERS}`,
      `min_head_letters=${MIN_HEAD_LETTERS}`,
      `fugen=${FUGEN.join(',')}`,
      '',
    ].join('\n');
    await writeFile(path.join(getDataDir(), 'noun_compounds.manifest'), manifest);
    console.log(`wrote ${out.length.toLocaleString()} rows, ${heads.toLocaleString()} heads to ${tsvPath}`);
    console.log(manifest);
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error('export-noun-compounds failed:', err);
  process.exitCode = 1;
});
