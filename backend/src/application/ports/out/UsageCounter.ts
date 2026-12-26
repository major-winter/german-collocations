// Driven (outbound) port: anonymous per-day usage counts (#72). Nothing
// that identifies a visitor ever reaches it - only what kind of request.
// "check" stays the verb check (#70) only, so the A0 baseline is comparable
// across #74, which counts adjective checks as "check_adj", and #76, which counts
// prepositional checks as "check_obl". "practice" is an opened practice page (#137).
export type UsageKind = "word_page" | "check" | "check_adj" | "check_obl" | "practice";

export interface UsageCounter {
  record(kind: UsageKind): Promise<void>;
}
