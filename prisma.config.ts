// Prisma CLI configuration (Prisma 7 moved the datasource URL and the seed
// command out of schema.prisma and package.json, and stopped loading `.env`).
//
// Real environment variables always win; `.env` only fills in what is unset,
// which is the same rule scripts/_env.ts applies. A missing file is normal:
// containers and CI set the variables directly.
import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // no .env here
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Not env(): that throws when the variable is unset, and `prisma generate`
    // (Docker build, CI) has no database and does not need one.
    url: process.env.DATABASE_URL ?? "",
    // Only `prisma migrate diff` / `migrate dev` use it (scripts/check-migrations.ts).
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL,
  },
});
