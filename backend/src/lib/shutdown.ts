import type { Server } from "node:http";

/** Anything with a Prisma-shaped disconnect (the real client, or a test fake). */
export interface Disconnectable {
  $disconnect(): Promise<void>;
}

/**
 * Graceful shutdown core: stop accepting connections (`server.close`),
 * then disconnect the database client. Rejects if either step does not
 * complete within `timeoutMs` so the caller can force-exit instead of
 * hanging forever (docs/ARCHITECTURE.md serverless notes still apply in
 * deployment; locally this gives clean restarts/deploys).
 */
export function gracefulShutdown(
  server: Server,
  db: Disconnectable,
  timeoutMs = 10_000,
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Graceful shutdown timed out after ${timeoutMs}ms`));
    }, timeoutMs);
    timer.unref();

    server.close((err) => {
      if (err !== undefined && err !== null) {
        clearTimeout(timer);
        reject(err instanceof Error ? err : new Error(String(err)));
        return;
      }
      db.$disconnect().then(
        () => {
          clearTimeout(timer);
          resolve();
        },
        (disconnectError: unknown) => {
          clearTimeout(timer);
          reject(
            disconnectError instanceof Error
              ? disconnectError
              : new Error(String(disconnectError)),
          );
        },
      );
    });
  });
}
