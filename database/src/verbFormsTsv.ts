// Parsing for verb_forms.tsv, written offline by tools/verb-forms/
// extract_verb_forms.py from the German Wiktionary extract (decision #94).
// Tab-separated, no header:
//
//   verb  praesens  praeteritum  partizip  hilfsverb
//
// praesens is the er/sie/es form and praeteritum the first-person-singular
// (= third-person) form, both with a separable particle after the verb
// ("fängt an"). hilfsverb is haben, sein or beide. A malformed line parses to
// null; load-verb-forms.ts counts those and refuses a broken file.

export const AUXILIARIES = ['haben', 'sein', 'beide'] as const;
export type Auxiliary = (typeof AUXILIARIES)[number];

export interface VerbFormsRow {
  verb: string;
  praesens: string;
  praeteritum: string;
  partizip: string;
  hilfsverb: Auxiliary;
}

// Above this share of malformed lines the file is treated as broken.
const MAX_MALFORMED_SHARE = 0.01;

export function parseVerbFormsLine(line: string): VerbFormsRow | null {
  const fields = line.split('\t');
  if (fields.length !== 5) return null;

  const [verb, praesens, praeteritum, partizip, hilfsverb] = fields;
  if (!verb || !praesens || !praeteritum || !partizip) return null;
  if (!(AUXILIARIES as readonly string[]).includes(hilfsverb)) return null;

  return { verb, praesens, praeteritum, partizip, hilfsverb: hilfsverb as Auxiliary };
}

/** Throws unless the file is worth replacing the live verb forms with. */
export function assertFormsLoadable(rowCount: number, malformedCount: number): void {
  if (rowCount === 0) {
    throw new Error('no verb forms in the file - refusing to replace the live forms');
  }
  if (malformedCount > rowCount * MAX_MALFORMED_SHARE) {
    throw new Error(
      `${malformedCount.toLocaleString()} malformed lines against ${rowCount.toLocaleString()} rows ` +
        `(over ${MAX_MALFORMED_SHARE * 100}%) - refusing to load a broken file`,
    );
  }
}
