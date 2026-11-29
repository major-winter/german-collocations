# Plan: Feste Wendungen (spec 2026-11-29-feste-wendungen-design.md, approach A)

1. `backend/src/domain/festeWendung.ts` + `.test.ts`: `isFesteWendung(pair)`; tests for in, stop-list, article, relation, freq 39/40, "führen zu".
2. `types/src/index.ts`: `fest?: true` on `VerbNounPair`; `domain/collocations.ts` sets it on a verb page only; test in `collocations.test.ts`.
3. `lookupCollocations.dbtest.ts`: *stehen* flags *zur Verfügung*, not *im Land*; noun page none.
4. `frontend/src/lib/festeWendung.ts` + test: `festSplit` (Wendungen first); `VerbNounPairs.tsx` rows "Feste Wendungen" / "Weitere", chip mark when "sich" rows collide, panel line; `.chip-mark` CSS.
5. Spot-check 20 verbs against the dev API; decision #105; roadmap `built`.
