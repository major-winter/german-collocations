import { Pool } from "pg";
import type { AdjectiveForms, CollocationEntry, CollocationSection, GovernedPreposition, NounCompound, NounDeclension, NounForms, ParticleVerb, ParticleVerbFamily, VerbForms, VerbNounRelation } from "@collocations/types";
import type {
  CollocationStore,
  Headword,
} from "../../application/ports/out/CollocationStore.ts";
import type { LabVerbPair } from "../../domain/collocations.ts";
import type { AdverbVerbRow } from "../../domain/adverbVerbs.ts";
import type {
  GovernedPrepositionData,
  GovernedPrepositionRow,
} from "../../domain/governedPrepositions.ts";
import { RELATION_TRAITS } from "../../domain/relationTraits.ts";
import type { PageSide } from "../../domain/verbNounPhrases.ts";
import { foldRows } from "./foldRows.ts";
import { resolveHeadword } from "./headword.ts";
import { DOMINANCE_THRESHOLD, isAdjective } from "./wordClassSql.ts";

// Driven adapter: implements the CollocationStore port with SQL. Every
// tuning constant below is a storage-side filter, so it lives with the
// query that applies it.

// Cap per section, not on the flat result set - grouping happens before
// the cut so a section can't be starved by another section dominating
// the top of the ranking (see pos-tagging-session-notes.md,
// "LIMIT/pagination interaction").
const PER_SECTION_LIMIT = 10;

// Decision #43: logDice (Rychlý 2008) instead of raw significance -
// normalizes against both lemmas' own corpus frequency, which is what
// stops common function words from looking "significant" with almost
// any content word purely by volume. 6.3 is the collocations table's
// own 75th-percentile logDice, established at surface-form granularity
// in decision #43 and re-verified (not re-derived) at lemma granularity
// in decision #44 - see that decision for the re-verification numbers.
const MIN_LOG_DICE = 6.3;

// Decision #79: logDice normalises by both lemmas' frequency, so for a
// rare headword one shared sentence with another rare lemma already
// clears MIN_LOG_DICE ("Bundesverfassungsgericht" + "Müsst", "Nebel" +
// "zartrosa"). Measured on a random sample of headwords: below corpus
// frequency 1,000, 66-95 % of the shown pairs rested on 1-2 sentences.
// Same value as MIN_ADJECTIVE_ATTRIBUTE_COUNT.
const MIN_COOCCURRENCE = 3;

// Decision #54 (docs/decisions.md): same light-noise-floor reasoning
// as decision #53's MIN_ARGUMENT_COUNT (removed by #60), re-verified against the real full-corpus
// adjective_attribute.tsv rather than assumed equal just because the
// shape of the query is the same - 90.4% of its 444,470 distinct (noun,
// adjective) pairs have a count under 3 (vs. verb_arguments' 85% under
// the same floor), an even steeper long tail, so the same threshold
// value excludes at least as much noise here.
const MIN_ADJECTIVE_ATTRIBUTE_COUNT = 3;

// Repeated verbatim inside the same query (Postgres window functions
// can't reference a SELECT-list alias in PARTITION BY), so it's kept as
// a single JS constant rather than two copies that could drift.
const SECTION_CASE = `
  CASE
    WHEN ${isAdjective("las")} THEN 'adjective'
    WHEN ldp.share IS NULL THEN 'other'
    WHEN ldp.pos = 'NOUN' THEN 'noun'
    WHEN ldp.pos IN ('VERB', 'AUX') THEN 'verb'
    WHEN ldp.pos = 'ADJ' THEN 'adjective'
    WHEN ldp.pos = 'ADP' THEN 'preposition'
    ELSE 'other'
  END
`;

/**
 * Builds one direction's branch: fixedSide is the side holding the
 * queried lemma, the other side is the "partner" whose dominant POS
 * drives the section. No direction is exposed in the output - this is
 * combined with the other branch in COLLOCATIONS_QUERY below, so a
 * lemma is shown regardless of whether it's the corpus's left or right
 * neighbor of the queried lemma.
 *
 * Decision #44: operates on lemma_collocations/lemmas (re-derived
 * directly from the corpus), not the surface-form-keyed
 * collocations/words - see that decision for why. $1 is now a
 * lemma_id, not a word string.
 */
function buildBranchQuery(fixedSide: "left" | "right"): string {
  const partnerLemmaText = fixedSide === "left" ? "l2.lemma" : "l1.lemma";
  const fixedId =
    fixedSide === "left" ? "lc.left_lemma_id" : "lc.right_lemma_id";
  const partnerId =
    fixedSide === "left" ? "lc.right_lemma_id" : "lc.left_lemma_id";

  return `
    SELECT
      lc.left_lemma_id,
      lc.right_lemma_id,
      ${partnerLemmaText} AS word,
      lc.cooccurrence,
      -- log() returns numeric, which node-postgres parses as a string
      -- (to avoid float precision loss) - cast to real so it comes back
      -- as a JS number, same as the old significance column did.
      (14 + log(2, 2.0 * lc.cooccurrence / (fixed_freq.frequency + partner_freq.frequency)))::real AS log_dice,
      ${SECTION_CASE} AS section
    FROM lemma_collocations lc
    JOIN lemmas l1 ON l1.id = lc.left_lemma_id
    JOIN lemmas l2 ON l2.id = lc.right_lemma_id
    JOIN lemma_frequency fixed_freq ON fixed_freq.lemma_id = ${fixedId}
    JOIN lemma_frequency partner_freq ON partner_freq.lemma_id = ${partnerId}
    LEFT JOIN lemma_dominant_pos ldp
      ON ldp.lemma_id = ${partnerId} AND ldp.share >= ${DOMINANCE_THRESHOLD}
    LEFT JOIN lemma_adjective_shares las ON las.lemma_id = ${partnerId}
    WHERE ${fixedId} = $1
      AND lc.cooccurrence >= ${MIN_COOCCURRENCE}
      -- Decision #57: a proper noun is not a collocate. Before this,
      -- SECTION_CASE's ELSE branch dropped every PROPN partner into
      -- 'other', which for a noun like "Präsident" was nothing but names
      -- ("Wolodymyr", "Donald", "Trump"). IS DISTINCT FROM, not <>: ldp is
      -- NULL for a partner with no dominant POS, and that row must stay.
      AND ldp.pos IS DISTINCT FROM 'PROPN'
  `;
}

// Ranking happens once, over both directions combined - over the
// distinct (left_lemma_id, right_lemma_id) pairs, before the example
// sentences join, which can multiply rows per pair and would
// otherwise skew ROW_NUMBER().
//
// Example sentences: collocation_examples (decision #41) stays keyed by
// surface-form (left_word_id, right_word_id) pairs - no re-run of that
// extraction was needed. The LATERAL join here widens the match to
// every underlying surface-form pair whose word_dominant_lemma
// resolves to this ranked row's exact (left_lemma_id, right_lemma_id) -
// e.g. a merged "Einsatz"+"kommen" entry can surface an example
// originally captured under the "Einsatz"/"kam" surface pair. LATERAL
// (not a precomputed CTE joined post-hoc) so each lookup is scoped to
// one specific lemma pair via an indexed equality, rather than joining
// the full collocation_examples table before filtering.
const COLLOCATIONS_QUERY = `
  WITH combined AS (
    ${buildBranchQuery("left")}
    UNION ALL
    ${buildBranchQuery("right")}
  ),
  ranked AS (
    SELECT *,
      -- Decision #118. At the same log_dice the pair seen more often has the
      -- more frequent partner.
      ROW_NUMBER() OVER (
        PARTITION BY section ORDER BY log_dice DESC, cooccurrence DESC, word, left_lemma_id
      ) AS rn
    FROM combined
  )
  SELECT r.left_lemma_id AS "leftLemmaId", r.right_lemma_id AS "rightLemmaId",
    r.word, r.cooccurrence, r.log_dice AS significance, r.section,
    ex.sentence, ex."leftWord", ex."rightWord"
  FROM ranked r
  LEFT JOIN LATERAL (
    -- wl/wr are the literal surface-form words behind this specific
    -- example's (left_word_id, right_word_id) - not necessarily r.word,
    -- since this join already widens past the exact surface pair the
    -- lemma was ranked under (see comment above). Returned alongside
    -- the sentence so the frontend can highlight the words that
    -- actually appear in it, not the lemma text.
    --
    -- words is joined OUTSIDE the LIMIT 3, against the already-picked
    -- 3 rows - not inlined into the same FROM list as ce/word_dominant
    -- _lemma/sentences. Joining it inline measured as a real regression
    -- (213ms vs. 135ms baseline, EXPLAIN ANALYZE on prod, decision #47):
    -- the extra join changed the planner's join order, fetching words
    -- for a ~27k-row unfiltered fan-out before the LIMIT/filter applied,
    -- instead of after. This shape forces the cheap, already-proven
    -- LIMIT 3 to run first, so words only ever does 2 cheap
    -- primary-key lookups.
    SELECT sub.sentence, wl.word AS "leftWord", wr.word AS "rightWord"
    FROM (
      SELECT s.sentence, ce.left_word_id, ce.right_word_id
      FROM collocation_examples ce
      JOIN word_dominant_lemma wdl_l
        ON wdl_l.word_id = ce.left_word_id AND wdl_l.lemma_id = r.left_lemma_id
      JOIN word_dominant_lemma wdl_r
        ON wdl_r.word_id = ce.right_word_id AND wdl_r.lemma_id = r.right_lemma_id
      JOIN sentences s ON s.id = ce.sentence_id
      ORDER BY s.id
      LIMIT 3
    ) sub
    JOIN words wl ON wl.id = sub.left_word_id
    JOIN words wr ON wr.id = sub.right_word_id
  ) ex ON true
  WHERE r.rn <= ${PER_SECTION_LIMIT}
    AND r.log_dice >= ${MIN_LOG_DICE}
  ORDER BY r.log_dice DESC, r.rn, r.section
`;

// Decision #102: LL says a pair is associated, not that it is bound. Two
// frequent words that merely meet often ("eine Frau angreifen", LL 85,
// 9 times chance) outrank a bound pair of rare words. A lab obj or nsubj
// pair is hidden unless PMI (log2 observed over expected) reaches
// MIN_PAIR_PMI, or the verb carries LIGHT_VERB_NOUN_SHARE of the noun's
// uses (the light verbs: "Fehler machen" is 25 % of Fehler, PMI 4.1).
// Tuned on 30 headwords: of 277 judged obj pairs it hides 36 of 73 weak
// and 10 of 161 good ones; checked on 15 others in the decision. Applied
// after the top PER_SECTION_LIMIT cut on purpose (a filter before it pulls
// in rank 11-30, mostly parser artefacts), so a section can come out short
// or empty (#60). obl is not filtered and the check (#70) reads all pairs.
// Nor is dat (#107): PMI depends on its relation's small total, so a bound pair
// like "den Menschen helfen" is only 3.2, and its verbs are hand-reviewed.
const MIN_PAIR_PMI = 4.5;
const LIGHT_VERB_NOUN_SHARE = 0.1;
const WITHOUT_PMI_FILTER = Object.entries(RELATION_TRAITS)
  .filter(([, traits]) => !traits.pmiFilter)
  .map(([relation]) => `'${relation}'`)
  .join(", ");

// Decision #60 (docs/decisions.md): collocation-lab pairs for one noun
// ($1 matched against `noun`) or one verb ($1 against `verb`, plus its
// reflexive "sich $1"). Best $2 (PER_SECTION_LIMIT on a page) per relation by LL score,
// ranked before the examples join so it can't skew ROW_NUMBER(), then
// up to 3 examples each, rank 1 first. Decision #69: each pair's noun
// carries its article from lab_noun_genders, null when the lab has none.
// A correlated subquery, not a join: the join hash-scanned all of
// lab_noun_genders (1.3 ms against 0.65 ms, EXPLAIN ANALYZE in #69).
function buildLabVerbPairsQuery(side: PageSide): string {
  const match =
    side === "noun" ? "noun = $1" : "(verb = $1 OR verb = 'sich ' || $1)";
  return `
    WITH ranked AS (
      SELECT relation, verb, prep, noun, phrase_noun, score, pair_freq, pmi, noun_share, phrase_case,
        ROW_NUMBER() OVER (PARTITION BY relation ORDER BY score DESC, verb, noun) AS rn
      FROM lab_verb_pairs
      WHERE ${match}
    )
    SELECT r.relation, r.verb, r.prep, r.noun, r.phrase_noun AS "phraseNoun",
      (SELECT g.article FROM lab_noun_genders g WHERE g.noun = r.noun) AS "nounArticle",
      r.score, r.pair_freq AS "pairFreq", r.phrase_case AS "phraseCase",
      ex.sentence, ex.verb_surface AS "verbSurface", ex.noun_surface AS "nounSurface"
    FROM ranked r
    LEFT JOIN lab_verb_pair_examples ex
      ON (ex.relation, ex.verb, ex.prep, ex.noun) = (r.relation, r.verb, r.prep, r.noun)
      AND ex.rank <= 3
    WHERE r.rn <= $2
      AND (r.relation IN (${WITHOUT_PMI_FILTER})
        OR r.pmi IS NULL
        OR r.pmi >= ${MIN_PAIR_PMI}
        OR r.noun_share >= ${LIGHT_VERB_NOUN_SHARE})
    ORDER BY r.relation, r.score DESC, r.verb, r.noun, ex.rank
  `;
}

const LAB_VERB_PAIRS_QUERY: Record<PageSide, string> = {
  noun: buildLabVerbPairsQuery("noun"),
  verb: buildLabVerbPairsQuery("verb"),
};

// Decision #54: replaces, for a noun headword, the "adjective" section
// (noun_lemma_id = $1 - which adjectives genuinely modify this noun
// attributively) and, for an adjective headword, the "noun" section
// (adjective_lemma_id = $1 - which nouns this adjective genuinely
// modifies). Both branches run unconditionally: each is one indexed
// lookup, and a real lemma only ever matches one side (the shape
// decision #53's since-removed verb_arguments query had).
//
// No DISTINCT ON needed here: with no
// grammatical_relation column, adjective_attributes' primary key is
// already exactly (noun_lemma_id, adjective_lemma_id) - there's no
// second relation a pair could qualify under, so noun_side and
// argument_side can never both surface the same pair.
//
// noun_side's share ("what share of this noun's own attributive-
// adjective mentions point to this specific adjective") is computed via
// SUM(aa.count) OVER () with no PARTITION BY - safe here, unlike
// adjective_side, only because noun_side's WHERE already filters to one
// fixed noun_lemma_id, so every row still in scope when the window
// function runs already shares that same noun; an unpartitioned SUM
// over them is exactly that noun's own total, for free. adjective_side
// has no such filter to lean on (WHERE fixes adjective_lemma_id, not
// noun_lemma_id), so it needs the LATERAL join below - same trap
// decision #53 hit and fixed, applied here from the start instead of
// re-discovering it.
const ADJECTIVE_ATTRIBUTES_QUERY = `
  WITH noun_side AS (
    SELECT
      aa.noun_lemma_id, aa.adjective_lemma_id,
      l_adj.lemma AS word,
      aa.count AS cooccurrence,
      (aa.count::real / SUM(aa.count) OVER ())::real AS share,
      'adjective'::text AS section
    FROM adjective_attributes aa
    JOIN lemmas l_adj ON l_adj.id = aa.adjective_lemma_id
    WHERE aa.noun_lemma_id = $1
      AND aa.count >= ${MIN_ADJECTIVE_ATTRIBUTE_COUNT}
  ),
  -- share can't be a window function over aa here, unlike noun_side:
  -- WHERE runs before the window function, so filtering to one fixed
  -- adjective_lemma_id first would leave at most one row (that's the
  -- table's own primary key), making every share exactly 1.0 - the
  -- same shape of bug decision #53 hit.
  --
  -- Unlike decision #53's verb_arguments query (removed by #60), whose
  -- argument_side used a LATERAL join, a LATERAL join
  -- is the wrong fix here, not the right one: argument_side's total
  -- genuinely varies per row (grouped by verb_lemma_id, which differs
  -- row to row), so a correlated subquery is required there.
  -- adjective_lemma_id is fixed to $1 for every row in this branch,
  -- though - the total is one single number for the whole query, not a
  -- per-row value - so a LATERAL was tried first and measured (EXPLAIN
  -- ANALYZE, see docs/decisions.md) at 983ms / 2.2M buffer hits for
  -- "groß" (1,043 qualifying rows): Postgres re-evaluated the identical
  -- correlated subquery once per outer row instead of recognizing it
  -- doesn't depend on the row, an O(n²) blowup. Replaced with a plain
  -- scalar subquery computed once and CROSS JOIN'd in - same value,
  -- evaluated a single time: 4.4ms after the fix, see Verification.
  adjective_totals AS (
    SELECT SUM(count) AS total
    FROM adjective_attributes
    WHERE adjective_lemma_id = $1
  ),
  adjective_side AS (
    SELECT
      aa.noun_lemma_id, aa.adjective_lemma_id,
      l_noun.lemma AS word,
      aa.count AS cooccurrence,
      (aa.count::real / adjective_totals.total)::real AS share,
      'noun'::text AS section
    FROM adjective_attributes aa
    JOIN lemmas l_noun ON l_noun.id = aa.noun_lemma_id
    CROSS JOIN adjective_totals
    WHERE aa.adjective_lemma_id = $1
      AND aa.count >= ${MIN_ADJECTIVE_ATTRIBUTE_COUNT}
  ),
  combined AS (
    SELECT * FROM noun_side
    UNION ALL
    SELECT * FROM adjective_side
  ),
  ranked AS (
    SELECT *,
      -- Decision #118: tied partners are the rule here (counts are small),
      -- so the partner's own frequency decides who makes the cut.
      ROW_NUMBER() OVER (
        PARTITION BY section ORDER BY share DESC, partner_freq.frequency DESC NULLS LAST, word
      ) AS rn
    FROM combined
    LEFT JOIN lemma_frequency partner_freq ON partner_freq.lemma_id =
      CASE section WHEN 'adjective' THEN adjective_lemma_id ELSE noun_lemma_id END
  )
  SELECT r.noun_lemma_id AS "nounLemmaId", r.adjective_lemma_id AS "adjectiveLemmaId",
    r.word, r.cooccurrence, r.share AS significance, r.section,
    ex.sentence, ex."nounSurface", ex."adjectiveSurface"
  FROM ranked r
  LEFT JOIN LATERAL (
    SELECT sentence, noun_surface AS "nounSurface", adjective_surface AS "adjectiveSurface"
    FROM adjective_attribute_examples aae
    WHERE aae.noun_lemma_id = r.noun_lemma_id
      AND aae.adjective_lemma_id = r.adjective_lemma_id
    LIMIT 3
  ) ex ON true
  WHERE r.rn <= ${PER_SECTION_LIMIT}
  ORDER BY r.share DESC, r.rn, r.section
`;

// One adjacency row from lemma_collocations, one per example sentence
// (or one with null example fields for a pair without examples).
interface AdjacencyRow {
  leftLemmaId: number;
  rightLemmaId: number;
  word: string;
  cooccurrence: number;
  significance: number;
  sentence: string | null;
  leftWord: string | null;
  rightWord: string | null;
  section: CollocationSection;
}

// Unlike AdjacencyRow's symmetric left/right shape, a row from
// adjective_attributes always has a fixed noun side and adjective side.
interface AdjectiveAttributeRow {
  nounLemmaId: number;
  adjectiveLemmaId: number;
  word: string;
  cooccurrence: number;
  significance: number;
  sentence: string | null;
  nounSurface: string | null;
  adjectiveSurface: string | null;
  section: CollocationSection;
}

// lab_verb_pairs joined with lab_verb_pair_examples: one row per example,
// or one row with null example fields for a pair without examples.
interface LabVerbPairRow {
  relation: VerbNounRelation;
  verb: string;
  prep: string;
  noun: string;
  phraseNoun: string;
  nounArticle: string | null;
  score: number;
  pairFreq: number;
  phraseCase: "Akkusativ" | "Dativ" | null;
  sentence: string | null;
  verbSurface: string | null;
  nounSurface: string | null;
}

const entryOf = (row: AdjacencyRow | AdjectiveAttributeRow): CollocationEntry => ({
  word: row.word,
  cooccurrence: row.cooccurrence,
  significance: row.significance,
  section: row.section,
  examples: [],
});

export class PgCollocationStore implements CollocationStore {
  #pool: Pool;
  constructor(pool: Pool) {
    this.#pool = pool;
  }

  resolveHeadword(word: string): Promise<Headword | null> {
    return resolveHeadword(this.#pool, word);
  }

  // Keyed by (left_lemma_id, right_lemma_id), not by word text - the same
  // partner lemma can appear via two distinct pairs now that both
  // directions are combined (e.g. "X folgt Y" and "Y folgt X" both
  // significant), and each pair has its own cooccurrence/logDice.
  // Keying by word text would silently mix example sentences from two
  // unrelated pairs under one entry. The lemma id, not string equality,
  // picks out which of leftWord/rightWord is the searched word's surface
  // form, since either side's spelling can differ from its own lemma's.
  async findAdjacencyCollocations(lemmaId: number): Promise<CollocationEntry[]> {
    const result = await this.#pool.query<AdjacencyRow>(COLLOCATIONS_QUERY, [lemmaId]);
    return foldRows(
      result.rows,
      (row) => `${row.leftLemmaId}-${row.rightLemmaId}`,
      entryOf,
      (row) => {
        // leftWord/rightWord are only ever null together with sentence -
        // all three come from the same LATERAL row.
        if (!row.sentence || !row.leftWord || !row.rightWord) return null;
        const isQueryLeft = row.leftLemmaId === lemmaId;
        return {
          sentence: row.sentence,
          searchWord: isQueryLeft ? row.leftWord : row.rightWord,
          collocateWord: isQueryLeft ? row.rightWord : row.leftWord,
        };
      },
    );
  }

  // adjective_attributes' primary key already guarantees a (noun,
  // adjective) pair is never ambiguous between the two query branches.
  async findAdjectiveAttributes(lemmaId: number): Promise<CollocationEntry[]> {
    const result = await this.#pool.query<AdjectiveAttributeRow>(
      ADJECTIVE_ATTRIBUTES_QUERY,
      [lemmaId],
    );
    return foldRows(
      result.rows,
      (row) => `${row.nounLemmaId}-${row.adjectiveLemmaId}`,
      entryOf,
      (row) => {
        if (!row.sentence || !row.nounSurface || !row.adjectiveSurface) return null;
        const isQueryNounSide = row.nounLemmaId === lemmaId;
        return {
          sentence: row.sentence,
          searchWord: isQueryNounSide ? row.nounSurface : row.adjectiveSurface,
          collocateWord: isQueryNounSide ? row.adjectiveSurface : row.nounSurface,
        };
      },
    );
  }

  // One pair per (relation, verb, prep, noun); rows arrive in display
  // order, examples in rank order.
  async findLabVerbPairs(side: PageSide, lemma: string, perRelation = PER_SECTION_LIMIT): Promise<LabVerbPair[]> {
    const result = await this.#pool.query<LabVerbPairRow>(LAB_VERB_PAIRS_QUERY[side], [
      lemma,
      perRelation,
    ]);
    return foldRows(
      result.rows,
      (row) => `${row.relation}\t${row.verb}\t${row.prep}\t${row.noun}`,
      (row): LabVerbPair => ({
        relation: row.relation,
        verb: row.verb,
        prep: row.prep,
        noun: row.noun,
        phraseNoun: row.phraseNoun,
        nounArticle: row.nounArticle,
        score: row.score,
        pairFreq: row.pairFreq,
        phraseCase: row.phraseCase,
        examples: [],
      }),
      (row) =>
        row.sentence && row.verbSurface !== null && row.nounSurface !== null
          ? { sentence: row.sentence, verbSurface: row.verbSurface, nounSurface: row.nounSurface }
          : null,
    );
  }

  async findVerbForms(lemma: string): Promise<VerbForms | null> {
    const result = await this.#pool.query<VerbForms>(
      `SELECT praesens, praeteritum, partizip, hilfsverb FROM verb_forms WHERE verb = $1`,
      [lemma],
    );
    return result.rows[0] ?? null;
  }

  // Decision #101: one primary-key lookup each. Nouns are capitalised and
  // adjectives lower-case, so the two keys do not collide.
  async findNounForms(lemma: string): Promise<NounForms | null> {
    const result = await this.#pool.query<NounForms>(
      `SELECT genitiv, plural, kein_plural AS "keinPlural" FROM noun_forms WHERE noun = $1`,
      [lemma],
    );
    return result.rows[0] ?? null;
  }

  // Noun declension (Decision #121, spec docs/superpowers/specs/2026-12-03-noun-declension-design.md):
  // one primary-key lookup; the plural cells are null together.
  async findNounDeclension(lemma: string): Promise<NounDeclension | null> {
    const result = await this.#pool.query<{
      nom_sg: string; akk_sg: string; dat_sg: string; gen_sg: string;
      nom_pl: string | null; akk_pl: string | null; dat_pl: string | null; gen_pl: string | null;
    }>(
      `SELECT nom_sg, akk_sg, dat_sg, gen_sg, nom_pl, akk_pl, dat_pl, gen_pl
       FROM noun_declensions WHERE noun = $1`,
      [lemma],
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      singular: { nominativ: row.nom_sg, akkusativ: row.akk_sg, dativ: row.dat_sg, genitiv: row.gen_sg },
      plural:
        row.nom_pl === null || row.akk_pl === null || row.dat_pl === null || row.gen_pl === null
          ? null
          : { nominativ: row.nom_pl, akkusativ: row.akk_pl, dativ: row.dat_pl, genitiv: row.gen_pl },
    };
  }

  // Decision #104: one indexed read of noun_compounds (head, frequency DESC).
  async findCompounds(lemma: string, limit: number): Promise<NounCompound[]> {
    const result = await this.#pool.query<NounCompound>(
      `SELECT compound AS lemma, frequency FROM noun_compounds
       WHERE head = $1 ORDER BY frequency DESC, compound LIMIT $2`,
      [lemma, limit],
    );
    return result.rows;
  }

  async findAdjectiveForms(lemma: string): Promise<AdjectiveForms | null> {
    const result = await this.#pool.query<AdjectiveForms>(
      `SELECT komparativ, superlativ FROM adjective_forms WHERE adjective = $1`,
      [lemma],
    );
    return result.rows[0] ?? null;
  }

  // Decision #99: the verb's own rows, each with its preposition's total over
  // all verbs, plus the table's grand total (two scans of the 12 MB table,
  // about 8 ms measured). Counts are bigint sums, read as numbers (all far
  // below 2^53).
  async findGovernedPrepositions(verbLemmaId: number): Promise<GovernedPrepositionData> {
    const result = await this.#pool.query<GovernedPrepositionRow & { globalTotal: number }>(
      `WITH own AS (
         SELECT preposition_lemma_id, grammatical_case, count
         FROM verb_prepositions WHERE verb_lemma_id = $1
       ),
       totals AS (
         SELECT preposition_lemma_id, SUM(count)::float8 AS total
         FROM verb_prepositions
         WHERE preposition_lemma_id IN (SELECT preposition_lemma_id FROM own)
         GROUP BY preposition_lemma_id
       )
       SELECT l.lemma AS preposition, own.grammatical_case AS "case", own.count,
              totals.total AS "prepositionTotal",
              (SELECT SUM(count)::float8 FROM verb_prepositions) AS "globalTotal"
       FROM own
       JOIN totals USING (preposition_lemma_id)
       JOIN lemmas l ON l.id = own.preposition_lemma_id
       ORDER BY own.count DESC, l.lemma`,
      [verbLemmaId],
    );
    return {
      rows: result.rows.map(({ preposition, case: kase, count, prepositionTotal }) => ({
        preposition,
        case: kase,
        count,
        prepositionTotal,
      })),
      globalTotal: result.rows[0]?.globalTotal ?? 0,
    };
  }

  // Decision #106: a primary-key read of the reviewed list; nothing is computed here.
  async findWordPrepositions(wordClass: "noun" | "adjective", lemma: string): Promise<GovernedPreposition[]> {
    const result = await this.#pool.query<GovernedPreposition>(
      `SELECT preposition, grammatical_case AS "case" FROM word_prepositions
       WHERE word_class = $1 AND head = $2 ORDER BY rank`,
      [wordClass, lemma],
    );
    return result.rows;
  }

  // Decision #126: the verb's and its reflexive's best pairs by LL above a floor, then up to
  // three sentences each in one ordered join (both primary-key reads).
  // Decision #130: the verb's own base when it is a particle verb, else the
  // verb itself; then everyone under that base but the verb. Two index lookups.
  async findParticleVerbs(verb: string, limit: number): Promise<ParticleVerbFamily | null> {
    const result = await this.#pool.query<{ base: string } & ParticleVerb>(
      `WITH b AS (SELECT coalesce((SELECT base FROM particle_verbs WHERE verb = $1), $1) AS base)
       SELECT b.base, p.verb, p.particle, p.frequency
       FROM b JOIN particle_verbs p ON p.base = b.base
       WHERE p.verb <> $1
       ORDER BY p.frequency DESC, p.verb
       LIMIT $2`,
      [verb, limit],
    );
    if (result.rows.length === 0) return null;
    return {
      base: result.rows[0].base,
      verbs: result.rows.map(({ verb, particle, frequency }) => ({ verb, particle, frequency })),
    };
  }

  async findAdverbVerbs(verb: string, limit: number, minScore: number): Promise<AdverbVerbRow[]> {
    const result = await this.#pool.query<{
      verb: string; adverb: string; phrase: string; score: number; pairFreq: number;
      sentence: string | null; adverbSurface: string | null; verbSurface: string | null;
    }>(
      `WITH best AS (
         SELECT verb, adverb, phrase, score, pair_freq FROM adverb_verbs
         WHERE (verb = $1 OR verb = 'sich ' || $1) AND score >= $3
         ORDER BY score DESC, verb, adverb LIMIT $2
       )
       SELECT b.verb, b.adverb, b.phrase, b.score, b.pair_freq AS "pairFreq",
         e.sentence, e.adverb_surface AS "adverbSurface", e.verb_surface AS "verbSurface"
       FROM best b
       LEFT JOIN adverb_verb_examples e ON (e.verb, e.adverb) = (b.verb, b.adverb) AND e.rank <= 3
       ORDER BY b.score DESC, b.verb, b.adverb, e.rank`,
      [verb, limit, minScore],
    );
    const pairs: AdverbVerbRow[] = [];
    for (const row of result.rows) {
      let pair = pairs.at(-1);
      if (pair === undefined || pair.verb !== row.verb || pair.adverb !== row.adverb) {
        pair = { verb: row.verb, adverb: row.adverb, phrase: row.phrase, score: row.score, pairFreq: row.pairFreq, examples: [] };
        pairs.push(pair);
      }
      if (row.sentence !== null && row.adverbSurface !== null && row.verbSurface !== null) {
        pair.examples.push({ sentence: row.sentence, adverbSurface: row.adverbSurface, verbSurface: row.verbSurface });
      }
    }
    return pairs;
  }
}
