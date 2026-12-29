import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskTable } from "@/components/tasks/TaskTable";
import { buttonClasses } from "@/components/ui/button-classes";
import { todayIso } from "@/lib/tasks/dates";
import { parseTaskFilters } from "@/lib/tasks/filters";
import { listTasks } from "@/lib/tasks/repository";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTaskFilters(await searchParams);
  const tasks = await listTasks(filters);
  const today = todayIso();

  return (
    <Container className="py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <Link href="/tasks/new" className={buttonClasses()}>
          New task
        </Link>
      </div>

      <TaskFilters filters={filters}>
        {tasks.length === 0 ? (
          <p className="rounded-lg border border-dashed border-control p-10 text-center text-sm text-muted">
            No tasks match. Change the filters or create a new task.
          </p>
        ) : filters.view === "board" ? (
          <TaskBoard tasks={tasks} today={today} />
        ) : (
          <TaskTable tasks={tasks} today={today} />
        )}
      </TaskFilters>
    </Container>
  );
}
