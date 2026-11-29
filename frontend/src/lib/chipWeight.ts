// Decision #91: "Gewicht". A partner's weight is its log share of the
// strongest partner in the same group. Only compared inside one group: LL
// scores (verb-noun pairs), logDice (other sections) and co-occurrence counts
// (adjectives) are never put on one scale (CLAUDE.md terms).
// Decision #103 (Plakat): the weight is drawn as type size, not a bar.

/** 0..1 per value: ln(value) / ln(strongest), clamped; the strongest is 1. */
export function chipWeights(values: number[]): number[] {
    if (values.length === 0) return [];
    const max = Math.max(...values);
    if (max <= 1) return values.map((v) => (v >= max ? 1 : 0));
    const top = Math.log(max);
    return values.map((v) => (v <= 1 ? 0 : Math.min(1, Math.log(v) / top)));
}

/**
 * Spread damping: a row whose weights differ by less than this (0..1) is
 * graded less steeply, so a group with nearly equal scores does not look as
 * hierarchical as one with a clear winner. 0 switches damping off, which
 * reproduces the approved mockup.
 */
export const SPREAD_FULL = 0.3;

/**
 * One size step g (0..1) per partner of ONE row (a cloud). The row is
 * stretched to 0..1 (strongest 1, weakest 0), curved with t ** 1.6, and
 * damped when the row's spread is under SPREAD_FULL. CSS turns g into
 * 20 + 30 * g px. A lone partner, or equal weights, is 0 (20 px).
 */
export function gewichtSteps(weights: number[]): number[] {
    if (weights.length === 0) return [];
    const lo = Math.min(...weights);
    const hi = Math.max(...weights);
    const spread = hi - lo;
    const damping = SPREAD_FULL > 0 ? Math.min(1, spread / SPREAD_FULL) : 1;
    return weights.map((w) => (spread === 0 ? 0 : ((w - lo) / Math.max(spread, 0.01)) ** 1.6 * damping));
}
