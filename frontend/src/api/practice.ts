import type { VerbGapPractice } from "@collocations/types";

/** Decision #137; null when the word has no practice. */
export async function fetchPractice(
  baseUrl: string,
  word: string,
  signal?: AbortSignal,
): Promise<VerbGapPractice | null> {
  const res = await fetch(`${baseUrl}/api/practice/${encodeURIComponent(word)}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Practice failed for "${word}": ${res.status} ${res.statusText}`);
  return (await res.json()) as VerbGapPractice;
}
