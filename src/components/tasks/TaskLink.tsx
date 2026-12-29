import Link from "next/link";
import type { Task } from "@/types/task";

interface TaskLinkProps {
  task: Pick<Task, "id" | "title">;
  className?: string;
  draggable?: boolean;
}

export function TaskLink({ task, className = "", draggable }: TaskLinkProps) {
  return (
    <Link
      href={`/tasks/${task.id}`}
      draggable={draggable}
      className={`font-medium hover:text-brand-text hover:underline ${className}`}
    >
      {task.title}
    </Link>
  );
}
