# Rektion line on verb pages: plan

Spec: `docs/superpowers/specs/2026-11-29-verb-rektion-line-design.md` (approved
with lift >= 3, the guards, "Mit Präposition:", at most two, query-time rule, a
method on the #68 port). Decision #99. Branch `backend-feature-verb-rektion`.

1. **Rule** (`backend/src/domain/governedPrepositions.ts`, test first in
   `governedPrepositions.test.ts`): `governedPrepositions(verb, {rows, globalTotal})
   -> GovernedPreposition[]`. Tests: warten, freuen (two, ordered), stehen
   (spread), denken (73 %), umsetzen (55 %, no case), verlieben (68 %), a
   non-Dativ/Akkusativ majority, fixed-case ignores stray rows, finden in
   (lift 1.5) vs investieren in (3.0), genitive, NOT_REKTION, edges of count /
   share / lift, empty.
2. **Type** (`types/src/index.ts`): `GovernedPreposition`, `rektion` on
   `CollocationResponse`.
3. **Port and service**: `CollocationStore.findGovernedPrepositions(verbLemmaId)`;
   `LookupCollocationsService` fetches it in the existing `Promise.all` for
   `side === 'verb'` with a lemma. Tests: verb page returns it; noun page and a
   word without lemma return `[]` and never call the store.
4. **Adapter** (`PgCollocationStore.ts`) and seeder `verbPreposition` in
   `testDatabase.ts`; database tests: verb page, no-line verb, noun page, row
   shape, unknown id.
5. **Frontend**: `lib/rektion.ts` + `rektion.test.ts` (label text, abbreviations,
   empty); block in `routes/Word.tsx` after the forms line.
6. **Checks**: `npm test`, `npm run typecheck`, `npm run lint -w frontend`,
   `npm run build -w frontend`, database tests, the 20-headword spot-check,
   screenshots at 360 and 1280 px, light and dark.
7. **Log**: decision #99, index line, counter, roadmap `built`.
