import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "./App";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AppRoutes (M1 foundation shell)", () => {
  it("renders the layout and home page at /", async () => {
    // No backend in unit tests: HealthStatus fetch fails fast to its error state.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("offline");
      }),
    );
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "MailPilot AI" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1 }).textContent,
    ).toContain("Recruiter outreach");
    expect(await screen.findByText(/Backend unavailable/)).toBeInTheDocument();
  });

  it("renders the Not Found page for unknown routes", () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("offline");
      }),
    );
    render(
      <MemoryRouter initialEntries={["/does-not-exist"]}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByText("Page not found")).toBeInTheDocument();
  });
});
