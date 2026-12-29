import type { Task } from "@/types/task";
import { addDays, todayIso } from "@/lib/tasks/dates";

type SeedTask = Pick<
  Task,
  "title" | "description" | "status" | "priority" | "assignee"
> & { dueInDays: number | null };

const seedTasks: SeedTask[] = [
  { title: "Set up the project layout", description: "Header, container and navigation shared by every page.", status: "done", priority: "high", assignee: "Ada Lovelace", dueInDays: -14 },
  { title: "Validate the task form on the server", description: "Reuse the client schema inside the Server Action.", status: "in_review", priority: "high", assignee: "Grace Hopper", dueInDays: 1 },
  { title: "Write tests for the task board", description: "Cover moving a task, the undo action and a failed update.", status: "in_progress", priority: "medium", assignee: "Alan Turing", dueInDays: 4 },
  { title: "Fix contrast of the priority badges", description: "Text must reach a 4.5:1 ratio in both themes.", status: "todo", priority: "urgent", assignee: "Ada Lovelace", dueInDays: -2 },
  { title: "Add drag and drop to the board", description: "Keep a keyboard alternative next to it.", status: "in_progress", priority: "high", assignee: "Grace Hopper", dueInDays: 6 },
  { title: "Document the caching decision", description: "", status: "todo", priority: "low", assignee: "", dueInDays: null },
  { title: "Review empty and error states", description: "Every list needs a message and a next step.", status: "todo", priority: "medium", assignee: "Alan Turing", dueInDays: 12 },
];

/** Due dates are relative to the server start, so the demo never looks stale. */
export function createSeedTasks(now: Date = new Date()): Task[] {
  return seedTasks.map(({ dueInDays, ...task }, index) => {
    const timestamp = new Date(now.getTime() - index * 3_600_000).toISOString();
    return {
      ...task,
      id: `task-${index + 1}`,
      dueDate: dueInDays === null ? "" : addDays(todayIso(now), dueInDays),
      attachment: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  });
}
