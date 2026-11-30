"use client";

import { AppShell } from "@/components/layout/AppShell";
import { Button, Panel } from "@/components/ui";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <AppShell>
      <Panel elevation={1} className="max-w-xl space-y-4 p-6">
        <h1 className="font-display text-2xl font-bold text-text-primary">
          Something interrupted the board
        </h1>
        <p className="text-base text-text-muted">
          {error.message || "An unexpected error occurred while rendering this graph."}
        </p>
        <Button variant="primary" onClick={reset}>
          <span>Retry</span>
        </Button>
      </Panel>
    </AppShell>
  );
}
