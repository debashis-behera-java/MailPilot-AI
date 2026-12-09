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
