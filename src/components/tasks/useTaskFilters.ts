"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { TaskFilters, toTaskQuery } from "@/lib/tasks/filters";

const SEARCH_DEBOUNCE_MS = 300;

/**
 * The URL owns the filters, so a filtered view can be shared, bookmarked and
 * restored with the back button. Only the search text being typed is local.
 */
export function useTaskFilters(filters: TaskFilters) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [searchText, setSearchText] = useState(filters.q);
  const [appliedQuery, setAppliedQuery] = useState(filters.q);

  // The URL changed from outside, for example with the back button.
  if (filters.q !== appliedQuery) {
    setAppliedQuery(filters.q);
    if (searchText.trim() === appliedQuery) setSearchText(filters.q);
  }

  const navigate = useCallback(
    (next: TaskFilters) => {
      startTransition(() => {
        router.replace(`${pathname}${toTaskQuery(next)}`, { scroll: false });
      });
    },
    [router, pathname]
  );

  useEffect(() => {
    const q = searchText.trim();
    if (q === filters.q) return;
    const timeoutId = setTimeout(() => navigate({ ...filters, q }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeoutId);
  }, [searchText, filters, navigate]);

  /** Applies a change at once, together with any text still being debounced. */
  function apply(changes: Partial<TaskFilters>) {
    if (changes.q !== undefined) setSearchText(changes.q);
    navigate({ ...filters, q: searchText.trim(), ...changes });
  }

  return { searchText, setSearchText, apply, isPending };
}
