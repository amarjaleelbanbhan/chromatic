"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Dialog, Meter, Panel } from "@/components/ui";
import { DISCOVERIES, DISCOVERY_LIST, type DiscoveryCard } from "@/content/discoveries";
import { getDiscoveryEnrichment, type ConceptKind } from "@/content/discovery-enrichment";
import { WORLDS } from "@/content/worlds";
import { WORLD_PALETTE } from "@/lib/design/palette";
import { WORLD_ORDER, type WorldId } from "@/lib/design/tokens";
import { useProgressStore } from "@/lib/progress/store";

const KIND_FILTERS: readonly (ConceptKind | "All")[] = [
  "All",
  "Definition",
  "Theorem",
  "Algorithm",
  "Heuristic",
  "Complexity",
];

export default function CollectionPage() {
  const { discoveries, restoredWorlds } = useProgressStore();
  const [selected, setSelected] = useState<DiscoveryCard | null>(null);
  const [query, setQuery] = useState("");
  const [worldFilter, setWorldFilter] = useState<WorldId | "all">("all");
  const [kindFilter, setKindFilter] = useState<ConceptKind | "All">("All");

  const unlockedSet = useMemo(() => new Set(discoveries), [discoveries]);

  const filteredCards = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISCOVERY_LIST.filter((card) => {
      if (worldFilter !== "all" && card.world !== worldFilter) return false;
      const meta = getDiscoveryEnrichment(card.id, card.world);
      if (kindFilter !== "All" && meta.kind !== kindFilter) return false;
      if (!q) return true;
      const found = unlockedSet.has(card.id);
      if (!found) return `#${card.number}`.includes(q) || card.world.includes(q);
      return (
        card.name.toLowerCase().includes(q) ||
        card.plain.toLowerCase().includes(q) ||
        card.formal.toLowerCase().includes(q) ||
        meta.kind.toLowerCase().includes(q)
      );
    });
  }, [kindFilter, query, unlockedSet, worldFilter]);

  const selectedMeta = selected ? getDiscoveryEnrichment(selected.id, selected.world) : null;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-extrabold text-text-primary">
              Discovery Collection
            </h1>
            <p className="max-w-[60ch] text-base text-text-muted">
              Your personal graph theory reference. Search by concept, filter by world or
              mathematical type, and review formal statements, applications, and common pitfalls.
            </p>
          </div>
          <div className="w-full max-w-xs">
            <Meter value={discoveries.length} max={66} label="Theorems discovered" />
          </div>
        </div>

        {/* Search & filters */}
        <Panel elevation={1} className="space-y-3 p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search discovered concepts..."
              aria-label="Search discovered concepts"
              className="min-h-[44px] rounded-md border-3 border-outline bg-surface-0 px-3 font-body text-sm text-text-primary focus:outline focus:outline-2 focus:outline-accent sm:col-span-2"
            />
            <select
              value={worldFilter}
              onChange={(e) => setWorldFilter(e.target.value as WorldId | "all")}
              aria-label="Filter by world"
              className="min-h-[44px] rounded-md border-3 border-outline bg-surface-0 px-3 font-mono text-xs text-text-primary"
            >
              <option value="all">All 11 worlds</option>
              {WORLD_ORDER.map((w) => (
                <option key={w} value={w}>
                  {WORLDS[w].name}: {WORLDS[w].subtitle}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {KIND_FILTERS.map((k) => (
              <Button
                key={k}
                variant={kindFilter === k ? "primary" : "secondary"}
                size="sm"
                onClick={() => setKindFilter(k)}
              >
                <span>{k}</span>
              </Button>
            ))}
          </div>
        </Panel>

        {discoveries.length === 0 && (
          <Panel elevation={1} className="p-5">
            <p className="text-sm text-text-muted">
              No Discovery Cards collected yet. Solve your first level in Red to uncover Discovery #1.
            </p>
          </Panel>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filteredCards.map((card) => {
            const found = unlockedSet.has(card.id);
            const restored = Boolean(restoredWorlds[card.world]);
            const palette = WORLD_PALETTE[card.world];
            const meta = getDiscoveryEnrichment(card.id, card.world);
            const tileBg = found
              ? restored
                ? palette.base
                : palette.grey
              : "var(--surface-1)";
            const tileText = found
              ? restored
                ? palette.textOnColor
                : "#0A0B10"
              : "var(--text-muted)";

            return (
              <button
                key={card.id}
                type="button"
                disabled={!found}
                onClick={() => found && setSelected(card)}
                style={{ backgroundColor: tileBg, color: tileText }}
                className={`flex min-h-[112px] flex-col justify-between border-3 border-outline p-3 text-left shadow-hard-sm chamfer-panel transition-transform duration-150 ease-chromatic ${
                  found ? "cursor-pointer hover:-translate-y-0.5" : "cursor-default opacity-65"
                }`}
                aria-label={found ? `Discovery ${card.number}: ${card.name}` : `Locked discovery ${card.number}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-xs font-bold">
                    #{String(card.number).padStart(2, "0")}
                  </span>
                  {found ? (
                    <span className="font-mono text-[10px] uppercase">{meta.kind}</span>
                  ) : (
                    <Icon name="lock" size={14} fillColor="var(--surface-2)" />
                  )}
                </div>
                <div className="font-display text-sm font-bold leading-snug">
                  {found ? card.name : "Locked"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `#${selected.number} — ${selected.name}` : ""}
      >
        {selected && selectedMeta && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-text-muted">
              <span className="rounded-sm border-2 border-outline bg-surface-0 px-2 py-0.5 font-bold text-text-primary">
                {selectedMeta.kind}
              </span>
              <span>
                World: {WORLDS[selected.world].name} ({WORLDS[selected.world].subtitle})
              </span>
            </div>

            <p className="max-w-[60ch] text-base text-text-primary">{selected.plain}</p>

            <div className="rounded-sm border-3 border-outline bg-surface-0 p-3 font-mono text-xs text-text-primary">
              {selected.formal}
            </div>

            <p className="max-w-[60ch] text-sm text-text-muted">
              <strong className="text-text-primary">Why it holds: </strong>
              {selected.why}
            </p>

            <p className="max-w-[60ch] text-sm text-text-muted">
              <strong className="text-text-primary">Where it applies: </strong>
              {selectedMeta.application}
            </p>

            <div className="rounded-sm border-2 border-outline bg-surface-0 p-3 text-sm text-text-muted">
              <strong className="text-text-primary">Common misconception: </strong>
              {selectedMeta.misconception}
            </div>

            {selectedMeta.relatedIds.length > 0 && (
              <div className="space-y-1.5">
                <div className="font-mono text-xs text-text-muted">Related concepts</div>
                <div className="flex flex-wrap gap-2">
                  {selectedMeta.relatedIds.map((rid) => {
                    const rel = DISCOVERIES[rid];
                    if (!rel) return null;
                    const relUnlocked = unlockedSet.has(rid);
                    return (
                      <Button
                        key={rid}
                        variant="secondary"
                        size="sm"
                        disabled={!relUnlocked}
                        onClick={() => relUnlocked && setSelected(rel)}
                      >
                        <span>
                          #{rel.number} {relUnlocked ? rel.name : "(Locked)"}
                        </span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </AppShell>
  );
}
