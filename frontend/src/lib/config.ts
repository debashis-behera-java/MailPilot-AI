/**
 * Frontend runtime configuration (M1 foundation).
 *
 * Only `VITE_`-prefixed variables are exposed to the browser by Vite, so
 * this module must never read or hold secrets (docs/SECURITY.md). The API
 * base URL comes from the environment with a localhost development default
 * matching the merged backend dev server (`../backend` / docs/API_DOCUMENTATION.md);
 * production values are supplied per deployment environment (M12).
 */

const DEFAULT_API_BASE_URL = "http://localhost:4000/api/v1";

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim();
  const value = raw !== undefined && raw.length > 0 ? raw : DEFAULT_API_BASE_URL;
  return value.replace(/\/+$/, "");
}
