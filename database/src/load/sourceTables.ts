import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseAdjectiveFormsLine } from '../adjectiveFormsTsv.ts';
import { parseExampleLine, parseGenderLine, parseManifest, parsePairLine } from '../labVerbPairsTsv.ts';
import { parseNounCompoundsLine } from '../nounCompoundsTsv.ts';
import { parseNounDeclensionsLine } from '../nounDeclensionsTsv.ts';
import { parseNounFormsLine } from '../nounFormsTsv.ts';
import { parseVerbFormsLine } from '../verbFormsTsv.ts';
import { particleVerbRows, type ParticleVerbCandidate } from '../particleVerbs.ts';
import { loadableRows, parseReview } from '../wordPrepositionsReview.ts';
import { keptPairs, parseAdverbExampleLine, parseAdverbReview, type AdverbExampleRow } from '../adverbVerbsReview.ts';
import { linesOf } from './corpusTables.ts';
import { loadTable, type LoadClient, type LoadCounts, type Unloaded } from './tableLoad.ts';

// The tables that do not come from the corpus package. Each is loaded by its
// own script on a live database (replaceTables) and by a corpus load.
// All files measured 2026-12-01: no malformed, missing or duplicate row.

export interface Source {
  /** In the order their rows must be deleted. */
  tables: readonly string[];
  load: (client: LoadClient, dataDir: string) => Promise<LoadCounts[]>;
  /** Figures for the operator, read after the load. */
  report?: (client: LoadClient) => Promise<string[]>;
}

/** A parsed row as column values, or malformed. */
function orMalformed<Row>(row: Row | null, values: (row: Row) => unknown[]): unknown[] | Unloaded {
  return row === null ? 'malformed' : values(row);
}

function oneFile<Row>(
  file: string,
  table: string,
  columns: readonly string[],
  parse: (line: string) => Row | null,
  values: (row: Row) => unknown[],
  report?: Source['report'],
): Source {
  return {
    tables: [table],
    report,
    load: async (client, dataDir) => [
      await loadTable(client, {
        name: file,
        table,
        columns,
        lines: linesOf(path.join(dataDir, file)),
        read: (line) => orMalformed(parse(line), values),
      }),
    ],
  };
}

export const verbForms = oneFile(
  'verb_forms.tsv',
  'verb_forms',
  ['verb', 'praesens', 'praeteritum', 'partizip', 'hilfsverb'],
  parseVerbFormsLine,
  (r) => [r.verb, r.praesens, r.praeteritum, r.partizip, r.hilfsverb],
  async (client) => {
    const { rows } = await client.query<{ verb: string; has_forms: boolean }>(
      `SELECT v.verb, EXISTS (SELECT 1 FROM verb_forms f WHERE f.verb = v.verb) AS has_forms
       FROM (SELECT DISTINCT regexp_replace(verb, '^sich ', '') AS verb FROM lab_verb_pairs) v`,
    );
    const without = rows.filter((row) => !row.has_forms).map((row) => row.verb);
    const some = without.length > 0 ? ` (e.g. ${without.slice(0, 15).join(', ')})` : '';
    return [`${without.length} of ${rows.length} lab verbs have no forms${some}`];
  },
);

export const nounForms = oneFile(
  'noun_forms.tsv',
  'noun_forms',
  ['noun', 'genitiv', 'plural', 'kein_plural'],
  parseNounFormsLine,
  (r) => [r.noun, r.genitiv, r.plural, r.keinPlural],
  async (client) => {
    const { rows } = await client.query<{ missing: number; total: number }>(
      `SELECT count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM noun_forms f WHERE f.noun = g.noun))::int AS missing,
              count(*)::int AS total FROM lab_noun_genders g`,
    );
    return [`${rows[0].missing} of ${rows[0].total} lab nouns have no forms`];
  },
);

export const nounDeclensions = oneFile(
  'noun_declensions.tsv',
  'noun_declensions',
  ['noun', 'nom_sg', 'akk_sg', 'dat_sg', 'gen_sg', 'nom_pl', 'akk_pl', 'dat_pl', 'gen_pl'],
  parseNounDeclensionsLine,
  (r) => [r.noun, ...r.singular, ...(r.plural ?? [null, null, null, null])],
  async (client) => {
    const { rows } = await client.query<{ missing: number; total: number }>(
      `SELECT count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM noun_declensions d WHERE d.noun = g.noun))::int AS missing,
              count(*)::int AS total FROM lab_noun_genders g`,
    );
    return [`${rows[0].missing} of ${rows[0].total} lab nouns have no declension`];
  },
);

export const adjectiveForms = oneFile(
  'adjective_forms.tsv',
  'adjective_forms',
  ['adjective', 'komparativ', 'superlativ'],
  parseAdjectiveFormsLine,
  (r) => [r.adjective, r.komparativ, r.superlativ],
);

export const nounCompounds = oneFile(
  'noun_compounds.tsv',
  'noun_compounds',
  ['head', 'compound', 'frequency'],
  parseNounCompoundsLine,
  (r) => [r.head, r.compound, r.frequency],
  async (client) => {
    const { rows } = await client.query<{ n: number }>('SELECT count(DISTINCT head)::int AS n FROM noun_compounds');
    return [`${rows[0].n} heads`];
  },
);

/** The committed review files, part of the image (decision #106). */
export function reviewPath(file: string): string {
  return path.join(process.env.REVIEWS_DIR ?? path.join(import.meta.dirname, '..', '..', 'reviews'), file);
}

export const wordPrepositions: Source = {
  tables: ['word_prepositions'],
  load: async (client) => {
    const rows = loadableRows(parseReview(await readFile(reviewPath('word_prepositions.tsv'), 'utf8')));
    return [
      await loadTable(client, {
        name: 'reviews/word_prepositions.tsv',
        table: 'word_prepositions',
        columns: ['word_class', 'head', 'rank', 'preposition', 'grammatical_case'],
        lines: rows.map((_, i) => String(i)),
        read: (i) => {
          const row = rows[Number(i)];
          return [row.wordClass, row.head, row.rank, row.preposition, row.case];
        },
      }),
    ];
  },
};

// Measured 2026-12-04: one kept pair of 6,212 (6,187 after the drops of 2026-12-04) lost its only sentence to the
// rejected-sentence list (schnell reifen). More than this share is a broken copy.
const MAX_ADVERB_PAIRS_WITHOUT_SENTENCE = 0.01;

/**
 * Decision #126: the kept adverb + verb pairs of the review file (in the
 * image), each with its sentences from data/adverb_verb_examples.tsv. A kept
 * pair without a sentence is left out; sentences of other pairs are filtered.
 */
export const adverbVerbs: Source = {
  tables: ['adverb_verb_examples', 'adverb_verbs'],
  load: async (client, dataDir) => {
    const kept = keptPairs(parseAdverbReview(await readFile(reviewPath('adverb_verbs.tsv'), 'utf8')));
    const keyOf = (row: { verb: string; adverb: string }) => `${row.verb}\t${row.adverb}`;
    const keptKeys = new Set(kept.map(keyOf));
    const examples: AdverbExampleRow[] = [];
    for await (const line of linesOf(path.join(dataDir, 'adverb_verb_examples.tsv'))) {
      if (!line.trim()) continue;
      const row = parseAdverbExampleLine(line);
      if (row === null) throw new Error(`adverb_verb_examples.tsv: malformed line: ${line.slice(0, 200)}`);
      examples.push(row);
    }
    const withSentence = new Set(examples.map(keyOf));

    const pairs = await loadTable(client, {
      name: 'reviews/adverb_verbs.tsv',
      table: 'adverb_verbs',
      columns: ['verb', 'adverb', 'phrase', 'score', 'pair_freq'],
      lines: kept.map((_, i) => String(i)),
      maxMissingShare: MAX_ADVERB_PAIRS_WITHOUT_SENTENCE,
      read: (i) => {
        const row = kept[Number(i)];
        if (!withSentence.has(keyOf(row))) return 'missing';
        return [row.verb, row.adverb, row.phrase, row.score, row.frequency];
      },
    });
    const sentences = await loadTable(client, {
      name: 'adverb_verb_examples.tsv',
      table: 'adverb_verb_examples',
      columns: ['verb', 'adverb', 'rank', 'sentence', 'adverb_surface', 'verb_surface'],
      lines: examples.map((_, i) => String(i)),
      read: (i) => {
        const row = examples[Number(i)];
        if (!keptKeys.has(keyOf(row))) return 'filtered';
        return [row.verb, row.adverb, row.rank, row.sentence, row.adverbSurface, row.verbSurface];
      },
    });
    return [pairs, sentences];
  },
  report: async (client) => {
    const { rows } = await client.query<{ verbs: number; three: number }>(
      `SELECT count(*)::int AS verbs, count(*) FILTER (WHERE n >= 3)::int AS three
       FROM (SELECT regexp_replace(verb, '^sich ', '') AS verb, count(*) AS n FROM adverb_verbs GROUP BY 1) v`,
    );
    return [`${rows[0].verbs} verbs have adverbs, ${rows[0].three} of them three or more`];
  },
};

/**
 * Decision #130: derived from verb_forms and the lab tables, so it runs after
 * both and must be rerun after either is reloaded on its own. Reads no file.
 */
export const particleVerbs: Source = {
  tables: ['particle_verbs'],
  load: async (client) => {
    const { rows: candidates } = await client.query<ParticleVerbCandidate>(
      `WITH split AS (
         SELECT verb, praesens FROM verb_forms WHERE praesens LIKE '% %'
       ), freq AS (
         SELECT regexp_replace(verb, '^sich ', '') AS verb, sum(pair_freq)::int AS frequency
         FROM lab_verb_pairs GROUP BY 1
       ), surfaces AS (
         SELECT verb, jsonb_agg(jsonb_build_object('surface', surface, 'count', count)) AS surfaces
         FROM (SELECT regexp_replace(verb, '^sich ', '') AS verb, verb_surface AS surface, count(*)::int AS count
               FROM lab_verb_pair_examples GROUP BY 1, 2) s
         GROUP BY verb
       )
       SELECT s.verb, s.praesens, coalesce(f.frequency, 0) AS frequency, coalesce(x.surfaces, '[]'::jsonb) AS surfaces
       FROM split s
       LEFT JOIN freq f ON f.verb = s.verb
       LEFT JOIN surfaces x ON x.verb = s.verb`,
    );
    const { rows: all } = await client.query<{ verb: string }>('SELECT verb FROM verb_forms');
    const rows = particleVerbRows(candidates, new Set(all.map((row) => row.verb)));
    return [
      await loadTable(client, {
        name: 'particle_verbs (derived from verb_forms and lab_verb_pairs)',
        table: 'particle_verbs',
        columns: ['verb', 'base', 'particle', 'frequency'],
        lines: rows.map((_, i) => String(i)),
        read: (i) => {
          const row = rows[Number(i)];
          return [row.verb, row.base, row.particle, row.frequency];
        },
      }),
    ];
  },
  report: async (client) => {
    const { rows } = await client.query<{ verbs: number; bases: number }>(
      'SELECT count(*)::int AS verbs, count(DISTINCT base)::int AS bases FROM particle_verbs',
    );
    return [
      `${rows[0].verbs} particle verbs under ${rows[0].bases} base verbs`,
      'rerun load-particle-verbs after load-verb-forms or load-lab-verb-pairs',
    ];
  },
};

const pairKey = (row:{ relation: string; verb: string; prep: string; noun: string }) =>
  `${row.relation}\t${row.verb}\t${row.prep}\t${row.noun}`;

/**
 * `colloc export`'s three files (decision #60). A file cut short at a line
 * boundary has no malformed line, so only the manifest's counts catch it.
 */
export const labVerbPairs: Source = {
  tables: ['lab_verb_pair_examples', 'lab_verb_pairs', 'lab_noun_genders'],
  load: async (client, dataDir) => {
    const manifestPath = path.join(dataDir, 'lab_verb_pairs.manifest');
    const manifest = parseManifest(await readFile(manifestPath, 'utf8').catch(() => ''));
    if (!manifest) {
      throw new Error(
        `no readable manifest at ${manifestPath}: it needs pairs, examples and genders lines; ` +
          're-export with a `colloc export` that writes lab_noun_genders.tsv and copy all four files',
      );
    }

    const keys = new Set<string>();
    const pairs = await loadTable(client, {
      name: 'lab_verb_pairs.tsv',
      table: 'lab_verb_pairs',
      columns: ['relation', 'verb', 'prep', 'noun', 'phrase_noun', 'score', 'pair_freq', 'pmi', 'noun_share', 'phrase_case'],
      lines: linesOf(path.join(dataDir, 'lab_verb_pairs.tsv')),
      expectedLines: manifest.pairs,
      read: (line) =>
        orMalformed(parsePairLine(line), (r) => {
          keys.add(pairKey(r));
          return [r.relation, r.verb, r.prep, r.noun, r.phraseNoun, r.score, r.pairFreq, r.pmi, r.nounShare, r.phraseCase];
        }),
    });
    const examples = await loadTable(client, {
      name: 'lab_verb_pair_examples.tsv',
      table: 'lab_verb_pair_examples',
      columns: ['relation', 'verb', 'prep', 'noun', 'rank', 'sentence', 'verb_surface', 'noun_surface'],
      lines: linesOf(path.join(dataDir, 'lab_verb_pair_examples.tsv')),
      expectedLines: manifest.examples,
      mayBeEmpty: manifest.examples === 0,
      read: (line) => {
        const r = parseExampleLine(line);
        if (r === null) return 'malformed';
        if (!keys.has(pairKey(r))) return 'missing';
        return [r.relation, r.verb, r.prep, r.noun, r.rank, r.sentence, r.verbSurface, r.nounSurface];
      },
    });
    const genders = await loadTable(client, {
      name: 'lab_noun_genders.tsv',
      table: 'lab_noun_genders',
      columns: ['noun', 'article'],
      lines: linesOf(path.join(dataDir, 'lab_noun_genders.tsv')),
      expectedLines: manifest.genders,
      read: (line) => orMalformed(parseGenderLine(line), (r) => [r.noun, r.article]),
    });
    return [pairs, examples, genders];
  },
};
