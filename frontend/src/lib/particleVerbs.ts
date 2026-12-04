// Decision #130: the Trennbare Verben group of a verb page.

export const PARTICLE_VERBS_LABEL = 'Trennbare Verben';

/** On a particle verb's own page the hint links its base verb; on the base verb's page it names itself. */
export const linksBase = ({ base, headword }: { base: string; headword: string }): boolean => base !== headword;
