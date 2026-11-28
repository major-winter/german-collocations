// Decision #95: a pair's examples come with the noun's surface form, and the
// lab's lemmatiser sometimes keys a look-alike to the noun: "Stürmer" under
// Sturm, "Jänner" under Jann. The look-alike always has the shape of an -er
// plural with an umlaut, and that plural is only real for a closed class of
// nouns. Examples are reordered, never dropped.

// Nouns whose plural is an umlaut + -er; matched as a suffix so compounds
// (Krankenhaus, Wörterbuch) count too.
const UMLAUT_ER_NOUNS = [
  "haus", "buch", "land", "mann", "wort", "blatt", "rad", "amt", "gut", "tuch",
  "dach", "fach", "glas", "grab", "gras", "holz", "horn", "kind", "lamm", "loch",
  "tal", "volk", "wald", "band", "bild", "ei", "geld", "gehalt", "geist", "gott",
  "nest", "dorf",
  // Found by running the rule over all 314k example rows (#95): Schlösser, Kräuter,
  // Ränder, Bäder, Denkmälern, Bistümer.
  "schloss", "kraut", "rand", "bad", "denkmal", "tum", "fass", "kalb", "huhn", "mund",
  "maul", "wurm", "strauch", "gewand", "gemach",
];

const UMLAUT_FOLD: Record<string, string> = { ä: "a", ö: "o", ü: "u", Ä: "A", Ö: "O", Ü: "U" };

function foldUmlauts(text: string): string {
  return text.replace(/[äöüÄÖÜ]/g, (c) => UMLAUT_FOLD[c]);
}

/**
 * False only for the look-alike shape: the surface does not start with the
 * noun, but does once umlauts are folded, and what follows is "er" (a
 * plural -er, -ern, -ers), and the noun is not on the closed list. Every
 * other surface (inflection, Nägel, Firmen, Elter) counts as the noun's own.
 */
export function isOwnForm(noun: string, surface: string): boolean {
  if (surface.startsWith(noun)) return true;
  const foldedSurface = foldUmlauts(surface);
  if (foldedSurface === surface || !foldedSurface.startsWith(noun)) return true;
  if (!foldedSurface.slice(noun.length).startsWith("er")) return true;
  const lower = noun.toLowerCase();
  return UMLAUT_ER_NOUNS.some((entry) => lower.endsWith(entry));
}

/** Own-form examples first, look-alikes last; each group keeps its order. */
export function ownFormsFirst<E extends { nounSurface: string }>(noun: string, examples: E[]): E[] {
  return [
    ...examples.filter((example) => isOwnForm(noun, example.nounSurface)),
    ...examples.filter((example) => !isOwnForm(noun, example.nounSurface)),
  ];
}
