import { PrismaClient } from "@prisma/client";

/**
 * Shared Prisma client singleton (M1 tooling only — no models until M2).
 * One client per process; in serverless deployments keep it at module scope
 * and use the provider's pooled DATABASE_URL (docs/DEPLOYMENT.md §4).
 * Connections are established lazily by Prisma on first query, so importing
 * this module (or starting the M1 health-only server) needs no live database.
 */
export const prisma = new PrismaClient();
