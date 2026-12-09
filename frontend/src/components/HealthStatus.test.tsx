import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ApiError } from "../lib/apiClient";
import { HealthStatus } from "./HealthStatus";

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
});
