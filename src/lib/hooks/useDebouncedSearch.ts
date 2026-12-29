"use client";

import { useEffect, useState } from "react";
import { getJson, ApiError } from "@/lib/api-client";

const DEBOUNCE_MS = 300;

interface SearchResult<T> {
  items: T[];
  isLoading: boolean;
  error: string | null;
  /** True once `items` are the answer to the current, non-empty query. */
  isSettled: boolean;
}

interface RequestState<T> {
  /** The URL this state describes, so a superseded request is never shown. */
  url: string | null;
  status: "idle" | "loading" | "success" | "error";
  error: string | null;
  lastItems: T[] | null;
}

interface SearchOptions<T> {
  /** Builds the request URL. It also serves as the cache key. */
  buildUrl: (query: string) => string;
  /** Picks the list out of the response body. Define it outside the component. */
  selectItems: (body: unknown) => T[];
  /** Results already fetched. Omit it for data that changes between searches. */
  cache?: Map<string, T[]>;
}

/**
 * Debounced search with cancellation and an optional cache. An empty query and
 * a cache hit are derived during render instead of being copied into state by
 * the effect: copying re-renders forever when `initialItems` is a new array on
 * each render. See https://react.dev/learn/you-might-not-need-an-effect
 */
export function useDebouncedSearch<T>(
  query: string,
  initialItems: T[],
  { buildUrl, selectItems, cache }: SearchOptions<T>
): SearchResult<T> {
  const [request, setRequest] = useState<RequestState<T>>({
    url: null,
    status: "idle",
    error: null,
    lastItems: null,
  });

  const trimmed = query.trim().toLowerCase();
  const url = trimmed === "" ? null : buildUrl(trimmed);
  const cached = url === null ? undefined : cache?.get(url);
  const shouldFetch = url !== null && cached === undefined;

  useEffect(() => {
    if (!shouldFetch || url === null) return;

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setRequest((prev) => ({ ...prev, url, status: "loading", error: null }));
      try {
        const items = selectItems(await getJson<unknown>(url, controller.signal));
        if (controller.signal.aborted) return;
        cache?.set(url, items);
        setRequest({ url, status: "success", error: null, lastItems: items });
      } catch (err) {
        // A newer keystroke superseded this request and owns the state now.
        if (controller.signal.aborted) return;
        setRequest((prev) => ({
          ...prev,
          url,
          status: "error",
          error: err instanceof ApiError ? err.message : "Search failed. Try again.",
        }));
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [url, shouldFetch, cache, selectItems]);

  const settled = { isLoading: false, error: null };
  if (url === null) return { items: initialItems, ...settled, isSettled: false };
  if (cached) return { items: cached, ...settled, isSettled: true };

  const isCurrent = request.url === url;
  return {
    items: request.lastItems ?? initialItems,
    isLoading: isCurrent && request.status === "loading",
    error: isCurrent ? request.error : null,
    isSettled: isCurrent && request.status === "success",
  };
}
