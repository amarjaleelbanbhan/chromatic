"use client";

import { useMemo, useState } from "react";
import { Button, Panel } from "@/components/ui";
import { bellmanFord, floydWarshall, hungarianWithTrace, type Graph, type VertexId } from "@/lib/graph";

interface InteractiveMatrixProps {
  graph: Graph;
  params: Record<string, unknown>;
  onHighlight: (vertices: VertexId[], edges: string[]) => void;
}

export function supportsInteractiveMatrix(params: Record<string, unknown>): boolean {
  const kind = String(params.validationKind ?? "");
  return (
    kind === "traverse-bellman-ford" ||
    kind === "assign-floyd-warshall" ||
    (kind === "assign-hungarian-konig" && Array.isArray(params.costMatrix))
  );
}

export function InteractiveMatrix({ graph, params, onHighlight }: InteractiveMatrixProps) {
  const kind = String(params.validationKind ?? "");
  if (kind === "traverse-bellman-ford" && typeof params.startVertex === "string") {
    return (
      <BellmanFordMatrix
        graph={graph}
        startVertex={params.startVertex}
        onHighlight={onHighlight}
      />
    );
  }
  if (kind === "assign-floyd-warshall") {
    return <FloydWarshallMatrix graph={graph} onHighlight={onHighlight} />;
  }
  if (kind === "assign-hungarian-konig" && Array.isArray(params.costMatrix)) {
    return <HungarianMatrix costMatrix={params.costMatrix as number[][]} />;
  }
  return null;
}

function fmtDist(v: number): string {
  return Number.isFinite(v) ? String(v) : "inf";
}

function BellmanFordMatrix({
  graph,
  startVertex,
  onHighlight,
}: {
  graph: Graph;
  startVertex: string;
  onHighlight: (vertices: VertexId[], edges: string[]) => void;
}) {
  const res = useMemo(() => bellmanFord(graph, startVertex), [graph, startVertex]);
  const [roundIdx, setRoundIdx] = useState(0);

  const step = res.steps[Math.min(roundIdx, res.steps.length - 1)];
  if (!step) return null;

  function go(nextIdx: number) {
    const clamped = Math.max(0, Math.min(res.steps.length - 1, nextIdx));
    setRoundIdx(clamped);
    const s = res.steps[clamped];
    onHighlight(s.activeVertices ?? [], s.activeEdges ?? []);
  }

  return (
    <Panel elevation={2} className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display text-base font-bold text-text-primary">
          Bellman-Ford Relaxation Rounds
        </div>
        <span className="font-mono text-xs text-text-muted">
          Round {step.state.round} / {graph.vertices.length}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Button variant="secondary" size="sm" onClick={() => go(roundIdx - 1)} disabled={roundIdx === 0}>
          <span>Prev Round</span>
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => go(roundIdx + 1)}
          disabled={roundIdx >= res.steps.length - 1}
        >
          <span>Next Round</span>
        </Button>
      </div>

      <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs text-text-primary">
        {step.description}
      </div>

      <div className="overflow-x-auto rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
        <table className="w-full text-left">
          <thead>
            <tr className="text-text-muted">
              <th className="py-1 pr-2">Vertex</th>
              <th className="py-1 pr-2">Prev</th>
              <th className="py-1">Updated</th>
            </tr>
          </thead>
          <tbody>
            {graph.vertices.map((v) => {
              const prev = step.state.prevDistances[v.id];
              const cur = step.state.distances[v.id];
              const changed = prev !== cur;
              return (
                <tr key={v.id} className={changed ? "font-bold text-accent" : ""}>
                  <td className="py-1 pr-2">{v.label ?? v.id}</td>
                  <td className="py-1 pr-2 text-text-muted">{fmtDist(prev)}</td>
                  <td className="py-1">{fmtDist(cur)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {step.state.relaxedEdges.length > 0 && (
        <div className="space-y-1 rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
          <div className="text-text-muted">Relaxed edges this round:</div>
          {step.state.relaxedEdges.map((r, i) => (
            <div key={`${r.edgeId}-${i}`}>
              {r.from} -&gt; {r.to} (w={r.weight}): {fmtDist(r.oldDist)} -&gt; {fmtDist(r.newDist)}
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

function FloydWarshallMatrix({
  graph,
  onHighlight,
}: {
  graph: Graph;
  onHighlight: (vertices: VertexId[], edges: string[]) => void;
}) {
  const fw = useMemo(() => floydWarshall(graph), [graph]);
  // -1 = Initial matrix before any intermediate vertex
  const [stepIdx, setStepIdx] = useState(-1);

  const activeStep = stepIdx >= 0 ? fw.steps[stepIdx] : null;
  const matrix = activeStep ? activeStep.state.matrix : fw.initialMatrix;
  const changedSet = new Set(
    (activeStep?.state.changedCells ?? []).map(([r, c]) => `${r},${c}`)
  );

  function go(next: number) {
    const clamped = Math.max(-1, Math.min(fw.steps.length - 1, next));
    setStepIdx(clamped);
    if (clamped >= 0) {
      onHighlight([fw.steps[clamped].state.k], []);
    } else {
      onHighlight([], []);
    }
  }

  return (
    <Panel elevation={2} className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display text-base font-bold text-text-primary">
          Floyd-Warshall Distance Matrix
        </div>
        <span className="font-mono text-xs text-text-muted">
          {activeStep ? `Intermediate k = ${activeStep.state.k}` : "Initial (direct edges)"}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Button variant="secondary" size="sm" onClick={() => go(stepIdx - 1)} disabled={stepIdx === -1}>
          <span>Prev k</span>
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => go(stepIdx + 1)}
          disabled={stepIdx >= fw.steps.length - 1}
        >
          <span>Next k</span>
        </Button>
      </div>

      <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs text-text-primary">
        {activeStep ? activeStep.description : "Direct edge weights only (0 on diagonal, inf if no direct edge)."}
      </div>

      <div className="overflow-x-auto rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
        <table className="w-full text-center">
          <thead>
            <tr className="text-text-muted">
              <th className="p-1">From\To</th>
              {fw.order.map((id) => (
                <th key={id} className="p-1">
                  {id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, r) => (
              <tr key={fw.order[r]}>
                <td className="p-1 font-bold text-text-muted">{fw.order[r]}</td>
                {row.map((val, c) => {
                  const isChanged = changedSet.has(`${r},${c}`);
                  return (
                    <td
                      key={c}
                      className={`p-1 ${
                        isChanged ? "bg-accent font-bold text-accent-text" : "text-text-primary"
                      }`}
                    >
                      {fmtDist(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function HungarianMatrix({ costMatrix }: { costMatrix: number[][] }) {
  const trace = useMemo(() => hungarianWithTrace(costMatrix), [costMatrix]);
  const [phaseIdx, setPhaseIdx] = useState(0);

  const step = trace.steps[Math.min(phaseIdx, trace.steps.length - 1)];
  if (!step) return null;

  const selectedSet = new Set(step.selectedCells.map(([r, c]) => `${r},${c}`));

  return (
    <Panel elevation={2} className="space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display text-base font-bold text-text-primary">
          Hungarian Method: {step.title}
        </div>
        <span className="font-mono text-xs text-text-muted">
          Stage {phaseIdx + 1} / {trace.steps.length}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setPhaseIdx((p) => Math.max(0, p - 1))}
          disabled={phaseIdx === 0}
        >
          <span>Prev Stage</span>
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setPhaseIdx((p) => Math.min(trace.steps.length - 1, p + 1))}
          disabled={phaseIdx >= trace.steps.length - 1}
        >
          <span>Next Stage</span>
        </Button>
      </div>

      <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs text-text-primary">
        {step.description}
      </div>

      <div className="overflow-x-auto rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
        <table className="w-full text-center">
          <thead>
            <tr className="text-text-muted">
              <th className="p-1">W\J</th>
              {step.matrix[0]?.map((_, c) => (
                <th key={c} className="p-1">
                  J{c + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.matrix.map((row, r) => (
              <tr key={r}>
                <td className="p-1 font-bold text-text-muted">W{r + 1}</td>
                {row.map((val, c) => {
                  const chosen = selectedSet.has(`${r},${c}`);
                  return (
                    <td
                      key={c}
                      className={`p-1 ${
                        chosen
                          ? "bg-accent font-bold text-accent-text"
                          : val === 0
                            ? "font-bold text-accent"
                            : "text-text-primary"
                      }`}
                    >
                      {val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
