import type { Pool } from "pg";
import type { AdjectiveLemma, CollocationCheckStore } from "../../application/ports/out/CollocationCheckStore.ts";
import type { Headword } from "../../application/ports/out/CollocationStore.ts";
import { MIN_ADJECTIVE_PAIR_COUNT, MIN_ATTESTED_FORM_USES, type AdjectiveCounts, type AdjectiveCount, type WrittenForm } from "../../domain/adjectiveCheck.ts";
import type { CheckPair, VerbCandidate } from "../../domain/collocationCheck.ts";
import type { OblPair } from "../../domain/prepositionCheck.ts";
import { GOVERNED_MIN_SHARE, GOVERNED_MIN_USES, type NounGrammar, type RequiredCase } from "../../domain/formCorrection.ts";
import { resolveHeadword } from "./headword.ts";

// Driven adapter for the collocation check (#70).

// Verb forms come from the lab's example sentences (indexed on
// verb_surface, migration 017). A lemma typed as such ("fällen") counts
// even without an example using that exact form.
const VERB_CANDIDATES_QUERY = `
  SELECT verb, count(*)::int AS uses
  FROM lab_verb_pair_examples
  WHERE verb_surface = $1
  GROUP BY verb
  UNION ALL
  SELECT DISTINCT verb, 0
  FROM lab_verb_pairs
  WHERE verb = $1 OR verb = 'sich ' || $1
`;

// All of a noun's object pairs, best-first. subjectScore is the same verb
// + noun as a subject pair (primary-key lookup). The verb's object share
// scans that verb's rows, so it is only computed where the subject-error
// filter can apply at all: subjectScore > score.
const OBJECT_PAIRS_QUERY = `
  WITH obj AS (
    SELECT o.verb, o.noun, o.phrase_noun, o.score, o.pair_freq, o.noun_share, o.pmi, o.phrase_case,
      (SELECT s.score FROM lab_verb_pairs s
       WHERE s.relation = 'nsubj' AND s.verb = o.verb AND s.prep = '' AND s.noun = o.noun) AS subject_score
    FROM lab_verb_pairs o
    WHERE o.relation = 'obj' AND o.noun = $1
  )
  SELECT verb, noun, phrase_noun AS "phraseNoun", score, subject_score AS "subjectScore",
    pair_freq AS "pairFreq", noun_share AS "nounShare", pmi, phrase_case AS "phraseCase",
    CASE WHEN subject_score > score THEN (
      SELECT (sum(v.pair_freq) FILTER (WHERE v.relation = 'obj'))::real
        / nullif(sum(v.pair_freq) FILTER (WHERE v.relation IN ('obj', 'nsubj')), 0)
      FROM lab_verb_pairs v
      WHERE v.verb = obj.verb
    ) END AS "verbObjectShare"
  FROM obj
  ORDER BY score DESC, verb
`;

// Decision #107: all of a noun's dative pairs, best-first. No subject-error
// filter: their verbs are hand-reviewed.
const DATIVE_PAIRS_QUERY = `
  SELECT verb, noun, phrase_noun AS "phraseNoun", score,
    pair_freq AS "pairFreq", noun_share AS "nounShare", pmi, phrase_case AS "phraseCase",
    NULL::real AS "subjectScore", NULL::real AS "verbObjectShare"
  FROM lab_verb_pairs
  WHERE relation = 'dat' AND noun = $1
  ORDER BY score DESC, verb
`;

// Decision #76: all of a noun's prepositional pairs, best-first; the domain
// drops the weak ones. Through idx_lab_verb_pairs_noun: 0.6 ms for the
// largest noun ("Zeit", 155 obl pairs), local, warm.
const OBL_PAIRS_QUERY = `
  SELECT verb, prep, noun, phrase_noun AS "phraseNoun", score,
    pair_freq AS "pairFreq", noun_share AS "nounShare", pmi, phrase_case AS "phraseCase"
  FROM lab_verb_pairs
  WHERE relation = 'obl' AND noun = $1
  ORDER BY score DESC, verb, prep
`;

// Decision #123: noun_share / 2^pmi = verb_freq / total (#102's PMI), the
// same on every row of a verb in one relation (checked locally: relative
// spread below 1 %), so any one row will do. Through idx_lab_verb_pairs_verb.
const VERB_SHARE_QUERY = `
  SELECT noun_share / power(2, pmi) AS share
  FROM lab_verb_pairs
  WHERE relation = $1 AND verb = $2 AND noun_share > 0 AND pmi IS NOT NULL
  LIMIT 1
`;

// Decision #124: the noun's gender (#69) and declension (#121), two
// primary-key lookups; null unless both are known.
const NOUN_GRAMMAR_QUERY = `
  SELECT g.article, d.nom_sg, d.akk_sg, d.dat_sg, d.gen_sg, d.nom_pl, d.akk_pl, d.dat_pl, d.gen_pl
  FROM noun_declensions d
  JOIN lab_noun_genders g ON g.noun = d.noun
  WHERE d.noun = $1
`;

// Decision #124: the case a verb takes a preposition in, over every use in
// the corpus (#52's verb_prepositions, all nouns), when one case has
// GOVERNED_MIN_SHARE of at least GOVERNED_MIN_USES: "warten auf" 93 %
// accusative, "gehen auf" 82 % (place or direction). Primary-key range, ~0.1 ms.
const GOVERNED_CASE_QUERY = `
  SELECT grammatical_case AS "case" FROM (
    SELECT vp.grammatical_case, vp.count,
      vp.count::real / sum(vp.count) OVER () AS share, sum(vp.count) OVER () AS total
    FROM verb_prepositions vp
    WHERE vp.verb_lemma_id = (SELECT id FROM lemmas WHERE lemma = $1)
      AND vp.preposition_lemma_id = (SELECT id FROM lemmas WHERE lemma = $2)
      AND vp.grammatical_case IN ('Akkusativ', 'Dativ')
  ) cases
  WHERE share >= $3 AND total >= $4
  ORDER BY count DESC
  LIMIT 1
`;

// Decision #74. A typed adjective form ("hohe") through its lemmas
// (word_lemmas, not only the dominant one: "lange" is mostly the adverb
// "lange", but as an attribute it is "lang"). Of the lemmas that modify
// some noun attributively, the one with the largest attributive total
// wins; the noun is not looked at (the #70 lesson). The attributive check
// also keeps most nouns and verbs out. mostlyAdjective is the form's
// dominant POS (a correlated subquery on the view, as in headword.ts).
const ADJECTIVE_LEMMA_QUERY = `
  SELECT id, lemma, "mostlyAdjective" FROM (
    SELECT l.id, l.lemma,
      coalesce((SELECT wdp.pos FROM word_dominant_pos wdp WHERE wdp.word_id = w.id) = 'ADJ', false) AS "mostlyAdjective",
      (SELECT sum(aa.count) FROM adjective_attributes aa WHERE aa.adjective_lemma_id = l.id) AS total
    FROM words w
    JOIN word_lemmas wl ON wl.word_id = w.id
    JOIN lemmas l ON l.id = wl.lemma_id
    WHERE w.word = $1
  ) candidates
  WHERE total IS NOT NULL
  ORDER BY total DESC, lemma
  LIMIT 1
`;

// The inputs of the attributive logDice (#74): the noun's total over all
// its adjectives (no floor; a scalar CTE, computed once - the #54 lesson,
// no LATERAL), and per pair the adjective's total over all nouns. Only the
// frequent pairs and the typed one: the f_adj subquery scans every row of
// the adjective (10,016 for "neu"), so the largest nouns ("Mann", 118
// pairs) take ~20-30 ms warm, a typical noun ("Regen") ~4 ms.
const ADJECTIVE_COUNTS_QUERY = `
  WITH noun_total AS MATERIALIZED (
    SELECT coalesce(sum(count), 0)::int AS total FROM adjective_attributes WHERE noun_lemma_id = $1
  )
  SELECT noun_total.total AS "nounTotal", aa.adjective_lemma_id AS "adjectiveId", l.lemma AS adjective,
    aa.count,
    (SELECT sum(a.count)::int FROM adjective_attributes a
     WHERE a.adjective_lemma_id = aa.adjective_lemma_id) AS "adjectiveTotal"
  FROM noun_total
  LEFT JOIN adjective_attributes aa
    ON aa.noun_lemma_id = $1 AND (aa.count >= $3 OR aa.adjective_lemma_id = $2)
  LEFT JOIN lemmas l ON l.id = aa.adjective_lemma_id
`;

// Each pair's written forms with how many examples use them; the domain
// picks the one to show (bestWrittenForm). An adjective capitalised only
// because it starts the sentence counts lowercase; "Erste Hilfe" inside a
// sentence keeps its capital.
const WRITTEN_FORMS_QUERY = `
  SELECT adjective_lemma_id AS "adjectiveId",
    CASE WHEN starts_with(sentence, adjective_surface) THEN lower(adjective_surface)
         ELSE adjective_surface END AS "adjectiveWord",
    noun_surface AS "nounWord",
    count(*)::int AS examples
  FROM adjective_attribute_examples
  WHERE noun_lemma_id = $1 AND adjective_lemma_id = ANY($2::int[])
  GROUP BY 1, 2, 3
`;

// Whether the corpus writes a built nominative form ("wichtige") for its
// adjective lemma, so a form like "Berline" (from "Berliner") is never shown.
// Exact (case-sensitive) words, through words_word_key and word_lemmas_pkey;
// about 2 ms cold for 6 words.
const ATTESTED_FORMS_QUERY = `
  SELECT wl.lemma_id AS "adjectiveId", w.word
  FROM words w
  JOIN word_lemmas wl ON wl.word_id = w.id
  WHERE w.word = ANY($1::text[]) AND wl.lemma_id = ANY($2::int[]) AND wl.count >= $3
`;

export class PgCollocationCheckStore implements CollocationCheckStore {
  #pool: Pool;
  constructor(pool: Pool) {
    this.#pool = pool;
  }

  resolveHeadword(word: string): Promise<Headword | null> {
    return resolveHeadword(this.#pool, word);
  }

  async findVerbCandidates(surface: string): Promise<VerbCandidate[]> {
    const result = await this.#pool.query<VerbCandidate>(VERB_CANDIDATES_QUERY, [surface]);
    return result.rows;
  }

  async findObjectPairs(noun: string): Promise<CheckPair[]> {
    const result = await this.#pool.query<CheckPair>(OBJECT_PAIRS_QUERY, [noun]);
    return result.rows;
  }

  async findDativePairs(noun: string): Promise<CheckPair[]> {
    const result = await this.#pool.query<CheckPair>(DATIVE_PAIRS_QUERY, [noun]);
    return result.rows;
  }

  async findOblPairs(noun: string): Promise<OblPair[]> {
    const result = await this.#pool.query<OblPair>(OBL_PAIRS_QUERY, [noun]);
    return result.rows;
  }

  async findVerbShare(relation: "obj" | "dat" | "obl", verb: string): Promise<number | null> {
    const result = await this.#pool.query<{ share: number }>(VERB_SHARE_QUERY, [relation, verb]);
    return result.rows[0]?.share ?? null;
  }

  async findNounGrammar(noun: string): Promise<NounGrammar | null> {
    const result = await this.#pool.query<{
      article: "der" | "die" | "das";
      nom_sg: string; akk_sg: string; dat_sg: string; gen_sg: string;
      nom_pl: string | null; akk_pl: string | null; dat_pl: string | null; gen_pl: string | null;
    }>(NOUN_GRAMMAR_QUERY, [noun]);
    const row = result.rows[0];
    if (!row) return null;
    return {
      gender: row.article,
      declension: {
        singular: { nominativ: row.nom_sg, akkusativ: row.akk_sg, dativ: row.dat_sg, genitiv: row.gen_sg },
        plural:
          row.nom_pl === null || row.akk_pl === null || row.dat_pl === null || row.gen_pl === null
            ? null
            : { nominativ: row.nom_pl, akkusativ: row.akk_pl, dativ: row.dat_pl, genitiv: row.gen_pl },
      },
    };
  }

  async findGovernedCase(verb: string, preposition: string): Promise<RequiredCase | null> {
    const result = await this.#pool.query<{ case: RequiredCase }>(GOVERNED_CASE_QUERY, [
      verb, preposition, GOVERNED_MIN_SHARE, GOVERNED_MIN_USES,
    ]);
    return result.rows[0]?.case ?? null;
  }

  async findAdjectiveLemma(surface: string): Promise<AdjectiveLemma | null> {
    const result = await this.#pool.query<AdjectiveLemma>(ADJECTIVE_LEMMA_QUERY, [surface]);
    return result.rows[0] ?? null;
  }

  async findAdjectiveCounts(nounLemmaId: number, adjectiveLemmaId: number): Promise<AdjectiveCounts> {
    const result = await this.#pool.query<{ nounTotal: number } & { [K in keyof AdjectiveCount]: AdjectiveCount[K] | null }>(
      ADJECTIVE_COUNTS_QUERY,
      [nounLemmaId, adjectiveLemmaId, MIN_ADJECTIVE_PAIR_COUNT],
    );
    const pairs: AdjectiveCount[] = [];
    for (const row of result.rows) {
      if (row.adjectiveId === null) continue; // the noun has no such pairs
      pairs.push({
        adjectiveId: row.adjectiveId,
        adjective: row.adjective!,
        count: row.count!,
        adjectiveTotal: row.adjectiveTotal!,
      });
    }
    return { nounTotal: result.rows[0]?.nounTotal ?? 0, pairs };
  }

  async findWrittenForms(nounLemmaId: number, adjectiveLemmaIds: number[]): Promise<WrittenForm[]> {
    const result = await this.#pool.query<WrittenForm>(WRITTEN_FORMS_QUERY, [nounLemmaId, adjectiveLemmaIds]);
    return result.rows;
  }

  async findAttestedForms(words: string[], adjectiveLemmaIds: number[]): Promise<{ adjectiveId: number; word: string }[]> {
    if (words.length === 0 || adjectiveLemmaIds.length === 0) return [];
    const result = await this.#pool.query<{ adjectiveId: number; word: string }>(ATTESTED_FORMS_QUERY, [
      words,
      adjectiveLemmaIds,
      MIN_ATTESTED_FORM_USES,
    ]);
    return result.rows;
  }
}
