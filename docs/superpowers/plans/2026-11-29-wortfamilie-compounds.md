# Wortfamilie (noun compounds) implementation plan

Spec: `docs/superpowers/specs/2026-11-29-wortfamilie-compounds-design.md` (approved; answers: floor 15, section from 3, frequency hidden, jump-strip entry the builder's call).

Two branches: `backend-feature-wortfamilie` (data and API), then `frontend-feature-wortfamilie` (from it).

## Backend

1. `database/src/nounCompounds.ts` `findHeads(compound, nouns)` plus the named constants; test `nounCompounds.test.ts` (Fugen, Kontrolle/Nachfrage refused, short prefix, rare head, Hochzeit accepted, hyphen).
2. `database/src/nounCompoundsTsv.ts` `parseNounCompoundsLine`, `assertNounCompoundsLoadable`; test `nounCompoundsTsv.test.ts`.
3. `database/migrations/023_add_noun_compounds.sql`.
4. `database/scripts/export-noun-compounds.ts` (applies the rule from step 1 in TypeScript over one SQL read of the noun lemmas, so rule and tests cannot disagree; the spec's single SQL statement is not used) and `load-noun-compounds.ts`; services in `compose.yml` and `compose.prod.yml`, checked with `config --services` each.
5. Types `NounCompound`, `CollocationResponse.compounds`; port `findCompounds(lemma, limit)`; service `#findCompounds` (noun page only, `COMPOUND_LIMIT` 24, `MIN_COMPOUNDS_SHOWN` 3); `PgCollocationStore.findCompounds`. Tests: `LookupCollocationsService.test.ts` (noun asked by resolved lemma, under 3 is null, verb never asks), `lookupCollocations.dbtest.ts` (order, tie-break, limit, none).
6. Checks: `npm test`, `npm run typecheck`, `npm run test:db -w backend`, EXPLAIN, curl on the dev stack, resolution check, 20-head spot check.

## Frontend

7. `lib/compoundParts.ts` (split on the client) with tests.
8. Section component on the Word page in the Plakat cloud style, fold at 12 in a `<details>`, 44 px targets, focus rings, dark theme.
9. Screenshots at 360 and 1280 px, light and dark, before and after; overflow measured.

## Follow-up: the dropped -e (branch `frontend-feature-wortfamilie-fuge-e`)

10. `findHeads`: the prefix also fits when prefix + "e" is a noun lemma (frequency >= 10, prefix >= 3 letters), never combined with a Fugen strip. Tests in `nounCompounds.test.ts`: Mietvertrag, Schulbuch, Hundehütte, non-noun, floor, two-letter stem, no double stripping.
11. Re-export and reload `noun_compounds.tsv` (6,052 rows, 1,610 heads, md5 `4cc6a14421f55f607057e92c3e13b034`); spot-check the 20 heads and read the 241 new rows.
12. `LookupCollocationsService.test.ts`: a noun with no lab pairs still gets its compounds.
