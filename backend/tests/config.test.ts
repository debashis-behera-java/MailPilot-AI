import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/lib/config.js";

describe("loadConfig", () => {
  it("applies documented defaults", () => {
    const config = loadConfig({});
    expect(config.nodeEnv).toBe("development");
    expect(config.port).toBe(4000);
    expect(config.allowedOrigins).toEqual(["http://localhost:5173"]);
  });

  it("parses PORT and ALLOWED_ORIGINS", () => {
    const config = loadConfig({
      NODE_ENV: "test",
      PORT: "8080",
      ALLOWED_ORIGINS: "https://a.example, https://b.example",
    });
    expect(config.port).toBe(8080);
    expect(config.allowedOrigins).toEqual([
      "https://a.example",
      "https://b.example",
    ]);
  });

  it("fails fast in production without DATABASE_URL / JWT_SECRET", () => {
    expect(() => loadConfig({ NODE_ENV: "production" })).toThrow(
      /DATABASE_URL is required in production/,
    );
    expect(() =>
      loadConfig({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://u:p@localhost:5432/db",
        JWT_SECRET: "short",
      }),
    ).toThrow(/JWT_SECRET/);
  });

  it("requires ALLOWED_ORIGINS in production", () => {
    expect(() =>
      loadConfig({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://u:p@localhost:5432/db",
        JWT_SECRET: "x".repeat(32),
      }),
    ).toThrow(/ALLOWED_ORIGINS is required in production/);
  });

  it("accepts a complete production configuration", () => {
    const config = loadConfig({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://u:p@localhost:5432/db",
      JWT_SECRET: "x".repeat(32),
      ALLOWED_ORIGINS: "https://app.example.com",
    });
    expect(config.nodeEnv).toBe("production");
    expect(config.databaseUrl).toBe("postgresql://u:p@localhost:5432/db");
    expect(config.allowedOrigins).toEqual(["https://app.example.com"]);
  });

  it("rejects an invalid PORT", () => {
    expect(() => loadConfig({ PORT: "not-a-number" })).toThrow(/PORT/);
  });

  // ── M2.1: DATABASE_URL / DIRECT_URL separation ────────────────────────

  it("accepts a valid DATABASE_URL and exposes it", () => {
    const config = loadConfig({
      DATABASE_URL: "postgresql://u:p@localhost:5432/mailpilot_dev",
    });
    expect(config.databaseUrl).toBe(
      "postgresql://u:p@localhost:5432/mailpilot_dev",
    );
  });

  it("accepts a valid DIRECT_URL and exposes it separately (postgres:// alias too)", () => {
    const config = loadConfig({
      DATABASE_URL: "postgresql://u:p@pooler.example.com:6543/db",
      DIRECT_URL: "postgres://u:p@db.example.com:5432/db",
    });
    expect(config.databaseUrl).toContain("pooler.example.com");
    expect(config.directUrl).toBe("postgres://u:p@db.example.com:5432/db");
  });

  it("keeps database URLs optional in development and test", () => {
    expect(loadConfig({}).databaseUrl).toBeUndefined();
    expect(loadConfig({}).directUrl).toBeUndefined();
    expect(loadConfig({ NODE_ENV: "test" }).directUrl).toBeUndefined();
  });

  it("does not require DIRECT_URL for production runtime startup", () => {
    const config = loadConfig({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://u:p@localhost:5432/db",
      JWT_SECRET: "x".repeat(32),
      ALLOWED_ORIGINS: "https://app.example.com",
    });
    expect(config.directUrl).toBeUndefined();
  });

  it("rejects malformed or non-PostgreSQL DATABASE_URL / DIRECT_URL values", () => {
    expect(() => loadConfig({ DATABASE_URL: "not-a-url" })).toThrow(
      /DATABASE_URL/,
    );
    expect(() => loadConfig({ DATABASE_URL: "http://localhost:4000/db" })).toThrow(
      /DATABASE_URL/,
    );
    expect(() => loadConfig({ DIRECT_URL: "not-a-url" })).toThrow(/DIRECT_URL/);
    expect(() =>
      loadConfig({ DIRECT_URL: "mysql://u:p@localhost:3306/db" }),
    ).toThrow(/DIRECT_URL/);
  });

  it("accepts the documented .env.example URL shape (query parameters included)", () => {
    const example =
      "postgresql://mailpilot_user:replace-me@localhost:5432/mailpilot_ai_dev?schema=public";
    const config = loadConfig({ DATABASE_URL: example, DIRECT_URL: example });
    expect(config.databaseUrl).toBe(example);
    expect(config.directUrl).toBe(example);
  });

  it("rejects empty DATABASE_URL / DIRECT_URL values (set-but-empty is not unset)", () => {
    expect(() => loadConfig({ DATABASE_URL: "" })).toThrow(/DATABASE_URL/);
    expect(() => loadConfig({ DIRECT_URL: "" })).toThrow(/DIRECT_URL/);
    expect(() => loadConfig({ DIRECT_URL: "   " })).toThrow(/DIRECT_URL/);
  });

  it("validates a present DIRECT_URL even in production (optional, never unvalidated)", () => {
    expect(() =>
      loadConfig({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://u:p@localhost:5432/db",
        JWT_SECRET: "x".repeat(32),
        ALLOWED_ORIGINS: "https://app.example.com",
        DIRECT_URL: "mysql://u:p@localhost:3306/db",
      }),
    ).toThrow(/DIRECT_URL/);
  });

  it("trims surrounding whitespace from DATABASE_URL / DIRECT_URL in the validated AppConfig value", () => {
    const config = loadConfig({
      DATABASE_URL: "  postgresql://u:p@localhost:5432/db  ",
      DIRECT_URL: "\tpostgresql://u:p@localhost:5432/db\n",
    });
    expect(config.databaseUrl).toBe("postgresql://u:p@localhost:5432/db");
    expect(config.directUrl).toBe("postgresql://u:p@localhost:5432/db");
  });

  // ── M2.1 review correction (F3): host + database must be present ──────

  it("rejects PostgreSQL URLs with a missing host", () => {
    expect(() => loadConfig({ DATABASE_URL: "postgresql://" })).toThrow(
      /DATABASE_URL/,
    );
    expect(() =>
      loadConfig({ DATABASE_URL: "postgresql:///mailpilot_dev" }),
    ).toThrow(/DATABASE_URL/);
    expect(() =>
      loadConfig({ DATABASE_URL: "postgresql:placeholder" }),
    ).toThrow(/DATABASE_URL/);
    expect(() =>
      loadConfig({ DIRECT_URL: "postgresql:///mailpilot_dev" }),
    ).toThrow(/DIRECT_URL/);
  });

  it("rejects PostgreSQL URLs with a missing database path", () => {
    expect(() =>
      loadConfig({ DATABASE_URL: "postgresql://u:p@localhost:5432" }),
    ).toThrow(/DATABASE_URL/);
    expect(() =>
      loadConfig({ DATABASE_URL: "postgresql://u:p@localhost:5432/" }),
    ).toThrow(/DATABASE_URL/);
    expect(() =>
      loadConfig({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://u:p@localhost:5432",
        JWT_SECRET: "x".repeat(32),
        ALLOWED_ORIGINS: "https://app.example.com",
      }),
    ).toThrow(/DATABASE_URL/);
  });

  it("accepts legitimate PostgreSQL URL shapes (no credentials, socket host param, query params)", () => {
    expect(
      loadConfig({ DATABASE_URL: "postgresql://localhost:5432/mailpilot_dev" })
        .databaseUrl,
    ).toBe("postgresql://localhost:5432/mailpilot_dev");
    expect(
      loadConfig({
        DATABASE_URL:
          "postgresql:///mailpilot_dev?host=/var/run/postgresql",
      }).databaseUrl,
    ).toBe("postgresql:///mailpilot_dev?host=/var/run/postgresql");
    expect(
      loadConfig({
        DATABASE_URL:
          "postgresql://u:p@[::1]:5432/mailpilot_dev?schema=public",
      }).databaseUrl,
    ).toContain("[::1]:5432/mailpilot_dev");
  });
});
