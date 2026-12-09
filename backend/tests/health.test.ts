import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/lib/config.js";

const app = createApp({
  config: loadConfig({
    NODE_ENV: "test",
    ALLOWED_ORIGINS: "http://localhost:5173",
  }),
});

describe("GET /api/v1/health (M1 smoke)", () => {
  it("returns 200 with the standard success envelope", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true, data: { status: "ok" } });
  });

  it("sets a correlation id response header", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.headers["x-request-id"]).toBeTypeOf("string");
    expect(res.headers["x-request-id"].length).toBeGreaterThan(0);
  });

  it("returns the error envelope (404 NOT_FOUND) for unknown routes", async () => {
    const res = await request(app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });
});
