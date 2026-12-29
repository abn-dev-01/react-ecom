"use client";

import { DragEvent, useState } from "react";
import Link from "next/link";
import { useMoveTask } from "@/components/tasks/useMoveTask";
import { DueDate, PriorityBadge } from "@/components/tasks/badges";
import { Card } from "@/components/ui/Card";
import { Select, toOptions } from "@/components/ui/controls";
import { STATUS_LABELS, TASK_STATUSES, TaskStatus } from "@/lib/tasks/constants";
import type { Task } from "@/types/task";

const statusOptions = toOptions(STATUS_LABELS);

interface TaskBoardProps {
  tasks: Task[];
  today: string;
}

export function TaskBoard({ tasks: serverTasks, today }: TaskBoardProps) {
  const { tasks, move } = useMoveTask(serverTasks);
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null);

  function handleDrop(event: DragEvent, status: TaskStatus) {
    event.preventDefault();
    setDropTarget(null);
    const id = event.dataTransfer.getData("text/plain");
    const task = tasks.find((candidate) => candidate.id === id);
    if (task) move(task, status);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            aria-label={STATUS_LABELS[status]}
            onDragOver={(event) => {
              event.preventDefault(); // marks the column as a drop target
              setDropTarget(status);
            }}
            onDragLeave={(event) => {
              // Moving over a child also fires dragleave on the column.
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setDropTarget(null);
              }
            }}
            onDrop={(event) => handleDrop(event, status)}
            className={`rounded-lg border bg-surface-muted p-3 transition-colors ${
              dropTarget === status ? "border-brand-text" : "border-transparent"
            }`}
          >
            <h2 className="mb-3 flex justify-between text-sm font-semibold">
              {STATUS_LABELS[status]}
              <span className="font-normal text-muted">{columnTasks.length}</span>
            </h2>
            {columnTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">No tasks</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {columnTasks.map((task) => (
                  <li key={task.id}>
                    <TaskCard task={task} today={today} onMove={move} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

interface TaskCardProps {
  task: Task;
  today: string;
  onMove: (task: Task, status: TaskStatus) => void;
}

function TaskCard({ task, today, onMove }: TaskCardProps) {
  return (
    <Card
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className="cursor-grab active:cursor-grabbing"
    >
      <Card.Body className="gap-2">
        <Link
          href={`/tasks/${task.id}`}
          draggable={false} // drags the card, not the link's URL
          className="font-medium hover:text-brand-text hover:underline"
        >
          {task.title}
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <PriorityBadge priority={task.priority} />
          <DueDate task={task} today={today} />
        </div>
        {/* HTML drag and drop has no keyboard or touch support, so the same
            move is always available here. */}
        <Select
          aria-label={`Status of ${task.title}`}
          value={task.status}
          options={statusOptions}
          onChange={(event) => onMove(task, event.target.value as TaskStatus)}
        />
      </Card.Body>
    </Card>
  );
}
