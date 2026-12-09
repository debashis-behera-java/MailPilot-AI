import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { Logger } from "../lib/logger.js";
import { logger as defaultLogger } from "../lib/logger.js";

/**
 * Assigns a correlation id (also returned as `x-request-id`) and logs one
 * structured line per completed request on response finish:
 * method, path (query string stripped — it may carry sensitive values),
 * status code, and duration. Bodies and headers are never logged
 * (docs/SECURITY.md §9).
 */
export function requestLogger(log: Logger = defaultLogger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startedAt = Date.now();
    const requestId = randomUUID();
    res.locals["requestId"] = requestId;
    res.setHeader("x-request-id", requestId);

    res.on("finish", () => {
      const path = req.originalUrl.split("?")[0] ?? req.originalUrl;
      log.info("HTTP request completed", {
        correlationId: requestId,
        method: req.method,
        path,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
      });
    });

    next();
  };
}
