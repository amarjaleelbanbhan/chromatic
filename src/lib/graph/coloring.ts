import { adjacencyList } from "./basics";
import type { AlgorithmStep, Graph, VertexId } from "./types";

export function isProperColoring(
  graph: Graph,
  coloring: Record<VertexId, number>
): { valid: boolean; conflicts: string[] } {
  const conflicts: string[] = [];
  for (const v of graph.vertices) {
    const color = coloring[v.id];
    // Reject NaN/Infinity/fractional values: NaN compares unequal to itself,
    // so without this check a crafted submission could "color" everything NaN.
    if (!Number.isInteger(color) || color < 0) {
      return { valid: false, conflicts: [] };
    }
  }
  for (const e of graph.edges) {
    if (e.from !== e.to && coloring[e.from] === coloring[e.to]) {
      conflicts.push(e.id);
    }
  }
  return { valid: conflicts.length === 0, conflicts };
}

export interface GreedyColoringResult {
  coloring: Record<VertexId, number>;
  colorsUsed: number;
  steps: AlgorithmStep<{ vertex: VertexId; color: number; coloring: Record<VertexId, number> }>[];
}

export function greedyColoring(graph: Graph, order?: VertexId[]): GreedyColoringResult {
  const adj = adjacencyList({ ...graph, directed: false });
  const seq = order ?? graph.vertices.map((v) => v.id);
  const coloring: Record<VertexId, number> = {};
  const steps: GreedyColoringResult["steps"] = [];

  seq.forEach((vId, idx) => {
    const used = new Set<number>();
    for (const { to } of adj[vId] ?? []) {
      if (coloring[to] !== undefined) used.add(coloring[to]);
    }
    let c = 0;
    while (used.has(c)) c++;
    coloring[vId] = c;
    steps.push({
      step: idx,
      description: `Assign color ${c + 1} to ${vId}.`,
      activeVertices: [vId],
      state: { vertex: vId, color: c, coloring: { ...coloring } },
    });
  });

  const colorsUsed = Object.values(coloring).length === 0 ? 0 : Math.max(...Object.values(coloring)) + 1;
  return { coloring, colorsUsed, steps };
}

export function exactChromaticNumber(graph: Graph): {
  chromaticNumber: number;
  coloring: Record<VertexId, number>;
} {
  const n = graph.vertices.length;
  if (n === 0) return { chromaticNumber: 0, coloring: {} };
  const adj = adjacencyList({ ...graph, directed: false });
  const ids = [...graph.vertices]
    .sort((a, b) => (adj[b.id]?.length ?? 0) - (adj[a.id]?.length ?? 0))
    .map((v) => v.id);

  function canColor(k: number): Record<VertexId, number> | null {
    const col: Record<VertexId, number> = {};
    function dfs(idx: number): boolean {
      if (idx === ids.length) return true;
      const u = ids[idx];
      for (let c = 0; c < k; c++) {
        let clash = false;
        for (const { to } of adj[u] ?? []) {
          if (col[to] === c) {
            clash = true;
            break;
          }
        }
        if (clash) continue;
        col[u] = c;
        if (dfs(idx + 1)) return true;
        delete col[u];
      }
      return false;
    }
    return dfs(0) ? col : null;
  }

  for (let k = 1; k <= n; k++) {
    const sol = canColor(k);
    if (sol) return { chromaticNumber: k, coloring: sol };
  }
  return { chromaticNumber: n, coloring: {} };
}

export function isProperEdgeColoring(
  graph: Graph,
  edgeColors: Record<string, number>
): { valid: boolean; conflictingVertices: VertexId[] } {
  for (const e of graph.edges) {
    const color = edgeColors[e.id];
    if (!Number.isInteger(color) || color < 0) {
      return { valid: false, conflictingVertices: [] };
    }
  }
  const conflicting = new Set<VertexId>();
  const incident = new Map<VertexId, Set<number>>();
  for (const v of graph.vertices) incident.set(v.id, new Set());

  for (const e of graph.edges) {
    const c = edgeColors[e.id];
    for (const endpoint of [e.from, e.to]) {
      const seen = incident.get(endpoint)!;
      if (seen.has(c)) {
        conflicting.add(endpoint);
      } else {
        seen.add(c);
      }
    }
  }

  return { valid: conflicting.size === 0, conflictingVertices: [...conflicting] };
}
