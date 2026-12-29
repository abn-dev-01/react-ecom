import { Badge, BadgeTone } from "@/components/ui/Badge";
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  TaskPriority,
  TaskStatus,
} from "@/lib/tasks/constants";
import { formatDate, isOverdue } from "@/lib/tasks/dates";
import type { Task } from "@/types/task";

const statusTones: Record<TaskStatus, BadgeTone> = {
  todo: "neutral",
  in_progress: "blue",
  in_review: "violet",
  done: "green",
};

const priorityTones: Record<TaskPriority, BadgeTone> = {
  low: "neutral",
  medium: "blue",
  high: "amber",
  urgent: "red",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge tone={statusTones[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge tone={priorityTones[priority]}>{PRIORITY_LABELS[priority]}</Badge>;
}

interface DueDateProps {
  task: Pick<Task, "dueDate" | "status">;
  /** Passed in, so the server and the browser agree on what "today" is. */
  today: string;
}

export function DueDate({ task, today }: DueDateProps) {
  if (task.dueDate === "") return <span className="text-muted">No due date</span>;

  const overdue = isOverdue(task, today);
  return (
    <span className={overdue ? "font-medium text-danger-text" : ""}>
      <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
      {overdue && " (overdue)"}
    </span>
  );
}
