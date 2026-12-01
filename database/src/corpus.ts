// Decision #111: the package a database is built from has no default.
export function requireCorpusPrefix(env: Record<string, string | undefined>): string {
  const prefix = env.CORPUS_PREFIX?.trim();
  if (!prefix) {
    throw new Error("CORPUS_PREFIX is not set (the corpus the database is built from, e.g. deu_news_2025_1M)");
  }
  return prefix;
}
