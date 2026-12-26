import express, { type Express, type Request, type RequestHandler } from "express";
import cors from "cors";
import type { CheckCollocation } from "../../application/ports/in/CheckCollocation.ts";
import type { LookupCollocations } from "../../application/ports/in/LookupCollocations.ts";
import type { PractisePrepositions } from "../../application/ports/in/PractisePrepositions.ts";
import type { PractiseVerbs } from "../../application/ports/in/PractiseVerbs.ts";
import type { SearchWords } from "../../application/ports/in/SearchWords.ts";
import type { SuggestLemmas } from "../../application/ports/in/SuggestLemmas.ts";
import { createSuggestHandler } from "./suggestHandler.ts";
import { createCheckHandler } from "./checkHandler.ts";
import { createCollocationsHandler } from "./collocationsHandler.ts";
import { createPracticeHandler } from "./practiceHandler.ts";
import { createSearchHandler } from "./searchHandler.ts";

/**
 * Decision #131: the deploy's smoke requests send this header, and go to the
 * uncounted use cases, so usage_counts (#72) holds visitors only. Anyone may
 * send it; it only keeps their own request out of the counts.
 */
export const SMOKE_HEADER = "X-Smoke-Test";

const isSmoke = (req: Request): boolean => Boolean(req.get(SMOKE_HEADER));

function bySmokeHeader(counted: RequestHandler, uncounted: RequestHandler | undefined): RequestHandler {
  if (!uncounted) return counted;
  return (req, res, next) => (isSmoke(req) ? uncounted : counted)(req, res, next);
}

// Driving adapter: translates HTTP into calls on the inbound ports.
export function createHttpApp(useCases: {
  lookupCollocations: LookupCollocations;
  searchWords: SearchWords;
  suggestLemmas: SuggestLemmas;
  checkCollocation: CheckCollocation;
  practiseVerbs: PractiseVerbs;
  practisePrepositions: PractisePrepositions;
  /** The same use cases without the usage count; without them every request is counted. */
  uncounted?: {
    lookupCollocations: LookupCollocations;
    checkCollocation: CheckCollocation;
    practiseVerbs: PractiseVerbs;
    practisePrepositions: PractisePrepositions;
  };
}): Express {
  const { uncounted } = useCases;
  const app = express();
  app.use(cors({ origin: "http://localhost:5173" }));
  app.get(
    "/api/collocations/:word",
    bySmokeHeader(
      createCollocationsHandler(useCases.lookupCollocations),
      uncounted && createCollocationsHandler(uncounted.lookupCollocations),
    ),
  );
  app.get("/api/search", createSearchHandler(useCases.searchWords));
  app.get("/api/suggest", createSuggestHandler(useCases.suggestLemmas));
  app.get(
    "/api/check",
    bySmokeHeader(
      createCheckHandler(useCases.checkCollocation),
      uncounted && createCheckHandler(uncounted.checkCollocation),
    ),
  );
  app.get(
    "/api/practice/:word",
    bySmokeHeader(
      createPracticeHandler(useCases.practiseVerbs),
      uncounted && createPracticeHandler(uncounted.practiseVerbs),
    ),
  );
  app.get(
    "/api/practice/:word/prepositions",
    bySmokeHeader(
      createPracticeHandler(useCases.practisePrepositions),
      uncounted && createPracticeHandler(uncounted.practisePrepositions),
    ),
  );
  return app;
}
