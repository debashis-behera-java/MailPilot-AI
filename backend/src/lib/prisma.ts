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
 */
export const prisma = new PrismaClient();
