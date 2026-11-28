# Rektion line on verb pages: "Präposition: auf + Akk."

Status: draft for approval
Date: 2026-11-29
Source: candidate 1 of `docs/superpowers/specs/2026-11-29-corpus-opportunities.md`
(branch `docs-feature-corpus-opportunities-2026-11-29`, commit a0b5a59).
Revives #52 (paused by #68). No decision number is taken here; the builder
logs it as the next free number.

## Why

The app shows which noun a verb takes, never which *preposition and case*
the verb governs. That is a B1 syllabus block (*warten auf + Akk.*,
*teilnehmen an + Dat.*, *sich freuen auf / über + Akk.*) and the half of the
error the check card cannot show. The data is already in the database and
unused: `verb_prepositions`, 99,547 rows, 17,933 verbs (migration 009, loaded
by `load-verb-prepositions`, kept by #68). No new extraction, no reload.

## Goals

- On a verb page, one short line under the headword: the verb's governed
  prepositions, each with its case, at most two.
- Verbs with no clear governed preposition (*stehen, kommen, geben, treffen*)
  show no line. A missing line is honest; a wrong one is not.
- Rule and labels live in `domain/`, unit-tested with fakes (#65, #68).

## Non-goals

- No case on the existing prepositional chips (improvement item 12 step 2,
  needs the lab). No change to the check card (see "Check card" below).
- No reflexive marker (*sich*), no sense split, no dative-only verbs
  (*helfen, danken*: those have no preposition; item 12 step 4).
- No new table, migration, loader or extraction; no new colours.

## Anti-goals

- Never show a preposition we are not fairly sure of. Precision over recall,
  as #52 chose.
- Never merge this with the logDice or LL rankings: it is a grammatical
  fact, not a ranked collocate (#52, BBI grammatical vs lexical).
- No per-visitor state, nothing stored (#72).

## Re-verification of the probe (dev database, 2026-11-29)

All numbers below were run today on the dev database.

**Table.** 99,547 rows, 17,933 verbs, sum of counts 960,496. Text checksum of
the table, for the prod comparison (see "Prod"): md5 `c7a188fb89a6855d6d9e7338a44c0240`
(see the query under "Prod").

**The rule, as probed** (count >= 20, share >= 0.3, lift >= 1.5; share =
the preposition's count over the verb's attached-PP total, lift = that share
over the preposition's global rate; rows summed over case first): 760
(verb, preposition) pairs on 754 verbs. 145 of the 400 most frequent lab
verbs get a line (the probe said 114 of 500; the universe differs, the
order of size agrees).

**The 85 % claim does not hold for the verbs learners meet most.** Lift
1.5 lets through the locative `in` on 47 of the 400 top lab verbs
(*finden in, stattfinden in, sehen in, erzielen in, besuchen in, nennen in,
heißen in, bezeichnen in, betonen in, produzieren in, speichern in ...*,
all `in + Dat.`, lift 1.5 to 2.4). They are free adjuncts, not Rektion. On
the 75 most frequent verbs with a line I judged about 55 to 60 % right.
Every other preposition has lift >= 3.8 among the top 400; `in` is the only
noisy one, and only `investieren in` (3.0) and `integrieren in` (3.1) are
real `in` cases above 3.0.

**Fix: lift >= 3.** Drops exactly 47 verbs from the top 400, all of them
`in` lines (no other preposition falls: the list of non-`in` rows with
lift < 3 is empty). Most are adjuncts; *wohnen in* (2.3) and *geraten in*
(1.8) are real but marginal and go with them. 98 of the top 400 verbs keep a line; 505 verbs overall (511 pairs).
On the 70 kept lines after the 60th most frequent verb (a hand-labelled
sample) about 10 are wrong or odd, about 85 %: the errors are `für` and
`bei` adjuncts (*benötigen für, verwenden für, ausgeben für, bereitstellen
für, verletzen bei, beachten bei, berücksichtigen bei*), *studieren an,
ausüben auf, tun mit*, and *ermitteln wegen + Genitiv*. So the probe's 85 %
was right for the lift >= 3 rule on the tail of the list, not for lift
1.5.

**Two cheap guards on top of lift >= 3** (builder measures their effect):
1. Never show `wegen, während, trotz, laut, statt` (genitive prepositions
   are not verb Rektion).
2. A short hand-kept `NOT_REKTION` list of (verb, preposition) pairs found
   in review (the 10 above to start). A constant in `domain/`, extended when
   a learner or the builder finds one. Boring, reviewable, and honest about
   the 15 % tail.

**The "sich " stripping join is not needed on the verb page.** The page's
headword is a lemma from `lemmas`, and `verb_prepositions` is keyed by the
same `lemmas.id`. `lemmas` has 0 lemmas starting with "sich " (spaCy
lemmatises *sich freuen* as *freuen*), so *freuen* reads its rows directly
(*auf* 42 %, *über* 35 %). The probe's strip matters only for joining the
lab's verb names ("sich freuen" in `lab_verb_pairs`): 3,298 of 3,543 lab
verbs (93 %) match a `verb_prepositions` verb after stripping, 2,814 without.
This design never joins by lab verb name, so it does not use the strip.

**Case.** Within one (verb, preposition) the majority case is clean for
fixed-case prepositions (*warnen vor* Dat 98 %, *sorgen für* Akk 99 %,
*leiden unter* Dat 97 %) and noisy only for two-way prepositions
(*denken an* Akk 73 / Dat 23, *erinnern an* Akk 82 / Dat 13, *verlieben in*
Akk 68). The case of a non-two-way preposition is fixed by German grammar,
so use a fixed table for those and the corpus majority only for the nine
two-way ones (an, auf, in, über, unter, vor, hinter, neben, zwischen):

- Akk.: für, um, durch, gegen, ohne
- Dat.: aus, bei, mit, nach, seit, von, zu, außer, gegenüber
- two-way: majority case of that preposition's rows, shown if its share is
  >= 0.6 and the case is Dativ or Akkusativ; otherwise show the preposition
  without a case. (0.6 shows *verlieben in + Akk.* at 68 %, *denken an*,
  *erinnern an*; it hides *umsetzen in* at 55 %.)

**20-headword spot-check (the "after"; "before" is no line on every one,
since nothing reads the table).** Rule: count >= 20, share >= 0.3, lift
>= 3, genitive prepositions dropped, case as above. Dev database, today:

| Headword | After (line) | Judgement |
|---|---|---|
| Entscheidung, Frage | none (nouns) | right: no line on nouns |
| treffen | none (5,711 PPs, spread) | right |
| warten | auf + Akk. (51 %) | right |
| freuen | auf + Akk. · über + Akk. | right, both senses |
| denken | an + Akk. (73 % Akk) | right |
| teilnehmen | an + Dat. | right |
| hoffen | auf + Akk. | right |
| glauben | an + Akk. (80 %) | right |
| gehören | zu + Dat. | right |
| bestehen | aus + Dat. | right (auf, in are real too, below 0.3) |
| bitten | um + Akk. | right |
| helfen | bei + Dat. | right (also dative object, no PP) |
| rechnen | mit + Dat. | right |
| verlieben | in + Akk. (68 %) | right, needs the 0.6 case floor |
| leiden | unter + Dat. | right |
| träumen | von + Dat. | right |
| fragen | nach + Dat. | right |
| antworten | auf + Akk. | right |
| stehen, kommen, geben, halten, beginnen, spielen, lernen | none | right |
| sprechen, entscheiden, kämpfen | none | recall gap: real Rektion (*über, mit*; *für, über*; *für, gegen, um*), but the share is split below 0.3 |
| arbeiten | none | acceptable (an, bei, für, in) |
| wohnen | none | acceptable (locative *in*, lift 2.3) |

16 of 16 lines shown are right; 3 well-known Rektion verbs are missing
(the recall cost of precision, same call as #52). The builder repeats this
table against the final code and adds 5 more verbs from the top 400 lab
list with a line (*gelten, informieren, handeln, verfügen, beschäftigen*)
as the regression fixture.

**Cost.** For *warten*: one indexed read of the verb's rows plus a scan for
the preposition totals; `EXPLAIN (ANALYZE, BUFFERS)` of the planned query
measured two sequential scans of the 12 MB table, 1,255 buffers, about 8 ms
(all cache hits). That is acceptable for a verb page. The verb's own rows give its
share; only the preposition's global rate needs the scans. If that shows
in the page's latency, precompute the rates (approach 2). Measured, not
assumed; see "Left to the builder".

## How it relates to #52 and #68

- **#52** (Rektion pill) was built, tuned on 8 verbs at share >= 0.2 with
  `MAX_GOVERNED_PREPOSITIONS = 2`, and showed "warten **auf** (Akkusativ)"
  as coloured pills above the lists. Its data and loader are still the
  source here.
- **#68 paused it** for one reason: the callout's display had been
  commented out of `Word.tsx` (the 2026-11-27 UI work), so
  `findGovernedPrepositions` ran on every lookup for a result nobody saw,
  and it widened the `CollocationStore` port. Data, table and loader were
  deliberately kept ("a query and a component, not a reload").
- **What changed since**: (1) the probe above tested the rule on 55+
  verbs and found #52's share-only rule too loose, adding lift; (2) the
  page has a designed place for it (forms line, #92, on the unmerged
  release branch); (3) the port is narrow and grouped (#68), so the new
  method fits it; (4) `lib/grammaticalCase.ts` and the `--case-*` colour
  tokens are gone, so nothing to restore.
- **A new decision is required** that says it resumes #52, supersedes #52's
  ranking (share >= 0.2, no lift) and its display (pills with full case
  names), and adds one method to the #68 port. It does not reverse #68's
  other points. The builder numbers it.

## Prod

Unverified: this checkout cannot reach the server. The loader service
exists in both `compose.yml` and `compose.prod.yml` (checked), but #52 said
the prod load was a follow-up and I found no record it ran. **Question for
the user**, to run on the Linode VM (read-only):

```
docker exec <db container> psql -U app -d collocations -At -c "select count(*), sum(count) from verb_prepositions"
```

Expected `99547|960496`. For an exact match run the same text checksum
(dev value `c7a188fb89a6855d6d9e7338a44c0240`):

```
select md5(string_agg(lv.lemma||':'||lp.lemma||':'||grammatical_case||':'||count, ',' order by lv.lemma, lp.lemma, grammatical_case)) from verb_prepositions v join lemmas lv on lv.id=v.verb_lemma_id join lemmas lp on lp.id=v.preposition_lemma_id
```

If the table is empty or differs, the deploy needs `load-verb-prepositions`
run on prod first (the TSV `data/verb_preposition.tsv` is 2.3 MB). The
design works unchanged on an empty table (no line), so a deploy before the
load is harmless.

## Approaches

1. **Query-time rule on `verb_prepositions`** (recommended). One new
   `CollocationStore` method, the rule in `domain/governedPrepositions.ts`.
   No migration. Thresholds tunable in TypeScript with unit tests. About 8
   ms per verb page.
2. **Precomputed `verb_rektion` table** built by a migration or loader step.
   One indexed read, about 500 rows. Costs a migration that depends on data
   being loaded first (silently empty if not), and a rebuild per rule change.
   Take it only if approach 1 shows in measured latency.
3. **Hand-curated Rektion list** (Duden-style). Highest precision, no corpus
   noise. Rejected: dozens of hours of authorship, not corpus-grounded,
   against "boring and minimal" and the corpus-first design of the app.

## Design

### Backend

- Types (`types/src/index.ts`): add to `CollocationResponse`
  `rektion: GovernedPreposition[]`, with
  `GovernedPreposition = { preposition: string; case: 'Akkusativ' | 'Dativ' | null }`
  (the label text is the frontend's). Empty array for non-verbs and verbs
  with no line.
- Port (`ports/out/CollocationStore.ts`):
  `findGovernedPrepositions(verbLemmaId: number): Promise<GovernedPrepositionRow[]>`
  where a row is `{ preposition, case, count, prepositionTotal }` plus the
  verb's own total and the global total (or one `{ rows, globalTotal }`
  object; builder's choice, grouped like the other methods, #68). Adapter in
  `PgCollocationStore.ts`: the verb's rows joined to `lemmas` for the
  preposition text, and `SUM(count)` per preposition (`WHERE
  preposition_lemma_id IN (the verb's)`) and the grand sum, in one query.
- Domain (`domain/governedPrepositions.ts`), pure:
  `governedPrepositions(rows): GovernedPreposition[]`. Sum rows over case per
  preposition; keep count >= 20, share >= 0.3, lift >= 3; drop the genitive
  prepositions and the `NOT_REKTION` pairs; case via the fixed table or, for
  the nine two-way prepositions, the majority case at >= 0.6; sort by count,
  keep at most 2 (`MAX_GOVERNED_PREPOSITIONS`, #52). Constants named and
  commented with their evidence, as #52 did.
- Use case (`LookupCollocationsService`): only when `side === 'verb'` and a
  lemma exists, fetch in the existing `Promise.all`. The verb's lemma id is
  the headword's lemma, so no "sich" handling.

### Frontend

- Place: directly under the headword row on verb pages (where the forms line
  from #92 will sit; if #92 is not merged yet the line goes under the word
  class label, and the builder orders the two on merge: forms first,
  Rektion second, both one line each). Pages without `rektion` render
  nothing, no empty label.
- Text (German, plain, not a pill):
  - one: **Mit Präposition:** auf + Akk.
  - two: **Mit Präposition:** auf + Akk. · über + Akk.
  - case unknown for a two-way preposition: **Mit Präposition:** in
  The label uses the muted style of "In den Sätzen:" (`text-xs
  text-muted-foreground`), the content the `type-forms` style. No colour
  tokens, no new component beyond a ten-line `RektionLine.tsx`.
- Case labels: `Akk.` for Akkusativ, `Dat.` for Dativ, set as plain text.
  A `title`/`abbr` with "Akkusativ" / "Dativ" gives the long form on
  hover and to screen readers (`<abbr title="Akkusativ">Akk.</abbr>`).
  Learners at A2 to B1 know these abbreviations from every textbook;
  the full word is one hover or tap away. The line does not repeat the
  verb: it reads under the headword, and omitting it avoids the *sich*
  question (reflexive or not) entirely.
- Sentence-hedging: the label says "Mit Präposition", not "braucht" or
  "muss", because the line is corpus-derived and about 15 % imperfect;
  it states a usual pairing, in line with the app's "typisch" language.
- Phone width: one line wraps naturally (`flex flex-wrap`); no layout
  shift because it is rendered with the page, from the same response.
- No count, no percent, no link: the line is a fact, not a ranked list.

### Check card

No change in this increment. The check card lives on noun pages and judges
verb + noun; its "preposition" reason already says "Mit X steht bei Y meist
eine andere Präposition" and lists typical prepositions from the lab.
Follow-up (own increment, depends on this one): when the typed verb has a
Rektion entry, add the case to that wording ("an + Dat.: an der Sitzung").
Wording shared with the line: "Präposition", "Akk.", "Dat.".

## Tests

- `governedPrepositions.test.ts` (new, `node --test`): fixture rows for
  *warten* (auf Akk.), *freuen* (two senses, ordered by count), *denken*
  (Akk 73 %, Dat 23 % gives Akk.), *verlieben* (0.68 gives Akk., 0.55 gives
  no case), *stehen* (spread: empty), *finden* (in, lift 1.5: empty),
  *investieren* (in, lift 3.0: kept), *wohnen* (in, 2.3: empty), a
  genitive preposition (*ermitteln wegen*: dropped), a `NOT_REKTION` pair,
  a fixed-case preposition with noisy corpus case (*teilnehmen an* where
  `an` is two-way, *sorgen für* with a stray Dativ row: Akk.), limit 2,
  and the thresholds at their exact edges (count 19 and 20, share 0.29 and
  0.30, lift 2.9 and 3.0).
- `LookupCollocationsService.test.ts`: a verb page returns `rektion`; a noun
  page and an unresolved lemma return `[]`; the store is not called for
  nouns.
- `PgCollocationStore` `*.dbtest.ts` (#67): seed *warten* rows and two other
  verbs so the global rates are sensible, assert the row shape and that an
  unknown verb id returns `[]`.
- Frontend `lib/rektion.test.ts`: the label string for one, two, null case,
  and none (renders nothing).
- Data check (not a unit test): the spot-check table above, rerun against the
  final code through `/api/collocations/:word` with `curl` on the dev stack,
  numbers pasted into the decision.

## Deploy notes

- No migration. Backend and frontend both change: rebuild and restart both
  (CLAUDE.md failure class 1).
- Prod table check first (above). If prod's `verb_prepositions` is empty,
  run `load-verb-prepositions` there once; the page degrades to no line
  until then.
- No privacy change: no storage, no cookies, nothing stored. The Datenschutz
  page stays as is.
- Response grows by under 200 bytes on verb pages, 0 elsewhere.

## Left to the builder

- Whether to measure approach 1's latency on the real dev page and, only if
  it is a visible share of the page, precompute the preposition totals.
- Final `NOT_REKTION` list: start from the ten found here, review the rest
  of the top-400 lines (98 verbs) in one sitting, and record the count.
- Whether `MAX_GOVERNED_PREPOSITIONS = 2` should stay 2 (*freuen* is the
  ceiling; *bestehen aus / auf / in* and *sprechen* are not shown anyway).
- Ordering with the forms line (#92) depending on what is merged.
- A browser check of the line at 375 and 1280 px, light and dark (the
  `ui-ux-designer` agent can produce the before/after screenshots).

## Questions for the user

1. Prod: run the two read-only queries above and send the numbers.
2. Wording: "Mit Präposition:" (recommended, hedged) or the shorter
   "Präposition:"?
3. Are you happy to ship at about 85 % precision on shown lines with the
   `NOT_REKTION` list as the safety valve, accepting that *sprechen,
   entscheiden, kämpfen* show nothing?
