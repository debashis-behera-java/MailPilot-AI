import { afterEach, describe, expect, it, vi } from "vitest";
import { getApiBaseUrl } from "./config";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getApiBaseUrl", () => {
  it("defaults to the local backend API base URL", () => {
    expect(getApiBaseUrl()).toBe("http://localhost:4000/api/v1");
  });

  it("uses VITE_API_BASE_URL and trims trailing slashes", () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.example.com/api/v1///");
    expect(getApiBaseUrl()).toBe("https://api.example.com/api/v1");
  });

  it("falls back to the default when the env var is blank", () => {
    vi.stubEnv("VITE_API_BASE_URL", "   ");
    expect(getApiBaseUrl()).toBe("http://localhost:4000/api/v1");
  });
});
