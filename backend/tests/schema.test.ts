import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * M2.2 schema-definition tests (non-mutating).
 *
 * These assert the *defined* Prisma schema in backend/prisma/schema.prisma:
 * the two M2.2 models (`users`, `auth_sessions`), their table mappings and
 * key constraints, and that no later-milestone models have been added early.
 * They deliberately do not connect to any database — constraint behavior
 * against a live PostgreSQL instance is covered once M2.3 migrations land
 * (docs/TESTING_STRATEGY.md §4); no migration is applied by this suite.
 */
const schema = readFileSync(
  new URL("../prisma/schema.prisma", import.meta.url),
  "utf8",
);
// Collapse runs of whitespace so assertions are insensitive to formatting.
const flat = schema.replace(/\s+/g, " ");

describe("M2.2 Prisma schema definition", () => {
  it("contains exactly the two M2.2 models and no later-milestone tables", () => {
    const models = [...flat.matchAll(/\bmodel\s+(\w+)\s*\{/g)].map((m) => m[1]);
    expect(models).toEqual(["User", "AuthSession"]);
    for (const absent of [
      "OAuthAccount",
      "Recruiter",
      "Resume",
      "EmailTemplate",
      "Campaign",
      "CampaignRecipient",
      "EmailQueue",
      "EmailLog",
      "SuppressionList",
    ]) {
      expect(models).not.toContain(absent);
    }
  });

  it("keeps the M2.1 generator and pooled/direct datasource configuration", () => {
    expect(flat).toContain('provider = "prisma-client-js"');
    expect(flat).toContain('provider = "postgresql"');
    expect(flat).toContain('url = env("DATABASE_URL")');
    expect(flat).toContain('directUrl = env("DIRECT_URL")');
  });

  it("maps models to the snake_case tables from DATABASE_DESIGN.md", () => {
    expect(flat).toContain('@@map("users")');
    expect(flat).toContain('@@map("auth_sessions")');
  });

  it("defines users per DATABASE_DESIGN.md §3", () => {
    expect(flat).toContain("email String @unique");
    expect(flat).toContain('passwordHash String @map("password_hash")');
    expect(flat).toContain('@map("created_at")');
    expect(flat).toContain('@map("updated_at")');
  });

  it("uses database-generated UUID primary keys on both models", () => {
    expect(flat.match(/@default\(dbgenerated\("gen_random_uuid\(\)"\)\)/g)).toHaveLength(2);
    expect(flat.match(/@db\.Uuid/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it("maintains updated_at via Prisma @updatedAt (ADR-015)", () => {
    // Field definitions only (the header comment also mentions @updatedAt).
    expect(flat.match(/DateTime @updatedAt @map/g)).toHaveLength(2);
  });

  it("defines auth_sessions per ADR-014 (hash-only, revocable, user-cascading)", () => {
    expect(flat).toContain("refreshTokenHash String @unique");
    expect(flat).toContain('@map("refresh_token_hash")');
    expect(flat).toContain('@map("expires_at")');
    expect(flat).toContain('@map("revoked_at")');
    expect(flat).toContain("fields: [userId], references: [id], onDelete: Cascade");
    expect(flat).toContain("@@index([userId])");
  });
});
