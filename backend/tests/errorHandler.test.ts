import type { Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../src/lib/apiError.js";
import { errorHandler } from "../src/middleware/errorHandler.js";

function mockRes() {
  const res = {
    headersSent: false,
    locals: {} as Record<string, unknown>,
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe("errorHandler", () => {
  it("maps ApiError to its envelope + status", () => {
    const res = mockRes();
    errorHandler(
      new ApiError(422, "VALIDATION_ERROR", "Bad input", { field: "email" }),
      {} as never,
      res as unknown as Response,
      vi.fn(),
    );
    expect(res.statusCode).toBe(422);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Bad input",
        details: { field: "email" },
      },
    });
  });

  it("maps unknown errors to a generic 500 without leaking internals", () => {
    const res = mockRes();
    errorHandler(
      new Error("sensitive internal detail with stack"),
      {} as never,
      res as unknown as Response,
      vi.fn(),
    );
    expect(res.statusCode).toBe(500);
    const body = JSON.stringify(res.body);
    expect(body).toContain("INTERNAL_ERROR");
    expect(body).not.toContain("sensitive internal detail");
    expect(body).not.toContain("stack");
  });
});
