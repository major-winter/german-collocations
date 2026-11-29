# Roadmap

Ranked by daily value per unit of work: what makes a learner come back
tomorrow, against what it costs to build and to run on the 1 GB / 1 CPU
VM. One line per candidate. Status: `idea`, `proposed`, `approved`,
`built`, `shipped` (with the decision number once logged). Keep it
short; drop what no longer ranks.

Last ranked: 2026-11-29 (product-builder, propose mode; weak verb–noun pairs added at the top after the user's report on *eine Frau angreifen*; the rest keeps its order).

## Ranked

1. **Hide weak verb–noun pairs** (*eine Frau angreifen*, *Frauen verletzen*,
   *Auto verkaufen*): pairs that are frequent but not bound pass today
   because the page ranks by LL only. 26 % of the obj pairs on 30 measured
   headwords are weak (90 % on *Frau*, 100 % on *verletzen*); a PMI floor
   of 4.5 with a light-verb rescue (verb carries >= 10 % of the noun's uses)
   removes 49 % of them on the tuning sample and loses 6 % of the good ones. Size **S-M**: two
   columns from the lab export, migration 022, one filter in the lookup
   query; the check (#70) stays whole. Status: `built` (#102, branch
   `backend-feature-weak-collocation-filter`, not deployed): the second
   validation sample failed the spec's good-lost bar (24 % of good obj pairs
   lost on 15 new headwords at 4.5; 33 % at 5); the user chose 4.5 and 10 %
   knowingly. Spec
   `docs/superpowers/specs/2026-11-29-weak-collocation-filter-design.md`.
   Residue (specific but free: *Motorradfahrer verletzen*) needs a
   person-noun resource: `idea`.
2. **Noun forms and adjective degrees on the word page**
   (*des Wortes · die Worte / Wörter*, *besser · am besten*), the twin of
   #94 and #99, from the Wiktionary extract with a corpus rule. Nouns about
   87 % of the lab's 7,194, adjectives evidence-gated (734 rows shipped, 364 of the 1,735 frequent ADJ lemmas, 21 %). Size
   **M**. Two additive tables (migration 021), offline TSVs copied to the
   VM; no gate. Status: `built` (#101; branches `backend-feature-noun-forms`, `frontend-feature-noun-forms-line`), spec
   `docs/superpowers/specs/2026-11-29-noun-forms-and-degrees-design.md`
   (probe `...-noun-forms-and-degrees-probe.md`).
3. **Rektion line on verb pages** ("Mit Präposition: auf + Akk."), reviving
   #52 from the loaded but unused `verb_prepositions` table. Shows the
   governed preposition and its case, which the app never states. Size
   **S to M**. No migration; one store method, a domain rule, one line of
   UI. Prod's table was verified identical to dev. Status: `built` (#99), spec
   `docs/superpowers/specs/2026-11-29-verb-rektion-line-design.md`.
4. **"Passt das zusammen?" for adjective + noun** (*schwerer Regen* →
   Nicht typisch, *starker Regen*). The check (#70) is the app's
   differentiator and today answers only verb + noun; adjective + noun is
   the other classic interference error (*heavy rain*, *high chance*,
   *big costs*). Size **M**. Builds on #70 and the #54 data; no migration
   expected. Status: `built` (#74), spec
   `docs/superpowers/specs/2026-11-27-adjective-noun-check-design.md`.
5. **Check results lead somewhere**: each suggestion in the check card
   opens that chip with its examples, and a verb the lab does not know
   (*Entscheidung trefen*) says "Verb nicht erkannt" instead of a plain
   search. Size **S**. Builds on #70 (UI audit, "left for later").
   Status: `idea`.
6. **Per-word page title and description** (`Entscheidung – typische
   Verbindungen | Wortnetz`), so a browser tab, the history and a shared
   link name the word. Size **S**. No dependency. Status: `idea`.
7. **Prepositional verb–noun check** (*an einer Sitzung teilnehmen*,
   *in Frage stellen*), from the lab's `obl` pairs. Size **M**. Builds on
   #70; needs contraction handling (*zur*, *im*). Status: `built` (#76),
   plan `docs/superpowers/plans/2026-11-27-prepositional-check.md`.
8. **Long chip lists collapse on phones** ("mehr …" after the top 5).
   Size **S**. A ranking/UX call (UI audit, "left for later"). Status:
   `idea`.

9. **Verb forms on a verb page** (*er trifft, er traf, hat getroffen*)
   from an offline Wiktionary-derived table. Size **M**. No dependency.
   Status: `built` (#94), part A of
   `docs/superpowers/specs/2026-11-28-treffen-data-quality-design.md`.
10. **Passive phrases and the example guard** (*von einer Kugel getroffen
   werden*; *Stürmer* under *Sturm*), plus a `reflexive` flag. Size **S-M**,
   no migration. Status: `built` (#95), part B of the same spec.
11. **Sense labels per pair** for polysemous verbs. Size **L**; source of
   labels undecided. Status: `idea`, part C of the same spec.

- **Later branch of item 1:** article gap-fill for the 2,909 nouns without a
  `lab_noun_genders` row (needs `noun_forms.artikel`), size **S-M**, `idea`.

## Gated (decision #71, baseline started 2026-11-27 under #72)

- **A1: browser-only saved list** ("Merken" on chips and check results,
  `/liste`, JSON backup, web app manifest). Size **L**. Gated: the A0
  baseline runs 2–4 weeks from 2026-11-27 (earliest 2026-12-11), then the
  user sets the A threshold from the `usage_counts` query in #72.
  Status: `idea`.
- **B: gap-fill practice on saved object pairs.** Size **L**. Gated by
  A1's measured repeat use. Status: `idea`.

## Shipped recently

- Verb–noun check "Passt das zusammen?" (#70).
- Usage baseline, Impressum and Datenschutz (#72).
