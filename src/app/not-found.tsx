import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Panel } from "@/components/ui";
import { GAME_NAME } from "@/lib/design/tokens";

export const metadata: Metadata = {
  title: `Page not found — ${GAME_NAME}`,
};

export default function NotFound() {
  return (
    <AppShell>
      <Panel elevation={1} className="max-w-xl space-y-4 p-6">
        <h1 className="font-display text-2xl font-bold text-text-primary">Vertex not found</h1>
        <p className="text-base text-text-muted">
          That world or level does not exist in this graph.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-md border-3 border-outline bg-accent px-4 py-2 font-bold text-accent-text shadow-hard-sm"
        >
          Return to world map
        </Link>
      </Panel>
    </AppShell>
  );
}
