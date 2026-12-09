import type { NextFunction, Request, Response } from "express";
import { ApiError, internalError } from "../lib/apiError.js";
import { logger } from "../lib/logger.js";

/**
 * Centralized error handling (docs/DEVELOPMENT_GUIDELINES.md §4):
 * - ApiError        → its status/code/message (safe, client-facing)
 * - malformed JSON  → 400 INVALID_JSON
 * - anything else   → 500 INTERNAL_ERROR with a generic message
 * Stack traces, SQL, and provider payloads never reach the client.
 * 5xx details are logged server-side with the correlation id and a safe
 * error name/category only — never the raw exception message, which can
 * carry secrets or PII (docs/SECURITY.md §9).
 */

function correlationId(res: Response): string | undefined {
  const id: unknown = res.locals["requestId"];
  return typeof id === "string" ? id : undefined;
}

export function notFoundHandler(
  _req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new ApiError(404, "NOT_FOUND", "Route not found"));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  let apiError: ApiError;
  let errorName: string | undefined;
  if (err instanceof ApiError) {
    apiError = err;
  } else if (
    err instanceof SyntaxError &&
    "type" in err &&
    (err as { type?: unknown }).type === "entity.parse.failed"
  ) {
    apiError = new ApiError(400, "INVALID_JSON", "Request body is not valid JSON");
  } else {
    apiError = internalError();
    errorName = err instanceof Error ? err.name : "UnknownError";
  }

  if (apiError.statusCode >= 500) {
    logger.error("Request failed with server error", {
      correlationId: correlationId(res),
      code: apiError.code,
      statusCode: apiError.statusCode,
      ...(errorName !== undefined ? { errorName } : {}),
    });
  }

  const errorBody: Record<string, unknown> = {
    code: apiError.code,
    message: apiError.message,
  };
  if (apiError.details !== undefined) {
    errorBody["details"] = apiError.details;
  }

  res.status(apiError.statusCode).json({ success: false, error: errorBody });
}
