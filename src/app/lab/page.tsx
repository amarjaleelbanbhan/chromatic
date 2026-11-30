"use client";

import { useEffect, useMemo, useState } from "react";
import { Playfield } from "@/components/graph";
import { Icon } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Panel } from "@/components/ui";
import {
  LAB_ALGORITHMS,
  runLabAlgorithm,
  type LabAlgorithmId,
} from "@/lib/lab/runners";
import type { MechanicState } from "@/lib/mechanics";
import { SAMPLE_GRAPHS } from "@/lib/playground/samples";
import { useProgressStore } from "@/lib/progress/store";

export default function AlgorithmLabPage() {
  const { settings } = useProgressStore();
  const [sampleId, setSampleId] = useState<string>(SAMPLE_GRAPHS[0].id);
  const [algoA, setAlgoA] = useState<LabAlgorithmId>("dijkstra");
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [algoB, setAlgoB] = useState<LabAlgorithmId>("astar");
  const [startVertex, setStartVertex] = useState<string>(SAMPLE_GRAPHS[0].graph.vertices[0].id);
  const [goalVertex, setGoalVertex] = useState<string>(
    SAMPLE_GRAPHS[0].graph.vertices[SAMPLE_GRAPHS[0].graph.vertices.length - 1].id
  );
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(900);

  const sample = SAMPLE_GRAPHS.find((s) => s.id === sampleId) ?? SAMPLE_GRAPHS[0];
  const graph = sample.graph;

  const resultA = useMemo(
    () => runLabAlgorithm(algoA, graph, startVertex, goalVertex),
    [algoA, graph, startVertex, goalVertex]
  );
  const resultB = useMemo(
    () => (compareMode ? runLabAlgorithm(algoB, graph, startVertex, goalVertex) : null),
    [algoB, compareMode, graph, startVertex, goalVertex]
  );

  const maxSteps = resultA.steps.length;
  const currentStep = resultA.steps[Math.min(stepIdx, Math.max(0, resultA.steps.length - 1))];

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [algoA, sampleId, startVertex, goalVertex]);

  useEffect(() => {
    if (!playing || resultA.steps.length <= 1) return;
    const delay = settings.reducedMotion ? 250 : speedMs;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= resultA.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, delay);
    return () => window.clearInterval(timer);
  }, [playing, resultA.steps.length, settings.reducedMotion, speedMs]);

  const viewState: MechanicState = useMemo(
    () => ({
      mechanic: "traverse",
      graph,
      selectedVertices: [],
      selectedEdges: [],
      sequence: [],
      assignments: {},
      activeTool: "step",
      pendingEdgeStart: null,
      activeColor: 0,
      moves: stepIdx,
      ledgerMessage: currentStep?.description ?? resultA.summary,
    }),
    [currentStep?.description, graph, resultA.summary, stepIdx]
  );

  function selectSample(id: string) {
    const next = SAMPLE_GRAPHS.find((s) => s.id === id);
    if (!next) return;
    setSampleId(id);
    setStartVertex(next.graph.vertices[0]?.id ?? "");
    setGoalVertex(next.graph.vertices[next.graph.vertices.length - 1]?.id ?? "");
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <Panel elevation={1} className="space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-extrabold text-text-primary">
                Algorithm Laboratory
              </h1>
              <p className="max-w-[60ch] text-sm text-text-muted">
                Step through all 15 pure graph library algorithms, inspect theoretical complexity
                and assumptions, or compare two algorithms side by side on the exact same graph.
              </p>
            </div>
            <Button
              variant={compareMode ? "primary" : "secondary"}
              size="sm"
              onClick={() => setCompareMode((c) => !c)}
            >
              <span>{compareMode ? "Exit Compare Mode" : "Side-by-Side Compare"}</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 font-mono text-xs">
              <span className="text-text-muted">Sample Graph</span>
              <select
                value={sampleId}
                onChange={(e) => selectSample(e.target.value)}
                className="min-h-[40px] w-full rounded-md border-3 border-outline bg-surface-0 px-2 text-text-primary"
              >
                {SAMPLE_GRAPHS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 font-mono text-xs">
              <span className="text-text-muted">Primary Algorithm</span>
              <select
                value={algoA}
                onChange={(e) => setAlgoA(e.target.value as LabAlgorithmId)}
                className="min-h-[40px] w-full rounded-md border-3 border-outline bg-surface-0 px-2 text-text-primary"
              >
                {LAB_ALGORITHMS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>

            {compareMode && (
              <label className="space-y-1 font-mono text-xs">
                <span className="text-text-muted">Compare With</span>
                <select
                  value={algoB}
                  onChange={(e) => setAlgoB(e.target.value as LabAlgorithmId)}
                  className="min-h-[40px] w-full rounded-md border-3 border-outline bg-surface-0 px-2 text-text-primary"
                >
                  {LAB_ALGORITHMS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="space-y-1 font-mono text-xs">
              <span className="text-text-muted">Start / Source Vertex</span>
              <select
                value={startVertex}
                onChange={(e) => setStartVertex(e.target.value)}
                className="min-h-[40px] w-full rounded-md border-3 border-outline bg-surface-0 px-2 text-text-primary"
              >
                {graph.vertices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label ?? v.id}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 font-mono text-xs">
              <span className="text-text-muted">Goal / Sink Vertex</span>
              <select
                value={goalVertex}
                onChange={(e) => setGoalVertex(e.target.value)}
                className="min-h-[40px] w-full rounded-md border-3 border-outline bg-surface-0 px-2 text-text-primary"
              >
                {graph.vertices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label ?? v.id}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <Playfield
              state={viewState}
              params={{}}
              showGlyphs={settings.colorBlindGlyphs}
              playbackVertices={currentStep?.activeVertices ?? []}
              playbackEdges={currentStep?.activeEdges ?? []}
              onAction={() => {}}
              onUndo={() => {}}
            />

            {/* Transport controls */}
            <Panel elevation={1} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={stepIdx === 0}
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((s) => Math.max(0, s - 1));
                  }}
                >
                  <span>Prev</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={resultA.steps.length === 0}
                  onClick={() => {
                    if (stepIdx >= resultA.steps.length - 1) setStepIdx(0);
                    setPlaying((p) => !p);
                  }}
                >
                  <Icon name={playing ? "pause" : "play"} size={16} fillColor="var(--accent-text)" />
                  <span>{playing ? "Pause" : "Play"}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={stepIdx >= resultA.steps.length - 1}
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((s) => Math.min(resultA.steps.length - 1, s + 1));
                  }}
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
                >
                  <Icon name="reset" size={16} />
                  <span>Reset</span>
                </Button>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-text-muted">
                  Step {resultA.steps.length > 0 ? stepIdx + 1 : 0} / {resultA.steps.length}
                </span>
                {[
                  { label: "0.5x", ms: 1500 },
                  { label: "1x", ms: 900 },
                  { label: "2x", ms: 400 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSpeedMs(opt.ms)}
                    className={`min-h-[32px] rounded-sm border-2 border-outline px-2 font-bold ${
                      speedMs === opt.ms
                        ? "bg-accent text-accent-text"
                        : "bg-surface-2 text-text-primary"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </Panel>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <Panel elevation={1} className="space-y-3 p-4">
              <div className="font-mono text-xs uppercase tracking-wider text-accent">
                {resultA.algorithm.category}
              </div>
              <h2 className="font-display text-lg font-bold text-text-primary">
                {resultA.algorithm.name}
              </h2>

              <div
                role="status"
                aria-live="polite"
                className="rounded-sm border-3 border-outline bg-surface-0 p-3 font-mono text-xs text-text-primary"
              >
                {currentStep ? currentStep.description : resultA.summary}
              </div>

              <div className="rounded-sm border-2 border-outline bg-surface-2 p-3 text-xs">
                <div className="font-mono font-bold text-text-primary">Final Outcome</div>
                <p className="mt-1 text-text-muted">{resultA.summary}</p>
              </div>

              <div className="space-y-1.5 rounded-sm border-2 border-outline bg-surface-0 p-3 font-mono text-xs">
                <div>
                  <span className="text-text-muted">Time: </span>
                  <span className="text-text-primary">{resultA.algorithm.timeComplexity}</span>
                </div>
                <div>
                  <span className="text-text-muted">Space: </span>
                  <span className="text-text-primary">{resultA.algorithm.spaceComplexity}</span>
                </div>
                <div className="pt-1 text-text-muted">{resultA.algorithm.assumptions}</div>
                <div className="pt-1 text-[11px] text-text-muted">
                  Note: Asymptotic complexity describes growth as |V| and |E| scale, independent of
                  observed wall-clock speed on one small graph.
                </div>
              </div>
            </Panel>

            {compareMode && resultB && (
              <Panel elevation={2} className="space-y-2 p-4">
                <div className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  Side-by-Side Comparison (Same Graph)
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <div className="rounded-sm border-2 border-outline bg-surface-0 p-2">
                    <div className="font-bold text-text-primary">{resultA.algorithm.name}</div>
                    <div className="mt-1 text-text-muted">Steps: {maxSteps}</div>
                    <div className="mt-1 text-text-muted">{resultA.algorithm.timeComplexity}</div>
                  </div>
                  <div className="rounded-sm border-2 border-outline bg-surface-0 p-2">
                    <div className="font-bold text-text-primary">{resultB.algorithm.name}</div>
                    <div className="mt-1 text-text-muted">Steps: {resultB.steps.length}</div>
                    <div className="mt-1 text-text-muted">{resultB.algorithm.timeComplexity}</div>
                  </div>
                </div>
                <p className="text-xs text-text-muted">{resultB.summary}</p>
              </Panel>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
