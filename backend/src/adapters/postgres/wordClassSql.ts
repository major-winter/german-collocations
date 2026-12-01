// What the two queries that name a lemma's word class share (decision #116): the
// word page groups partners by it, the suggestions print it as a label.

/**
 * Decision #36, at lemma granularity since #44: a lemma's dominant tag is
 * trusted only from this share on.
 *
 * Only the page asks this of every class. A page group is a claim about each
 * word in it, so a doubtful lemma goes under "Sonstige"; a suggestion's label
 * only helps to tell entries apart, and asking for 80 % there would take it
 * from lemmas like wohnen. Whether such lemmas deserve better than "Sonstige"
 * is a roadmap question.
 */
export const DOMINANCE_THRESHOLD = 0.8;

// True adverbs (sehr, immer, dort) sit at 0.00-0.01, adjectives used mostly
// predicatively (zufrieden, unklar) from about 0.04.
const MIN_ADJECTIVE_TAG_SHARE = 0.05;

/**
 * Decision #79, for both: spaCy tags an inflected adjective ADJ ("dichter
 * Nebel") and an uninflected one ADV ("ist dicht", "deutlich machen"), so the
 * dominant tag files many adjectives as ADV or below the threshold. A lemma is
 * an adjective when ADJ and ADV together pass DOMINANCE_THRESHOLD and ADJ alone
 * reaches MIN_ADJECTIVE_TAG_SHARE. Beside this rule a dominant ADJ counts too:
 * on the page from 80 % (which implies the rule), in the suggestions always.
 *
 * SQL over an alias of lemma_adjective_shares; NULL, so not true, for a lemma
 * without a row there.
 */
export function isAdjective(shares: string): string {
  return `(${shares}.adj_share >= ${MIN_ADJECTIVE_TAG_SHARE} AND ${shares}.adj_share + ${shares}.adv_share >= ${DOMINANCE_THRESHOLD})`;
}
