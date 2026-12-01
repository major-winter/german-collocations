import { Client } from "pg";
import { migrate } from "./migrations.ts";

async function runMigrations(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("url is not set");
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await migrate(client, console.log);
  } finally {
    await client.end();
  }
}

runMigrations().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
