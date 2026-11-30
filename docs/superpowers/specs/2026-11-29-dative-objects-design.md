# Dative objects: "der Frage nachgehen", "Menschen helfen"

Status: approved 2026-11-29, deployed 2026-11-30 (#107, which adds two fixes to
sections 2 and 3: `not_dat` and bare dative phrases).
Date: 2026-11-29
Increment B of three: A = noun and adjective prepositions (#106, live),
B = this, C = case on phrases.

## Why

*einer Frage nachgehen, der Versuchung widerstehen, einem Vorschlag zustimmen*:
which verbs take a dative has to be learned verb by verb, and the app does not
show it. The lab's extractor drops an object marked dative. Worse, an object
whose case the parser leaves blank counts as accusative, so *Menschen helfen*
(179) and *der Frage nachgehen* (51) are listed today among the accusative
objects. C cannot label objects "Akk." until that is fixed.

## What the user decided

- B comes after A and before C, on its own branch with its own decision.
- Datives are a fourth value of `relation` in `lab_verb_pairs`, not a new
  table. `CLAUDE.md` asks for a table per relation; that table already holds
  three behind one column, and a second one would duplicate lookup, check,
  examples and loader. The decision entry records this.
- At least 95 % of shown cases right. Below that it does not ship.

Everything else is a proposal. **Two things differ from the plan you agreed
to**, because the measurements below contradict it: a reviewed verb list
replaces "any dative object", and the #102 filter does not apply.

## Goals

- A group of dative objects on noun and verb pages, with examples.
- Those pairs leave the accusative group.
- The check accepts *der Versuchung widerstehen* and *Menschen helfen*.
- No re-parse: the CoNLL-U files on disk are reloaded.

## Non-goals

- Recipients of verbs with two objects (*dem Publikum etwas bieten*).
- Verbs with both cases that need a reading of the sentence (*glauben,
  folgen lassen, gehören zu*), genitive verbs, *haben/sein* + dative.
- Correcting a wrong case in the check (*die Frage nachgehen*): after C.
- Cleaning lemmas (*bederfen, Zwecke, Abschluß*): roadmap item 4.

## Anti-goals

- Never file a genitive as a dative. The parser marks *bedürfen* (228),
  *gedenken* (51), *sich bedienen* and *sich erfreuen* "Dat".
- Never show an accusative form in a dative phrase.
- Never compare a dative pair's score with an object pair's.
- No pair of a verb outside the list changes its frequency.

## Evidence (2026-11-29, 3M sentences, read-only)

Nouns and names without a preposition, web boilerplate removed, counted by
mutating the parse and running the lab's own `extract`:

| As parsed | Tokens | With another object | No article |
|---|---|---|---|
| `obj`, Dat | 68,183 | 16 % | 8 % |
| `obl:arg`, Dat | 32,679 | 68 % | 17 % |
| `obl`, Dat | 8,829 | 47 % | 14 % |
| `nsubj:pass`, Dat | 1,021 | 40 % | 38 % |
| `obj`, blank | 681,789 | 5 % | 67 % |
| `obj`, Acc | 666,268 | 3 % | 1 % |

- **"Any dative" is mostly recipients.** 2,184 pairs reach 5. The 779 on verbs
  that also take accusatives (dative share under 70 %) are *dem Bürger geben,
  dem Publikum bieten, der Öffentlichkeit machen*. In a random 45, nearly all
  are recipients or a fragment of a phrase with its own object.
- **A threshold alone lets in the wrong verbs.** Visible datives >= 20, share
  >= 90 %, another object in <= 10 % gives 129 verbs. About 20 are wrong:
  genitives (*bedürfen, gedenken*), verbs whose dative belongs to a larger
  phrase (*zur Verfügung stehen*: "Nutzer stehen"; *gerecht werden*: "Bedürfnis
  werden"), false lemmas (*folge, zututekommen, bederfen*). All 129 can be read.
- **A draft keep list of 107 verbs** (Claude's, not reviewed by you) gives about
  1,050 pairs on 75 verbs and 697 nouns: 34,019 dative tokens plus 6,953 blank
  ones. Of these, 24 pairs have no visible dative at all (*helfen + AfD*).
- **The accusative group loses little:** 109 pairs of >= 5 leave it and 89 come
  back as datives. The other 20 are mostly misread subjects (*die Flucht
  gelingt*) that should not be there.
- **#102's filter would be wrong here.** PMI depends on the relation's total
  (about 41,000 against 1.9M). Median PMI is 3.3, below the 4.5 cut: *Menschen
  helfen* is 3.2, *Anforderungen entsprechen* 2.4, *zustimmen + Vorschlag* 4.2.
  With its 10 % share exception the filter would still hide 116 pairs, chosen by
  how common the noun is rather than by how weak the pair is.
- **Passive rows of these verbs should mostly go:** 1,267 tokens counted as
  accusative objects; the frequent ones are subjects of a *sein* perfect
  (*der Durchbruch ist gelungen*). Not every one was read.
- The lab database holds 999 gold pairs, 35 labels, 734 hints and **no** manual
  example choices (open item R3 assumes there are some). It is 12 GB.

The counts differ slightly from the final ones: the probe skips
`modernize_spelling` and the database's own cut-offs. The probe scripts are in
the git-ignored `.superpowers/sdd/`.

## Approaches

1. **Every dative object, no list.** What I proposed first. Simple, but fills
   noun pages with *geben, bieten, ermöglichen*: free combinations that teach
   nothing about the verb. Rejected on the sample above.
2. **A reviewed list of dative verbs (recommended).** The rule proposes verbs,
   a committed file decides, and the extractor consults only the kept ones. As
   in A, but about 130 lines instead of 1,257. It also decides where blank-case
   objects go, with no guessing per token. Cost: a verb missing from the list
   stays as it is today.
3. **Relabel in the app from a list of verbs, no lab change.** Cheap, and fixes
   the blank-case error, but the dropped tokens (34,019 of 41,000) stay lost:
   *widerstehen, zustimmen, entsprechen* would remain nearly empty. Rejected.

## Design

### 1. Verb list (collocation-lab)

`colloc export-dative-verbs --out <file> genre:path...` streams the CoNLL-U
files (no database, like `export-government`) and merges into
`reviews/dative_verbs.tsv`, committed:

    verdict  verb  dative_visible  dative  accusative  blank  other_object

- Candidate: visible datives >= 20, dative / (dative + accusative) >= 90 %,
  another object in <= 10 % of the datives. "Visible" = `det <> 'none'`. A verb
  with "sich" is its own candidate.
- New candidates get `?`; a verdict is never overwritten; a vanished verb stays
  listed and is printed. A verb may be added by hand with a verdict.
- Keep: the verb governs a dative without a second object and a learner's
  dictionary says so (*helfen, nachgehen, widerstehen, sich widmen*). Drop:
  genitive verbs, datives that belong to a longer phrase (*stehen, werden,
  kommen, fallen*), free datives of experience, false lemmas. In doubt, drop.
- The load fails on any `?`, on a malformed line and on a missing file.

### 2. Extraction

For a kept verb only, in `extract.py`, on a noun without a preposition:

| As parsed | Today | New |
|---|---|---|
| `obj` or `obl:arg` or `nsubj:pass`, Dat | dropped (passive: `obj`) | `dat` |
| `obj`, blank | `obj` | `dat` |
| `obj`, Acc | `obj` | dropped |
| `nsubj:pass` or patient subject, not Dat | `obj` | dropped |
| `obl`, Dat | dropped | dropped (adjuncts: *dem Vernehmen nach*) |

Accusative tokens (651) are dropped rather than moved: they are parser errors
or another sense, and either would be taught as a dative. All other verbs take
the existing branches, unchanged. The existential *es gibt* rule stays.

`dat` joins `RELATIONS` and the `occurrences` CHECK. The schema is applied with
`CREATE TABLE IF NOT EXISTS`, so the constraint needs an explicit drop and add.

### 3. Rebuild, score, export

- **First, `pg_dump -Fc` of the lab database** to a file outside the repo, and
  `pg_restore --list` on it. `dataset --replace` deletes the scoring runs and
  a reload replaces the occurrences. This covers the lab half of R3, once.
- Reload the three parses, rebuild `news-wiki-web-3M`, score `ll` for all four
  relations, pick examples, export to a **new** directory. Earlier rebuild: 33
  minutes for the dataset, plus loading. The previous export is kept.
- `phrase_noun` of a `dat` pair comes from its visible-dative uses only. A pair
  without one is not exported, so *helfen + AfD* never appears.
- **Guard:** outside the kept verbs, every pair's `pair_freq` in `obj`, `obl`
  and `nsubj` equals the previous export's. Any difference stops the work: the
  code has changed since the last load, and that must not be mixed in. Scores
  and PMI of `obj` move slightly, because totals and noun marginals shrink.
- Gold pairs and labels are keyed by text and survive. Those whose pair moved
  are listed in the decision.

### 4. App data

- Migration `025_add_dative_relation.sql` drops and re-adds
  `lab_verb_pairs_relation_check` with `dat`. `lab_verb_pair_examples` has none.
- `labVerbPairsTsv.ts`: `dat` joins `RELATIONS`. Files, columns and loader are
  unchanged. About 1,000 pairs and 3,000 examples more: no effect on the VM.

### 5. Backend

- `VerbNounRelation` gains `'dat'`.
- **Filter #102:** `r.relation IN ('obl', 'dat')` is exempt. The relation is
  small and hand-gated, and the cut would be meaningless (see Evidence).
- `phraseOf` needs no case: *der Frage nachgehen* falls out of `phrase_noun`.
- `chipOf`: on a verb page a `dat` chip shows `phrase_noun` (*der Frage*), not
  the nominative article (*die Frage*), and has no `chipArticle`. Under a
  heading that says dative, "die" would teach the error.
- **Check (#70).** `CheckCollocationStore.findDativePairs(noun)` reads `dat`
  pairs. `#verbCheck` judges the object pairs exactly as today. Only when that
  is not `usual` does it judge the dative pairs, and it returns that result only
  if it is `usual`, with `relation: 'dat'`. Suggestions still come from the
  object pairs, so the two score scales never meet. A check that is usual today
  stays so, except pairs that moved, which are found in step two.
- The verb-type check union takes `'obj' | 'dat'`; `CountingUseCases` keeps
  counting it as `check`.

### 6. Frontend

`RELATION_ORDER` is `obj, dat, obl, nsubj`.

    /wort/Frage
      Frage + Verb               beantworten · stellen · ...
      Frage im Dativ + Verb      nachgehen · sich widmen · ...
      Präposition + Frage + Verb ...

    /wort/helfen
      Substantiv im Dativ + helfen   Menschen · der Familie · ...

- Jump pill: *im Dativ*. Headings as above. No new colour or component.
- A verb page with no accusative group (*helfen*) opens on the dative one:
  `initialOpen` already takes the first group.
- `checkHintExample` and the hint condition in `Word.tsx` accept `dat` after
  `obj`.

## Tests

- **Lab:** one CoNLL-U fixture per row of the table in 2, plus an unlisted verb
  for each (unchanged), *sich widmen* with and without "sich", a preposition
  (stays `obl`), a genitive verb (`obj`, as today). List parsing and merging as
  in A. Export: the visible-dative phrase, a pair without one.
- **Parser:** `dat` accepted, an unknown relation still refused.
- **Backend:** chip and phrase on both pages; the filter exempts `dat` and still
  applies to `obj`; check: object usual, dative usual, neither, both, noun with
  dative pairs only, reflexive. `*.dbtest.ts` for the query and the constraint.
- **Frontend:** group order, headings, pill, initial open group.

## Acceptance

1. Every candidate has a verdict, and **you read the kept verbs** (about 110).
   Any you reject is dropped before the rebuild.
2. A random 100 `dat` pairs (seed 107), each with one example sentence: at least
   95 % are a dative governed by that verb. Below that, stop: nothing is in the
   app's schema yet.
3. The frequency guard of section 3 holds.
4. Before/after top 10 for 20 headwords: *Entscheidung, Frage, treffen, helfen,
   nachgehen, zustimmen, widerstehen, folgen, dienen, entsprechen, Mensch,
   Vorschlag, Versuchung, Beispiel, Zweck, Hinweis, Anforderung, stellen, geben,
   Angst*. For headwords without dative pairs, the `obj` order is unchanged or
   every change is explained. *geben* and *stellen* show no dative group.
5. The check: *der Versuchung widerstehen, Menschen helfen, einer Frage
   nachgehen, dem Vorschlag zustimmen* are usual. The #70 tables give the same
   verdicts. Re-run the #102 sample: a pair that crosses the cut is listed.
6. `EXPLAIN (ANALYZE, BUFFERS)` of the page and check queries: same plans.
7. `npm test`, `test:db`, typecheck, lint, build; `/wort/Frage`, `/wort/helfen`
   at 360 and 1280 px, light and dark, looked at.

## Work order

1. Lab branch `backend-feature-dative-objects`, **on top of
   `backend-feature-export-government`** (33bc4b7, not merged): the list
   command, the candidates, then **acceptance 1 (your reading)**.
2. Extractor, schema, phrase rule, export. Dump, rebuild, guard, **acceptance 2**.
3. This repo, branch `backend-feature-dative-objects`: migration, parser, load,
   backend, check, frontend, acceptance 4 to 7.
4. Decision #107 (amends #60, #70 and #102, and records the table exception),
   index, counter, roadmap. R3 stays open for its other parts.
5. Deploy, only when asked: migrate, rebuild backend and frontend, then load.
   New code without `dat` rows is harmless, but the old loader rejects them.

## Risks and known limits

- **It touches the main data set.** The dump, the guard and the kept previous
  export are the way back. The app side rolls back by loading the old files.
- **Free datives read as collocations.** *Menschen helfen, Teilnehmern danken*
  combine freely, and a noun page may list them. LL ranks the bound ones
  (*Versuchung, Beispiel, Anforderung*) first; acceptance 4 shows how it looks.
- **Quantities:** *entsprechen + Euro, Fläche, Länge* are real but weak.
- **A dative verb with a noun it is not attested with is still "Nicht typisch"**
  (*dem Nachbarn helfen*), as today. Softening it is for the later case check.
- **Verbs below the thresholds or with two cases are missed:** *glauben,
  gehören, gefallen, schmecken, passen*. A verb can be added by hand.
- **Plurals without an article** (*Menschen helfen*) show no case in the phrase.

## Left to the builder

Function names and module layout, the exact error texts, how the lab's schema
change is applied to the existing database, and argument parsing.
