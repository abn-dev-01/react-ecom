import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function TasksLoading() {
  return (
    <Container className="py-10">
      <p role="status" className="sr-only">
        Loading tasks…
      </p>
      <Skeleton className="mb-8 h-10 w-40" />
      <Skeleton className="mb-6 h-16" />
      <Skeleton className="h-96" />
    </Container>
  );
}
