import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { buttonClasses } from "@/components/ui/button-classes";

export default function TaskNotFound() {
  return (
    <Container className="py-16 text-center">
      <h1 className="text-xl font-semibold">Task not found</h1>
      <p className="mt-2 text-sm text-muted">
        It may have been deleted, or the link may be wrong.
      </p>
      <Link href="/tasks" className={buttonClasses({ className: "mt-6" })}>
        See all tasks
      </Link>
    </Container>
  );
}
