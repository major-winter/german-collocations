# Plan: noun forms and adjective degrees (#101)

Spec: `docs/superpowers/specs/2026-11-29-noun-forms-and-degrees-design.md`
(approved; user answers: five adjective overrides, no noun label, adjective
scope as probed, TSVs generated on the laptop and `scp`ed). Branches:
`backend-feature-noun-forms` (data, API, Impressum) and
`frontend-feature-noun-forms-line` (the two lines). Merge the backend first.

## Backend branch

1. **Extractor** `tools/noun-forms/extract_noun_forms.py`, tests
   `test_extract_noun_forms.py` (`python3 -m unittest`): the rule as named
   constants, `choose_noun`, `choose_adjective`, `build`, the two override
   lists. Tests: Wort, Bank, Mutter, Herr, Junge, Euro, Menschheit, Pfand,
   Mensch, Medium, Praxis, months and weekdays, floor, Raum, Abstieg, weak
   genitive, space in a plural, override sizes (21 and 5), gut/hoch/nah, tot,
   russisch, variants, bare positive, override rows.
2. **Migration** `database/migrations/021_add_noun_forms.sql`.
3. **Parsers** `database/src/nounFormsTsv.ts`, `adjectiveFormsTsv.ts` with
   tests (valid row, wrong column count, empty flag, 1 % refusal, empty file).
4. **Loaders** `database/scripts/load-noun-forms.ts`, `load-adjective-forms.ts`;
   services in `compose.yml` and `compose.prod.yml`.
5. **Types** `NounForms`, `AdjectiveForms`, optional fields on
   `CollocationResponse` (`types/src/index.ts`).
6. **Port and adapter** `findNounForms`, `findAdjectiveForms` on
   `CollocationStore` and `PgCollocationStore`. Service tests first
   (`LookupCollocationsService.test.ts`): noun page, no-lemma noun page, verb
   page asks for neither, adjective page by dominant lemma, unknown lemma.
   `lookupCollocations.dbtest.ts`: row shapes, null for unknown keys, verb page
   without forms (`testDatabase.ts` seeders `nounForms`, `adjectiveForms`).
7. **Impressum** sentences in `frontend/src/routes/Impressum.tsx`.
8. **Data and spot-check**: run the extractor, load the dev database, 25
   headwords through the inbound port; numbers go in the decision.
9. **Decision #101**, index line, roadmap `built`, review, report.

## Frontend branch

1. `frontend/src/lib/nounForms.ts` (+ test): `nounFormsLine(article, forms)`,
   `adjectiveFormsLine(forms)`; cases: genitive and plural, two plurals,
   feminine, `kein Plural`, plural unproven, neither, adjective.
2. One row in `Word.tsx` after the headword row, same markup as the verb and
   Rektion lines.
3. Screenshots before and after, 360 and 1280 px, light and dark.
