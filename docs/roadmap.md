# Roadmap

Ranked by daily value per unit of work: what makes a learner come back
tomorrow, against what it costs to build and to run on the 1 GB / 1 CPU
VM. One line per candidate. Status: `idea`, `proposed`, `approved`,
`built`, `shipped` (with the decision number once logged). Keep it
short; drop what no longer ranks.

Last ranked: 2026-11-29 (product-builder, propose mode). Statuses set
against `docs/decisions.md` and the deploy follow-ups; everything up to
#103 is live in production.

## Ranked (open)

1. **Wortfamilie: compounds of a noun** (*Vertrag* → *Koalitionsvertrag,
   Tarifvertrag, Arbeitsvertrag*) as a "Zusammensetzungen" section with links.
   About 6,100 rows over 1,623 heads from the loaded `lemmas`, about 95 %
   clean on 22 heads. Size **S-M**: one additive table (migration 023), an
   offline export and loader, one indexed read, one section. No gate.
   Follow-up closed (#104): a prefix that drops a final -e (Miet- for Miete) is matched, so Mietvertrag is in.
   Status: `built` (#104, branches backend-feature-wortfamilie, frontend-feature-wortfamilie and frontend-feature-wortfamilie-fuge-e), spec
   `docs/superpowers/specs/2026-11-29-wortfamilie-compounds-design.md`.
2. **Feste Wendungen**: a "feste Wendung" mark on article-less prepositional
   chips (*zur Verfügung stehen, in Kraft treten*), later a browse page.
   734 pairs over 190 verbs at pair_freq >= 40 with a stop-list; about 85 %
   of the top five per verb are real units, 65 % without the stop-list. Size
   **S** (mark) to **M** (page). Needs a hand-made stop-list. Evidence in
   the corpus-opportunities report (branch
   `docs-feature-corpus-opportunities-2026-11-29`, candidate 3). Status:
   `built` (#105, branch backend-feature-feste-wendungen; mark only, rule in a domain module, no migration), spec
   `docs/superpowers/specs/2026-11-29-feste-wendungen-design.md`.
3. **Check wording for a mistyped verb** (*Entscheidung trefen*): today
   "kein typisches Verb"; say "Verb nicht erkannt" and offer the nearest lab
   verb. The rest of "check results lead somewhere" shipped (suggestions are
   links, #98). Size **S**. Status: `idea`.
4. **Lemma noise cleanup** (*verwaltigen*, `group<sos>`, inflected reflexive
   lemmas): wrong lemmas on chips cost trust. Size **S-M**, needs a count of
   how many lab lemmas are affected first. Status: `idea`.
5. **Article gap-fill** for the 2,909 lab-pair nouns with no
   `lab_noun_genders` row (needs `noun_forms.artikel`). Size **S-M**.
   Status: `idea`.
6. **Long cache header for `/fonts/` and `/assets/`** (Caddy): Plakat added
   63 KB of fonts; a return visit should not revalidate them. Size **S**,
   ops only. Status: `idea`.
7. **Long chip lists collapse on phones** ("mehr …" after the top 5). Size
   **S**. A ranking/UX call; re-check after Plakat's chip sizes. Status: `idea`.
8. **Sense labels per pair** for polysemous verbs. Size **L**; the source of
   labels is undecided. Status: `idea`.
9. **Residue of the weak-pair filter**: specific but free pairs (*Motorradfahrer
   verletzen*) need a person-noun resource. Size **M**. Status: `idea`.

- **Prepositions of nouns and adjectives** (*Angst vor + Dat.*, *stolz auf +
  Akk.*): 871 reviewed lines. Size **M**. Status: `deployed 2026-11-29` (#106, branch
  backend-feature-word-prepositions), spec
  `docs/superpowers/specs/2026-11-29-noun-adjective-prepositions-design.md`.
- **Dative objects** (*der Frage nachgehen, Menschen helfen*): 953 pairs on 68
  reviewed verbs. Size **M**. Status: `deployed 2026-11-30` (#107, branch
  backend-feature-dative-objects), spec
  `docs/superpowers/specs/2026-11-29-dative-objects-design.md`.
- **Case on phrases** (*auf die Frage antworten: Akk.*): 69,843 pairs marked. Size
  **M**. Status: `deployed 2026-11-30` (#108, branch backend-feature-phrase-case), spec
  `docs/superpowers/specs/2026-11-30-phrase-case-design.md`.
- **Deklination** (a noun in all four cases, *mit meinem Auto, des Mannes, den Studenten*):
  6,276 nouns from Wiktionary's case cells, checked against #101. Size **M**. Status: `built` (#121, branches
  backend-feature-noun-declension and frontend-feature-declension-table), spec
  `docs/superpowers/specs/2026-12-03-noun-declension-design.md`.

## Gated (decision #71, baseline restarted 2026-12-01, #111)

- **A1: browser-only saved list** ("Merken" on chips and check results,
  `/liste`, JSON backup, web app manifest). Size **L**. Gated: the A0
  baseline runs 2–4 weeks from 2026-12-01 (restarted, #111; earliest 2026-12-15), then the
  user sets the A threshold from the `usage_counts` query in #72.
  Status: `idea`.
- **B: gap-fill practice on saved object pairs.** Size **L**. Gated by
  A1's measured repeat use. Status: `idea`.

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
