"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Playfield } from "@/components/graph";
import { Icon } from "@/components/icons";
import { AppShell } from "@/components/layout/AppShell";
import { Button, Panel } from "@/components/ui";
import {
  adjacencyList,
  adjacencyMatrix,
  connectedComponents,
  countEdgeCrossings,
  degreeSequence,
  eulerCondition,
  isBipartite,
  isTree,
  uniqueEdgeId,
  type Graph,
} from "@/lib/graph";
import type { MechanicAction, MechanicState } from "@/lib/mechanics";
import {
  exportGraphJson,
  layoutCircle,
  layoutGrid,
  MAX_IMPORTED_EDGES,
  MAX_IMPORTED_VERTICES,
  parseImportedGraphJson,
  SAMPLE_GRAPHS,
} from "@/lib/playground/samples";
import { useProgressStore } from "@/lib/progress/store";

function nextId(existing: string[]): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (const ch of letters) {
    if (!existing.includes(ch)) return ch;
  }
  return `V${existing.length + 1}`;
}

export default function PlaygroundPage() {
  const { settings } = useProgressStore();
  const [sampleId, setSampleId] = useState<string>(SAMPLE_GRAPHS[1].id);
  const [history, setHistory] = useState<Graph[]>(() => [SAMPLE_GRAPHS[1].graph]);
  const [cursor, setCursor] = useState(0);
  const [activeTool, setActiveTool] = useState<"drag" | "add-vertex" | "add-edge" | "delete">("add-edge");
  const [pendingStart, setPendingStart] = useState<string | null>(null);
  const [edgeWeight, setEdgeWeight] = useState<number>(2);
  const [statusMsg, setStatusMsg] = useState<string>(
    "Playground is isolated from your curriculum progress. Build, drag, or import any graph."
  );
  const [repMode, setRepMode] = useState<"matrix" | "list">("list");
  const fileRef = useRef<HTMLInputElement | null>(null);

  const graph = history[cursor];

  const pushGraph = useCallback(
    (next: Graph, msg: string) => {
      const sliced = history.slice(0, cursor + 1);
      setHistory([...sliced, next]);
      setCursor(sliced.length);
      setStatusMsg(msg);
    },
    [cursor, history]
  );

  const mechanicState: MechanicState = useMemo(
    () => ({
      mechanic: activeTool === "drag" ? "embed" : "build",
      graph,
      selectedVertices: [],
      selectedEdges: [],
      sequence: [],
      assignments: {},
      activeTool,
      pendingEdgeStart: pendingStart,
      activeColor: 0,
      moves: cursor,
      ledgerMessage: statusMsg,
    }),
    [activeTool, cursor, graph, pendingStart, statusMsg]
  );

  const handleAction = useCallback(
    (action: MechanicAction) => {
      if (action.type === "drag-vertex" && action.vertexId && action.x != null && action.y != null) {
        const updated: Graph = {
          ...graph,
          vertices: graph.vertices.map((v) =>
            v.id === action.vertexId
              ? { ...v, x: Math.max(40, Math.min(720, Math.round(action.x!))), y: Math.max(40, Math.min(420, Math.round(action.y!))) }
              : v
          ),
        };
        const copy = [...history];
        copy[cursor] = updated;
        setHistory(copy);
        return;
      }

      if (action.type === "tap-canvas" && activeTool === "add-vertex" && action.x != null && action.y != null) {
        if (graph.vertices.length >= MAX_IMPORTED_VERTICES) {
          setStatusMsg(`Vertex limit reached (${MAX_IMPORTED_VERTICES}). Delete one first.`);
          return;
        }
        const id = nextId(graph.vertices.map((v) => v.id));
        const next: Graph = {
          ...graph,
          vertices: [...graph.vertices, { id, label: id, x: Math.round(action.x), y: Math.round(action.y) }],
        };
        pushGraph(next, `Added vertex ${id}.`);
        return;
      }

      if (action.type === "tap-vertex" && action.vertexId) {
        const vid = action.vertexId;
        if (activeTool === "delete") {
          const next: Graph = {
            ...graph,
            vertices: graph.vertices.filter((v) => v.id !== vid),
            edges: graph.edges.filter((e) => e.from !== vid && e.to !== vid),
          };
          setPendingStart(null);
          pushGraph(next, `Removed vertex ${vid}.`);
          return;
        }
        if (activeTool === "add-edge") {
          if (!pendingStart) {
            setPendingStart(vid);
            setStatusMsg(`Edge start: ${vid}. Tap a second vertex.`);
            return;
          }
          if (graph.edges.length >= MAX_IMPORTED_EDGES) {
            setPendingStart(null);
            setStatusMsg(`Edge limit reached (${MAX_IMPORTED_EDGES}). Delete one first.`);
            return;
          }
          if (pendingStart === vid) {
            setPendingStart(null);
            setStatusMsg("Cancelled self-edge.");
            return;
          }
          const newEdge = {
            id: uniqueEdgeId(graph, pendingStart, vid, "pg"),
            from: pendingStart,
            to: vid,
            weight: edgeWeight,
            capacity: Math.max(1, edgeWeight),
          };
          setPendingStart(null);
          pushGraph(
            { ...graph, edges: [...graph.edges, newEdge] },
            `Added edge ${pendingStart} -> ${vid} (weight ${edgeWeight}).`
          );
        }
        return;
      }

      if (action.type === "tap-edge" && action.edgeId && activeTool === "delete") {
        pushGraph(
          { ...graph, edges: graph.edges.filter((e) => e.id !== action.edgeId) },
          "Deleted edge."
        );
      }
    },
    [activeTool, cursor, edgeWeight, graph, history, pendingStart, pushGraph]
  );

  const props = useMemo(() => {
    const comps = connectedComponents(graph);
    const bip = isBipartite(graph);
    const euler = eulerCondition(graph);
    return {
      degSeq: degreeSequence(graph),
      compCount: comps.length,
      tree: isTree(graph),
      bipartite: bip.bipartite,
      oddCycle: bip.oddCycle,
      eulerStatus: euler.hasCircuit ? "Circuit" : euler.hasPath ? "Open Trail" : "Neither",
      crossings: countEdgeCrossings(graph).count,
      matrix: adjacencyMatrix(graph),
      list: adjacencyList(graph),
    };
  }, [graph]);

  function loadSample(id: string) {
    const found = SAMPLE_GRAPHS.find((s) => s.id === id);
    if (!found) return;
    setSampleId(id);
    setPendingStart(null);
    setHistory([found.graph]);
    setCursor(0);
    setStatusMsg(`Loaded sample: ${found.name}.`);
  }

  function handleExport() {
    const blob = new Blob([exportGraphJson(graph)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "chromatic-playground-graph.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = parseImportedGraphJson(typeof reader.result === "string" ? reader.result : "");
      if (!res.ok) {
        setStatusMsg(`Import failed: ${res.error}`);
      } else {
        setPendingStart(null);
        pushGraph(res.graph, `Imported graph (${res.graph.vertices.length}V, ${res.graph.edges.length}E).`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <Panel elevation={1} className="p-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-extrabold text-text-primary">
                Graph Playground
              </h1>
              <p className="max-w-[60ch] text-sm text-text-muted">
                Construct arbitrary directed or weighted graphs, inspect structural properties live,
                and export or import JSON without affecting your 66-level curriculum progress.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleExport}>
                <Icon name="export" size={16} />
                <span>Export Graph</span>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <Icon name="import" size={16} />
                <span>Import Graph</span>
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
          </div>

          {/* Sample selector */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-text-muted">Samples:</span>
            {SAMPLE_GRAPHS.map((s) => (
              <Button
                key={s.id}
                variant={sampleId === s.id ? "primary" : "secondary"}
                size="sm"
                onClick={() => loadSample(s.id)}
              >
                <span>{s.name}</span>
              </Button>
            ))}
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <Playfield
              state={mechanicState}
              params={{}}
              showGlyphs={settings.colorBlindGlyphs}
              onAction={handleAction}
              onUndo={() => cursor > 0 && setCursor((c) => c - 1)}
            />

            {/* Playground Tool Bar */}
            <Panel elevation={1} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant={activeTool === "add-edge" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setPendingStart(null);
                    setActiveTool("add-edge");
                  }}
                >
                  <Icon name="addEdge" size={16} />
                  <span>Add Edge</span>
                </Button>
                <Button
                  variant={activeTool === "add-vertex" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setPendingStart(null);
                    setActiveTool("add-vertex");
                  }}
                >
                  <Icon name="addVertex" size={16} />
                  <span>Add Vertex</span>
                </Button>
                <Button
                  variant={activeTool === "drag" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setPendingStart(null);
                    setActiveTool("drag");
                  }}
                >
                  <Icon name="select" size={16} />
                  <span>Move</span>
                </Button>
                <Button
                  variant={activeTool === "delete" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => {
                    setPendingStart(null);
                    setActiveTool("delete");
                  }}
                >
                  <Icon name="delete" size={16} />
                  <span>Delete</span>
                </Button>

                <label className="flex items-center gap-1.5 font-mono text-xs text-text-muted">
                  <span>Weight:</span>
                  <input
                    type="number"
                    value={edgeWeight}
                    onChange={(e) => setEdgeWeight(Number(e.target.value) || 0)}
                    className="w-16 rounded-sm border-2 border-outline bg-surface-0 px-2 py-1 font-mono text-xs text-text-primary"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    pushGraph(
                      { ...graph, directed: !graph.directed },
                      `Switched to ${!graph.directed ? "directed" : "undirected"} mode.`
                    )
                  }
                >
                  <span>{graph.directed ? "Directed" : "Undirected"}</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => pushGraph(layoutCircle(graph), "Applied circular layout.")}
                >
                  <span>Circle</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => pushGraph(layoutGrid(graph), "Applied grid layout.")}
                >
                  <span>Grid</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={cursor === 0}
                  onClick={() => setCursor((c) => Math.max(0, c - 1))}
                >
                  <Icon name="undo" size={16} />
                  <span>Undo</span>
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={cursor >= history.length - 1}
                  onClick={() => setCursor((c) => Math.min(history.length - 1, c + 1))}
                >
                  <Icon name="redo" size={16} />
                  <span>Redo</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => loadSample(sampleId)}>
                  <Icon name="reset" size={16} />
                  <span>Restore</span>
                </Button>
              </div>
            </Panel>
          </div>

          {/* Live Structural Properties Inspector */}
          <aside className="lg:col-span-4">
            <Panel elevation={1} className="space-y-4 p-4">
              <h2 className="font-display text-lg font-bold text-text-primary">
                Structural Properties
              </h2>

              <div
                role="status"
                aria-live="polite"
                className="rounded-sm border-2 border-outline bg-surface-0 p-2.5 font-mono text-xs text-text-primary"
              >
                {statusMsg}
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
                  <div className="text-text-muted">|V| / |E|</div>
                  <div className="text-base font-bold text-text-primary">
                    {graph.vertices.length} / {graph.edges.length}
                  </div>
                </div>
                <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
                  <div className="text-text-muted">Components</div>
                  <div className="text-base font-bold text-text-primary">{props.compCount}</div>
                </div>
                <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
                  <div className="text-text-muted">Tree?</div>
                  <div className="text-base font-bold text-text-primary">
                    {props.tree ? "Yes" : "No"}
                  </div>
                </div>
                <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
                  <div className="text-text-muted">Bipartite?</div>
                  <div className="text-base font-bold text-text-primary">
                    {props.bipartite ? "Yes" : "No (odd cycle)"}
                  </div>
                </div>
                <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
                  <div className="text-text-muted">Eulerian</div>
                  <div className="text-base font-bold text-text-primary">{props.eulerStatus}</div>
                </div>
                <div className="rounded-sm border-2 border-outline bg-surface-2 p-2">
                  <div className="text-text-muted">Crossings</div>
                  <div className="text-base font-bold text-text-primary">{props.crossings}</div>
                </div>
              </div>

              <div className="rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
                <div className="text-text-muted">Degree sequence</div>
                <div className="mt-1 text-text-primary">[{props.degSeq.join(", ")}]</div>
                {!props.bipartite && props.oddCycle && (
                  <div className="mt-1 text-text-muted">
                    Odd cycle witness: {props.oddCycle.join(" - ")}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button
                    variant={repMode === "list" ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setRepMode("list")}
                  >
                    <span>Adjacency List</span>
                  </Button>
                  <Button
                    variant={repMode === "matrix" ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setRepMode("matrix")}
                  >
                    <span>Adjacency Matrix</span>
                  </Button>
                </div>

                {repMode === "list" ? (
                  <div className="max-h-44 overflow-y-auto rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
                    {Object.entries(props.list).map(([id, nbrs]) => (
                      <div key={id}>
                        <span className="font-bold">{id}:</span> [{nbrs.map((n) => n.to).join(", ")}]
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="max-h-44 overflow-auto rounded-sm border-2 border-outline bg-surface-0 p-2 font-mono text-xs">
                    <table className="w-full text-center">
                      <thead>
                        <tr>
                          <th />
                          {props.matrix.order.map((id) => (
                            <th key={id} className="px-1 text-text-muted">
                              {id}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {props.matrix.matrix.map((row, r) => (
                          <tr key={props.matrix.order[r]}>
                            <td className="font-bold text-text-muted">{props.matrix.order[r]}</td>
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
                )}
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
