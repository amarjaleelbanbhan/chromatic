import { adjacencyList, compareVertexIds } from "./basics";
import type { AlgorithmStep, Graph, VertexId } from "./types";

export type EdgeClassification = "tree" | "back" | "forward" | "cross";

export interface TraversalResult {
  order: VertexId[];
  parent: Record<VertexId, VertexId | null>;
  distances: Record<VertexId, number>;
  edgeClasses: Record<string, EdgeClassification>;
  steps: AlgorithmStep<{
    frontier: VertexId[];
    visited: VertexId[];
    current: VertexId | null;
  }>[];
}

export function bfs(graph: Graph, startId: VertexId): TraversalResult {
  const adj = adjacencyList(graph);
  const visited = new Set<VertexId>();
  const order: VertexId[] = [];
  const parent: Record<VertexId, VertexId | null> = {};
  const distances: Record<VertexId, number> = {};
  const edgeClasses: Record<string, EdgeClassification> = {};
  const steps: TraversalResult["steps"] = [];

  if (!adj[startId]) {
    return { order, parent, distances, edgeClasses, steps };
  }

  const queue: VertexId[] = [startId];
  visited.add(startId);
  parent[startId] = null;
  distances[startId] = 0;

  let stepCount = 0;
  steps.push({
    step: stepCount++,
    description: `Enqueue start vertex ${startId}.`,
    activeVertices: [startId],
    state: { frontier: [...queue], visited: [...visited], current: null },
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    order.push(current);

    const neighbors = [...(adj[current] ?? [])].sort((a, b) => compareVertexIds(a.to, b.to));
    const newlyQueued: VertexId[] = [];
    const activeEdges: string[] = [];

    for (const { to, edge } of neighbors) {
      if (!visited.has(to)) {
        visited.add(to);
        parent[to] = current;
        distances[to] = distances[current] + 1;
        edgeClasses[edge.id] = "tree";
        queue.push(to);
        newlyQueued.push(to);
        activeEdges.push(edge.id);
      } else if (!edgeClasses[edge.id]) {
        edgeClasses[edge.id] = "cross";
      }
    }

    steps.push({
      step: stepCount++,
      description:
        newlyQueued.length > 0
          ? `Visit ${current}; enqueue ${newlyQueued.join(", ")}.`
          : `Visit ${current}; no unvisited neighbors.`,
      activeVertices: [current, ...newlyQueued],
      activeEdges,
      state: { frontier: [...queue], visited: [...visited], current },
    });
  }

  return { order, parent, distances, edgeClasses, steps };
}

export function dfs(graph: Graph, startId: VertexId): TraversalResult {
  const adj = adjacencyList(graph);
  const state = new Map<VertexId, "unvisited" | "visiting" | "done">();
  for (const v of graph.vertices) state.set(v.id, "unvisited");

  const order: VertexId[] = [];
  const parent: Record<VertexId, VertexId | null> = {};
  const distances: Record<VertexId, number> = {};
  const edgeClasses: Record<string, EdgeClassification> = {};
  const steps: TraversalResult["steps"] = [];
  const disc = new Map<VertexId, number>();
  const stack: VertexId[] = [];

  if (!adj[startId]) {
    return { order, parent, distances, edgeClasses, steps };
  }

  let time = 0;
  let stepCount = 0;

  function visit(u: VertexId, p: VertexId | null, depth: number) {
    state.set(u, "visiting");
    disc.set(u, ++time);
    parent[u] = p;
    distances[u] = depth;
    order.push(u);
    stack.push(u);

    steps.push({
      step: stepCount++,
      description: `Enter ${u} (depth ${depth}).`,
      activeVertices: [u],
      state: { frontier: [...stack], visited: [...order], current: u },
    });

    const neighbors = [...(adj[u] ?? [])].sort((a, b) => compareVertexIds(a.to, b.to));
    for (const { to, edge } of neighbors) {
      const s = state.get(to);
      if (s === "unvisited") {
        edgeClasses[edge.id] = "tree";
        visit(to, u, depth + 1);
      } else if (s === "visiting" && (graph.directed || to !== p)) {
        if (!edgeClasses[edge.id]) edgeClasses[edge.id] = "back";
      } else if (s === "done" && !edgeClasses[edge.id]) {
        const dU = disc.get(u) ?? 0;
        const dTo = disc.get(to) ?? 0;
        edgeClasses[edge.id] = dU < dTo ? "forward" : "cross";
      }
    }

    state.set(u, "done");
    stack.pop();
    steps.push({
      step: stepCount++,
      description: `Backtrack from ${u}.`,
      activeVertices: [u],
      state: { frontier: [...stack], visited: [...order], current: stack[stack.length - 1] ?? null },
    });
  }

  visit(startId, null, 0);
  return { order, parent, distances, edgeClasses, steps };
}

export function connectedComponents(graph: Graph): VertexId[][] {
  const undirected: Graph = { ...graph, directed: false };
  const adj = adjacencyList(undirected);
  const visited = new Set<VertexId>();
  const components: VertexId[][] = [];

  for (const v of graph.vertices) {
    if (visited.has(v.id)) continue;
    const comp: VertexId[] = [];
    const queue: VertexId[] = [v.id];
    visited.add(v.id);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(cur);
      for (const { to } of adj[cur] ?? []) {
        if (!visited.has(to)) {
          visited.add(to);
          queue.push(to);
        }
      }
    }
    components.push(comp);
  }
  return components;
}

export function findBridges(graph: Graph): string[] {
  const undirected: Graph = { ...graph, directed: false };
  const adj = adjacencyList(undirected);
  const disc = new Map<VertexId, number>();
  const low = new Map<VertexId, number>();
  const bridges: string[] = [];
  let timer = 0;

  function dfsBridge(u: VertexId, parentEdgeId: string | null) {
    disc.set(u, ++timer);
    low.set(u, timer);
    for (const { to, edge } of adj[u] ?? []) {
      if (edge.id === parentEdgeId) continue;
      if (!disc.has(to)) {
        dfsBridge(to, edge.id);
        low.set(u, Math.min(low.get(u)!, low.get(to)!));
        if (low.get(to)! > disc.get(u)!) {
          bridges.push(edge.id);
        }
      } else {
        low.set(u, Math.min(low.get(u)!, disc.get(to)!));
      }
    }
  }

  for (const v of graph.vertices) {
    if (!disc.has(v.id)) dfsBridge(v.id, null);
  }
  return bridges;
}

export function findArticulationPoints(graph: Graph): VertexId[] {
  const undirected: Graph = { ...graph, directed: false };
  const adj = adjacencyList(undirected);
  const disc = new Map<VertexId, number>();
  const low = new Map<VertexId, number>();
  const ap = new Set<VertexId>();
  let timer = 0;

  function dfsAp(u: VertexId, parent: VertexId | null) {
    disc.set(u, ++timer);
    low.set(u, timer);
    let children = 0;

    for (const { to } of adj[u] ?? []) {
      if (to === parent) continue;
      if (!disc.has(to)) {
        children += 1;
        dfsAp(to, u);
        low.set(u, Math.min(low.get(u)!, low.get(to)!));
        if (parent === null && children > 1) ap.add(u);
        if (parent !== null && low.get(to)! >= disc.get(u)!) ap.add(u);
      } else {
        low.set(u, Math.min(low.get(u)!, disc.get(to)!));
      }
    }
  }

  for (const v of graph.vertices) {
    if (!disc.has(v.id)) dfsAp(v.id, null);
  }
  return [...ap];
}
