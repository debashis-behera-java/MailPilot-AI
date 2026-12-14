import { describe, expect, it } from "vitest";
import { createLogger, redact } from "../src/lib/logger.js";

describe("redact", () => {
  it("redacts secret-bearing keys recursively", () => {
    const input = {
      message: "ok",
      password: "hunter2",
      nested: { accessToken: "abc", keep: 1 },
      list: [{ refresh_token: "xyz" }, { fine: true }],
    };
    const out = redact(input) as typeof input;
    expect(out.password).toBe("[REDACTED]");
    expect(out.nested.accessToken).toBe("[REDACTED]");
    expect(out.nested.keep).toBe(1);
    expect(out.list[0]?.refresh_token).toBe("[REDACTED]");
    expect(out.list[1]?.fine).toBe(true);
  });

  it("redacts normalized key variants (camelCase / hyphenated)", () => {
    const out = redact({
      databaseUrl: "postgresql://user:pass@localhost/db",
      "x-api-key": "key-123",
      nested: { apiKey: "abc" },
    }) as Record<string, unknown>;
    expect(out["databaseUrl"]).toBe("[REDACTED]");
    expect(out["x-api-key"]).toBe("[REDACTED]");
    expect((out["nested"] as Record<string, unknown>)["apiKey"]).toBe(
      "[REDACTED]",
    );
  });

  it("redacts databaseUrl and directUrl connection strings, including nested values", () => {
    const fakeDbSecret = "fake-db-password-for-test";
    const fakeDirectSecret = "fake-direct-password-for-test";
    const out = redact({
      databaseUrl: `postgresql://user:${fakeDbSecret}@localhost:5432/db`,
      directUrl: `postgresql://user:${fakeDirectSecret}@localhost:5432/db`,
      DIRECT_URL: `postgresql://user:${fakeDirectSecret}@localhost:5432/db`,
      nested: {
        connection: {
          directUrl: `postgresql://user:${fakeDirectSecret}@localhost:5432/db`,
        },
      },
      list: [
        {
          databaseUrl: `postgresql://user:${fakeDbSecret}@localhost:5432/db`,
        },
      ],
    }) as Record<string, unknown>;
    expect(out["databaseUrl"]).toBe("[REDACTED]");
    expect(out["directUrl"]).toBe("[REDACTED]");
    expect(out["DIRECT_URL"]).toBe("[REDACTED]");
    expect(
      (out["nested"] as Record<string, Record<string, unknown>>)["connection"]?.[
        "directUrl"
      ],
    ).toBe("[REDACTED]");
    expect(
      (out["list"] as Record<string, unknown>[])[0]?.["databaseUrl"],
    ).toBe("[REDACTED]");
    const serialized = JSON.stringify(out);
    expect(serialized).not.toContain(fakeDbSecret);
    expect(serialized).not.toContain(fakeDirectSecret);
  });

  it("handles circular references safely", () => {
    const input: Record<string, unknown> = { name: "root" };
    input["self"] = input;
    const out = redact(input) as Record<string, unknown>;
    expect(out["name"]).toBe("root");
    expect(out["self"]).toBe("[Circular]");
  });
});

describe("createLogger", () => {
  it("emits one JSON line per entry with timestamp/level/message and redaction", () => {
    const lines: string[] = [];
    const log = createLogger((line) => lines.push(line));
    log.info("HTTP request completed", {
      correlationId: "abc",
      authorization: "Bearer secret-value",
      statusCode: 200,
    });
    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
    expect(parsed["level"]).toBe("info");
    expect(parsed["message"]).toBe("HTTP request completed");
    expect(typeof parsed["timestamp"]).toBe("string");
    expect(parsed["correlationId"]).toBe("abc");
    expect(parsed["authorization"]).toBe("[REDACTED]");
    expect(lines[0]).not.toContain("secret-value");
  });

  it("never emits databaseUrl or directUrl secret values in log output", () => {
    const lines: string[] = [];
    const log = createLogger((line) => lines.push(line));
    log.info("config snapshot", {
      databaseUrl: "postgresql://user:fake-db-password-for-test@host/db",
      config: {
        directUrl: "postgresql://user:fake-direct-password-for-test@host/db",
      },
    });
    expect(lines[0]).not.toContain("fake-db-password-for-test");
    expect(lines[0]).not.toContain("fake-direct-password-for-test");
    const parsed = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
    expect(parsed["databaseUrl"]).toBe("[REDACTED]");
    expect(
      (parsed["config"] as Record<string, unknown>)["directUrl"],
    ).toBe("[REDACTED]");
  });

  it("does not let metadata overwrite reserved entry fields", () => {
    const lines: string[] = [];
    const log = createLogger((line) => lines.push(line));
    log.info("real message", {
      message: "spoofed",
      level: "debug",
      timestamp: "spoofed",
      keep: 1,
    });
    const parsed = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
    expect(parsed["message"]).toBe("real message");
    expect(parsed["level"]).toBe("info");
    expect(parsed["timestamp"]).not.toBe("spoofed");
    expect(parsed["keep"]).toBe(1);
  });
});
