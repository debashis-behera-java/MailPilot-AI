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

  it("never logs raw exception messages (secret-leak regression)", () => {
    const output: string[] = [];
    const spy = vi
      .spyOn(console, "error")
      .mockImplementation((...args: unknown[]) => {
        output.push(args.map((arg) => String(arg)).join(" "));
      });
    try {
      const res = mockRes();
      errorHandler(
        new Error("connect failed postgresql://user:sup3rsecret@db:5432/app"),
        {} as never,
        res as unknown as Response,
        vi.fn(),
      );
      const logged = output.join("\n");
      expect(logged).not.toContain("sup3rsecret");
      expect(logged).not.toContain("postgresql://");
      expect(logged).toContain("Error");
    } finally {
      spy.mockRestore();
    }
  });

  it("maps malformed JSON body-parser errors to 400 INVALID_JSON", () => {
    const res = mockRes();
    const err = new SyntaxError("Unexpected token") as SyntaxError & {
      type?: string;
    };
    err.type = "entity.parse.failed";
    errorHandler(err, {} as never, res as unknown as Response, vi.fn());
    expect(res.statusCode).toBe(400);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "Request body is not valid JSON",
      },
    });
  });
});
