import { describe, expect, it } from "vitest";
import { addDays, isOverdue } from "@/lib/tasks/dates";
import { filterTasks, parseTaskFilters, toTaskQuery, DEFAULT_FILTERS } from "@/lib/tasks/filters";
import { summarizeTasks } from "@/lib/tasks/summary";
import { buildTask } from "@/test/fixtures";

const today = "2026-03-10";

describe("task filters", () => {
  const tasks = [
    buildTask({ id: "a", title: "Fix login", priority: "low", dueDate: "2026-03-20" }),
    buildTask({ id: "b", title: "Ship it", priority: "urgent", assignee: "Ada" }),
    buildTask({ id: "c", title: "Plan", status: "done", dueDate: "2026-03-01" }),
  ];
  const ids = (filters: Parameters<typeof filterTasks>[1]) =>
    filterTasks(tasks, filters).map((task) => task.id);

  it("combines the text search with the other filters", () => {
    expect(ids({ q: "ADA" })).toEqual(["b"]);
    expect(ids({ status: "todo", priority: "low" })).toEqual(["a"]);
    expect(ids({ q: "ada", status: "done" })).toEqual([]);
  });

  it("sorts by priority, and by due date with undated tasks last", () => {
    expect(ids({ sort: "priority" })).toEqual(["b", "c", "a"]);
    expect(ids({ sort: "due" })).toEqual(["c", "a", "b"]);
  });

  it("falls back to the defaults for unknown or repeated URL parameters", () => {
    expect(
      parseTaskFilters({ status: "nope", priority: ["low", "high"], view: "board" })
    ).toEqual({ ...DEFAULT_FILTERS, view: "board" });
  });

  it("leaves the defaults out of the URL", () => {
    expect(toTaskQuery(DEFAULT_FILTERS)).toBe("");
    expect(toTaskQuery({ ...DEFAULT_FILTERS, q: "a b", status: "done" })).toBe(
      "?q=a+b&status=done"
    );
  });
});

describe("due dates", () => {
  it("treats only open tasks before today as overdue", () => {
    expect(isOverdue({ dueDate: "2026-03-09", status: "todo" }, today)).toBe(true);
    expect(isOverdue({ dueDate: today, status: "todo" }, today)).toBe(false);
    expect(isOverdue({ dueDate: "2026-03-09", status: "done" }, today)).toBe(false);
    expect(isOverdue({ dueDate: "", status: "todo" }, today)).toBe(false);
  });

  it("adds days across a month boundary", () => {
    expect(addDays("2026-02-27", 3)).toBe("2026-03-02");
  });

  it("summarizes the tasks and lists the urgent ones, soonest first", () => {
    const summary = summarizeTasks(
      [
        buildTask({ id: "week", dueDate: "2026-03-17" }),
        buildTask({ id: "late", dueDate: "2026-03-01", status: "in_progress" }),
        buildTask({ id: "far", dueDate: "2026-03-18" }),
        buildTask({ id: "done", dueDate: "2026-03-01", status: "done" }),
      ],
      today
    );
    expect(summary).toMatchObject({ open: 3, inProgress: 1, overdue: 1, done: 1 });
    expect(summary.needsAttention.map((task) => task.id)).toEqual(["late", "week"]);
  });
});
