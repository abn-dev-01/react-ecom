import "server-only";

import { cache } from "react";
import type { Task, TaskAttachment } from "@/types/task";
import type { TaskStatus } from "@/lib/tasks/constants";
import { filterTasks, TaskFilters } from "@/lib/tasks/filters";
import { createSeedTasks } from "@/lib/tasks/seed";
import { simulateLatency } from "@/lib/delay";

// Mock backend: tasks live in the memory of the server process and reset when
// it restarts. Pages, actions and route handlers only use the functions below,
// so a database can replace this file without touching them.

const LATENCY_MS = 400;

export type TaskInput = Omit<Task, "id" | "attachment" | "createdAt" | "updatedAt">;

export interface NewAttachment extends Omit<TaskAttachment, "id"> {
  bytes: Uint8Array<ArrayBuffer>;
}

interface TaskStore {
  tasks: Map<string, Task>;
  attachments: Map<string, NewAttachment>;
}

// On globalThis because Next.js bundles pages and route handlers separately:
// a plain module variable could exist once per bundle.
const globalStore = globalThis as typeof globalThis & { taskStore?: TaskStore };

function getStore(): TaskStore {
  return (globalStore.taskStore ??= {
    tasks: new Map(createSeedTasks().map((task) => [task.id, task])),
    attachments: new Map(),
  });
}

function saveAttachment(file: NewAttachment): TaskAttachment {
  const id = crypto.randomUUID();
  getStore().attachments.set(id, file);
  return { id, name: file.name, type: file.type, size: file.size };
}

export async function listTasks(filters: Partial<TaskFilters> = {}): Promise<Task[]> {
  await simulateLatency(LATENCY_MS);
  return filterTasks([...getStore().tasks.values()], filters);
}

/** cache() shares one lookup between generateMetadata and the page. */
export const getTask = cache(async (id: string): Promise<Task | null> => {
  await simulateLatency(LATENCY_MS);
  return getStore().tasks.get(id) ?? null;
});

export async function createTask(
  input: TaskInput,
  file: NewAttachment | null
): Promise<Task> {
  await simulateLatency(LATENCY_MS);
  const now = new Date().toISOString();
  const task: Task = {
    ...input,
    id: crypto.randomUUID(),
    attachment: file && saveAttachment(file),
    createdAt: now,
    updatedAt: now,
  };
  getStore().tasks.set(task.id, task);
  return task;
}

/** `file`: a new attachment, null to remove it, undefined to keep it. */
export async function updateTask(
  id: string,
  changes: Partial<TaskInput>,
  file?: NewAttachment | null
): Promise<Task | null> {
  await simulateLatency(LATENCY_MS);
  const { tasks, attachments } = getStore();
  const existing = tasks.get(id);
  if (!existing) return null;

  let attachment = existing.attachment;
  if (file !== undefined) {
    if (attachment) attachments.delete(attachment.id);
    attachment = file && saveAttachment(file);
  }

  const task: Task = {
    ...existing,
    ...changes,
    attachment,
    updatedAt: new Date().toISOString(),
  };
  tasks.set(id, task);
  return task;
}

export function setTaskStatus(id: string, status: TaskStatus) {
  return updateTask(id, { status });
}

export async function deleteTask(id: string): Promise<boolean> {
  await simulateLatency(LATENCY_MS);
  const { tasks, attachments } = getStore();
  const attachment = tasks.get(id)?.attachment;
  if (attachment) attachments.delete(attachment.id);
  return tasks.delete(id);
}

export function getAttachment(id: string): NewAttachment | null {
  return getStore().attachments.get(id) ?? null;
}
