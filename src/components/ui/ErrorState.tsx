"use client";

import { useEffect } from "react";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";

export interface RouteErrorProps {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}

/** Shared body of the error.tsx files. */
export function ErrorState({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: RouteErrorProps["error"];
  onRetry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-16 text-center">
      <div role="alert">
        <h1 className="text-xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-muted">
          Try again. If the problem continues, come back in a few minutes.
        </p>
      </div>
      <Button className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </Container>
  );
}
