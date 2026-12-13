/**
 * The one place a PrismaClient is built.
 *
 * Prisma 7 talks to the database through a driver adapter (node-postgres
 * here), so the connection string, the schema and the pool settings are ours
 * to pass rather than Prisma's to read from the URL. The app (src/lib/db.ts),
 * the seed and the verification suites all come through this file, so they
 * cannot drift apart.
 *
 * It lives in prisma/ and imports the generated client by relative path
 * because the migrator image carries `prisma/` and the generated client and
 * nothing else of the app.
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";

/** Only logging is ever varied; the adapter is not the caller's to choose. */
type Options = { log?: Array<Prisma.LogLevel | Prisma.LogDefinition> };

/**
 * Prisma 6 read `?schema=public` off the URL; node-postgres does not know the
 * parameter, so lift it off and hand it to the adapter, which sets the
 * search path. No `schema` means the database's default (`public`).
 */
function connection(raw: string): { connectionString: string; schema?: string } {
  const url = new URL(raw);
  const schema = url.searchParams.get("schema") ?? undefined;
  url.searchParams.delete("schema");
  return { connectionString: url.toString(), schema };
}

export function makeClient(options: Options = {}): PrismaClient {
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is not set");
  const { connectionString, schema } = connection(raw);
  const adapter = new PrismaPg(
    {
      connectionString,
      // Prisma 6's defaults, which node-postgres does not share (it waits
      // forever to connect and drops idle connections after 10 s). Without
      // these a dead database hangs every request instead of failing in 5 s.
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 300_000,
    },
    schema ? { schema } : undefined,
  );
  return new PrismaClient({ ...options, adapter });
}

export type { PrismaClient };
