// Parsing for noun_declensions.tsv, written offline by tools/noun-forms/
// (the noun declension design, docs/superpowers/specs/2026-12-03-noun-declension-design.md).
// Tab-separated, no header, nine fields:
//
//   noun  nom_sg akk_sg dat_sg gen_sg  nom_pl akk_pl dat_pl gen_pl
//
// The four singular fields are always filled. The four plural fields are
// either all filled or all empty (a singular-only noun). Anything else is
// malformed and parses to null, which stops the load (load/tableLoad.ts).

type Four = [string, string, string, string];

export interface NounDeclensionsRow {
  noun: string;
  singular: Four;
  plural: Four | null;
}

export function parseNounDeclensionsLine(line: string): NounDeclensionsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 9) return null;

  const [noun, ...cells] = fields;
  const singular = cells.slice(0, 4) as Four;
  const plural = cells.slice(4) as Four;
  if (!noun || singular.some((cell) => !cell)) return null;

  const filled = plural.filter((cell) => cell).length;
  if (filled === 0) return { noun, singular, plural: null };
  if (filled !== 4) return null;
  return { noun, singular, plural };
}
