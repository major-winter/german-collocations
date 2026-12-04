import type { LoadClient } from './tableLoad.ts';

// The unknown-row limits catch derived files that are too big for the words.
// Files of a smaller package pass them, their words being a subset, so their
// token totals are compared too. Measured on deu_news_2025_1M, 2026-12-01; the
// 100K package has 15 % of its tokens.
export const TOKEN_SHARES = [
  { name: 'word_pos.tsv', part: 'SELECT sum(count) FROM word_pos', whole: 'SELECT sum(frequency) FROM words', expected: 0.967 },
  { name: 'word_lemma.tsv', part: 'SELECT sum(count) FROM word_lemmas', whole: 'SELECT sum(frequency) FROM words', expected: 0.967 },
  { name: 'lemma_collocations.tsv', part: 'SELECT sum(cooccurrence) FROM lemma_collocations', whole: 'SELECT sum(frequency) FROM words', expected: 0.639 },
  { name: 'adjective_attribute.tsv', part: 'SELECT sum(count) FROM adjective_attributes', whole: "SELECT sum(count) FROM word_pos WHERE pos = 'ADJ'", expected: 0.971 },
  { name: 'verb_preposition.tsv', part: 'SELECT sum(count) FROM verb_prepositions', whole: "SELECT sum(count) FROM word_pos WHERE pos = 'ADP'", expected: 0.525 },
] as const;

// Tight enough for a file cut short. Measured on one package only: a package
// of another year may need new values, and then fails instead of passing.
const TOLERANCE = 0.05;

export function assertTokenShare(name: string, share: number, expected: number): void {
  if (!(Math.abs(share / expected - 1) <= TOLERANCE)) {
    throw new Error(
      `${name}: its counts are ${(100 * share).toFixed(1)} % of the corpus's, expected about ` +
        `${(100 * expected).toFixed(1)} %: it is cut short or from another corpus package`,
    );
  }
}

export async function assertOnePackage(client: LoadClient): Promise<void> {
  for (const { name, part, whole, expected } of TOKEN_SHARES) {
    const { rows } = await client.query<{ share: number | null }>(`SELECT ((${part})::float8 / (${whole})) AS share`);
    assertTokenShare(name, rows[0].share ?? 0, expected);
  }
  const { rows } = await client.query<{ n: number }>(`
    SELECT count(*)::int AS n
    FROM (SELECT DISTINCT noun_lemma_id, adjective_lemma_id FROM adjective_attribute_examples) e
    FULL JOIN adjective_attributes a USING (noun_lemma_id, adjective_lemma_id)
    WHERE e.noun_lemma_id IS NULL OR a.noun_lemma_id IS NULL`);
  if (rows[0].n > 0) {
    throw new Error(
      `adjective_attribute_examples.tsv: ${rows[0].n} pairs are only in it or only in adjective_attribute.tsv: ` +
        'one of them is cut short or from another corpus package',
    );
  }
}
