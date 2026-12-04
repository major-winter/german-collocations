// Decision #130: which verbs are separable particle verbs of which base verb
// ("aufnehmen" = "auf" + "nehmen"), for the Trennbare Verben group of a verb page.

/** A verb with a split present form ("nimmt auf"), and what the lab saw of it. */
export interface ParticleVerbCandidate {
  verb: string;
  praesens: string;
  /** Lab pair frequency of the verb and of "sich " + verb. */
  frequency: number;
  /** The verb as written in the lab's example sentences, verb and "sich " + verb. */
  surfaces: { surface: string; count: number }[];
}

export interface ParticleVerbRow {
  verb: string;
  base: string;
  particle: string;
  frequency: number;
}

/** Below this, the verb's own page has almost nothing to show. */
export const MIN_PARTICLE_VERB_FREQUENCY = 5;
/** Share of split uses a two-way prefix needs (measured: umgeben 0 %, durchsetzen 15 %). */
export const MIN_SPLIT_SHARE = 0.1;
/** Prefixes that make separable and inseparable verbs (umsetzen, umgeben). */
export const TWO_WAY_PARTICLES: ReadonlySet<string> = new Set([
  'durch', 'über', 'um', 'unter', 'wider', 'wieder', 'hinter', 'voll',
]);

/** A two-way-prefix verb counts as separable when the corpus splits it often enough. */
function corpusSplitsIt(particle: string, surfaces: ParticleVerbCandidate['surfaces']): boolean {
  let total = 0;
  let split = 0;
  for (const { surface, count } of surfaces) {
    total += count;
    if (!surface.toLowerCase().startsWith(particle)) split += count;
  }
  return split > 0 && split >= total * MIN_SPLIT_SHARE;
}

export function particleVerbRows(
  candidates: ParticleVerbCandidate[],
  verbs: ReadonlySet<string>,
): ParticleVerbRow[] {
  const rows: ParticleVerbRow[] = [];
  for (const { verb, praesens, frequency, surfaces } of candidates) {
    const words = praesens.trim().split(/\s+/);
    if (words.length < 2) continue;
    const particle = words[words.length - 1];
    if (!verb.startsWith(particle) || verb.length === particle.length) continue;
    const base = verb.slice(particle.length);
    if (!verbs.has(base)) continue;
    if (frequency < MIN_PARTICLE_VERB_FREQUENCY) continue;
    if (TWO_WAY_PARTICLES.has(particle) && !corpusSplitsIt(particle, surfaces)) continue;
    rows.push({ verb, base, particle, frequency });
  }
  return rows;
}
