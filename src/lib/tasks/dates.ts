import type { Task } from "@/types/task";

/** Today's calendar date in UTC, as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return todayIso(date);
}

// YYYY-MM-DD strings sort chronologically, so plain comparison is enough.
export function isOverdue(task: Pick<Task, "dueDate" | "status">, today: string) {
  return task.dueDate !== "" && task.status !== "done" && task.dueDate < today;
}

/** Formats in UTC so a calendar date never shifts by a day. */
export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}
