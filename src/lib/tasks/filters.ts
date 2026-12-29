import { z } from "zod";
import type { Task } from "@/types/task";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/tasks/constants";

// URL parameters can be edited by hand, so an unknown value falls back to the
// default instead of breaking the page. Repeated parameters arrive as arrays
// and fall back too.
const filtersSchema = z.object({
  q: z.string().trim().catch(""),
  status: z.enum(TASK_STATUSES).or(z.literal("all")).catch("all"),
  priority: z.enum(TASK_PRIORITIES).or(z.literal("all")).catch("all"),
  sort: z.enum(["updated", "due", "priority"]).catch("updated"),
  view: z.enum(["table", "board"]).catch("table"),
});

export type TaskFilters = z.infer<typeof filtersSchema>;

export const DEFAULT_FILTERS: TaskFilters = {
  q: "",
  status: "all",
  priority: "all",
  sort: "updated",
  view: "table",
};

export function parseTaskFilters(
  params: Record<string, string | string[] | undefined>
): TaskFilters {
  return filtersSchema.parse(params);
}

/** Builds a query string that leaves the defaults out. */
export function toTaskQuery(filters: TaskFilters): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_FILTERS) as (keyof TaskFilters)[]) {
    if (filters[key] !== DEFAULT_FILTERS[key]) params.set(key, filters[key]);
  }
  const query = params.toString();
  return query === "" ? "" : `?${query}`;
}

const comparators: Record<TaskFilters["sort"], (a: Task, b: Task) => number> = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  // Tasks without a due date go last.
  due: (a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"),
  priority: (a, b) =>
    TASK_PRIORITIES.indexOf(b.priority) - TASK_PRIORITIES.indexOf(a.priority),
};

export function filterTasks(tasks: Task[], filters: Partial<TaskFilters>): Task[] {
  const { q, status, priority, sort } = { ...DEFAULT_FILTERS, ...filters };
  const needle = q.toLowerCase();

  return tasks
    .filter(
      (task) =>
        (status === "all" || task.status === status) &&
        (priority === "all" || task.priority === priority) &&
        [task.title, task.description, task.assignee].some((text) =>
          text.toLowerCase().includes(needle)
        )
    )
    .sort(comparators[sort]);
}
