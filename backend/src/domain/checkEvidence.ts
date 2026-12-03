// Decision #123: how much the corpus says about a checked pair. A listed
// pair is usual only above chance; a missing pair is wrong only when the
// corpus would have shown it, or when a learner swapped one support verb for
// another. Everything else is "not confirmed": where the data is unsure, the
// check says so instead of "Nicht typisch" (learner reports, 2026-12-03).

import type { CheckVerdict } from "@collocations/types";

// A listed pair needs twice its chance frequency to be usual: "Sport
// spielen" (PMI 0.82, 5 uses where 2.8 are expected by chance) is not.
export const MIN_USUAL_PMI = 1;
// A missing pair is unusual when chance alone predicts this many uses: the
// lab lists every pair from 5 uses, so a real collocation would be listed.
export const MIN_EXPECTED_FOR_UNUSUAL = 5;

// Support verbs carry little meaning of their own; swapping one for another
// is the classic learner error ("eine Entscheidung machen"), so a missing
// pair with one of them is wrong however small the noun. Not the motion
// verbs: "zu einem Freund gehen" is free, not a wrong support verb.
const LIGHT_VERBS = new Set([
  "machen", "tun", "geben", "nehmen", "haben", "bekommen", "kriegen", "bringen", "stellen", "setzen",
  "legen", "halten", "führen", "treffen", "ziehen", "leisten", "erteilen", "finden",
]);

const REFLEXIVE_PREFIX = "sich ";
const base = (verb: string) => (verb.startsWith(REFLEXIVE_PREFIX) ? verb.slice(REFLEXIVE_PREFIX.length) : verb);

export function isLightVerb(verb: string): boolean {
  return LIGHT_VERBS.has(base(verb));
}

/** The noun's total in one relation, from any pair with a share: pair_freq / noun_share (#102). */
export function nounTotalOf(pairs: { pairFreq: number; nounShare: number | null }[]): number | null {
  const pair = pairs.find((p) => p.nounShare !== null && p.nounShare > 0);
  return pair === undefined ? null : pair.pairFreq / pair.nounShare!;
}

/** How often chance alone would put the verb with the noun; null when either total is unknown. */
export function expectedCount(nounTotal: number | null, verbShare: number | null): number | null {
  return nounTotal === null || verbShare === null ? null : nounTotal * verbShare;
}

/** The verdict on a pair the lab does not list for a noun that has pairs. */
export function absentVerdict(verb: string | null, expected: number | null): Extract<CheckVerdict, "unusual" | "notConfirmed"> {
  if (verb === null) return "notConfirmed";
  return isLightVerb(verb) || (expected ?? 0) >= MIN_EXPECTED_FOR_UNUSUAL ? "unusual" : "notConfirmed";
}

const MIN_STEM = 4;

/**
 * Whether `suggested` can stand in for the typed verb, so "Besser" and "Noch
 * häufiger" never swap the meaning ("einen Vertrag schließen" is not
 * "verlängern"): only when the typed verb carries little meaning of its own,
 * as a support verb or the noun's own verb ("eine Frage fragen" -> "stellen").
 * Not a shared base: "suchen" is not "durchsuchen", nor "schließen"
 * "beschließen" (spot check, 2026-12-03).
 */
export function sameMeaning(typed: string | null, suggested: string, noun: string): boolean {
  if (typed === null || base(typed) === base(suggested)) return false;
  if (isLightVerb(typed)) return true;
  const stem = noun.toLowerCase().replace(/e$/, "");
  return stem.length >= MIN_STEM && base(typed).startsWith(stem);
}
