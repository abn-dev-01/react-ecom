"use client";

import { ReactNode } from "react";
import { useTaskFilters } from "@/components/tasks/useTaskFilters";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input, Select, toOptions } from "@/components/ui/controls";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/lib/tasks/constants";
import {
  DEFAULT_FILTERS,
  TaskFilters as Filters,
  toTaskQuery,
} from "@/lib/tasks/filters";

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

export function TaskFilters({ filters, children }: TaskFiltersProps) {
  const { searchText, setSearchText, apply, isPending } = useTaskFilters(filters);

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
              value={searchText}
              placeholder="Title, description or assignee"
              onChange={(event) => setSearchText(event.target.value)}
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
          <Button
            size="sm"
            variant="ghost"
            onClick={() => apply({ ...DEFAULT_FILTERS, view: filters.view })}
          >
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
