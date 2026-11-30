"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { Button, Panel } from "@/components/ui";
import {
  aStar,
  bfs,
  dfs,
  dijkstra,
  greedyColoring,
  greedyDominatingSet,
  minDominatingSet,
  tspNearestNeighborWithTrace,
  tspOptimalWithTrace,
  type AlgorithmStep,
  type Graph,
  type VertexId,
} from "@/lib/graph";

interface Track {
  id: string;
  label: string;
  summary: string;
  steps: AlgorithmStep<Record<string, unknown>>[];
}

interface AlgorithmPlaybackProps {
  graph: Graph;
  params: Record<string, unknown>;
  reducedMotion: boolean;
  onHighlight: (vertices: VertexId[], edges: string[]) => void;
}

export function supportsPlayback(params: Record<string, unknown>): boolean {
  const kind = String(params.validationKind ?? "");
  return (
    kind === "compare-bfs-dfs" ||
    kind === "compare-astar" ||
    kind === "compare-greedy-coloring" ||
    kind === "compare-tsp" ||
    kind === "compare-dominating-set"
  );
}

export function AlgorithmPlayback({
  graph,
  params,
  reducedMotion,
  onHighlight,
}: AlgorithmPlaybackProps) {
  const tracks = useMemo<Track[]>(() => buildTracks(graph, params), [graph, params]);
  const [trackIdx, setTrackIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState<number>(900);

  const activeTrack = tracks[trackIdx] ?? tracks[0];
  const currentStep = activeTrack?.steps[stepIdx];

  useEffect(() => {
    if (!currentStep) {
      onHighlight([], []);
      return;
    }
    onHighlight(currentStep.activeVertices ?? [], currentStep.activeEdges ?? []);
  }, [currentStep, onHighlight]);

  useEffect(() => {
    return () => onHighlight([], []);
  }, [onHighlight]);

  useEffect(() => {
    if (!playing || !activeTrack) return;
    const delay = reducedMotion ? 250 : speedMs;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= activeTrack.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delay);
    return () => window.clearInterval(timer);
  }, [playing, activeTrack, speedMs, reducedMotion]);

  if (!activeTrack || activeTrack.steps.length === 0) return null;

  function switchTrack(idx: number) {
    setPlaying(false);
    setTrackIdx(idx);
    setStepIdx(0);
  }

  return (
    <Panel elevation={2} className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display text-base font-bold text-text-primary">
          Algorithm Playback
        </div>
        <div className="font-mono text-xs text-text-muted">
          Step {stepIdx + 1} / {activeTrack.steps.length}
        </div>
      </div>

      {/* Method switcher */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Algorithm comparison tracks">
        {tracks.map((t, i) => (
          <Button
            key={t.id}
            role="tab"
            aria-selected={i === trackIdx}
            variant={i === trackIdx ? "primary" : "secondary"}
            size="sm"
            onClick={() => switchTrack(i)}
          >
            <span>{t.label}</span>
          </Button>
        ))}
      </div>

      <div className="rounded-sm border-2 border-outline bg-surface-0 px-3 py-2 font-mono text-xs text-text-muted">
        {activeTrack.summary}
      </div>

      {/* Step readout */}
      <div
        role="status"
        aria-live="polite"
        className="min-h-[48px] rounded-sm border-3 border-outline bg-surface-0 p-3 font-mono text-xs text-text-primary"
      >
        {currentStep?.description}
      </div>

      {/* Transport controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            disabled={stepIdx === 0}
            aria-label="Previous step"
          >
            <span>Prev</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              if (stepIdx >= activeTrack.steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            aria-label={playing ? "Pause playback" : "Play playback"}
          >
            <Icon name={playing ? "pause" : "play"} size={16} fillColor="var(--accent-text)" />
            <span>{playing ? "Pause" : "Play"}</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.min(activeTrack.steps.length - 1, s + 1));
            }}
            disabled={stepIdx >= activeTrack.steps.length - 1}
            aria-label="Next step"
          >
            <Icon name="step" size={16} />
            <span>Next</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset playback"
          >
            <Icon name="reset" size={16} />
            <span>Reset</span>
          </Button>
        </div>

        <div className="flex items-center gap-1 font-mono text-xs">
          <span className="text-text-muted">Speed:</span>
          {[
            { label: "0.5x", ms: 1600 },
            { label: "1x", ms: 900 },
            { label: "2x", ms: 420 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setSpeedMs(opt.ms)}
              className={`min-h-[32px] rounded-sm border-2 border-outline px-2 font-bold ${
                speedMs === opt.ms
                  ? "bg-accent text-accent-text"
                  : "bg-surface-1 text-text-primary hover:bg-surface-3"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}

function buildTracks(graph: Graph, params: Record<string, unknown>): Track[] {
  const kind = String(params.validationKind ?? "");

  if (kind === "compare-bfs-dfs" && typeof params.startVertex === "string") {
    const start = params.startVertex;
    const goal = String(params.goalVertex ?? "");
    const bfsRes = bfs(graph, start);
    const dfsRes = dfs(graph, start);
    return [
      {
        id: "bfs",
        label: "BFS (Queue)",
        summary: `Visited ${bfsRes.order.length} nodes; distance to ${goal} = ${bfsRes.distances[goal] ?? "?"} edges.`,
        steps: bfsRes.steps as AlgorithmStep<Record<string, unknown>>[],
      },
      {
        id: "dfs",
        label: "DFS (Stack)",
        summary: `Discovery order: ${dfsRes.order.join(" -> ")}.`,
        steps: dfsRes.steps as AlgorithmStep<Record<string, unknown>>[],
      },
    ];
  }

  if (
    kind === "compare-astar" &&
    typeof params.startVertex === "string" &&
    typeof params.goalVertex === "string"
  ) {
    const start = params.startVertex;
    const goal = params.goalVertex;
    const vMap = new Map(graph.vertices.map((v) => [v.id, v]));
    const euclid = (u: VertexId, t: VertexId) => {
      const a = vMap.get(u)!;
      const b = vMap.get(t)!;
      return Math.hypot(a.x - b.x, a.y - b.y) / 100;
    };
    const dijkRes = dijkstra(graph, start);
    const astarRes = aStar(graph, start, goal, euclid);
    return [
      {
        id: "dijkstra",
        label: "Dijkstra",
        summary: `Settled ${dijkRes.order.length} vertices; optimal cost to ${goal} = ${dijkRes.distances[goal]}.`,
        steps: dijkRes.steps as AlgorithmStep<Record<string, unknown>>[],
      },
      {
        id: "astar",
        label: "A* Search",
        summary: `Expanded ${astarRes.explored.length} vertices; optimal cost to ${goal} = ${astarRes.cost}.`,
        steps: astarRes.steps as AlgorithmStep<Record<string, unknown>>[],
      },
    ];
  }

  if (
    kind === "compare-greedy-coloring" &&
    Array.isArray(params.goodOrder) &&
    Array.isArray(params.badOrder)
  ) {
    const good = greedyColoring(graph, params.goodOrder as VertexId[]);
    const bad = greedyColoring(graph, params.badOrder as VertexId[]);
    return [
      {
        id: "good",
        label: "Order A",
        summary: `Uses ${good.colorsUsed} colors in order ${(params.goodOrder as string[]).join(", ")}.`,
        steps: good.steps as AlgorithmStep<Record<string, unknown>>[],
      },
      {
        id: "bad",
        label: "Order B",
        summary: `Uses ${bad.colorsUsed} colors in order ${(params.badOrder as string[]).join(", ")}.`,
        steps: bad.steps as AlgorithmStep<Record<string, unknown>>[],
      },
    ];
  }

  if (kind === "compare-tsp") {
    const start = typeof params.startVertex === "string" ? params.startVertex : graph.vertices[0]?.id;
    const nn = tspNearestNeighborWithTrace(graph, start);
    const opt = tspOptimalWithTrace(graph, start);
    const out: Track[] = [];
    if (nn) {
      out.push({
        id: "nn",
        label: "Nearest Neighbor",
        summary: `Greedy tour ${nn.tour.join(" -> ")} (total cost ${nn.cost}).`,
        steps: nn.steps as AlgorithmStep<Record<string, unknown>>[],
      });
    }
    if (opt) {
      out.push({
        id: "opt",
        label: "Optimal Tour",
        summary: `Optimal tour ${opt.tour.join(" -> ")} (total cost ${opt.cost}).`,
        steps: opt.steps as AlgorithmStep<Record<string, unknown>>[],
      });
    }
    return out;
  }

  if (kind === "compare-dominating-set") {
    const greedy = greedyDominatingSet(graph);
    const opt = minDominatingSet(graph);
    const optSteps: AlgorithmStep<Record<string, unknown>>[] = opt.map((v, i) => ({
      step: i,
      description: `Optimal set includes ${v} (${i + 1} of ${opt.length}).`,
      activeVertices: opt.slice(0, i + 1),
      state: { chosen: opt.slice(0, i + 1) },
    }));
    return [
      {
        id: "greedy",
        label: "Greedy Choice",
        summary: `Greedy selects ${greedy.chosen.length} vertex(es): {${greedy.chosen.join(", ")}}.`,
        steps: greedy.steps as AlgorithmStep<Record<string, unknown>>[],
      },
      {
        id: "opt",
        label: "True Minimum",
        summary: `Minimum dominating set has size ${opt.length}: {${opt.join(", ")}}.`,
        steps: optSteps,
      },
    ];
  }

  return [];
}
