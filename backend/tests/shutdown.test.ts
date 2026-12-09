import type { Server } from "node:http";
import { describe, expect, it, vi } from "vitest";
import { gracefulShutdown } from "../src/lib/shutdown.js";

describe("gracefulShutdown", () => {
  it("closes the server, then disconnects the db", async () => {
    const order: string[] = [];
    const server = {
      close(cb: (err?: Error) => void) {
        order.push("close");
        cb(undefined);
      },
    } as unknown as Server;
    const db = {
      $disconnect: vi.fn(async () => {
        order.push("disconnect");
      }),
    };
    await gracefulShutdown(server, db, 1_000);
    expect(order).toEqual(["close", "disconnect"]);
    expect(db.$disconnect).toHaveBeenCalledOnce();
  });

  it("rejects on timeout instead of hanging", async () => {
    const server = {
      close(_cb: (err?: Error) => void) {
        // never calls back — simulates a stuck close
      },
    } as unknown as Server;
    const db = { $disconnect: vi.fn(async () => undefined) };
    await expect(gracefulShutdown(server, db, 20)).rejects.toThrow(/timed out/);
  });
});
