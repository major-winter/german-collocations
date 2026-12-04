# German Collocations

A lookup tool that shows German learners which words go together, with example
sentences from a real corpus.

## Language

**Word class**:
The grammatical category a word is shown under: noun, verb, adjective,
preposition, or other. Each word class except "other" has its own colour on the page.
_Avoid_: section, POS (in UI and design talk), Wortart (except as the UI label)

**Relation**:
The grammatical link between a noun and a verb on a page: direct object, dative object,
with preposition, or subject. Adverb + verb and adjective + noun are partners of their own
kind, not relations.
_Avoid_: pair type, link type

**Partner**:
A word that typically goes with the headword. A compound of the headword is not a partner.
_Avoid_: collocate, result

**Particle verb**:
A separable verb made of a particle and a base verb (*aufnehmen* = *auf* + *nehmen*). A verb
page lists the particle verbs on its base verb under "Trennbare Verben" (#130). They are not
partners.
_Avoid_: phrasal verb, compound verb

**Group**:
A set of entries shown together on a word page under one heading and listed in the jump
strip. Every group is counted when the page is announced, the compounds included.
A page without partners is announced as having none, even when it has compounds.
_Avoid_: block, list

**Corpus load**:
Building everything that is derived from the corpus out of one corpus package. It replaces
what was there; nothing of an earlier package survives it.
_Avoid_: import, refresh, reload
