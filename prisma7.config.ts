import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// The Prisma CLI doesn't read .env files by itself. Locally our secrets live in
// .env.local (the same file Next.js reads), so load it here with Node's built-in
// loader. On Vercel the file doesn't exist and DATABASE_URL comes from the
// project's environment variables instead.
if (existsSync(".env.local")) {
  process.loadEnvFile(".env.local");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // The CLI (migrate, studio) uses Neon's direct connection: migrations don't
  // work reliably through the connection pooler. The app itself uses the
  // pooled DATABASE_URL (see src/lib/db.ts).
  datasource: {
    // `||` (not `??`) so an empty `DIRECT_URL=` line also falls back.
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL"],
  },
});
