import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest, getHealth } from "./apiClient";

function mockFetchJson(body: unknown, status = 200): typeof fetch {
  return vi.fn(async () =>
    ({
      status,
      json: async () => body,
    }) as unknown as Response,
  ) as unknown as typeof fetch;
}

/** Fetch mock that never settles until its signal aborts (then AbortError). */
function hangingFetch(): typeof fetch {
  return vi.fn(
    (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        if (signal?.aborted) {
          reject(new DOMException("Aborted", "AbortError"));
          return;
        }
        signal?.addEventListener(
          "abort",
          () => reject(new DOMException("Aborted", "AbortError")),
          { once: true },
        );
      }),
  ) as unknown as typeof fetch;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("apiRequest", () => {
  it("unwraps the success envelope", async () => {
    const data = await apiRequest<{ status: string }>("/health", {
      baseUrl: "http://api.test/api/v1/",
      fetchFn: mockFetchJson({ success: true, data: { status: "ok" } }),
    });
    expect(data).toEqual({ status: "ok" });
  });

  it("maps the error envelope to a typed ApiError (preserving details)", async () => {
    await expect(
      apiRequest("/health", {
        baseUrl: "http://api.test/api/v1",
        fetchFn: mockFetchJson(
          {
            success: false,
            error: { code: "VALIDATION_ERROR", message: "Bad input", details: { field: "email" } },
          },
          422,
        ),
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
      code: "VALIDATION_ERROR",
      message: "Bad input",
      details: { field: "email" },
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

  it("maps invalid JSON to INVALID_RESPONSE with the HTTP status", async () => {
    const badJson = vi.fn(async () =>
      ({
        status: 503,
        json: async () => {
          throw new SyntaxError("Unexpected token");
        },
      }) as unknown as Response,
    ) as unknown as typeof fetch;
    await expect(
      apiRequest("/health", { baseUrl: "http://api.test", fetchFn: badJson }),
    ).rejects.toMatchObject({ name: "ApiError", status: 503, code: "INVALID_RESPONSE" });
  });

  const malformed: ReadonlyArray<readonly [string, unknown, number]> = [
    ["null payload", null, 200],
    ["array payload", [], 200],
    ["string payload", "ok", 200],
    ["number payload", 42, 200],
    ["missing success field", {}, 200],
    ["non-boolean success", { success: "yes", data: {} }, 200],
    ["success without data property", { success: true }, 200],
    ["success envelope on HTTP 500", { success: true, data: { status: "ok" } }, 500],
    ["success envelope on HTTP 404", { success: true, data: {} }, 404],
    ["failure without error object", { success: false }, 404],
    ["failure with error:null", { success: false, error: null }, 500],
    ["failure with string error", { success: false, error: "nope" }, 500],
    ["failure with non-string code", { success: false, error: { code: 123, message: "x" } }, 422],
    ["failure with non-string message", { success: false, error: { code: "X", message: 456 } }, 500],
    ["failure missing message", { success: false, error: { code: "X" } }, 500],
    ["failure missing code", { success: false, error: { message: "x" } }, 500],
  ];

  it.each(malformed)(
    "rejects malformed envelope as INVALID_RESPONSE: %s",
    async (_name, body, status) => {
      await expect(
        apiRequest("/health", {
          baseUrl: "http://api.test/api/v1",
          fetchFn: mockFetchJson(body, status),
        }),
      ).rejects.toMatchObject({ name: "ApiError", status, code: "INVALID_RESPONSE" });
    },
  );

  it("times out a fetch that never settles (REQUEST_TIMEOUT)", async () => {
    vi.useFakeTimers();
    const promise = apiRequest("/health", {
      baseUrl: "http://api.test/api/v1",
      fetchFn: hangingFetch(),
      timeoutMs: 1_000,
    });
    const assertion = expect(promise).rejects.toMatchObject({ code: "REQUEST_TIMEOUT" });
    await vi.advanceTimersByTimeAsync(1_000);
    await assertion;
  });

  it("times out while the response body is still streaming (C1 regression)", async () => {
    vi.useFakeTimers();
    const stallBody = vi.fn(
      async (_url: string, init?: RequestInit) =>
        ({
          status: 200,
          json: () =>
            new Promise<unknown>((_resolve, reject) => {
              const signal = init?.signal;
              if (signal?.aborted) {
                reject(new DOMException("Aborted", "AbortError"));
                return;
              }
              signal?.addEventListener(
                "abort",
                () => reject(new DOMException("Aborted", "AbortError")),
                { once: true },
              );
            }),
        }) as unknown as Response,
    ) as unknown as typeof fetch;
    const promise = apiRequest("/health", {
      baseUrl: "http://api.test/api/v1",
      fetchFn: stallBody,
      timeoutMs: 1_000,
    });
    const assertion = expect(promise).rejects.toMatchObject({ code: "REQUEST_TIMEOUT" });
    await vi.advanceTimersByTimeAsync(1_000);
    await assertion;
  });

  it("distinguishes caller abort from timeout (REQUEST_ABORTED)", async () => {
    const controller = new AbortController();
    const promise = apiRequest("/health", {
      baseUrl: "http://api.test/api/v1",
      fetchFn: hangingFetch(),
      timeoutMs: 60_000,
      signal: controller.signal,
    });
    const assertion = expect(promise).rejects.toMatchObject({ code: "REQUEST_ABORTED" });
    controller.abort();
    await assertion;
  });

  it("rejects a pre-aborted caller signal without calling fetch", async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchFn = hangingFetch();
    await expect(
      apiRequest("/health", {
        baseUrl: "http://api.test/api/v1",
        fetchFn,
        signal: controller.signal,
      }),
    ).rejects.toMatchObject({ code: "REQUEST_ABORTED" });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("removes the caller abort listener when the request settles", async () => {
    const controller = new AbortController();
    const removeSpy = vi.spyOn(controller.signal, "removeEventListener");
    await apiRequest("/health", {
      baseUrl: "http://api.test/api/v1",
      fetchFn: mockFetchJson({ success: true, data: { status: "ok" } }),
      signal: controller.signal,
    });
    expect(removeSpy).toHaveBeenCalledWith("abort", expect.any(Function));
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

  const badHealth: ReadonlyArray<readonly [string, unknown]> = [
    ["data is null", null],
    ["data is a string", "ok"],
    ["data is an array", []],
    ["status missing", {}],
    ["status degraded", { status: "degraded" }],
    ["status non-string", { status: 123 }],
    ["status null", { status: null }],
  ];

  it.each(badHealth)(
    "rejects malformed health data as INVALID_RESPONSE: %s",
    async (_name, data) => {
      await expect(
        getHealth({
          baseUrl: "http://api.test/api/v1",
          fetchFn: mockFetchJson({ success: true, data }, 200),
        }),
      ).rejects.toMatchObject({ name: "ApiError", code: "INVALID_RESPONSE" });
    },
  );

  it("ApiError is an Error subclass", () => {
    expect(new ApiError(500, "X", "msg")).toBeInstanceOf(Error);
  });
});
