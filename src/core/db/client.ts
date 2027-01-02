import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DrizzleClient = PostgresJsDatabase<typeof schema>;

declare global {
  var __setupsWorksPgClient: ReturnType<typeof postgres> | undefined;
  var __setupsWorksDrizzleDb: DrizzleClient | undefined;
}

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Point it at your Postgres database (until TASK-08, the same Postgres that Supabase uses).",
    );
  }
  return url;
}

/**
 * Returns the shared Drizzle database client backed by a single pooled
 * `postgres` connection, cached on `globalThis` across Next.js hot reloads.
 */
export function getDb(): DrizzleClient {
  if (globalThis.__setupsWorksDrizzleDb) {
    return globalThis.__setupsWorksDrizzleDb;
  }

  const client =
    globalThis.__setupsWorksPgClient ??
    postgres(getConnectionString(), {
      max: Number(process.env.DATABASE_POOL_MAX ?? 10),
      prepare: false,
    });

  const db = drizzle(client, { schema });
  if (process.env.NODE_ENV !== "production") {
    globalThis.__setupsWorksPgClient = client;
    globalThis.__setupsWorksDrizzleDb = db;
  }
  return db;
}

/**
 * Closes the cached Postgres pool, if one has been created.
 * Intended for graceful shutdown in scripts and tests.
 */
export async function closeDb(): Promise<void> {
  const client = globalThis.__setupsWorksPgClient;
  globalThis.__setupsWorksPgClient = undefined;
  globalThis.__setupsWorksDrizzleDb = undefined;
  if (client) {
    await client.end({ timeout: 5 });
  }
}

export { schema };
export type { DrizzleClient };
