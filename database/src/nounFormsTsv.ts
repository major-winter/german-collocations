// Parsing for noun_forms.tsv, written offline by tools/noun-forms/
// extract_noun_forms.py from the German Wiktionary extract (decision #101).
// Tab-separated, no header:
//
//   noun  genitiv  plural  kein_plural
//
// genitiv and plural are empty where nothing is shown ("Worte / Wörter" holds
// two plurals); kein_plural is t or f. A row that says nothing at all is
// malformed. A malformed line parses to null, which stops the load
// (load/tableLoad.ts).

export interface NounFormsRow {
  noun: string;
  genitiv: string | null;
  plural: string | null;
  keinPlural: boolean;
}

export function parseNounFormsLine(line: string): NounFormsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 4) return null;

  const [noun, genitiv, plural, flag] = fields;
  if (!noun) return null;
  if (flag !== 't' && flag !== 'f') return null;
  const keinPlural = flag === 't';
  if (!genitiv && !plural && !keinPlural) return null;

  return { noun, genitiv: genitiv || null, plural: plural || null, keinPlural };
}
