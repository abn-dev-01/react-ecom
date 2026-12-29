"use client";

import { useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/tasks/badges";
import { Alert } from "@/components/ui/Alert";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/controls";
import { useDebouncedSearch } from "@/lib/hooks/useDebouncedSearch";
import type { Task } from "@/types/task";

const NO_TASKS: Task[] = [];

// No cache here, unlike the product search: tasks change while the app is open.
const searchOptions = {
  buildUrl: (query: string) => `/api/tasks?q=${encodeURIComponent(query)}`,
  selectItems: (body: unknown) => (body as { tasks: Task[] }).tasks,
};

/** Finds a task from the overview page through the /api/tasks endpoint. */
export function TaskQuickSearch() {
  const [query, setQuery] = useState("");
  const { items, isLoading, error, isSettled } = useDebouncedSearch(
    query,
    NO_TASKS,
    searchOptions
  );

  return (
    <div role="search">
      <FormField label="Find a task">
        {(control) => (
          <Input
            {...control}
            type="search"
            value={query}
            placeholder="Title, description or assignee"
            onChange={(event) => setQuery(event.target.value)}
          />
        )}
      </FormField>

      <p role="status" className="mt-2 min-h-5 text-sm text-muted">
        {isLoading && "Searching…"}
        {isSettled &&
          (items.length === 0
            ? "No tasks match your search."
            : `${items.length} ${items.length === 1 ? "task" : "tasks"} found`)}
      </p>

      {error && <Alert tone="error">{error}</Alert>}

      {isSettled && items.length > 0 && (
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {items.map((task) => (
            <li key={task.id} className="flex justify-between gap-3 px-4 py-3 text-sm">
              <Link
                href={`/tasks/${task.id}`}
                className="font-medium hover:text-brand-text hover:underline"
              >
                {task.title}
              </Link>
              <StatusBadge status={task.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
