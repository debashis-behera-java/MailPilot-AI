import { Router } from "express";

/**
 * GET /api/v1/health — liveness probe (docs/API_DOCUMENTATION.md §2).
 * Intentionally dependency-free in M1: it reports process liveness only,
 * never internal details, and does not require a live database.
 */
export function createHealthRouter(): Router {
  const router = Router();
  router.get("/", (_req, res) => {
    res.status(200).json({ success: true, data: { status: "ok" } });
  });
  return router;
}
