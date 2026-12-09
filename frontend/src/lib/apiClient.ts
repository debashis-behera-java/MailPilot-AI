import { getApiBaseUrl } from "./config";

/**
 * API client foundation (M1) for the documented backend contract
 * (docs/API_DOCUMENTATION.md; merged backend in `../backend`): JSON responses
 * use the envelope `{ success, data }` /
 * `{ success: false, error: { code, message, details? } }`.
 *
 * This module owns transport concerns only — base URL, JSON parsing, a
 * whole-request timeout (including response-body parsing), optional caller
 * cancellation, runtime envelope validation, and mapping failures to typed
 * `ApiError`s. Business authorization decisions always stay server-side
 * (docs/ARCHITECTURE.md §2). The frontend never holds Gmail tokens;
 * JWT handling arrives with M2 auth.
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

const DEFAULT_TIMEOUT_MS = 10_000;

export interface ApiClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
  /**
   * Caller-provided cancellation signal, composed with the internal timeout.
   * Aborting it rejects with code `REQUEST_ABORTED` (never misreported as a
   * timeout); the internal deadline rejects with `REQUEST_TIMEOUT`.
   */
  signal?: AbortSignal;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

function invalidResponse(status: number): ApiError {
  return new ApiError(status, "INVALID_RESPONSE", "Server returned an invalid response");
}

export async function apiRequest<T>(
  path: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const baseUrl = (options.baseUrl ?? getApiBaseUrl()).replace(/\/+$/, "");
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const fetchFn = options.fetchFn ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const callerSignal = options.signal;

  if (callerSignal?.aborted) {
    throw new ApiError(0, "REQUEST_ABORTED", "Request aborted");
  }

  const controller = new AbortController();
  let timedOut = false;
  let callerAborted = false;
  const classifyAbort = (): ApiError =>
    timedOut
      ? new ApiError(0, "REQUEST_TIMEOUT", "Request timed out")
      : new ApiError(0, "REQUEST_ABORTED", "Request aborted");
  const onCallerAbort = (): void => {
    callerAborted = true;
    controller.abort();
  };
  callerSignal?.addEventListener("abort", onCallerAbort, { once: true });
  // The timer stays armed for the COMPLETE request lifecycle — fetch and
  // response-body parsing — and is only cleared in the finally below.
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetchFn(url, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
    } catch (err) {
      if (isAbortError(err) || timedOut || callerAborted) {
        throw classifyAbort();
      }
      throw new ApiError(0, "NETWORK_ERROR", "Network request failed");
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch (err) {
      if (isAbortError(err) || timedOut || callerAborted) {
        throw classifyAbort();
      }
      throw invalidResponse(response.status);
    }

    // Runtime validation: parsed JSON is unknown until proven otherwise.
    if (!isRecord(payload)) {
      throw invalidResponse(response.status);
    }
    const success = payload["success"];
    if (success !== true && success !== false) {
      throw invalidResponse(response.status);
    }

    if (success === true) {
      // A success envelope on a non-2xx response is never a success.
      if (response.status < 200 || response.status >= 300) {
        throw invalidResponse(response.status);
      }
      if (!("data" in payload)) {
        throw invalidResponse(response.status);
      }
      return payload["data"] as T;
    }

    const error = payload["error"];
    if (!isRecord(error)) {
      throw invalidResponse(response.status);
    }
    const code = error["code"];
    const message = error["message"];
    if (typeof code !== "string" || typeof message !== "string") {
      throw invalidResponse(response.status);
    }
    throw new ApiError(response.status, code, message, error["details"]);
  } finally {
    clearTimeout(timer);
    callerSignal?.removeEventListener("abort", onCallerAbort);
  }
}

export interface HealthStatus {
  status: "ok";
}

/**
 * GET /api/v1/health — liveness probe (merged backend foundation in
 * `../backend`). Validates beyond the envelope: the payload must be an
 * object whose `status` is exactly `"ok"`.
 */
export async function getHealth(
  options: ApiClientOptions = {},
): Promise<HealthStatus> {
  const data: unknown = await apiRequest<unknown>("/health", options);
  if (!isRecord(data) || data["status"] !== "ok") {
    throw new ApiError(200, "INVALID_RESPONSE", "Server returned an invalid response");
  }
  return { status: "ok" };
}
