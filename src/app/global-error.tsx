"use client";

import "./globals.css";
import { ErrorState, RouteErrorProps } from "@/components/ui/ErrorState";

// Replaces the root layout when the layout itself fails, so it has to render
// its own <html> and <body>.
export default function GlobalError({ error, unstable_retry }: RouteErrorProps) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <ErrorState
          title="Something went wrong"
          error={error}
          onRetry={unstable_retry}
        />
      </body>
    </html>
  );
}
