import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { TaskForm } from "@/components/tasks/TaskForm";
import { getTask } from "@/lib/tasks/repository";

export const metadata: Metadata = { title: "Edit task" };

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const task = await getTask((await params).id);
  if (!task) notFound();

  return (
    <Container className="py-10">
      <h1 className="mb-8 text-2xl font-semibold">Edit task</h1>
      <TaskForm task={task} />
    </Container>
  );
}
