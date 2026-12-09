import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodTypeAny } from "zod";
import { validationError } from "../lib/apiError.js";

/**
 * Request-validation infrastructure (M1 foundation; first used by M2 routes).
 * Each provided schema parses (and replaces) the matching part of the
 * request; failures become a 422 VALIDATION_ERROR via next(err) with the
 * issue list (fields/messages only — never echoed secret values).
 *
 * Note: `req.query` is a getter on Express 4's request prototype with no
 * setter, so a plain assignment throws in strict mode (Node ESM) or is
 * silently ignored in sloppy mode. It is therefore shadowed with an own
 * data property via Object.defineProperty.
 */
export interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.params !== undefined) {
        req.params = schemas.params.parse(req.params) as Request["params"];
      }
      if (schemas.query !== undefined) {
        Object.defineProperty(req, "query", {
          value: schemas.query.parse(req.query),
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
      if (schemas.body !== undefined) {
        req.body = schemas.body.parse(req.body) as unknown;
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          validationError({
            issues: err.issues.map((issue) => ({
              path: issue.path.join("."),
              message: issue.message,
            })),
          }),
        );
        return;
      }
      next(err);
    }
  };
}
