import { Pool } from "pg";
import { PgCollocationCheckStore } from "./adapters/postgres/PgCollocationCheckStore.ts";
import { PgCollocationStore } from "./adapters/postgres/PgCollocationStore.ts";
import { PgUsageCounter } from "./adapters/postgres/PgUsageCounter.ts";
import { PgWordIndex } from "./adapters/postgres/PgWordIndex.ts";
import { createHttpApp } from "./adapters/http/app.ts";
import { CheckCollocationService } from "./application/CheckCollocationService.ts";
import { CountingCheckCollocation, CountingLookupCollocations } from "./application/CountingUseCases.ts";
import { LookupCollocationsService } from "./application/LookupCollocationsService.ts";
import { SearchWordsService } from "./application/SearchWordsService.ts";
import { SuggestLemmasService } from "./application/SuggestLemmasService.ts";
import { PgLemmaIndex } from "./adapters/postgres/PgLemmaIndex.ts";

// Composition root: the only file that knows which adapter plugs into
// which port.
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const pool = new Pool({ connectionString: url });
// Without a listener an idle connection that drops (a db restart) is an
// uncaught 'error' event and kills the process. The pool discards the
// broken client itself and connects again on the next query (#110).
pool.on("error", (error) => console.error("idle database connection lost:", error.message));

const usage = new PgUsageCounter(pool);

const lookupCollocations = new LookupCollocationsService(new PgCollocationStore(pool));
const checkCollocation = new CheckCollocationService(new PgCollocationCheckStore(pool));

const app = createHttpApp({
  lookupCollocations: new CountingLookupCollocations(lookupCollocations, usage),
  searchWords: new SearchWordsService(new PgWordIndex(pool)),
  suggestLemmas: new SuggestLemmasService(new PgLemmaIndex(pool)),
  checkCollocation: new CountingCheckCollocation(checkCollocation, usage),
  // Decision #131: requests with the smoke header are not counted.
  uncounted: { lookupCollocations, checkCollocation },
});

app.listen(3000, () => console.log("listening on 3000"));
