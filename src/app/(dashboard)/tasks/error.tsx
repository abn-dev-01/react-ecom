"use client";

import { ErrorState, RouteErrorProps } from "@/components/ui/ErrorState";

export default function TasksError({ error, unstable_retry }: RouteErrorProps) {
  return (
    <ErrorState
      title="We couldn't load your tasks"
      error={error}
      onRetry={unstable_retry}
    />
  );
}
