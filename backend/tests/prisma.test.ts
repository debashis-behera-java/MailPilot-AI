import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Mock the PrismaClient constructor so these tests assert the exact options
 * createPrismaClient() passes to Prisma, instead of inspecting Prisma's
 * private `_engineConfig` internals. src/lib/prisma.ts uses only the
 * PrismaClient constructor from @prisma/client, so a capturing fake class
 * is sufficient; how Prisma interprets the documented `datasources` option
 * remains Prisma's own contract.
 */
const mockState = vi.hoisted(() => ({
  constructorOptions: [] as unknown[],
}));

vi.mock("@prisma/client", () => {
  class FakePrismaClient {
    constructor(options?: unknown) {
      mockState.constructorOptions.push(options);
    }
  }
  return { PrismaClient: FakePrismaClient };
});

import { createPrismaClient } from "../src/lib/prisma.js";

describe("createPrismaClient (runtime DATABASE_URL boundary)", () => {
  const originalDatabaseUrl = process.env.DATABASE_URL;
  const originalDirectUrl = process.env.DIRECT_URL;

  beforeEach(() => {
    mockState.constructorOptions.length = 0;
  });

  afterEach(() => {
    if (originalDatabaseUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = originalDatabaseUrl;
    }
    if (originalDirectUrl === undefined) {
      delete process.env.DIRECT_URL;
    } else {
      process.env.DIRECT_URL = originalDirectUrl;
    }
  });

  it("passes the trimmed DATABASE_URL as datasources.db.url", () => {
    createPrismaClient(
      "  postgresql://user:fake-password@localhost:5432/mailpilot_dev  ",
    );
    expect(mockState.constructorOptions).toEqual([
      {
        datasources: {
          db: {
            url: "postgresql://user:fake-password@localhost:5432/mailpilot_dev",
          },
        },
      },
    ]);
  });

  it("never passes DIRECT_URL as the runtime datasource", () => {
    process.env.DIRECT_URL =
      "  postgresql://user:fake-direct-password@direct-host:5432/mailpilot_dev  ";
    createPrismaClient(
      "postgresql://user:fake-password@runtime-host:6543/mailpilot_dev",
    );
    expect(mockState.constructorOptions).toEqual([
      {
        datasources: {
          db: {
            url: "postgresql://user:fake-password@runtime-host:6543/mailpilot_dev",
          },
        },
      },
    ]);
    const serialized = JSON.stringify(mockState.constructorOptions);
    expect(serialized).not.toContain("fake-direct-password");
    expect(serialized).not.toContain("direct-host");
  });

  it("introduces no datasource override when DATABASE_URL is unset", () => {
    createPrismaClient(undefined);
    expect(mockState.constructorOptions).toEqual([undefined]);
  });

  it("introduces no datasource override when DATABASE_URL is whitespace-only", () => {
    createPrismaClient("   ");
    expect(mockState.constructorOptions).toEqual([undefined]);
  });

  it("module-scope singleton passes the trimmed ambient DATABASE_URL", async () => {
    process.env.DATABASE_URL =
      "  postgresql://user:fake-password@localhost:5432/mailpilot_dev  ";
    mockState.constructorOptions.length = 0;
    vi.resetModules();
    const mod = await import("../src/lib/prisma.js");
    expect(mod.prisma).toBeDefined();
    expect(mockState.constructorOptions).toEqual([
      {
        datasources: {
          db: {
            url: "postgresql://user:fake-password@localhost:5432/mailpilot_dev",
          },
        },
      },
    ]);
    vi.resetModules();
  });
});
