# Weak collocation filter: implementation plan

Spec: `docs/superpowers/specs/2026-11-29-weak-collocation-filter-design.md`
(approved: PMI >= 4.5 or noun share >= 10 % (first drafted as 5, changed by
the user after the second sample), obj and nsubj, cut first, shorter
sections accepted). Decision #102.

Order is test first in each task: write the test, watch it fail, make it pass.

## Task 1: lab export (`collocation-lab`, branch `backend-feature-pair-pmi-share`)

Files: `src/colloc/measures.py`, `src/colloc/export.py`,
`tests/test_scorers.py`, `tests/test_export.py`.

- `pmi(pair_freq, verb_freq, noun_freq, total) -> float`,
  `noun_share(pair_freq, noun_freq) -> float`.
  Tests: *Frau angreifen* (32, 1569, 4110, 1,839,124) gives PMI 3.19; share
  0.00779; PMI 0 at chance.
- `PAIRS_SQL` also selects `verb_freq, noun_freq, total`; each pair row carries
  the formatted `pmi` (3 decimals) and `noun_share` (5 decimals) through the
  respelling merge (the winning row's values) and into columns 8 and 9 of
  `lab_verb_pairs.tsv`.
  Tests: every exported row has 9 columns equal to the values computed from the
  `pairs` table; a respelled pair that met an existing one carries its winner's
  marginals (the two have different `noun_freq`).
- Run the real export for `news-wiki-web-3M`; compare line counts and md5 of
  the examples and genders files with the live ones.

## Task 2: migration and loader (`database/`)

Files: `database/migrations/022_add_lab_pair_association.sql`,
`database/src/labVerbPairsTsv.ts` (+ `.test.ts`),
`database/scripts/load-lab-verb-pairs.ts`.

- `LabVerbPairRow` gets `pmi: number | null`, `nounShare: number | null`.
  `parsePairLine`: 7 fields = old format (NULL, NULL), 9 fields = new, a
  non-numeric value or any other count = null (malformed).
  Tests: old line, new line, negative PMI, malformed PMI / share / 8 / 10
  fields.
- Loader inserts both columns. Run it against the dev database with the real
  export.

## Task 3: lookup (`backend/`)

Files: `backend/src/adapters/postgres/PgCollocationStore.ts`,
`testDatabase.ts` (seeder `labPair` takes `pmi`, `nounShare`),
`lookupCollocations.dbtest.ts`, `collocationCheck.dbtest.ts`.

- `buildLabVerbPairsQuery`: select `pmi, noun_share` in the `ranked` CTE; after
  `r.rn <= PER_SECTION_LIMIT` add the predicate
  `obl OR pmi IS NULL OR pmi >= MIN_PAIR_PMI OR noun_share >= LIGHT_VERB_NOUN_SHARE`.
- dbtests: hidden on noun page and verb page; light verb stays; thresholds
  inclusive; NULL columns shown; nsubj filtered; obl never; cut first (13
  pairs, a weak one in the first ten: nine shown, rank 11-13 not pulled in);
  the check still answers `usual` for a hidden pair.

## Task 4: validation and records

- Before/after for the 30 spec headwords and the second sample of 15 from the
  dev API (before saved before the migration), counts and marks.
- The second sample's marks are committed in the spec before the filter ran.
- `EXPLAIN (ANALYZE, BUFFERS)` for *haben*, before and after.
- Decision #102, index line, counter #103, roadmap status.

## Task 5: constants 4.5 and 10 % (follow-up)

Files: `PgCollocationStore.ts` (`MIN_PAIR_PMI = 4.5`),
`lookupCollocations.dbtest.ts` (thresholds test at 4.5; new test just below
4.499 / 0.0999; a `sich` reflexive pair filtered),
`loadLabVerbPairs.dbtest.ts` (new: the loader script writes pmi and
noun_share for 9-column lines, NULL for 7), spec, roadmap, decision #102.
Rerun the 30-headword and second-sample tables at the new constants. The lab
export is unchanged (constants live in the app).

## Checks

`npm test`, `npm run typecheck`, `npm run lint -w frontend`,
`npm run build -w frontend`, `npm run test:db -w backend`, lab `pytest`;
`curl` of `/api/collocations/angreifen`, `/api/check?q=eine Frau angreifen`.
