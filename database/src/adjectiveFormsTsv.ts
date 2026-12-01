// Parsing for adjective_forms.tsv, written offline by tools/noun-forms/
// extract_noun_forms.py (decision #101). Tab-separated, no header:
//
//   adjective  komparativ  superlativ
//   gut        besser      am besten
//
// A malformed line parses to null, which stops the load (load/tableLoad.ts).

export interface AdjectiveFormsRow {
  adjective: string;
  komparativ: string;
  superlativ: string;
}

export function parseAdjectiveFormsLine(line: string): AdjectiveFormsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 3) return null;

  const [adjective, komparativ, superlativ] = fields;
  if (!adjective || !komparativ || !superlativ) return null;

  return { adjective, komparativ, superlativ };
}
