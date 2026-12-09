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

  it("parses query when req.query is getter-backed (Express 4)", () => {
    const proto = {
      get query() {
        return { page: "2" };
      },
    };
    const req = Object.create(proto) as Request;
    const next = vi.fn() as unknown as NextFunction;
    validate({ query: z.object({ page: z.coerce.number().int() }) })(
      req,
      {} as never,
      next,
    );
    expect(next).toHaveBeenCalledWith();
    expect(req.query).toEqual({ page: 2 });
  });

  it("parses params", () => {
    const req = { params: { id: "7" } } as unknown as Request;
    const next = vi.fn() as unknown as NextFunction;
    validate({ params: z.object({ id: z.coerce.number().int() }) })(
      req,
      {} as never,
      next,
    );
    expect(next).toHaveBeenCalledWith();
    expect(req.params).toEqual({ id: 7 });
  });
});
