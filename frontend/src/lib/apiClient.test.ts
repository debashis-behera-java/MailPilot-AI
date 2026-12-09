import { describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest, getHealth } from "./apiClient";

function mockFetchJson(body: unknown, status = 200): typeof fetch {
  return vi.fn(async () =>
    ({
      status,
      json: async () => body,
    }) as unknown as Response,
  ) as unknown as typeof fetch;
}

describe("apiRequest", () => {
  it("unwraps the success envelope", async () => {
    const data = await apiRequest<{ status: string }>("/health", {
      baseUrl: "http://api.test/api/v1/",
      fetchFn: mockFetchJson({ success: true, data: { status: "ok" } }),
    });
    expect(data).toEqual({ status: "ok" });
  });

  it("maps the error envelope to a typed ApiError", async () => {
    await expect(
      apiRequest("/health", {
        baseUrl: "http://api.test/api/v1",
        fetchFn: mockFetchJson(
          { success: false, error: { code: "NOT_FOUND", message: "Nope" } },
          404,
        ),
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      code: "NOT_FOUND",
      message: "Nope",
    });
  });

  it("maps network failures to NETWORK_ERROR", async () => {
    const failing = vi.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    await expect(
      apiRequest("/health", { baseUrl: "http://api.test", fetchFn: failing }),
    ).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });

  it("maps aborts to REQUEST_TIMEOUT", async () => {
    const aborting = vi.fn(async () => {
      throw new DOMException("Aborted", "AbortError");
    }) as unknown as typeof fetch;
    await expect(
      apiRequest("/health", { baseUrl: "http://api.test", fetchFn: aborting }),
    ).rejects.toMatchObject({ code: "REQUEST_TIMEOUT" });
  });
});

describe("getHealth", () => {
  it("requests <base>/health and returns the data payload", async () => {
    const fetchFn = vi.fn(async () =>
      ({
        status: 200,
        json: async () => ({ success: true, data: { status: "ok" } }),
      }) as unknown as Response,
    ) as unknown as typeof fetch;
    const data = await getHealth({ baseUrl: "http://api.test/api/v1", fetchFn });
    expect(data).toEqual({ status: "ok" });
    const url = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0] as string;
    expect(url).toBe("http://api.test/api/v1/health");
  });

  it("ApiError is an Error subclass", () => {
    expect(new ApiError(500, "X", "msg")).toBeInstanceOf(Error);
  });
});
