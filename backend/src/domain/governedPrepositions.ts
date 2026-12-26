import type { GovernedPreposition } from "@collocations/types";

// Decision #99 (resumes #52): the prepositions a verb governs ("warten auf
// + Akk."), read from the verb_prepositions table (spaCy dependency parse,
// migration 009) with a rule applied at query time. This is a grammatical
// fact, not a ranked collocate: it never mixes with the logDice or LL
// rankings.

/** One (preposition, case) row of the verb's own attached prepositional phrases. */
export interface GovernedPrepositionRow {
  preposition: string;
  /** 'Nominativ' | 'Genitiv' | 'Dativ' | 'Akkusativ' | '' (unresolved). */
  case: string;
  /** How often this verb has this preposition in this case. */
  count: number;
  /** The preposition's count over all verbs and cases (same on each of its rows). */
  prepositionTotal: number;
}

export interface GovernedPrepositionData {
  /** Every row of the verb, so their sum is the verb's attached-PP total. */
  rows: GovernedPrepositionRow[];
  /** The sum of `count` over the whole table. */
  globalTotal: number;
}

// Thresholds, tuned on the dev corpus (spec 2026-11-29-verb-rektion-line-design.md).
// Share = the preposition's part of the verb's attached PPs; lift = that share
// over the preposition's rate in the whole table.
const MIN_COUNT = 20;
const MIN_SHARE = 0.3;
// 1.5 let the locative "in" through on 47 of the 400 most frequent verbs
// (finden in, sehen in: free adjuncts, not Rektion); 3 drops exactly those
// and no other preposition among them. Only investieren/integrieren in are
// real "in" cases above 3.
const MIN_LIFT = 3;
// Decision #52: freuen (auf, über) is the ceiling.
export const MAX_GOVERNED_PREPOSITIONS = 2;
// A two-way preposition's case is shown only when this share of the verb's
// rows agree: verlieben in (68 % Akk.), denken an (73 %) pass; umsetzen in
// (55 %) shows the preposition without a case.
const MIN_CASE_SHARE = 0.6;

// Genitive prepositions are never verb Rektion (ermitteln wegen).
const GENITIVE_PREPOSITIONS = new Set([
  "wegen", "während", "trotz", "laut", "statt", "anstatt",
  "innerhalb", "außerhalb", "anhand", "aufgrund", "infolge", "mittels",
  "hinsichtlich", "bezüglich", "angesichts", "anlässlich", "zwecks", "seitens", "unterhalb", "oberhalb",
]);

// The case of a one-case preposition is fixed by German grammar, so the
// corpus's stray rows (parser errors) are ignored.
export const FIXED_CASE: Record<string, "Akkusativ" | "Dativ"> = {
  für: "Akkusativ", um: "Akkusativ", durch: "Akkusativ", gegen: "Akkusativ", ohne: "Akkusativ",
  aus: "Dativ", bei: "Dativ", mit: "Dativ", nach: "Dativ", seit: "Dativ", von: "Dativ",
  zu: "Dativ", außer: "Dativ", gegenüber: "Dativ",
};
const TWO_WAY = new Set(["an", "auf", "in", "über", "unter", "vor", "hinter", "neben", "zwischen"]);

// Lines found wrong in review: free adjuncts the rule lets through. Keyed
// "verb preposition" (lemmas). Extended when a learner or a reviewer finds
// another.
const NOT_REKTION = new Set([
  "benötigen für", "verwenden für", "ausgeben für", "bereitstellen für",
  "verletzen bei", "beachten bei", "berücksichtigen bei",
  "studieren an", "ausüben auf", "tun mit",
  // Found in the review of the 98 kept lines among the 400 most frequent lab
  // verbs (2026-11-29): the "mit" / "auf" names a means or a result, not a governed preposition.
  "meinen mit", "überraschen mit", "senken auf",
]);

/** The verb's governed prepositions, best first, at most MAX_GOVERNED_PREPOSITIONS. */
export function governedPrepositions(
  verb: string,
  data: GovernedPrepositionData,
): GovernedPreposition[] {
  const byPreposition = new Map<string, { count: number; total: number; byCase: Map<string, number> }>();
  let verbTotal = 0;
  for (const row of data.rows) {
    verbTotal += row.count;
    const entry = byPreposition.get(row.preposition) ?? {
      count: 0,
      total: row.prepositionTotal,
      byCase: new Map<string, number>(),
    };
    entry.count += row.count;
    entry.byCase.set(row.case, (entry.byCase.get(row.case) ?? 0) + row.count);
    byPreposition.set(row.preposition, entry);
  }
  if (verbTotal === 0 || data.globalTotal === 0) return [];

  const kept: { preposition: string; case: GovernedPreposition["case"]; count: number }[] = [];
  for (const [preposition, entry] of byPreposition) {
    if (GENITIVE_PREPOSITIONS.has(preposition) || NOT_REKTION.has(`${verb} ${preposition}`)) continue;
    const share = entry.count / verbTotal;
    // lift = share / (entry.total / globalTotal), cross-multiplied so an exact 3.0 is not lost to rounding.
    const liftOk = entry.count * data.globalTotal >= MIN_LIFT * verbTotal * entry.total;
    if (entry.count < MIN_COUNT || share < MIN_SHARE || !liftOk) continue;
    kept.push({ preposition, case: caseOf(preposition, entry.byCase, entry.count), count: entry.count });
  }
  kept.sort((a, b) => b.count - a.count || a.preposition.localeCompare(b.preposition));
  return kept
    .slice(0, MAX_GOVERNED_PREPOSITIONS)
    .map(({ preposition, case: kase }) => ({ preposition, case: kase }));
}

function caseOf(
  preposition: string,
  byCase: Map<string, number>,
  count: number,
): GovernedPreposition["case"] {
  const fixed = FIXED_CASE[preposition];
  if (fixed) return fixed;
  if (!TWO_WAY.has(preposition)) return null;
  for (const kase of ["Akkusativ", "Dativ"] as const) {
    if ((byCase.get(kase) ?? 0) / count >= MIN_CASE_SHARE) return kase;
  }
  return null;
}
