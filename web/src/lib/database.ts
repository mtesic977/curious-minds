import "server-only";

import { Pool } from "pg";

const globalForDatabase = globalThis as unknown as {
  curiousMindsPool?: Pool;
};

export function getDatabasePool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for PostgreSQL-backed features.");
  }

  if (!globalForDatabase.curiousMindsPool) {
    globalForDatabase.curiousMindsPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: process.env.DATABASE_SSL === "true"
        ? { rejectUnauthorized: true }
        : undefined,
    });
  }

  return globalForDatabase.curiousMindsPool;
}
