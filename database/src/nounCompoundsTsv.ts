// Parsing for noun_compounds.tsv, written offline by
// scripts/export-noun-compounds.ts from the dev database (decision #104).
// Tab-separated, no header:
//
//   head  compound  frequency
//
// A malformed line parses to null, which stops the load (load/tableLoad.ts).

export interface NounCompoundsRow {
  head: string;
  compound: string;
  frequency: number;
}

export function parseNounCompoundsLine(line: string): NounCompoundsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 3) return null;

  const [head, compound, count] = fields;
  if (!head || !compound || compound.length <= head.length) return null;
  if (!/^[1-9][0-9]*$/.test(count)) return null;

  return { head, compound, frequency: Number(count) };
}
