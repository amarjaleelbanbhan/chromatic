import { adjacencyList } from "./basics";
import type { AlgorithmStep, Graph, VertexId } from "./types";

function buildAdjSet(graph: Graph): Map<VertexId, Set<VertexId>> {
  const adj = new Map<VertexId, Set<VertexId>>();
  for (const v of graph.vertices) adj.set(v.id, new Set());
  for (const e of graph.edges) {
    if (e.from === e.to) continue;
    adj.get(e.from)?.add(e.to);
    adj.get(e.to)?.add(e.from);
  }
  return adj;
}

export function verifyClique(graph: Graph, subset: VertexId[]): boolean {
  const unique = [...new Set(subset)];
  const adj = buildAdjSet(graph);
  for (const v of unique) {
    if (!adj.has(v)) return false;
  }
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      if (!adj.get(unique[i])?.has(unique[j])) return false;
    }
  }
  return true;
}

export function maxClique(graph: Graph): VertexId[] {
  const ids = graph.vertices.map((v) => v.id);
  const adj = buildAdjSet(graph);
  let best: VertexId[] = [];

  function backtrack(idx: number, current: VertexId[]) {
    if (current.length > best.length) best = [...current];
    if (current.length + (ids.length - idx) <= best.length) return;
    for (let i = idx; i < ids.length; i++) {
      const cand = ids[i];
      if (current.every((u) => adj.get(u)?.has(cand))) {
        current.push(cand);
        backtrack(i + 1, current);
        current.pop();
      }
    }
  }

  backtrack(0, []);
  return best;
}

export function verifyIndependentSet(graph: Graph, subset: VertexId[]): boolean {
  const unique = [...new Set(subset)];
  const adj = buildAdjSet(graph);
  for (const v of unique) {
    if (!adj.has(v)) return false;
  }
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      if (adj.get(unique[i])?.has(unique[j])) return false;
    }
  }
  return true;
}

export function maxIndependentSet(graph: Graph): VertexId[] {
  const ids = graph.vertices.map((v) => v.id);
  const adj = buildAdjSet(graph);
  let best: VertexId[] = [];

  function backtrack(idx: number, current: VertexId[]) {
    if (current.length > best.length) best = [...current];
    if (current.length + (ids.length - idx) <= best.length) return;
    for (let i = idx; i < ids.length; i++) {
      const cand = ids[i];
      if (current.every((u) => !adj.get(u)?.has(cand))) {
        current.push(cand);
        backtrack(i + 1, current);
        current.pop();
      }
    }
  }

  backtrack(0, []);
  return best;
}

export function verifyVertexCover(graph: Graph, subset: VertexId[]): boolean {
  const cover = new Set(subset);
  for (const e of graph.edges) {
    if (!cover.has(e.from) && !cover.has(e.to)) return false;
  }
  return true;
}

export function minVertexCover(graph: Graph): VertexId[] {
  const mis = new Set(maxIndependentSet(graph));
  return graph.vertices.map((v) => v.id).filter((id) => !mis.has(id));
}

export function verifyDominatingSet(graph: Graph, subset: VertexId[]): boolean {
  const dom = new Set(subset);
  const adj = adjacencyList({ ...graph, directed: false });
  for (const v of graph.vertices) {
    if (dom.has(v.id)) continue;
    const covered = (adj[v.id] ?? []).some((item) => dom.has(item.to));
    if (!covered) return false;
  }
  return true;
}

export function minDominatingSet(graph: Graph): VertexId[] {
  const ids = graph.vertices.map((v) => v.id);
  let best: VertexId[] = [...ids];

  function backtrack(idx: number, current: VertexId[]) {
    if (current.length >= best.length) return;
    if (verifyDominatingSet(graph, current)) {
      best = [...current];
      return;
    }
    if (idx === ids.length) return;
    current.push(ids[idx]);
    backtrack(idx + 1, current);
    current.pop();
    backtrack(idx + 1, current);
  }

  backtrack(0, []);
  return best;
}


export function greedyDominatingSet(graph: Graph): {
  chosen: VertexId[];
  steps: AlgorithmStep<{ chosen: VertexId[]; dominated: VertexId[] }>[];
} {
  const adj = adjacencyList({ ...graph, directed: false });
  const dominated = new Set<VertexId>();
  const chosen: VertexId[] = [];
  const steps: AlgorithmStep<{ chosen: VertexId[]; dominated: VertexId[] }>[] = [];
  let stepCount = 0;

  while (dominated.size < graph.vertices.length) {
    let bestV: VertexId | null = null;
    let bestGain = -1;
    for (const v of graph.vertices) {
      if (chosen.includes(v.id)) continue;
      let gain = dominated.has(v.id) ? 0 : 1;
      for (const { to } of adj[v.id] ?? []) {
        if (!dominated.has(to)) gain += 1;
      }
      if (gain > bestGain) {
        bestGain = gain;
        bestV = v.id;
      }
    }
    if (!bestV) break;
    chosen.push(bestV);
    dominated.add(bestV);
    for (const { to } of adj[bestV] ?? []) dominated.add(to);
    steps.push({
      step: stepCount++,
      description: `Greedy picks ${bestV} (covers ${bestGain} new vertex/vertices; ${dominated.size}/${graph.vertices.length} dominated).`,
      activeVertices: [bestV],
      state: { chosen: [...chosen], dominated: [...dominated] },
    });
  }

  return { chosen, steps };
}
