import { useEffect, useState } from "react";
import { ApiError, getHealth, type HealthStatus as HealthStatusData } from "../lib/apiClient";

/**
 * Foundational backend-connectivity widget: exercises the API client +
 * loading/error handling infrastructure against `GET /api/v1/health`.
 * The fetcher is injectable for testing; requires a Router ancestor only
 * via the surrounding app shell (this component itself is router-free).
 */

type LoadState =
  | { kind: "loading" }
  | { kind: "ok"; status: string }
  | { kind: "error"; message: string };

export interface HealthStatusProps {
  /**
   * Injectable fetcher for tests. Receives an `AbortSignal` that the effect
   * aborts on cleanup (unmount / StrictMode remount / fetcher change), so
   * stale requests never update state and never keep running.
   */
  fetchHealth?: (signal: AbortSignal) => Promise<HealthStatusData>;
}

const defaultFetchHealth = (signal: AbortSignal): Promise<HealthStatusData> =>
  getHealth({ signal });

export function HealthStatus({ fetchHealth = defaultFetchHealth }: HealthStatusProps) {
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    fetchHealth(controller.signal)
      .then((data) => {
        if (!cancelled) setState({ kind: "ok", status: data.status });
      })
      .catch((err: unknown) => {
        if (cancelled || controller.signal.aborted) return;
        const message =
          err instanceof ApiError
            ? `${err.code}: ${err.message}`
            : "Backend unavailable";
        setState({ kind: "error", message });
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [fetchHealth]);

  return (
    <section
      aria-labelledby="health-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 id="health-heading" className="text-base font-semibold">
        Backend connection
      </h2>
      {state.kind === "loading" && (
        <p role="status" className="mt-2 text-sm text-slate-600">
          Checking backend…
        </p>
      )}
      {state.kind === "ok" && (
        <p role="status" className="mt-2 text-sm text-green-700">
          Backend: OK ({state.status})
        </p>
      )}
      {state.kind === "error" && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          Backend unavailable — {state.message}
        </p>
      )}
    </section>
  );
}
