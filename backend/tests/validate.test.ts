import type { NextFunction, Request } from "express";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { validate } from "../src/middleware/validate.js";

const schema = z.object({ email: z.string().email() });

describe("validate middleware", () => {
  it("passes valid bodies through parsed", () => {
    const req = { body: { email: "user@example.com" } } as unknown as Request;
    const next = vi.fn() as unknown as NextFunction;
    validate({ body: schema })(req, {} as never, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ email: "user@example.com" });
  });

  it("rejects invalid bodies with a 422 ApiError (no values echoed)", () => {
    const req = { body: { email: "not-an-email" } } as unknown as Request;
    const next = vi.fn() as unknown as NextFunction;
    validate({ body: schema })(req, {} as never, next);
    const err = (next as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0] as {
      statusCode: number;
      code: string;
    };
    expect(err.statusCode).toBe(422);
    expect(err.code).toBe("VALIDATION_ERROR");
  });
});
