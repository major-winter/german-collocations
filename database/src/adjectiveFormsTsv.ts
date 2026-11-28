// Parsing for adjective_forms.tsv, written offline by tools/noun-forms/
// extract_noun_forms.py (decision #101). Tab-separated, no header:
//
//   adjective  komparativ  superlativ
//   gut        besser      am besten
//
// A malformed line parses to null; load-adjective-forms.ts counts those and
// refuses a broken file.

export interface AdjectiveFormsRow {
  adjective: string;
  komparativ: string;
  superlativ: string;
}

// Above this share of malformed lines the file is treated as broken.
const MAX_MALFORMED_SHARE = 0.01;

export function parseAdjectiveFormsLine(line: string): AdjectiveFormsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 3) return null;

  const [adjective, komparativ, superlativ] = fields;
  if (!adjective || !komparativ || !superlativ) return null;

  return { adjective, komparativ, superlativ };
}

/** Throws unless the file is worth replacing the live adjective forms with. */
export function assertAdjectiveFormsLoadable(rowCount: number, malformedCount: number): void {
  if (rowCount === 0) {
    throw new Error('no adjective forms in the file - refusing to replace the live forms');
  }
  if (malformedCount > rowCount * MAX_MALFORMED_SHARE) {
    throw new Error(
      `${malformedCount.toLocaleString()} malformed lines against ${rowCount.toLocaleString()} rows ` +
        `(over ${MAX_MALFORMED_SHARE * 100}%) - refusing to load a broken file`,
    );
  }
}
