import type { PrepositionGapPractice, VerbGapPractice } from "@collocations/types";

/** null when the word has no practice. */
async function fetchRound<Practice>(url: string, word: string, signal?: AbortSignal): Promise<Practice | null> {
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Practice failed for "${word}": ${res.status} ${res.statusText}`);
  return (await res.json()) as Practice;
}

/** Decision #137. */
export function fetchVerbPractice(baseUrl: string, word: string, signal?: AbortSignal) {
  return fetchRound<VerbGapPractice>(`${baseUrl}/api/practice/${encodeURIComponent(word)}`, word, signal);
}

/** Decision #139. */
export function fetchPrepositionPractice(baseUrl: string, word: string, signal?: AbortSignal) {
  return fetchRound<PrepositionGapPractice>(`${baseUrl}/api/practice/${encodeURIComponent(word)}/prepositions`, word, signal);
}
