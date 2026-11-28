// Parsing for noun_forms.tsv, written offline by tools/noun-forms/
// extract_noun_forms.py from the German Wiktionary extract (decision #101).
// Tab-separated, no header:
//
//   noun  genitiv  plural  kein_plural
//
// genitiv and plural are empty where nothing is shown ("Worte / Wörter" holds
// two plurals); kein_plural is t or f. A row that says nothing at all is
// malformed. A malformed line parses to null; load-noun-forms.ts counts those
// and refuses a broken file.

export interface NounFormsRow {
  noun: string;
  genitiv: string | null;
  plural: string | null;
  keinPlural: boolean;
}

// Above this share of malformed lines the file is treated as broken.
const MAX_MALFORMED_SHARE = 0.01;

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

/** Throws unless the file is worth replacing the live noun forms with. */
export function assertNounFormsLoadable(rowCount: number, malformedCount: number): void {
  if (rowCount === 0) {
    throw new Error('no noun forms in the file - refusing to replace the live forms');
  }
  if (malformedCount > rowCount * MAX_MALFORMED_SHARE) {
    throw new Error(
      `${malformedCount.toLocaleString()} malformed lines against ${rowCount.toLocaleString()} rows ` +
        `(over ${MAX_MALFORMED_SHARE * 100}%) - refusing to load a broken file`,
    );
  }
}
