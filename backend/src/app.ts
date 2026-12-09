import cors from "cors";
import express, { type Express } from "express";
import type { AppConfig } from "./lib/config.js";
import type { Logger } from "./lib/logger.js";
import { logger as defaultLogger } from "./lib/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { createHealthRouter } from "./routes/health.js";

export interface CreateAppOptions {
  config: AppConfig;
  logger?: Logger;
}

/**
 * Express application factory (no listen() — transport-agnostic so the same
 * app is used by the local server in index.ts and, from M12, adapted as a
 * Vercel Function; docs/ARCHITECTURE.md §3, DECISIONS.md ADR-010).
 *
 * Middleware order: CORS (allowlist only) → correlation-id/request logging →
 * JSON body parsing (1mb cap) → routes → 404 → centralized errors. Logging
 * runs before the body parser so malformed-JSON failures are still
 * correlated and carry an x-request-id header.
 */
export function createApp(options: CreateAppOptions): Express {
  const app = express();
  const log = options.logger ?? defaultLogger;

  app.disable("x-powered-by");
  app.set("env", options.config.nodeEnv);

  app.use(
    cors({
      origin: options.config.allowedOrigins,
      credentials: false,
    }),
  );
  app.use(requestLogger(log));
  app.use(express.json({ limit: "1mb" }));

  app.use("/api/v1/health", createHealthRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
