import { PrismaClient } from "@prisma/client";

/**
 * Shared Prisma client singleton (M1 tooling only — no models until M2).
 * One client per process; in serverless deployments keep it at module scope
 * and use the provider's pooled DATABASE_URL (docs/DEPLOYMENT.md §4).
 * Connections are established lazily by Prisma on first query, so importing
 * this module (or starting the M1 health-only server) needs no live database.
 *
 * M2.1: the runtime client always uses DATABASE_URL (pooled in production);
 * DIRECT_URL exists only for Prisma CLI migrations (schema `directUrl`) and
 * is never read by this client. Keeping one module-scope client also means
 * serverless invocations reuse a warm client instead of connecting per
 * request — never disconnect per invocation (see docs/DECISIONS.md ADR-013).
 *
 * The schema reads DATABASE_URL directly from the environment, so trimming
 * only the AppConfig copy (lib/config.ts) would not by itself guarantee what
 * Prisma receives. createPrismaClient therefore applies the same surrounding-
 * whitespace trim and passes the result to PrismaClient as the runtime
 * `db` datasource url override (Prisma v6 `datasources` option, which can
 * only override `url` — it cannot touch the CLI-only `directUrl`). Format
 * validation remains loadConfig's job at startup (index.ts fail-fast); this
 * factory only guarantees the trimmed value is the one handed to Prisma.
 * An unset/whitespace-only DATABASE_URL yields no override, preserving the
 * lazy, database-free startup behavior outside production.
 */
export function createPrismaClient(
  databaseUrl: string | undefined,
): PrismaClient {
  const trimmed = databaseUrl?.trim();
  if (!trimmed) {
    return new PrismaClient();
  }
  return new PrismaClient({ datasources: { db: { url: trimmed } } });
}

export const prisma = createPrismaClient(process.env.DATABASE_URL);
