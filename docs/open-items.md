# Open items

Work that is known but not scheduled. Each item names where the full
reasoning lives; this file is the checklist, not the argument. When an
item is done, log a decision in `docs/decisions.md` (if it is a choice)
and delete the item here.

Last updated: 2026-12-06, after R3 (#134).

## Do soon: operations (architecture review 2026-11-27)

Details, measurements and options: `docs/architecture-review-2026-11-27.md` §5.

- [ ] **R3, last step: push `collocation-lab` to its private GitHub remote.**
  Until then its hand-made tables (`backups/handmade.sql`) exist only on the
  laptop. Create the empty private repo, then `git remote add origin` and push.
- [ ] **Habit (R3, #134):** run `ops/pull-backups.sh` now and then (the VM keeps
  30 days), and the lab's `scripts/backup-handmade.sh` after a labelling session.

## Do when the trigger fires

Triggers and options are in the review, §5.

- [ ] **R5: precompute the logDice ranking.** Trigger: prod p95 for word
  pages above 500 ms, a larger or second corpus, or VM CPU sustained above 50 %.
- [ ] **R6: stop building images on the 1 GB VM.** Trigger: swap or OOM during
  a deploy, or a first lookup after a deploy above 5 s. Until then, consider
  a warm-up curl after each deploy (a line in `.claude/agents/deploy.md`).
- [ ] **R7: prerequisites for accounts (#71 Phase C).** Trigger: Phase C approved.
  R1 and R3 must be done first, plus a restore drill.
- [ ] **R8: build a new corpus's database on the laptop, ship a dump.**
  Trigger: a corpus change (#37) is approved.
- [ ] **R9: disk and log hygiene.** Trigger: VM disk above 70 %, or more than
  5 GB of Docker build cache.
- [ ] **R10: drop unused tables and indexes (about 150 MB).** Trigger: disk
  above 70 %, or the next Leipzig reload. Check prod `pg_stat_user_indexes` first.
- [ ] **R11: crawlers.** Trigger: `usage_counts` jumps more than 10× day over
  day, or backend CPU sustained above 50 %. First step: `robots.txt`.

## Longer term (architecture review 2026-11-22)

- [ ] One base `compose.yml` plus a prod override, to end compose drift.
- [ ] A `deploy.sh` on the VM, and minimal CI.
- [ ] Move adjective–noun (and verb–preposition) extraction into
  `collocation-lab`, one relation at a time, so the check has one lemma
  authority. Trigger for the adjective part (#74): the spot-check shows a
  broken adjective lemma in a verdict or suggestion.

## Data and product

- [ ] **Test traffic in `usage_counts` on 2026-11-27.** The deploy checks
  added about 33 requests (first adjective-check deploy) plus 2 lookups and
  3 checks (#75 deploy). Subtract them before using that day in the #71
  baseline.
- [ ] **Odd suggestion forms in the adjective check.** Suggestions are
  written as the examples write them, so some read oddly out of context:
  *politischer Entscheidung*, *wichtigen Fragen*. Possible fix: prefer a
  written form whose ending matches the typed phrase's case and number, and
  fall back to the nominative singular.
- [ ] **Check `/impressum` and `/datenschutz` in a browser** now that the
  frontend with the #72 pages is live.

## Done (kept until the next review)

- R1: restart policy and pool error handling (#110).
- R4: production backend built from `backend/Dockerfile.prod` (#133).
- R3: daily `usage_counts` dumps on the VM, laptop pull script, hand-made lab
  tables in the lab's git (#134); only the lab's remote is left, above.
- R2: `IMPRESSUM_EMAIL` set on the server, frontend deployed 2026-11-27.
- R12: the adjective + noun check shipped on the #54 data (#74, #75).
