# Roadmap

Ranked by daily value per unit of work: what makes a learner come back
tomorrow, against what it costs to build and to run on the 1 GB / 1 CPU
VM. One line per candidate. Status: `idea`, `proposed`, `approved`,
`built`, `shipped` (with the decision number once logged). Keep it
short; drop what no longer ranks.

Last ranked: 2026-11-29 (product-builder, propose mode; Rektion line added at the top on the user's approval, ranking of the rest unchanged from 2026-11-27).

## Ranked

1. **Rektion line on verb pages** ("Mit Präposition: auf + Akk."), reviving
   #52 from the loaded but unused `verb_prepositions` table. Shows the
   governed preposition and its case, which the app never states. Size
   **S to M**. No migration; one store method, a domain rule, one line of
   UI. Needs a read-only check that prod's table matches dev. Status:
   `proposed`, spec
   `docs/superpowers/specs/2026-11-29-verb-rektion-line-design.md`.
2. **"Passt das zusammen?" for adjective + noun** (*schwerer Regen* →
   Nicht typisch, *starker Regen*). The check (#70) is the app's
   differentiator and today answers only verb + noun; adjective + noun is
   the other classic interference error (*heavy rain*, *high chance*,
   *big costs*). Size **M**. Builds on #70 and the #54 data; no migration
   expected. Status: `built` (#74), spec
   `docs/superpowers/specs/2026-11-27-adjective-noun-check-design.md`.
3. **Check results lead somewhere**: each suggestion in the check card
   opens that chip with its examples, and a verb the lab does not know
   (*Entscheidung trefen*) says "Verb nicht erkannt" instead of a plain
   search. Size **S**. Builds on #70 (UI audit, "left for later").
   Status: `idea`.
4. **Per-word page title and description** (`Entscheidung – typische
   Verbindungen | Wortnetz`), so a browser tab, the history and a shared
   link name the word. Size **S**. No dependency. Status: `idea`.
5. **Prepositional verb–noun check** (*an einer Sitzung teilnehmen*,
   *in Frage stellen*), from the lab's `obl` pairs. Size **M**. Builds on
   #70; needs contraction handling (*zur*, *im*). Status: `built` (#76),
   plan `docs/superpowers/plans/2026-11-27-prepositional-check.md`.
6. **Long chip lists collapse on phones** ("mehr …" after the top 5).
   Size **S**. A ranking/UX call (UI audit, "left for later"). Status:
   `idea`.

7. **Verb forms on a verb page** (*er trifft, er traf, hat getroffen*)
   from an offline Wiktionary-derived table. Size **M**. No dependency.
   Status: `built` (#94), part A of
   `docs/superpowers/specs/2026-11-28-treffen-data-quality-design.md`.
8. **Passive phrases and the example guard** (*von einer Kugel getroffen
   werden*; *Stürmer* under *Sturm*), plus a `reflexive` flag. Size **S-M**,
   no migration. Status: `built` (#95), part B of the same spec.
9. **Sense labels per pair** for polysemous verbs. Size **L**; source of
   labels undecided. Status: `idea`, part C of the same spec.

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
