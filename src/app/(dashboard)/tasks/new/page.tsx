import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { TaskForm } from "@/components/tasks/TaskForm";

export const metadata: Metadata = { title: "New task" };

export default function NewTaskPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-8 text-2xl font-semibold">New task</h1>
      <TaskForm />
    </Container>
  );
}
