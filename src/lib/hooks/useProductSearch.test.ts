import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { useProductSearch } from "@/lib/hooks/useProductSearch";
import { buildProduct, jsonResponse } from "@/test/fixtures";

const initialProduct = buildProduct();

afterEach(() => {
  vi.restoreAllMocks();
});

// Note: these tests use real timers and really wait out the ~300ms
// debounce rather than mocking it away with vi.useFakeTimers(). That
// makes this the slowest file in the suite, but sidesteps the fiddly
// interaction between fake timers and pending Promises from a mocked
// fetch — worth knowing as a deliberate trade-off, not an oversight.

describe("useProductSearch", () => {
  it("shows the initial products immediately for an empty query, without calling the API", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useProductSearch("", [initialProduct]));

    expect(result.current.products).toEqual([initialProduct]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a loading state only once the debounced fetch actually starts", async () => {
    let resolveFetch!: (value: unknown) => void;
    const pending = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    const fetchMock = vi.fn().mockReturnValue(pending);
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ query }) => useProductSearch(query, [initialProduct]),
      { initialProps: { query: "" } }
    );

    rerender({ query: "loadingtest" });

    // Still inside the debounce window: no request yet, and critically,
    // no loading flicker while just waiting out the timer.
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);

    // Wait for the rendered state, not for the fetch call: React renders the
    // loading state shortly after the request starts.
    await waitFor(() => expect(result.current.isLoading).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch({
      ok: true,
      json: async () => ({
        products: [{ ...initialProduct, name: "Loading Result" }],
      }),
    });

    await waitFor(() => {
      expect(result.current.products[0].name).toBe("Loading Result");
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("shows an error message when the request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: "Simulated server error for testing." }),
      } as Response)
    );

    const { result, rerender } = renderHook(
      ({ query }) => useProductSearch(query, [initialProduct]),
      { initialProps: { query: "" } }
    );

    // "error" is the same magic query the real /api/products route
    // treats as a forced 500 — mocked here rather than hitting the real
    // route, but exercising the same documented behavior.
    rerender({ query: "error" });

    await waitFor(() => {
      expect(result.current.error).toBe("Simulated server error for testing.");
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("caches results so repeating an exact search doesn't refetch", async () => {
    const cachedProducts = [{ ...initialProduct, name: "Cached Tote" }];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ products: cachedProducts }),
    } as Response);
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ query }) => useProductSearch(query, [initialProduct]),
      { initialProps: { query: "" } }
    );

    rerender({ query: "uniquecachekey" });
    await waitFor(() => {
      expect(result.current.products).toEqual(cachedProducts);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Clear the search box, then search the exact same term again.
    rerender({ query: "" });
    rerender({ query: "uniquecachekey" });

    await waitFor(() => {
      expect(result.current.products).toEqual(cachedProducts);
    });
    // Still one network call total — the second search was served from
    // the in-memory cache, not a new request.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("ignores a slow response that arrives after a newer one", async () => {
    // Each request stays open until the test answers it, in reverse order.
    const respond: Record<string, (name: string) => void> = {};
    const fetchMock = vi.fn(
      (url: string) =>
        new Promise<Response>((resolve) => {
          respond[url] = (name) =>
            resolve(jsonResponse({ products: [{ ...initialProduct, name }] }));
        })
    );
    vi.stubGlobal("fetch", fetchMock);
    const { result, rerender } = renderHook(
      ({ query }) => useProductSearch(query, [initialProduct]),
      { initialProps: { query: "slow" } }
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    rerender({ query: "fast" });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    await act(async () => respond["/api/products?q=fast"]("Newer result"));
    expect(result.current.products[0].name).toBe("Newer result");
    await act(async () => respond["/api/products?q=slow"]("Stale result"));
    expect(result.current.products[0].name).toBe("Newer result");
    expect(result.current.isLoading).toBe(false);
  });

  it("sends one request for several quick keystrokes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ products: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const { rerender } = renderHook(
      ({ query }) => useProductSearch(query, [initialProduct]),
      { initialProps: { query: "k" } }
    );
    rerender({ query: "ke" });
    rerender({ query: "key" });

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(["/api/products?q=key"]);
  });

  it("reports a network failure in plain words", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const { result } = renderHook(() => useProductSearch("offline", [initialProduct]));
    await waitFor(() => expect(result.current.error).toBe("Search failed. Try again."));
    expect(result.current.isLoading).toBe(false);
  });
});
