"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { ZodType } from "zod";

function createPersistentStore<T>(key: string, schema: ZodType<T>, initial: T) {
  const listeners = new Set<() => void>();
  let current: T | undefined;

  // localStorage is user-editable and outlives deployments, so its content is
  // validated like any other untrusted input.
  function read(): T {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initial;
      const parsed = schema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : initial;
    } catch {
      return initial;
    }
  }

  const getSnapshot = () => (current ??= read());
  const notify = () => listeners.forEach((listener) => listener());

  function handleStorage(event: StorageEvent) {
    // `key` is null when another tab calls localStorage.clear().
    if (event.key !== key && event.key !== null) return;
    current = read();
    notify();
  }

  return {
    getSnapshot,
    subscribe(listener: () => void) {
      if (listeners.size === 0) window.addEventListener("storage", handleStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("storage", handleStorage);
        }
      };
    },
    update(updater: (prev: T) => T) {
      current = updater(getSnapshot());
      try {
        window.localStorage.setItem(key, JSON.stringify(current));
      } catch {
        // Storage is full or blocked: the state still works for this visit.
      }
      notify();
    },
  };
}

/**
 * State kept in localStorage. useSyncExternalStore renders `initial` on the
 * server and during hydration, then switches to the stored value, so there is
 * no hydration mismatch. `initial` must be a stable reference.
 */
export function usePersistentState<T>(
  key: string,
  schema: ZodType<T>,
  initial: T
) {
  const [store] = useState(() => createPersistentStore(key, schema, initial));
  const value = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => initial
  );
  const update = useCallback(
    (updater: (prev: T) => T) => store.update(updater),
    [store]
  );
  return [value, update] as const;
}
