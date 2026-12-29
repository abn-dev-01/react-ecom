import type { Task } from "@/types/task";
import { addDays, isOverdue } from "@/lib/tasks/dates";

export function summarizeTasks(tasks: Task[], today: string) {
  const open = tasks.filter((task) => task.status !== "done");
  const nextWeek = addDays(today, 7);

  return {
    open: open.length,
    inProgress: tasks.filter((task) => task.status === "in_progress").length,
    overdue: open.filter((task) => isOverdue(task, today)).length,
    done: tasks.length - open.length,
    /** Open tasks that are overdue or due within a week, soonest first. */
    needsAttention: open
      .filter((task) => task.dueDate !== "" && task.dueDate <= nextWeek)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
  };
}
