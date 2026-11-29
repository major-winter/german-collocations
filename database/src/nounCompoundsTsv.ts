// Parsing for noun_compounds.tsv, written offline by
// scripts/export-noun-compounds.ts from the dev database (decision #104).
// Tab-separated, no header:
//
//   head  compound  frequency
//
// A malformed line parses to null; load-noun-compounds.ts counts those and
// refuses a broken file (the #94 and #101 pattern).

export interface NounCompoundsRow {
  head: string;
  compound: string;
  frequency: number;
}

// Above this share of malformed lines the file is treated as broken.
const MAX_MALFORMED_SHARE = 0.01;

export function parseNounCompoundsLine(line: string): NounCompoundsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 3) return null;

  const [head, compound, count] = fields;
  if (!head || !compound || compound.length <= head.length) return null;
  if (!/^[1-9][0-9]*$/.test(count)) return null;

  return { head, compound, frequency: Number(count) };
}

/** Throws unless the file is worth replacing the live compounds with. */
export function assertNounCompoundsLoadable(rowCount: number, malformedCount: number): void {
  if (rowCount === 0) {
    throw new Error('no noun compounds in the file - refusing to replace the live compounds');
  }
  if (malformedCount > rowCount * MAX_MALFORMED_SHARE) {
    throw new Error(
      `${malformedCount.toLocaleString()} malformed lines against ${rowCount.toLocaleString()} rows ` +
        `(over ${MAX_MALFORMED_SHARE * 100}%) - refusing to load a broken file`,
    );
  }
}
