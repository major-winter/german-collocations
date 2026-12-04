# Particle-Verb Family Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A verb page lists the separable particle verbs built on the same base verb
(*nehmen* → *aufnehmen, teilnehmen, einnehmen …*), each linking to its own page.

**Architecture:** A derived table `particle_verbs` (migration 030), filled from
`verb_forms` and the lab tables by a new `Source` that runs after both in
`CORPUS_STEPS` and on its own (`load-particle-verbs`). The backend's
`LookupCollocations` adds `particleVerbs` to a verb page's response. The frontend
shows it as a non-partner group after the partners, laid out like Zusammensetzungen.

**Tech Stack:** Node 24 type stripping, `node:test`, Postgres 18, React/Vite.

**Spec:** this plan's "Design" section; the decision text goes to `docs/decisions.md` as #130.

## Design (from the 2026-12-04 probe on the dev database)

- **Separable:** `verb_forms.praesens` has a space ("nimmt auf"); its last word
  is the particle, and the verb starts with it. 6,450 of 6,468 split verbs
  match. The base is the verb minus the particle, and must itself be a
  `verb_forms` verb (drops *umtopfen* → *topfen*).
- **Two-way prefixes** `durch über um unter wider wieder hinter voll`: Wiktionary
  lists *umgeben, überlegen* as separable, but the corpus uses them inseparably.
  Kept only if ≥ 10 % of their lab example surfaces are split (the surface does not
  start with the particle: "setzt" for *umsetzen*). Measured: *umgeben* 0/123,
  *übersetzen* 0/87 (no split praesens anyway), *umgehen* 59/220, *umsetzen* 65/384,
  *übergehen* 98/123, *durchsetzen* 9/61.
- **Frequency** = sum of `lab_verb_pairs.pair_freq` over the verb and "sich " + verb
  (*sich umsehen*, *sich auseinandersetzen*). Kept at ≥ 5: below that, the verb's
  own page has almost nothing to show. It orders the list and is not shown.
- **Family of a page** = the members sharing the base of the headword (the headword
  itself on a base page), the headword excluded, most frequent first, at most 24;
  12 show, the rest fold (like #104). On a particle-verb page, the hint links the base.
- Not partners (GLOSSARY): no notice/announcement count change, like compounds.

## Global Constraints

- Additive: new table, no `ALTER` of existing tables.
- Every table is filled through `database/src/load/` (corpus step + script).
- `import type` for anything from `@collocations/types` and port files.
- Compose services go into **both** `compose.yml` and `compose.prod.yml`.
- UI copy German; label `Trennbare Verben`.

## Review Focus

1. Reflexive-only particle verbs (*sich umsehen*) must get their frequency — Task 1 test.
2. A two-way-prefix verb with no split surface (*umgeben*) must not appear — Task 1 test.
3. A particle verb's page shows its siblings and the base link, not itself — Task 3 dbtest.
4. A verb with no family (*treffen* has members; *ablehnen* is itself a member with
   siblings; a non-verb page) gets `null`, and the frontend renders no group — Tasks 3, 4.
5. A standalone reload of `verb_forms` or lab pairs leaves `particle_verbs` stale — the
   script's report and the decision say to rerun `load-particle-verbs`.

---

### Task 1: The derivation rule

**Files:** Create `database/src/particleVerbs.ts`, `database/src/particleVerbs.test.ts`

**Interfaces — Produces:**
```ts
export interface ParticleVerbCandidate {
  verb: string; praesens: string; frequency: number;
  surfaces: { surface: string; count: number }[]; // lab example verb_surface, verb + sich verb
}
export interface ParticleVerbRow { verb: string; base: string; particle: string; frequency: number }
export const MIN_PARTICLE_VERB_FREQUENCY = 5;
export const MIN_SPLIT_SHARE = 0.1;
export const TWO_WAY_PARTICLES: ReadonlySet<string>;
export function particleVerbRows(candidates: ParticleVerbCandidate[], verbs: ReadonlySet<string>): ParticleVerbRow[];
```

- [ ] Tests: *aufnehmen* "nimmt auf" → {base nehmen, particle auf}; unsplit praesens → none;
  particle not a prefix ("nimmt wieder auf" for *wiederaufnehmen*) → none; base not in
  `verbs` → none; frequency 4 → none, 5 → kept; *umgeben* surfaces all "umgeben"/"umgibt" →
  none; *umsetzen* with 1 split of 10 → kept, 0 of 10 → none; split test is case-insensitive
  ("Umgesetzt" is not split).
- [ ] Run `node --test database/src/particleVerbs.test.ts` → FAIL; implement; → PASS. Commit.

### Task 2: Table, loader, corpus step, compose services

**Files:** Create `database/migrations/030_add_particle_verbs.sql`,
`database/scripts/load-particle-verbs.ts`, `backend/src/adapters/postgres/loadParticleVerbs.dbtest.ts`.
Modify `database/src/load/sourceTables.ts` (export `particleVerbs: Source`),
`database/src/load/corpusLoad.ts` (step after `verbForms`, `files: []`),
`compose.yml`, `compose.prod.yml` (service `load-particle-verbs`, no data volume).

- Table: `particle_verbs (verb text PRIMARY KEY, base text NOT NULL, particle text NOT NULL, frequency integer NOT NULL)`, index on `base`.
- `particleVerbs.load` reads candidates with one SQL query (split `verb_forms`, lab frequency by
  `regexp_replace(verb,'^sich ','')`, example surfaces grouped), all `verb_forms` verbs, calls
  `particleVerbRows`, inserts with `loadTable` (`name: 'particle_verbs (derived)'`).
- `report`: "N particle verbs under M base verbs; rerun after load-verb-forms or load-lab-verb-pairs".
- [ ] dbtest: seed `verb_forms` + `lab_verb_pairs` + examples, run the script, assert rows
  (*aufnehmen*, *sich umsehen* → *umsehen*, no *umgeben*). `corpusLoad.test.ts` passes unchanged
  (it checks every migration table has a step). Commit.

### Task 3: Backend lookup

**Files:** Modify `types/src/index.ts`, `backend/src/application/ports/out/CollocationStore.ts`,
`backend/src/adapters/postgres/PgCollocationStore.ts`, `backend/src/application/LookupCollocationsService.ts`
(+ its `.test.ts` stub store), `backend/src/adapters/postgres/lookupCollocations.dbtest.ts`.

```ts
export interface ParticleVerb { verb: string; particle: string; frequency: number }
export interface ParticleVerbFamily { base: string; verbs: ParticleVerb[] } // headword excluded
// CollocationResponse: particleVerbs?: ParticleVerbFamily | null;
// CollocationStore: findParticleVerbs(verb: string, limit: number): Promise<ParticleVerbFamily | null>;
export const PARTICLE_VERB_LIMIT = 24;
```
- Store: base = the headword's `base` row, else the headword; members by `base`, `verb <> $1`,
  `ORDER BY frequency DESC, verb`; `null` when none.
- Service: only on a verb page, asked by `pairs.lemma` without "sich ".
- [ ] Tests: unit — non-verb page never calls the store; dbtest — *nehmen* lists *aufnehmen,
  teilnehmen* by frequency; *aufnehmen* gives base *nehmen* and *teilnehmen* only; *treffen*
  with no rows → `null`. Commit.

### Task 4: Frontend group

**Files:** Create `frontend/src/lib/particleVerbs.ts` (+ test), `frontend/src/components/ParticleVerbsSection.tsx`.
Modify `frontend/src/lib/wordPage.ts` (+ test), `frontend/src/routes/Word.tsx`,
`frontend/src/components/CompoundsSection.tsx` (export the link list, items typed `{ lemma: string }[]`).

- `ParticleVerbsGroup { kind: 'particleVerbs'; base; headword; verbs }`, id `group-particle-verbs`,
  label/heading `Trennbare Verben`, placed after the partners and before compounds; not counted as partners.
- Links: particle in ink, base in the italic highlight (reuse `compoundParts`), 12 shown, rest in `<details>`.
- Hint (exact copy): **"Partikel + *nehmen*. Im Hauptsatz steht die Partikel am Ende."**
  On a particle-verb page, *nehmen* is a link to its page.
- [ ] Tests: `wordPage.test.ts` — group present after partners, absent when `particleVerbs` null/empty, notice
  unchanged; `particleVerbs.test.ts` — fold split. Lint, build. Commit.

### Task 5: Load, spot-check, record

- [ ] `docker-compose --profile manual run --build load-particle-verbs`; `EXPLAIN (ANALYZE, BUFFERS)` the store query.
- [ ] Spot-check 20 headwords (nehmen, geben, gehen, kommen, stellen, setzen, legen, halten, machen, sehen,
  fallen, bringen, sprechen, schreiben, fahren, lesen, arbeiten, treffen, aufnehmen, umsetzen) via the API;
  note wrong members.
- [ ] Decision #130 + index line; GLOSSARY "Particle verb"; screenshots of *nehmen* and *aufnehmen*. Commit.
