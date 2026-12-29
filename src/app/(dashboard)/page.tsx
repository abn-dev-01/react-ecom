import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Container } from "@/components/layout/Container";
import { TaskQuickSearch } from "@/components/tasks/TaskQuickSearch";
import { DueDate, PriorityBadge } from "@/components/tasks/badges";
import { buttonClasses } from "@/components/ui/button-classes";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { todayIso } from "@/lib/tasks/dates";
import { listTasks } from "@/lib/tasks/repository";
import { summarizeTasks } from "@/lib/tasks/summary";

// The heading and the search are sent at once. The summary streams in when its
// data is ready.
export default function OverviewPage() {
  return (
    <Container className="py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <Link href="/tasks/new" className={buttonClasses()}>
          New task
        </Link>
      </div>

      <Suspense fallback={<SummarySkeleton />}>
        <TaskSummary />
      </Suspense>

      <div className="mt-10 max-w-xl">
        <TaskQuickSearch />
      </div>
    </Container>
  );
}

async function TaskSummary() {
  // Render per request. Without this the page would be prerendered at build
  // time and always show the same tasks.
  await connection();
  const today = todayIso();
  const summary = summarizeTasks(await listTasks(), today);

  const stats = [
    { label: "Open", value: summary.open },
    { label: "In progress", value: summary.inProgress },
    { label: "Overdue", value: summary.overdue },
    { label: "Done", value: summary.done },
  ];

  return (
    <>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value }) => (
          <Card key={label}>
            <Card.Body>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-3xl font-semibold">{value}</dd>
            </Card.Body>
          </Card>
        ))}
      </dl>

      <h2 className="mb-3 mt-10 text-lg font-semibold">Overdue or due this week</h2>
      {summary.needsAttention.length === 0 ? (
        <p className="text-sm text-muted">Nothing is due in the next seven days.</p>
      ) : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
          {summary.needsAttention.map((task) => (
            <li
              key={task.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm"
            >
              <Link
                href={`/tasks/${task.id}`}
                className="mr-auto font-medium hover:text-brand-text hover:underline"
              >
                {task.title}
              </Link>
              <PriorityBadge priority={task.priority} />
              <DueDate task={task} today={today} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function SummarySkeleton() {
  return (
    <div>
      <p role="status" className="sr-only">
        Loading summary…
      </p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24" />
        ))}
      </div>
      <Skeleton className="mb-3 mt-10 h-7 w-56" />
      <Skeleton className="h-48" />
    </div>
  );
}
