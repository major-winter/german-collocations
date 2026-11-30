# Production corpus repair: plan

Status: read-only steps approved by the user 2026-12-01 (spot-check, A2). Nothing else is
approved or has been run on production. Every step marked
**[VM]** needs the user's go at that time. Background: decision #111.

## What is wrong (measured 2026-12-01, read-only)

Production's word tables come from `deu_news_2025_100K`; the lemma-pair and
adjective tables come from `deu_news_2025_1M`.

| Table | Production | Dev (1M) |
|---|---|---|
| words | 166,354 | 716,464 |
| collocations | 25,029 | 268,945 |
| sentences / collocation_examples | 61,470 / 71,158 | 507,981 / 748,707 |
| word_pos / word_lemmas | 147,641 / 138,425 | 684,896 / 669,577 |
| lemma_frequency | 87,760 | 528,192 |
| lemmas, lemma_collocations, adjective_attributes (+ examples), lab pairs | same counts as dev | |

A local load of the 100K files gives exactly 166,354 words and 25,029 collocations.
logDice divides 1M counts by frequencies about ten times too small, so a score is
about 3.3 too high and the 6.3 floor acts like 3.0. Example links are right (369 of
369 sampled): `extract-examples.ts` matches by text, not id.

## Approach

Restore a dump of dev into a second database on the VM and swap names.

- *Reload with the loaders on the VM*: hours of HDD writes on the live database, pages
  broken meanwhile, no way back. Rejected.
- *Dump only the word tables*: `lemmas.id` is generated per load, so ids may differ
  between dev and production, and `word_lemmas` and five more tables carry them.
  Rejected.
- *Whole database beside the live one, swap names (chosen)*: the site serves the old
  data until a swap of milliseconds, and the old database is the way back.

**Rehearsed on the laptop (2026-12-01):** dump 123 MB; restore with
`maintenance_work_mem=32MB`, no parallel workers: 15.5 s; new database 1,158 MB; 13
tables identical by row hash, including `usage_counts` copied from another database;
swap 40 ms, swap back works. Not rehearsed: the VM (1 GB, slower disk), and an
application connected during the swap.

## Before: a decision on what learners will see

With right frequencies far fewer pairs pass the floor: 47,560 against 169,326 in a
simulation on dev, before the page's other filters. Pages get cleaner and shorter.

1. Spot-check 20 headwords on dev (the same data production will get) against
   production: *Entscheidung, Frage, Sitzung, Regierung, Vertrag, Nebel, Schule, Jahr,
   Haus, Angst, treffen, warten, helfen, ziehen, schnell, wichtig, stark,
   Bundesverfassungsgericht, Regenschirm, Löffel*. Production lookups count, so do them
   once and note them for the #71 baseline.
2. The user decides whether the floor (6.3) stays for the switch. Re-measure #79's
   table on dev: its frequency groups were 100K frequencies. Changing the floor is its
   own decision and does not block the repair.

## Steps

**A. Prepare (laptop)**
1. `backend-bug-corpus-prefix` merged, so the mix cannot be reloaded.
2. Compare every table **outside** the corpus between dev and production by row count and
   `sum(hashtext(t::text)::bigint)`: `lab_*`, `verb_forms`, `noun_forms`,
   `adjective_forms`, `noun_compounds`, `word_prepositions`, `schema_migrations`. **[VM, read-only]**
   Any difference: stop, load dev from the file production uses, start again.
   **Done 2026-12-01:** `lab_verb_pairs` differed in 404 `phrase_case` values (dev predated
   #108's ein-word fix). Dev reloaded from its file (same md5 as production's); all eight
   tables now equal. Lemma ids differ, as assumed. Repeat the comparison right before the dump. Compare
   `collocation_examples` by words, not ids.
3. `pg_dump -Fc -Z6 -d collocations --exclude-table-data=usage_counts -T lemma_pos`
   (`lemma_pos` is a leftover view that exists only on dev); note the sha256.
   Nothing of dev's `usage_counts` may travel.

**B. Back up (VM)** **[VM]**
4. Check `df -h /` >= 5 GB free and `free -m`. Expected need: 1.2 GB database, 0.12 GB
   dump, up to 1 GB WAL, plus the backup. Stop below 5 GB.
5. `pg_dump -Fc` of the live database to `/root/backups`, **copied to the laptop**, its
   sha256 compared, and restored there once into a throwaway database. No backup, no repair.

**C. Build beside the live database (VM, site stays up)** **[VM]**
6. Copy the dump, compare the sha256, `CREATE DATABASE collocations_new`, `pg_restore
   --no-owner --exit-on-error` with the rehearsed settings, then `ANALYZE`. Watch
   `free -m` and the site (poll `/` only: lookups are counted). If swap use passes
   400 MB or `/` slows above 2 s: cancel and drop `collocations_new`.
7. Check `collocations_new`: the 13 table counts above, row hashes equal to dev's.

**D. Swap (VM, outage of seconds)** **[VM]**
8. Stop `backend` only. Copy `usage_counts` from the live database into
   `collocations_new` (`--data-only`) and compare row count and sum. Rename
   `collocations` to `collocations_old` and `collocations_new` to `collocations`. Start
   `backend`. The compose files and the connection string stay the same.
9. Verify: `/` 200; *Entscheidung* 200 with *treffen*; a word that was missing before
   (*Bundesverfassungsgericht* frequency 273); `zzzqqq` 404; backend and db logs clean;
   `usage_counts` unchanged apart from these lookups; first-lookup time. Rename names are
   the same for the migration runner: it sees 26 of 26 applied.

**Way back, at any point until E:** stop `backend`, swap the two names again, start
`backend`. Copy `usage_counts` back first if it has changed.

**E. Clean up, a week later** **[VM, separate approval]**
10. Drop `collocations_old` and the dump; keep the backup on the laptop. Until then both
    databases use about 2.5 GB.

## Afterwards

- Log the deployment under #111; correct #79's measurement and the figures in #110.
- `usage_counts` of the days before the switch measured a different app: the user decides
  whether the #71 baseline restarts at the switch. Recommended: yes.
- The other known follow-ups wait for this: adverb + verb before/after pages, the credits.

## Decisions of the user (2026-12-01)

- The #71 baseline restarts at the switch. The gate date moves with it: 2 to 4 weeks from
  the switch, instead of 2026-12-11.
- Adverb + verb: the 200 gate lines are marked by a subagent once the repair is done. This
  replaces the user's own marking in that spec; the marks are a model's, not a person's.
- The floor stays at 6.3 for the switch, decided on the 20-word spot-check: 580 partners on
  production, 239 on dev, none only on dev. Mostly noise goes (*Trumps, darüber* on
  *Entscheidung*), some good ones too (*bewusst* on *Entscheidung*, *gegenseitig* on *helfen*);
  verb pages shrink most (*treffen* 40 to 2). 20 lookups, all on 2026-11-30 UTC.

## Open question for the user

1. When may the outage of seconds happen?
