import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/precheck_db";

const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

// Use postgres client with connection pooling for interactive transactions
export const client = globalForDb.conn ?? postgres(connectionString, { max: 10 });
if (process.env.NODE_ENV !== "production") globalForDb.conn = client;

export const db = drizzle(client, { schema, casing: "snake_case" });
export default db;
