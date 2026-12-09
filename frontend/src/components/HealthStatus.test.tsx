import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiError, type HealthStatus as HealthStatusData } from "../lib/apiClient";
import { HealthStatus } from "./HealthStatus";

/** Fetcher that stays pending until its signal aborts (then AbortError). */
function pendingUntilAbort(
  signals: AbortSignal[],
): (signal: AbortSignal) => Promise<HealthStatusData> {
  return (signal) => {
    signals.push(signal);
    return new Promise<HealthStatusData>((_resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }
      signal.addEventListener(
        "abort",
        () => reject(new DOMException("Aborted", "AbortError")),
        { once: true },
      );
    });
  };
}

describe("HealthStatus", () => {
  it("shows a loading state while the request is pending", () => {
    const never = new Promise<never>(() => undefined);
    render(<HealthStatus fetchHealth={() => never} />);
    expect(screen.getByRole("status").textContent).toContain("Checking backend");
  });

  it("shows OK when the backend health check succeeds", async () => {
    render(<HealthStatus fetchHealth={async () => ({ status: "ok" })} />);
    expect(await screen.findByText(/Backend: OK \(ok\)/)).toBeInTheDocument();
  });

  it("shows an alert with the API error when the backend is unavailable", async () => {
    render(
      <HealthStatus
        fetchHealth={async () => {
          throw new ApiError(0, "NETWORK_ERROR", "Network request failed");
        }}
      />,
    );
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Backend unavailable");
    expect(alert.textContent).toContain("NETWORK_ERROR");
  });

  it("does not leak non-API error details into the alert", async () => {
    render(
      <HealthStatus
        fetchHealth={async () => {
          throw new Error("boom-secret-detail");
        }}
      />,
    );
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Backend unavailable");
    expect(alert.textContent).not.toContain("boom-secret-detail");
  });

  it("aborts the in-flight request on unmount", () => {
    const signals: AbortSignal[] = [];
    const { unmount } = render(<HealthStatus fetchHealth={pendingUntilAbort(signals)} />);
    expect(signals).toHaveLength(1);
    expect(signals[0]?.aborted).toBe(false);
    unmount();
    expect(signals[0]?.aborted).toBe(true);
  });

  it("aborts the first StrictMode request and completes the second", async () => {
    const signals: AbortSignal[] = [];
    let calls = 0;
    const fetchHealth = vi.fn(
      (signal: AbortSignal): Promise<HealthStatusData> => {
        calls += 1;
        if (calls === 1) {
          return pendingUntilAbort(signals)(signal);
        }
        signals.push(signal);
        return Promise.resolve({ status: "ok" });
      },
    );
    render(
      <StrictMode>
        <HealthStatus fetchHealth={fetchHealth} />
      </StrictMode>,
    );
    expect(await screen.findByText(/Backend: OK \(ok\)/)).toBeInTheDocument();
    expect(calls).toBe(2);
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
  });
});
