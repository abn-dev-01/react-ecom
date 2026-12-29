"use client";

import { ErrorState, RouteErrorProps } from "@/components/ui/ErrorState";

export default function DashboardError({ error, retry }: RouteErrorProps) {
  return (
    <ErrorState
      title="We couldn't load this page"
      error={error}
      onRetry={retry}
    />
  );
}
