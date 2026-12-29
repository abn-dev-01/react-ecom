import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/Skeleton";

export default function TaskLoading() {
  return (
    <Container className="py-10">
      <p role="status" className="sr-only">
        Loading task…
      </p>
      <Skeleton className="mb-4 h-9 w-2/3" />
      <Skeleton className="mb-8 h-6 w-48" />
      <Skeleton className="h-40 max-w-2xl" />
    </Container>
  );
}
