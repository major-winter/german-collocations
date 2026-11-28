// Decision #91: "Gewicht". A chip's bar shows its share of the strongest
// chip in the same group, on a log scale (scores span 12x or more). Only
// compared inside one group: LL scores (verb-noun pairs) and significance
// (other sections) are never put on one scale (CLAUDE.md terms).

/** 0..1 per value: ln(value) / ln(strongest), clamped; the strongest is 1. */
export function chipWeights(values: number[]): number[] {
    if (values.length === 0) return [];
    const max = Math.max(...values);
    if (max <= 1) return values.map((v) => (v >= max ? 1 : 0));
    const top = Math.log(max);
    return values.map((v) => (v <= 1 ? 0 : Math.min(1, Math.log(v) / top)));
}
