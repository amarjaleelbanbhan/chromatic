import { AppShell } from "@/components/layout/AppShell";
import { Panel } from "@/components/ui";

export default function Loading() {
  return (
    <AppShell>
      <Panel elevation={1} className="p-8">
        <div className="font-mono text-sm text-text-muted">Loading graph state...</div>
      </Panel>
    </AppShell>
  );
}
