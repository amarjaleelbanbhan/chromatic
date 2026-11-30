import { notFound } from "next/navigation";
import { ALL_ICON_NAMES, Icon, LogoMark } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { Panel } from "@/components/ui";

export default function DevIconsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-text-primary">
            Icon Sheet (Dev Only)
          </h1>
          <p className="text-sm text-text-muted">
            All {ALL_ICON_NAMES.length} custom 24px two-tone SVG icons rendered at 16px, 24px, and 36px.
          </p>
        </div>

        <Panel elevation={1} className="flex items-center gap-6 p-4">
          <LogoMark restoredWorlds={{}} size={36} />
          <LogoMark
            restoredWorlds={{
              red: true,
              orange: true,
              yellow: true,
              green: true,
              blue: true,
              purple: true,
              pink: true,
              brown: true,
              grey: true,
              white: true,
              black: true,
            }}
            size={36}
          />
        </Panel>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {ALL_ICON_NAMES.map((name) => (
            <Panel key={name} elevation={2} className="space-y-3 p-3">
              <div className="font-mono text-xs text-text-muted">{name}</div>
              <div className="flex items-end gap-3">
                <Icon name={name} size={16} />
                <Icon name={name} size={24} />
                <Icon name={name} size={36} />
              </div>
            </Panel>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
