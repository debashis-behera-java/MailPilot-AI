import { z } from "zod";

/**
 * Application configuration (M1 foundation).
 *
 * Loaded and validated once at startup (fail-fast): invalid or missing
 * required production values abort startup instead of failing later at
 * request time. Secret values are never logged — see lib/logger.ts and
 * docs/SECURITY.md §6.
 */

/**
 * PostgreSQL connection URL (M2.1): must parse as a postgres URL with a host
 * (or a libpq-style `?host=` socket parameter) and a non-empty database path.
 * Surrounding whitespace (common when pasting values from a secret manager)
 * is trimmed in the validated AppConfig value; the runtime Prisma client
 * applies the same trim at its own boundary (lib/prisma.ts
 * createPrismaClient) because Prisma otherwise reads the raw environment
 * variable via the schema. DIRECT_URL is consumed only by the Prisma CLI,
 * which reads the raw environment — set it without surrounding whitespace in
 * migration shells/CI. The value itself (host/credentials) is never logged —
 * issues carry only field paths and this generic message.
 */
const postgresUrl = z
  .string()
  .trim()
  .refine(
    (value) => {
      try {
        const url = new URL(value);
        if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
          return false;
        }
        const hasHost =
          url.hostname.length > 0 ||
          (url.searchParams.get("host")?.length ?? 0) > 0;
        const hasDatabase = url.pathname.length > 1;
        return hasHost && hasDatabase;
      } catch {
        return false;
      }
    },
    {
      message:
        "Must be a valid postgresql:// connection URL (including host and database)",
    },
  );

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    DATABASE_URL: postgresUrl.optional(),
    // M2.1: migration-only direct connection (Prisma `directUrl`). The
    // runtime never reads it — Prisma CLI migration commands do — so it is
    // optional in every environment and must never become a runtime
    // startup dependency (see ADR-013).
    DIRECT_URL: postgresUrl.optional(),
    JWT_SECRET: z.string().optional(),
    TOKEN_ENCRYPTION_KEY: z.string().optional(),
    GOOGLE_CLIENT_ID: z.string().optional(),
    GOOGLE_CLIENT_SECRET: z.string().optional(),
    CRON_SECRET: z.string().optional(),
    ALLOWED_ORIGINS: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production") {
      if (!env.DATABASE_URL) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["DATABASE_URL"],
          message: "DATABASE_URL is required in production",
        });
      }
      if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["JWT_SECRET"],
          message: "JWT_SECRET (>= 32 characters) is required in production",
        });
      }
      if (!env.ALLOWED_ORIGINS || env.ALLOWED_ORIGINS.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ALLOWED_ORIGINS"],
          message: "ALLOWED_ORIGINS is required in production",
        });
      }
    } else if (env.JWT_SECRET !== undefined && env.JWT_SECRET.length < 32) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["JWT_SECRET"],
        message: "JWT_SECRET must be at least 32 characters when set",
      });
    }
  });

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  port: number;
  databaseUrl?: string;
  directUrl?: string;
  jwtSecret?: string;
  tokenEncryptionKey?: string;
  googleClientId?: string;
  googleClientSecret?: string;
  cronSecret?: string;
  allowedOrigins: string[];
}

/**
 * Parse + validate configuration from an env-like record.
 * Pure (no process.env access unless omitted) so it is unit-testable.
 * Throws a plain Error listing only field names/messages — never values of
 * secrets — on `safeParse` failure paths that include custom messages.
 */
export function loadConfig(
  env: Record<string, string | undefined> = process.env,
): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const summary = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid configuration: ${summary}`);
  }
  const e = parsed.data;
  return {
    nodeEnv: e.NODE_ENV,
    port: e.PORT,
    databaseUrl: e.DATABASE_URL,
    directUrl: e.DIRECT_URL,
    jwtSecret: e.JWT_SECRET,
    tokenEncryptionKey: e.TOKEN_ENCRYPTION_KEY,
    googleClientId: e.GOOGLE_CLIENT_ID,
    googleClientSecret: e.GOOGLE_CLIENT_SECRET,
    cronSecret: e.CRON_SECRET,
    allowedOrigins: (e.ALLOWED_ORIGINS ?? "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
  };
}
