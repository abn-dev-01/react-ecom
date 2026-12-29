import type { TaskPriority, TaskStatus } from "@/lib/tasks/constants";

export interface TaskAttachment {
  id: string;
  name: string;
  type: string;
  /** Size in bytes. */
  size: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Empty when nobody is assigned. */
  assignee: string;
  /** Calendar date as YYYY-MM-DD, or an empty string when there is none. */
  dueDate: string;
  attachment: TaskAttachment | null;
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}
