"use client";

import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { Meter, Panel, StarRow } from "@/components/ui";
import { isLevelUnlocked, isWorldUnlocked, WORLDS } from "@/content/worlds";
import type { WorldId } from "@/lib/design/tokens";
import { LEVELS_BY_WORLD } from "@/lib/levels";
import { useProgressStore } from "@/lib/progress/store";

const LEVEL_POSITIONS = [
  { x: 100, y: 170 },
  { x: 240, y: 110 },
  { x: 380, y: 190 },
  { x: 520, y: 110 },
  { x: 660, y: 190 },
  { x: 800, y: 140 },
];

export default function WorldPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const worldId = params?.id as WorldId;
  const world = WORLDS[worldId];

  const { levels, restoredWorlds } = useProgressStore();

  if (!world) {
    notFound();
  }

  const unlocked = isWorldUnlocked(worldId, restoredWorlds);
  const worldLevels = LEVELS_BY_WORLD[worldId];
  const completedMap: Record<string, boolean> = {};
  for (const [lid, rec] of Object.entries(levels)) {
    completedMap[lid] = Boolean(rec.completed && rec.challengeCompleted);
  }
  const doneCount = worldLevels.filter((l) => completedMap[l.id]).length;

  return (
    <AppShell activeWorld={worldId}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Icon name={`world-${worldId}`} size={30} />
            <div>
              <h1 className="font-display text-3xl font-extrabold text-text-primary">
                {world.name}: {world.subtitle}
              </h1>
              <p className="text-sm text-text-muted">
                {restoredWorlds[worldId]
                  ? "Color restored. Replay any level to improve your stars."
                  : unlocked
                    ? "Complete all 6 levels and their challenges to restore this color."
                    : `Locked. Complete ${world.prerequisites.join(" and ")} first.`}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-md border-3 border-outline bg-surface-2 px-4 py-2 text-sm font-bold text-text-primary shadow-hard-sm hover:bg-surface-3"
          >
            Back to World Graph
          </Link>
        </div>

        <Meter value={doneCount} max={6} label={`${world.name} completion`} />

        {/* Level graph */}
        <Panel elevation={1} className="p-4">
          <div className="overflow-x-auto rounded-sm border-3 border-outline bg-surface-0">
            <svg
              viewBox="0 0 900 280"
              className="block h-auto min-w-[600px] w-full playfield-grid"
              role="img"
              aria-label={`${world.name} level graph`}
            >
              {worldLevels.slice(0, -1).map((lvl, idx) => {
                const a = LEVEL_POSITIONS[idx];
                const b = LEVEL_POSITIONS[idx + 1];
                const lit = Boolean(completedMap[lvl.id]);
                return (
                  <g key={lvl.id}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke="#0A0B10"
                      strokeWidth={9}
                      strokeLinecap="round"
                    />
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={lit ? "var(--accent)" : "#484E60"}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {worldLevels.map((lvl, idx) => {
                const pos = LEVEL_POSITIONS[idx];
                const lvlUnlocked = isLevelUnlocked(lvl.id, completedMap, restoredWorlds);
                const rec = levels[lvl.id];
                const done = Boolean(rec?.completed && rec?.challengeCompleted);

                return (
                  <g
                    key={lvl.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => {
                      if (lvlUnlocked) router.push(`/play/${lvl.id}`);
                    }}
                    className={lvlUnlocked ? "cursor-pointer" : "cursor-not-allowed opacity-60"}
                    role="button"
                    tabIndex={lvlUnlocked ? 0 : -1}
                    aria-label={`Level ${lvl.order}: ${lvl.title}`}
                    onKeyDown={(e) => {
                      if (lvlUnlocked && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        router.push(`/play/${lvl.id}`);
                      }
                    }}
                  >
                    <circle cx={0} cy={5} r={28} fill="#0A0B10" />
                    <circle
                      cx={0}
                      cy={0}
                      r={28}
                      fill={done ? "var(--accent)" : lvlUnlocked ? "var(--surface-2)" : "var(--surface-1)"}
                      stroke="#0A0B10"
                      strokeWidth={3}
                    />
                    <text
                      x={0}
                      y={1}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={done ? "var(--accent-text)" : "var(--text-primary)"}
                      className="font-mono text-base font-bold"
                    >
                      {lvl.order}
                    </text>
                    <text
                      x={0}
                      y={46}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      className="font-body text-xs font-bold"
                    >
                      {lvl.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Panel>

        {/* Accessible level cards with star rows */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {worldLevels.map((lvl) => {
            const lvlUnlocked = isLevelUnlocked(lvl.id, completedMap, restoredWorlds);
            const rec = levels[lvl.id];
            return (
              <Panel key={lvl.id} elevation={2} className="flex flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-text-muted">
                      {lvl.id} · {lvl.mechanic}
                    </span>
                    <StarRow stars={rec?.stars ?? 0} />
                  </div>
                  <h2 className="font-display text-lg font-bold text-text-primary">{lvl.title}</h2>
                  <p className="text-sm text-text-muted">{lvl.mission}</p>
                </div>

                {lvlUnlocked ? (
                  <Link
                    href={`/play/${lvl.id}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border-3 border-outline bg-accent px-4 py-2 text-sm font-bold text-accent-text shadow-hard-sm hover:-translate-y-0.5"
                  >
                    <Icon name="play" size={16} fillColor="var(--accent-text)" />
                    <span>{rec?.completed ? "Replay" : "Play"}</span>
                  </Link>
                ) : (
                  <div className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border-3 border-outline bg-surface-0 px-4 py-2 font-mono text-xs text-text-muted">
                    <Icon name="lock" size={16} fillColor="var(--surface-2)" />
                    <span>Complete previous level</span>
                  </div>
                )}
              </Panel>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
