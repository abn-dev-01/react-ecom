"use client";

import { startTransition, useOptimistic } from "react";
import { moveTask } from "@/app/(dashboard)/tasks/actions";
import { useToast } from "@/components/providers/ToastProvider";
import { STATUS_LABELS, TaskStatus } from "@/lib/tasks/constants";
import type { Task } from "@/types/task";

/**
 * Moves a task at once and lets the server confirm it. When the action fails,
 * useOptimistic falls back to `tasks`, so the card returns by itself.
 */
export function useMoveTask(tasks: Task[]) {
  const showToast = useToast();
  const [optimisticTasks, applyMove] = useOptimistic(
    tasks,
    (current, move: Pick<Task, "id" | "status">) =>
      current.map((task) =>
        task.id === move.id ? { ...task, status: move.status } : task
      )
  );

  function move(task: Task, status: TaskStatus, canUndo = true) {
    if (task.status === status) return;

    startTransition(async () => {
      applyMove({ id: task.id, status });
      try {
        const result = await moveTask(task.id, status);
        if (!result.ok) {
          showToast({ message: result.message, tone: "error" });
          return;
        }
        showToast({
          message: `Moved "${task.title}" to ${STATUS_LABELS[status]}.`,
          action: canUndo
            ? {
                label: "Undo",
                onClick: () => move({ ...task, status }, task.status, false),
              }
            : undefined,
        });
      } catch {
        showToast({
          message: `Couldn't move "${task.title}". Try again.`,
          tone: "error",
        });
      }
    });
  }

  return { tasks: optimisticTasks, move };
}
