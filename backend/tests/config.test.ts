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
});
