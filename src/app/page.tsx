"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon, LogoMark } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { Meter, Panel } from "@/components/ui";
import { isWorldUnlocked, WORLDS, WORLD_UNLOCK_EDGES } from "@/content/worlds";
import { WORLD_PALETTE } from "@/lib/design/palette";
import { GAME_NAME, WORLD_ORDER, type WorldId } from "@/lib/design/tokens";
import { buildRevisionQueue } from "@/lib/progress/revision";
import { useProgressStore } from "@/lib/progress/store";

export default function HomePage() {
  const router = useRouter();
  const { levels, restoredWorlds, discoveries, getNextUnfinishedLevelId } = useProgressStore();

  const restoredCount = WORLD_ORDER.filter((id) => Boolean(restoredWorlds[id])).length;
  const totalStars = Object.values(levels).reduce((sum, l) => sum + (l.stars ?? 0), 0);
  const nextLevelId = getNextUnfinishedLevelId();
  const revisionQueue = buildRevisionQueue(levels);

  return (
    <AppShell>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Asymmetric 2/3: Real interactive world-map graph */}
        <section aria-label="World map" className="lg:col-span-8">
          <Panel elevation={1} className="p-4">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h1 className="font-display text-2xl font-bold text-text-primary">World Graph</h1>
              <span className="font-mono text-xs text-text-muted">
                Tap an unlocked vertex to enter
              </span>
            </div>

            <div className="overflow-x-auto rounded-sm border-3 border-outline bg-surface-0">
              <svg
                viewBox="0 0 980 430"
                className="block h-auto min-w-[640px] w-full playfield-grid"
                role="img"
                aria-label="Directed unlock graph of 11 worlds"
              >
                {/* Directed unlock edges */}
                {WORLD_UNLOCK_EDGES.map(({ from, to }) => {
                  const a = WORLDS[from].mapPosition;
                  const b = WORLDS[to].mapPosition;
                  const lit = Boolean(restoredWorlds[from]);
                  const dx = b.x - a.x;
                  const dy = b.y - a.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const r = 34;
                  const x1 = a.x + (dx / len) * r;
                  const y1 = a.y + (dy / len) * r;
                  const x2 = b.x - (dx / len) * (r + 10);
                  const y2 = b.y - (dy / len) * (r + 10);
                  const ang = Math.atan2(dy, dx);
                  const tipX = b.x - (dx / len) * (r + 2);
                  const tipY = b.y - (dy / len) * (r + 2);
                  const ax1 = tipX - 11 * Math.cos(ang - 0.45);
                  const ay1 = tipY - 11 * Math.sin(ang - 0.45);
                  const ax2 = tipX - 11 * Math.cos(ang + 0.45);
                  const ay2 = tipY - 11 * Math.sin(ang + 0.45);

                  const stroke = lit ? WORLD_PALETTE[from].base : "#484E60";
                  return (
                    <g key={`${from}-${to}`}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#0A0B10"
                        strokeWidth={9}
                        strokeLinecap="round"
                      />
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={stroke}
                        strokeWidth={4}
                        strokeLinecap="round"
                      />
                      <polygon
                        points={`${tipX},${tipY} ${ax1},${ay1} ${ax2},${ay2}`}
                        fill={stroke}
                        stroke="#0A0B10"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}

                {/* 11 World vertices */}
                {WORLD_ORDER.map((id: WorldId) => {
                  const meta = WORLDS[id];
                  const unlocked = isWorldUnlocked(id, restoredWorlds);
                  const restored = Boolean(restoredWorlds[id]);
                  const tokens = WORLD_PALETTE[id];
                  const doneCount = meta.levelIds.filter(
                    (lid) => levels[lid]?.completed && levels[lid]?.challengeCompleted
                  ).length;

                  const fill = restored
                    ? tokens.base
                    : unlocked
                      ? tokens.grey
                      : "#232736";
                  const textFill = restored
                    ? tokens.textOnColor
                    : unlocked
                      ? "#0A0B10"
                      : "#A4A8B5";
                  const stroke =
                    id === "black" && restored && tokens.outlineAccent
                      ? tokens.outlineAccent
                      : "#0A0B10";

                  return (
                    <g
                      key={id}
                      transform={`translate(${meta.mapPosition.x}, ${meta.mapPosition.y})`}
                      onClick={() => {
                        if (unlocked) router.push(`/world/${id}`);
                      }}
                      className={unlocked ? "cursor-pointer" : "cursor-not-allowed opacity-75"}
                      role="button"
                      tabIndex={unlocked ? 0 : -1}
                      aria-label={`${meta.name} (${meta.subtitle}): ${
                        unlocked ? `${doneCount} of 6 complete` : `Locked, requires ${meta.prerequisites.join(" and ")}`
                      }`}
                      onKeyDown={(e) => {
                        if (unlocked && (e.key === "Enter" || e.key === " ")) {
                          e.preventDefault();
                          router.push(`/world/${id}`);
                        }
                      }}
                    >
                      <circle cx={0} cy={5} r={30} fill="#0A0B10" />
                      <circle cx={0} cy={0} r={30} fill={fill} stroke={stroke} strokeWidth={3} />
                      <text
                        x={0}
                        y={-3}
                        textAnchor="middle"
                        fill={textFill}
                        className="font-display text-xs font-bold"
                      >
                        {meta.name}
                      </text>
                      <text
                        x={0}
                        y={13}
                        textAnchor="middle"
                        fill={textFill}
                        className="font-mono text-[10px] font-bold"
                      >
                        {unlocked ? `${doneCount}/6` : "LOCK"}
                      </text>
                      <text
                        x={0}
                        y={46}
                        textAnchor="middle"
                        fill="#A4A8B5"
                        className="font-mono text-[11px]"
                      >
                        {unlocked
                          ? meta.subtitle
                          : `Needs ${meta.prerequisites.join(" + ")}`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </Panel>
        </section>

        {/* Asymmetric 1/3: Narrow side column */}
        <aside className="space-y-4 lg:col-span-4">
          <Panel elevation={1} className="space-y-5 p-5">
            <div className="space-y-2">
              <LogoMark restoredWorlds={restoredWorlds} size={42} />
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-text-primary">
                {GAME_NAME}
              </h2>
              <p className="max-w-[60ch] text-base text-text-muted">
                The world begins in grey. Solve puzzles, spot patterns in the Ledger, and restore
                all 11 colors one theorem at a time.
              </p>
            </div>

            <Meter value={restoredCount} max={11} label="Colors restored" />

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="rounded-sm border-3 border-outline bg-surface-2 p-3">
                <div className="text-text-muted">Stars earned</div>
                <div className="mt-1 font-display text-xl font-bold text-text-primary">
                  {totalStars} / 198
                </div>
              </div>
              <div className="rounded-sm border-3 border-outline bg-surface-2 p-3">
                <div className="text-text-muted">Discoveries</div>
                <div className="mt-1 font-display text-xl font-bold text-text-primary">
                  {discoveries.length} / 66
                </div>
              </div>
            </div>

            <Link
              href={`/play/${nextLevelId}`}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md border-3 border-outline bg-accent px-5 py-2.5 font-body text-lg font-bold text-accent-text shadow-hard-sm transition-transform duration-150 ease-chromatic hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Icon name="play" size={20} fillColor="var(--accent-text)" />
              <span>Continue ({nextLevelId})</span>
            </Link>
          </Panel>

          {revisionQueue.length > 0 && (
            <Panel elevation={2} className="space-y-2 p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-text-muted">
                Due for Revision
              </div>
              <ul className="space-y-1.5">
                {revisionQueue.map((item) => (
                  <li key={item.levelId}>
                    <Link
                      href={`/play/${item.levelId}`}
                      className="block rounded-md border-2 border-outline bg-surface-1 px-3 py-2 text-xs hover:bg-surface-3"
                    >
                      <div className="font-mono font-bold text-text-primary">{item.levelId}</div>
                      <div className="text-text-muted">{item.reason}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel elevation={2} className="p-4">
            <div className="mb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
              Unlocked worlds
            </div>
            <ul className="space-y-2">
              {WORLD_ORDER.filter((id) => isWorldUnlocked(id, restoredWorlds)).map((id) => {
                const meta = WORLDS[id];
                const done = meta.levelIds.filter(
                  (lid) => levels[lid]?.completed && levels[lid]?.challengeCompleted
                ).length;
                return (
                  <li key={id}>
                    <Link
                      href={`/world/${id}`}
                      className="flex min-h-[44px] items-center justify-between rounded-md border-3 border-outline bg-surface-1 px-3 py-2 text-sm font-bold text-text-primary hover:bg-surface-3"
                    >
                      <span className="flex items-center gap-2">
                        <Icon
                          name={`world-${id}`}
                          size={18}
                          fillColor={
                            restoredWorlds[id] ? WORLD_PALETTE[id].base : WORLD_PALETTE[id].grey
                          }
                        />
                        <span>
                          {meta.name}: {meta.subtitle}
                        </span>
                      </span>
                      <span className="font-mono text-xs text-text-muted">{done}/6</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </aside>
      </div>
    </AppShell>
  );
}
