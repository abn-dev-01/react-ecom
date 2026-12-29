import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { AssigneeName } from "@/components/tasks/AssigneeName";
import { AttachmentPreview } from "@/components/tasks/AttachmentPreview";
import { DeleteTaskButton } from "@/components/tasks/DeleteTaskButton";
import { DueDate, PriorityBadge, StatusBadge } from "@/components/tasks/badges";
import { buttonClasses } from "@/components/ui/button-classes";
import { isImage } from "@/lib/tasks/attachments";
import { formatDate, todayIso } from "@/lib/tasks/dates";
import { getTask } from "@/lib/tasks/repository";

interface TaskPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: TaskPageProps): Promise<Metadata> {
  const task = await getTask((await params).id);
  return { title: task?.title ?? "Task not found" };
}

export default async function TaskPage({ params }: TaskPageProps) {
  const task = await getTask((await params).id);
  if (!task) notFound();

  const { attachment } = task;

  return (
    <Container className="py-10">
      <Link href="/tasks" className="text-sm text-brand-text hover:underline">
        ← All tasks
      </Link>

      <div className="mb-8 mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold wrap-anywhere">{task.title}</h1>
          <div className="mt-2 flex gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/tasks/${task.id}/edit`}
            className={buttonClasses({ variant: "secondary" })}
          >
            Edit
          </Link>
          <DeleteTaskButton id={task.id} title={task.title} />
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="mb-2 text-sm font-medium text-muted">Description</h2>
          <p className="whitespace-pre-wrap wrap-anywhere">
            {task.description || (
              <span className="text-muted">No description</span>
            )}
          </p>

          {attachment && (
            <>
              <h2 className="mb-2 mt-8 text-sm font-medium text-muted">Attachment</h2>
              <AttachmentPreview
                name={attachment.name}
                size={attachment.size}
                imageUrl={
                  isImage(attachment.type) ? `/api/attachments/${attachment.id}` : null
                }
              >
                <a
                  href={`/api/attachments/${attachment.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-brand-text hover:underline"
                >
                  Open file
                </a>
              </AttachmentPreview>
            </>
          )}
        </section>

        <dl className="flex flex-col gap-4 text-sm">
          <div>
            <dt className="text-muted">Assignee</dt>
            <dd>
              <AssigneeName assignee={task.assignee} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Due date</dt>
            <dd>
              <DueDate task={task} today={todayIso()} />
            </dd>
          </div>
          <div>
            <dt className="text-muted">Last updated</dt>
            <dd>{formatDate(task.updatedAt)}</dd>
          </div>
        </dl>
      </div>
    </Container>
  );
}
