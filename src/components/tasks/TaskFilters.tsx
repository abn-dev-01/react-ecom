"use client";

import { ReactNode, useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input, Select, toOptions } from "@/components/ui/controls";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/lib/tasks/constants";
import {
  DEFAULT_FILTERS,
  TaskFilters as Filters,
  toTaskQuery,
} from "@/lib/tasks/filters";

const SEARCH_DEBOUNCE_MS = 300;

const statusOptions = toOptions({ all: "All statuses", ...STATUS_LABELS });
const priorityOptions = toOptions({ all: "All priorities", ...PRIORITY_LABELS });
const sortOptions = toOptions({
  updated: "Last updated",
  due: "Due date",
  priority: "Priority",
});

interface TaskFiltersProps {
  filters: Filters;
  /** The server-rendered results. Dimmed while the next ones load. */
  children: ReactNode;
}

/**
 * The URL owns the filters, so a filtered view can be shared, bookmarked and
 * restored with the back button. Only the search text being typed is local.
 */
export function TaskFilters({ filters, children }: TaskFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [draft, setDraft] = useState(filters.q);
  const [appliedQuery, setAppliedQuery] = useState(filters.q);

  // The URL changed from outside, for example with the back button.
  if (filters.q !== appliedQuery) {
    setAppliedQuery(filters.q);
    if (draft.trim() === appliedQuery) setDraft(filters.q);
  }

  function apply(changes: Partial<Filters>) {
    const next = { ...filters, q: draft.trim(), ...changes };
    startTransition(() => {
      router.replace(`${pathname}${toTaskQuery(next)}`, { scroll: false });
    });
  }

  useEffect(() => {
    const q = draft.trim();
    if (q === filters.q) return;
    const timeoutId = setTimeout(() => {
      startTransition(() => {
        router.replace(`${pathname}${toTaskQuery({ ...filters, q })}`, {
          scroll: false,
        });
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeoutId);
  }, [draft, filters, pathname, router]);

  function clear() {
    setDraft("");
    apply({ ...DEFAULT_FILTERS, view: filters.view });
  }

  const hasFilters =
    toTaskQuery({ ...filters, view: "table", sort: "updated" }) !== "";

  return (
    <>
      <div role="search" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <FormField label="Search">
          {(control) => (
            <Input
              {...control}
              type="search"
              value={draft}
              placeholder="Title, description or assignee"
              onChange={(event) => setDraft(event.target.value)}
            />
          )}
        </FormField>
        <FormField label="Status">
          {(control) => (
            <Select
              {...control}
              value={filters.status}
              options={statusOptions}
              onChange={(event) =>
                apply({ status: event.target.value as Filters["status"] })
              }
            />
          )}
        </FormField>
        <FormField label="Priority">
          {(control) => (
            <Select
              {...control}
              value={filters.priority}
              options={priorityOptions}
              onChange={(event) =>
                apply({ priority: event.target.value as Filters["priority"] })
              }
            />
          )}
        </FormField>
        <FormField label="Sort by">
          {(control) => (
            <Select
              {...control}
              value={filters.sort}
              options={sortOptions}
              onChange={(event) =>
                apply({ sort: event.target.value as Filters["sort"] })
              }
            />
          )}
        </FormField>
      </div>

      <div className="my-4 flex min-h-8 items-center gap-2">
        {(["table", "board"] as const).map((view) => (
          <Button
            key={view}
            size="sm"
            variant={filters.view === view ? "secondary" : "ghost"}
            aria-pressed={filters.view === view}
            onClick={() => apply({ view })}
          >
            {view === "table" ? "Table" : "Board"}
          </Button>
        ))}
        {hasFilters && (
          <Button size="sm" variant="ghost" onClick={clear}>
            Clear filters
          </Button>
        )}
        <span role="status" className="ml-auto text-sm text-muted">
          {isPending && "Updating…"}
        </span>
      </div>

      <div
        aria-busy={isPending}
        className={`transition-opacity ${isPending ? "opacity-60" : ""}`}
      >
        {children}
      </div>
    </>
  );
}
