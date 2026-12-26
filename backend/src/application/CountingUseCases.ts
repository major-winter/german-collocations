import type { CollocationCheck, CollocationResponse, PrepositionGapPractice, VerbGapPractice } from "@collocations/types";
import type { CheckCollocation } from "./ports/in/CheckCollocation.ts";
import type { LookupCollocations } from "./ports/in/LookupCollocations.ts";
import type { PractisePrepositions } from "./ports/in/PractisePrepositions.ts";
import type { PractiseVerbs } from "./ports/in/PractiseVerbs.ts";
import type { UsageCounter, UsageKind } from "./ports/out/UsageCounter.ts";

// Decision #72: anonymous per-day usage counts, the baseline #71's gates
// are set against. The decorators wrap the real use cases; counting is
// fire-and-forget, so a failed or slow count never touches the response.

interface ErrorLog {
  error(...args: unknown[]): void;
}

type CheckedRelation = Extract<CollocationCheck, { parsed: true }>["relation"];

// Every relation is listed, so a new one does not compile until someone
// decides what it counts as; it must not land in `check`, the #71 baseline.
const KIND_OF_CHECK: Record<CheckedRelation, UsageKind> = {
  obj: "check",
  dat: "check",
  obl: "check_obl",
  amod: "check_adj",
};

function countInBackground(counter: UsageCounter, kind: UsageKind, log: ErrorLog): void {
  counter.record(kind).catch((err) => log.error(`Error counting ${kind}:`, err));
}

export class CountingLookupCollocations implements LookupCollocations {
  #inner: LookupCollocations;
  #counter: UsageCounter;
  #log: ErrorLog;

  constructor(inner: LookupCollocations, counter: UsageCounter, log: ErrorLog = console) {
    this.#inner = inner;
    this.#counter = counter;
    this.#log = log;
  }

  async lookup(word: string): Promise<CollocationResponse | null> {
    const result = await this.#inner.lookup(word);
    if (result) countInBackground(this.#counter, "word_page", this.#log);
    return result;
  }
}

export class CountingCheckCollocation implements CheckCollocation {
  #inner: CheckCollocation;
  #counter: UsageCounter;
  #log: ErrorLog;

  constructor(inner: CheckCollocation, counter: UsageCounter, log: ErrorLog = console) {
    this.#inner = inner;
    this.#counter = counter;
    this.#log = log;
  }

  async check(q: string): Promise<CollocationCheck> {
    const result = await this.#inner.check(q);
    if (result.parsed) {
      countInBackground(this.#counter, KIND_OF_CHECK[result.relation], this.#log);
    }
    return result;
  }
}

// #137: one count per opened practice page, not per answer (those stay in the browser).
export class CountingPractiseVerbs implements PractiseVerbs {
  #inner: PractiseVerbs;
  #counter: UsageCounter;
  #log: ErrorLog;

  constructor(inner: PractiseVerbs, counter: UsageCounter, log: ErrorLog = console) {
    this.#inner = inner;
    this.#counter = counter;
    this.#log = log;
  }

  async practise(word: string): Promise<VerbGapPractice | null> {
    const result = await this.#inner.practise(word);
    if (result) countInBackground(this.#counter, "practice", this.#log);
    return result;
  }
}

// #139: as above, under its own kind.
export class CountingPractisePrepositions implements PractisePrepositions {
  #inner: PractisePrepositions;
  #counter: UsageCounter;
  #log: ErrorLog;

  constructor(inner: PractisePrepositions, counter: UsageCounter, log: ErrorLog = console) {
    this.#inner = inner;
    this.#counter = counter;
    this.#log = log;
  }

  async practise(word: string): Promise<PrepositionGapPractice | null> {
    const result = await this.#inner.practise(word);
    if (result) countInBackground(this.#counter, "practice_prep", this.#log);
    return result;
  }
}
