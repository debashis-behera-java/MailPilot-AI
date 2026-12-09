import { getApiBaseUrl } from "./config";

/**
 * API client foundation (M1) for the documented backend contract
 * (docs/API_DOCUMENTATION.md): JSON responses use the envelope
 * `{ success, data }` / `{ success: false, error: { code, message, details? } }`.
 *
 * This module owns transport concerns only — base URL, JSON parsing,
 * timeout, and mapping error envelopes to typed `ApiError`s. Business
 * authorization decisions always stay server-side (docs/ARCHITECTURE.md §2).
 * The frontend never holds Gmail tokens; JWT handling arrives with M2 auth.
 */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface SuccessEnvelope<T> {
  success: true;
  data: T;
}

interface ErrorEnvelope {
  success: false;
  error: { code: string; message: string; details?: unknown };
}

type Envelope<T> = SuccessEnvelope<T> | ErrorEnvelope;

const DEFAULT_TIMEOUT_MS = 10_000;

export interface ApiClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

export async function apiRequest<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const baseUrl = (options.baseUrl ?? getApiBaseUrl()).replace(/\/+$/, "");
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(0, "REQUEST_TIMEOUT", "Request timed out");
    }
    throw new ApiError(0, "NETWORK_ERROR", "Network request failed");
  } finally {
    clearTimeout(timer);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      response.status,
      "INVALID_RESPONSE",
      "Server returned an invalid response",
    );
  }

  const envelope = payload as Envelope<T>;
  if (envelope.success === true) {
    return envelope.data;
  }
  if (envelope.success === false && envelope.error !== undefined) {
    throw new ApiError(
      response.status,
      envelope.error.code,
      envelope.error.message,
      envelope.error.details,
    );
  }
  throw new ApiError(
    response.status,
    "INVALID_RESPONSE",
    "Server returned an unexpected response shape",
  );
}

export interface HealthStatus {
  status: string;
}

/** GET /api/v1/health — liveness probe (backend foundation, PR #2). */
export function getHealth(options: ApiClientOptions = {}): Promise<HealthStatus> {
  return apiRequest<HealthStatus>("/health", options);
}
