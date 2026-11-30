"use client";

import { useEffect, useId, useState } from "react";
import { Icon } from "@/components/icons";
import { Button, Panel } from "@/components/ui";
import {
  adjacencyList,
  adjacencyMatrix,
  bfs,
  countEdgeCrossings,
  degree,
  dfs,
  dijkstra,
  greedyColoring,
  inDegree,
  outDegree,
  type Graph,
  type VertexId,
} from "@/lib/graph";
import type { MechanicAction, MechanicState } from "@/lib/mechanics";

interface LedgerProps {
  state: MechanicState;
  params: Record<string, unknown>;
  feedback: { valid: boolean; message: string } | null;
  onAction: (action: MechanicAction) => void;
  onSubmit: () => void;
}

export function Ledger({ state, params, feedback, onAction, onSubmit }: LedgerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const numericInputId = useId();
  const [numDraft, setNumDraft] = useState<string>(
    state.numericAnswer !== undefined ? String(state.numericAnswer) : ""
  );

  useEffect(() => {
    setNumDraft(state.numericAnswer !== undefined ? String(state.numericAnswer) : "");
  }, [state.numericAnswer]);

  const g = state.graph;
  const kind = String(params.validationKind ?? "");
  const inputLabel = typeof params.inputLabel === "string" ? params.inputLabel : null;
  const choices = Array.isArray(params.choices)
    ? (params.choices as { id: string; label: string }[])
    : null;
  const boolOptions = Array.isArray(params.boolOptions)
    ? (params.boolOptions as [string, string])
    : null;
  const allowImpossible = Boolean(params.allowImpossibleButton);

  return (
    <Panel elevation={1} className="flex flex-col p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name={kind.includes("dfs") ? "stack" : "queue"} size={18} />
          <h2 className="font-display text-lg font-bold text-text-primary">Ledger</h2>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="font-mono text-xs text-text-muted underline lg:hidden"
        >
          {collapsed ? "Expand" : "Hide"}
        </button>
      </div>

      {!collapsed && (
        <div className="space-y-4">
          {/* Live status announcement */}
          <div
            role="status"
            aria-live="polite"
            className="rounded-md border-3 border-outline bg-surface-0 px-3 py-2.5 font-mono text-xs text-text-primary"
          >
            {feedback ? feedback.message : state.ledgerMessage}
          </div>

          {/* Core live telemetry */}
          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
              <div className="text-text-muted">|V|</div>
              <div className="text-base font-bold text-text-primary">{g.vertices.length}</div>
            </div>
            <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
              <div className="text-text-muted">|E|</div>
              <div className="text-base font-bold text-text-primary">{g.edges.length}</div>
            </div>
            <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
              <div className="text-text-muted">Crossings</div>
              <div className="text-base font-bold text-text-primary">
                {countEdgeCrossings(g).count}
              </div>
            </div>
          </div>

          {/* Degree table */}
          <div className="max-h-40 overflow-y-auto rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
            <div className="mb-1 text-text-muted">
              {g.directed ? "Vertex (in / out)" : "Vertex degrees"}
            </div>
            <div className="grid grid-cols-2 gap-1">
              {g.vertices.map((v) => (
                <div key={v.id} className="flex justify-between px-1 py-0.5">
                  <span className="font-bold text-text-primary">{v.label ?? v.id}</span>
                  <span className="text-text-muted">
                    {g.directed
                      ? `${inDegree(g, v.id)} / ${outDegree(g, v.id)}`
                      : `deg ${degree(g, v.id)}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Representation helper for red-6 */}
          {kind === "build-from-representation" && Boolean(params.targetGraph) && (
            <RepresentationPanel
              target={params.targetGraph as Graph}
              mode={String(params.representation ?? "matrix")}
            />
          )}

          {/* Comparison readout for compare levels */}
          {kind === "compare-bfs-dfs" && typeof params.startVertex === "string" && (
            <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs space-y-1">
              <div>
                BFS order: {bfs(g, params.startVertex).order.join(" -> ")}
              </div>
              <div>
                DFS order: {dfs(g, params.startVertex).order.join(" -> ")}
              </div>
            </div>
          )}

          {kind === "compare-greedy-coloring" && Array.isArray(params.goodOrder) && Array.isArray(params.badOrder) && (
            <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs space-y-1">
              <div>
                Order A colors: {greedyColoring(g, params.goodOrder as VertexId[]).colorsUsed}
              </div>
              <div>
                Order B colors: {greedyColoring(g, params.badOrder as VertexId[]).colorsUsed}
              </div>
            </div>
          )}

          {kind === "traverse-dijkstra" && typeof params.startVertex === "string" && (
            <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
              <div className="text-text-muted mb-1">Settled sequence</div>
              <div>{state.sequence.join(" -> ") || "None"}</div>
              <div className="mt-1 text-text-muted">
                Reachable: {dijkstra(g, params.startVertex).order.length}
              </div>
            </div>
          )}

          {state.sequence.length > 0 && kind !== "traverse-dijkstra" && (
            <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
              <div className="text-text-muted mb-1">Sequence</div>
              <div>{state.sequence.join(" -> ")}</div>
            </div>
          )}

          {/* Interactive answer controls when required by level */}
          {inputLabel && (
            <div className="space-y-1.5">
              <label
                htmlFor={numericInputId}
                className="block font-mono text-xs font-bold text-text-primary"
              >
                {inputLabel}
              </label>
              <input
                id={numericInputId}
                type="number"
                value={numDraft}
                inputMode="numeric"
                step={1}
                onChange={(e) => {
                  const raw = e.target.value;
                  setNumDraft(raw);
                  if (raw === "") {
                    // Clearing the field must clear the stored answer, otherwise
                    // "Check Answer" would silently validate the old value.
                    onAction({ type: "set-number", value: undefined });
                    return;
                  }
                  const parsed = Number(raw);
                  if (!Number.isNaN(parsed)) {
                    onAction({ type: "set-number", value: parsed });
                  }
                }}
                className="min-h-[44px] w-full rounded-md border-3 border-outline bg-surface-0 px-3 font-mono text-base text-text-primary focus:outline focus:outline-2 focus:outline-accent"
                placeholder="Enter value"
              />
            </div>
          )}

          {choices && (
            <div className="space-y-2">
              {choices.map((c) => (
                <Button
                  key={c.id}
                  variant={state.choiceAnswer === c.id ? "primary" : "secondary"}
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => onAction({ type: "set-choice", choice: c.id })}
                >
                  <span>{c.label}</span>
                </Button>
              ))}
            </div>
          )}

          {boolOptions && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button
                variant={state.boolAnswer === true ? "primary" : "secondary"}
                size="sm"
                onClick={() => onAction({ type: "set-bool", boolValue: true })}
              >
                <span>{boolOptions[0]}</span>
              </Button>
              <Button
                variant={state.boolAnswer === false ? "primary" : "secondary"}
                size="sm"
                onClick={() => onAction({ type: "set-bool", boolValue: false })}
              >
                <span>{boolOptions[1]}</span>
              </Button>
            </div>
          )}

          {allowImpossible && (
            <Button
              variant={state.boolAnswer === false ? "primary" : "secondary"}
              size="sm"
              className="w-full"
              onClick={() => onAction({ type: "set-bool", boolValue: false })}
            >
              <span>Declare Impossible</span>
            </Button>
          )}

          <Button variant="primary" size="md" className="w-full" onClick={onSubmit}>
            <Icon name="check" size={18} fillColor="var(--accent-text)" />
            <span>Check Answer</span>
          </Button>
        </div>
      )}
    </Panel>
  );
}

function RepresentationPanel({ target, mode }: { target: Graph; mode: string }) {
  if (mode === "list") {
    const list = adjacencyList(target);
    return (
      <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
        <div className="mb-1 text-text-muted">Target Adjacency List</div>
        {Object.entries(list).map(([id, nbrs]) => (
          <div key={id}>
            <span className="font-bold">{id}:</span> [{nbrs.map((n) => n.to).join(", ")}]
          </div>
        ))}
      </div>
    );
  }
  const { order, matrix } = adjacencyMatrix(target);
  return (
    <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
      <div className="mb-1 text-text-muted">Target Adjacency Matrix</div>
      <div className="overflow-x-auto">
        <table className="w-full text-center">
          <thead>
            <tr>
              <th />
              {order.map((id) => (
                <th key={id} className="px-1 text-text-muted">
                  {id}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, r) => (
              <tr key={order[r]}>
                <td className="font-bold text-text-muted">{order[r]}</td>
                {row.map((cell, c) => (
                  <td key={c} className="px-1">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
