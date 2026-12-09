import "dotenv/config";
import { createApp } from "./app.js";
import { loadConfig, type AppConfig } from "./lib/config.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { gracefulShutdown } from "./lib/shutdown.js";

/**
 * Local/long-running entry point. Configuration is validated before any
 * listen() (fail-fast); SIGTERM/SIGINT trigger graceful shutdown
 * (close server → disconnect Prisma → exit).
 */

let config: AppConfig;
try {
  config = loadConfig();
} catch (err) {
  logger.error("Configuration error; refusing to start", {
    errorName: err instanceof Error ? err.name : "UnknownError",
  });
  process.exit(1);
}

const app = createApp({ config });
const server = app.listen(config.port, () => {
  logger.info("MailPilot AI backend listening", {
    port: config.port,
    nodeEnv: config.nodeEnv,
  });
});

let shuttingDown = false;
async function onSignal(signal: string): Promise<void> {
  if (shuttingDown) {
    logger.warn("Second shutdown signal received; forcing exit", { signal });
    process.exit(1);
  }
  shuttingDown = true;
  logger.info("Shutdown signal received", { signal });
  try {
    await gracefulShutdown(server, prisma);
    logger.info("Graceful shutdown complete");
    process.exit(0);
  } catch (err) {
    logger.error("Graceful shutdown failed; forcing exit", {
      errorName: err instanceof Error ? err.name : "UnknownError",
    });
    process.exit(1);
  }
}

process.on("SIGTERM", () => void onSignal("SIGTERM"));
process.on("SIGINT", () => void onSignal("SIGINT"));
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", {
    errorName: reason instanceof Error ? reason.name : typeof reason,
  });
});
