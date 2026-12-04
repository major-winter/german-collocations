import type { VerbNounRelation } from "@collocations/types";
import { RELATION_TRAITS } from "./relationTraits.ts";

// A "feste Wendung" mark for a verb page's prepositional chip: an article-less
// preposition + noun unit that is usually written exactly so (zur Verfügung
// stehen, in Kraft treten, in Anspruch nehmen). Spec
// docs/superpowers/specs/2026-11-29-feste-wendungen-design.md.
//
// The rule uses only what the lab pair row already carries: an obl pair whose
// noun phrase is two words (a preposition or contraction, then the bare noun),
// seen often enough, with a noun that is not on the stop-list below. The
// stop-list was cut by hand from the 883 distinct pairs at pair_freq >= 40 on
// the dev corpus (2026-11-29): nouns that make a free adjunct (a time, a
// quantity, a place, a person, a medium), not a unit. It is a lemma list; add
// one line when a learner or reviewer finds another.

export const MIN_FEST_PAIR_FREQ = 40;

/** What the rule reads from a lab pair. */
export interface FestePair {
  relation: VerbNounRelation;
  verb: string;
  prep: string;
  noun: string;
  phraseNoun: string;
  pairFreq: number;
}

// Prepositions and their contractions as the first word of the phrase. A phrase
// that starts with an article ("in der Kritik") is longer than two words anyway.
const PREPOSITIONS = new Set([
  "in", "im", "ins", "an", "am", "ans", "auf", "aufs", "zu", "zum", "zur", "mit", "für", "um", "ums",
  "nach", "unter", "aus", "bei", "beim", "bis", "vor", "über", "von", "vom", "außer", "ab", "per",
  "gegen", "seit", "ohne", "hinter", "neben", "zwischen", "durch", "durchs",
]);

const NOT_A_WENDUNG = new Set([
  // time
  "Jahr", "Jahrhundert", "Monat", "Woche", "Tag", "Uhr", "Minute", "Sekunde", "Stunde", "Quartal", "Saison",
  "Wochenende", "Abend", "Herbst", "Frühjahr", "Sommer", "Schuljahr", "Geschäftsjahr", "Zeitraum", "Zeitpunkt",
  "Moment", "Zeit", "Alter", "Freitagabend", "Saisonende", "Weltkrieg",
  "Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember",
  "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag", "Sonn-",
  // quantity and measure
  "Prozent", "Euro", "Dollar", "US-Dollar", "Million", "Meter", "m", "mm", "Hektar", "Grad", "Prozentpunkt",
  "Einwohner", "Mal", "Schnitt", "Durchschnitt", "Rang", "Platz",
  // direction, place, scope
  "Norden", "Süden", "Westen", "Osten", "Nordwesten", "Südwesten", "Südosten", "Nordosten",
  "Bereich", "Land", "Ort", "Stil", "Stadt", "Region", "Gebiet", "Dorf", "Landkreis", "Gemeinde", "Bezirk",
  "Stadtteil", "Ortsteil", "Standort", "Gebäude", "Raum", "Krankenhaus", "Gefängnis", "Spital", "Klinikum",
  "Museum", "Kino", "Parlament", "Landtag", "Pfarrei", "Bundesministerium", "Verlag", "Kirchengemeinde",
  "Obergeschoss", "Erdgeschoss", "Ausland", "Netz", "Mittelfeld",
  // discourse and filler
  "Beispiel", "Teil", "Folgenden", "Übrige", "Wesentliche", "Innere", "Beste",
  // people and groups
  "Person", "Gruppe", "Mensch", "Kind", "Mann", "Frau", "Schülerin", "Besucher", "Vorsitzende", "Dritte",
  "Studierende", "Beschäftigte", "Geschwister", "Nachfolger", "Ehrenbürger", "Ehrenmitglied", "Lehrkraft",
  "Mitglied", "Partner", "Präsident", "Bürgermeister", "Professor", "Doktor", "Arzt", "Architekt", "Journalist",
  "Bischof", "Priester", "Team", "Kader", "Truppe", "Zeuge",
  // media, events, things
  "Interview", "Video", "Download", "Film", "Internet", "DVD", "App", "Podcast", "E-Mail", "Programm", "Buch",
  "Finale", "Halbfinale", "Turnier", "Veranstaltung", "Ausstellung", "Sendung", "Unterricht", "Serie",
  "Auto", "Boot", "Rollstuhl", "Tisch", "Fenster", "Server", "Radio", "TV", "Test", "Projekt",
  // tokens that are not words
  "Spambots", "FC", "a", "Wank", "Rollen", "Zensus", "Deutsch", "Denkmalschutz", "Vereinsregister",
  "Lieferumfang", "Gemeindelexikon", "Aufnahmesession", "Zeugenhinweise", "Homeoffice", "stehen",
]);

// Governed prepositions where the noun after it is the verb's argument, not part
// of a unit (führen zu Problemen / Ergebnissen / Konflikten). Found in the spot-check:
// führen had 1 real unit in 5. Keyed "verb prep", the reflexive "sich " removed.
const GOVERNED_NOT_UNIT = new Set(["führen zu"]);

export function isFesteWendung(pair: FestePair): boolean {
  if (!RELATION_TRAITS[pair.relation].preposition || pair.pairFreq < MIN_FEST_PAIR_FREQ) return false;
  if (GOVERNED_NOT_UNIT.has(`${pair.verb.replace(/^sich /, "")} ${pair.prep}`)) return false;
  const words = pair.phraseNoun.split(" ");
  if (words.length !== 2 || !PREPOSITIONS.has(words[0])) return false;
  return !NOT_A_WENDUNG.has(pair.noun);
}
