# Roadmap

Ranked by daily value per unit of work: what makes a learner come back
tomorrow, against what it costs to build and to run on the 1 GB / 1 CPU
VM. One line per candidate. Status: `idea`, `proposed`, `approved`,
`built`, `shipped` (with the decision number once logged). Keep it
short; drop what no longer ranks.

Last ranked: 2026-12-01 (product-builder, propose mode). Statuses checked
against `docs/decisions.md` and git history; everything up to #108 is live
in production (#109 is a rule change). Ranking follows #109: the strongest
version that fits the VM, with evidence, hand-made resources allowed.

## Ranked (open)

1. **Adverb + verb** (*strikt ablehnen, schmerzlich vermissen*): an "Adverbien"
   group on verb pages from the 3M parses, every line reviewed. 936 of the top
   1,000 verbs get a line; blind precision 82 % by rule against 42 % today. Size
   **M-L** (the reading). Status: `built` (#126, branch backend-feature-adverb-verb), not merged until the user gate passes, spec
   `docs/superpowers/specs/2026-12-01-adverb-verb-design.md`.
2. **Check for adverb + verb** (*stark ablehnen*): today read as adjective + noun
   ("noData" for a noun *ablehnen*, or *Empfehle* for *dringend empfehlen*). Says
   "Üblich" or offers the reviewed adverbs, never "Nicht typisch". Size **M**.
   Depends on 1. Status: `idea`.
3. **Lemma noise cleanup** (*verwaltigen, bederfen, suchsen*): 195 of 3,183 lab verbs
   have no `verb_forms` row, many of the most frequent 30 broken (measured
   2026-12-01). Review that list. Size **S-M**. Status: `idea`.
4. **Check wording for a mistyped verb** (*Entscheidung trefen*): today not parsed;
   say "Verb nicht erkannt" and offer the nearest lab verb. Size **S**. Status: `idea`.
5. **Article gap-fill**: 2,895 of 7,957 object nouns (5,022 nouns over all
   relations) have no `lab_noun_genders` row; needs `noun_forms.artikel`. Size
   **S-M**. Status: `idea`.
6. **Sense labels per pair** for polysemous verbs. Size **L**; under #109 an
   offline LLM pass with a review file is open, no probe yet. Status: `idea`.
7. **Long chip lists collapse on phones** ("mehr …" after the top 5). Size **S**.
   Status: `idea`.
8. **Long cache header for `/fonts/` and `/assets/`** (Caddy). Size **S**, ops
   only. Status: `idea`.
9. **Residue of the weak-pair filter**: specific but free pairs (*Motorradfahrer
   verletzen*) need a person-noun resource. Size **M**. Status: `idea`.

Measured and dropped: adverb + adjective (47 partners on 30 random adjectives).

## Gated (decision #71, baseline restarted 2026-12-01, #111)

- **A1: browser-only saved list** ("Merken" on chips and check results,
  `/liste`, JSON backup, web app manifest). Size **L**. Gated: the A0
  baseline runs 2–4 weeks from 2026-12-01 (restarted, #111; earliest 2026-12-15), then the
  user sets the A threshold from the `usage_counts` query in #72.
  Status: `idea`.
- **B: gap-fill practice on saved object pairs.** Size **L**. Gated by
  A1's measured repeat use. Status: `idea`. Practice without saving, from the
  word page, came first: verbs `shipped` (#137, #138), prepositions `built`
  (#139, branch frontend-feature-preposition-gap-practice); their `practice` and
  `practice_prep` counts are a second signal.

## Shipped

- Verb–noun check "Passt das zusammen?" (#70), adjective + noun (#74),
  prepositional (#76), one input (#77), learner sentences (#78): `shipped`.
- Usage baseline, Impressum and Datenschutz (#72): `shipped`.
- Verb forms (#94), passive phrases and the example guard (#95): `shipped`.
- Rektion line on verb pages (#99): `shipped`.
- Noun forms and adjective degrees (#101): `shipped`.
- Weak verb–noun pair filter, PMI 4.5 / 10 % (#102): `shipped`; the second
  sample missed the spec's good-lost bar (24 % of good obj pairs lost), the
  user chose the constants knowingly.
- Plakat redesign (#103): `shipped`.
- Per-word page title (`<word> – Wortnetz`): `shipped` (set in `Word.tsx`); a
  meta description needs server rendering and is dropped.
- Wortfamilie (#104), Feste Wendungen mark (#105; the browse page was declined),
  prepositions of nouns and adjectives (#106), dative objects (#107), case on
  phrases (#108): `shipped`.
