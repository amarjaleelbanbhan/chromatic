import { adjacencyList } from "./basics";
import type { AlgorithmStep, Graph, VertexId } from "./types";

export interface ShortestPathResult {
  distances: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  order: VertexId[];
  steps: AlgorithmStep<{
    distances: Record<VertexId, number>;
    visited: VertexId[];
    current: VertexId | null;
  }>[];
}

export function dijkstra(graph: Graph, startId: VertexId): ShortestPathResult {
  const adj = adjacencyList(graph);
  const distances: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  const visited = new Set<VertexId>();
  const order: VertexId[] = [];
  const steps: ShortestPathResult["steps"] = [];

  for (const v of graph.vertices) {
    distances[v.id] = v.id === startId ? 0 : Infinity;
    parent[v.id] = null;
  }

  let stepCount = 0;
  while (visited.size < graph.vertices.length) {
    let best: VertexId | null = null;
    for (const v of graph.vertices) {
      if (visited.has(v.id)) continue;
      if (best === null || distances[v.id] < distances[best]) {
        best = v.id;
      }
    }
    if (best === null || distances[best] === Infinity) break;

    visited.add(best);
    order.push(best);
    const activeEdges: string[] = [];

    for (const { to, edge } of adj[best] ?? []) {
      // Never mutate a distance that was already settled.
      if (visited.has(to)) continue;
      const w = edge.weight ?? 1;
      if (distances[best] + w < distances[to]) {
        distances[to] = distances[best] + w;
        parent[to] = best;
        activeEdges.push(edge.id);
      }
    }

    steps.push({
      step: stepCount++,
      description: `Settle ${best} at distance ${distances[best]}.`,
      activeVertices: [best],
      activeEdges,
      state: { distances: { ...distances }, visited: [...visited], current: best },
    });
  }

  return { distances, parent, order, steps };
}

export interface RelaxedEdgeEvent {
  edgeId: string;
  from: VertexId;
  to: VertexId;
  weight: number;
  oldDist: number;
  newDist: number;
}

export interface BellmanFordResult {
  distances: Record<VertexId, number>;
  parent: Record<VertexId, VertexId | null>;
  hasNegativeCycle: boolean;
  steps: AlgorithmStep<{
    round: number;
    prevDistances: Record<VertexId, number>;
    distances: Record<VertexId, number>;
    relaxedEdges: RelaxedEdgeEvent[];
    isNegativeCycleCheck: boolean;
    negativeCycleDetected: boolean;
  }>[];
}

export function bellmanFord(graph: Graph, startId: VertexId): BellmanFordResult {
  const distances: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  const steps: BellmanFordResult["steps"] = [];

  for (const v of graph.vertices) {
    distances[v.id] = v.id === startId ? 0 : Infinity;
    parent[v.id] = null;
  }

  const directedEdges = graph.directed
    ? graph.edges
    : graph.edges.flatMap((e) => [e, { ...e, id: `${e.id}-rev`, from: e.to, to: e.from }]);

  const n = graph.vertices.length;
  for (let round = 1; round <= n - 1; round++) {
    const prevDistances = { ...distances };
    const relaxedEdges: RelaxedEdgeEvent[] = [];
    for (const e of directedEdges) {
      const w = e.weight ?? 1;
      if (distances[e.from] !== Infinity && distances[e.from] + w < distances[e.to]) {
        const oldDist = distances[e.to];
        const newDist = distances[e.from] + w;
        distances[e.to] = newDist;
        parent[e.to] = e.from;
        relaxedEdges.push({ edgeId: e.id, from: e.from, to: e.to, weight: w, oldDist, newDist });
      }
    }
    steps.push({
      step: round - 1,
      description:
        relaxedEdges.length > 0
          ? `Round ${round}: relaxed ${relaxedEdges.length} edge(s).`
          : `Round ${round}: no edges improved (converged).`,
      activeVertices: [...new Set(relaxedEdges.map((r) => r.to))],
      activeEdges: relaxedEdges.map((r) => r.edgeId),
      state: {
        round,
        prevDistances,
        distances: { ...distances },
        relaxedEdges,
        isNegativeCycleCheck: false,
        negativeCycleDetected: false,
      },
    });
    if (relaxedEdges.length === 0) break;
  }

  const prevCheck = { ...distances };
  const negRelaxed: RelaxedEdgeEvent[] = [];
  for (const e of directedEdges) {
    const w = e.weight ?? 1;
    if (distances[e.from] !== Infinity && distances[e.from] + w < distances[e.to]) {
      negRelaxed.push({
        edgeId: e.id,
        from: e.from,
        to: e.to,
        weight: w,
        oldDist: distances[e.to],
        newDist: distances[e.from] + w,
      });
    }
  }
  const hasNegativeCycle = negRelaxed.length > 0;
  steps.push({
    step: steps.length,
    description: hasNegativeCycle
      ? `Round ${n} check: edge ${negRelaxed[0].from}->${negRelaxed[0].to} still relaxes — negative cycle detected.`
      : `Round ${n} check: no further relaxations — no reachable negative cycle.`,
    activeVertices: negRelaxed.map((r) => r.to),
    activeEdges: negRelaxed.map((r) => r.edgeId),
    state: {
      round: n,
      prevDistances: prevCheck,
      distances: { ...distances },
      relaxedEdges: negRelaxed,
      isNegativeCycleCheck: true,
      negativeCycleDetected: hasNegativeCycle,
    },
  });

  return { distances, parent, hasNegativeCycle, steps };
}

export interface FloydWarshallResult {
  order: VertexId[];
  initialMatrix: number[][];
  matrix: number[][];
  steps: AlgorithmStep<{
    k: VertexId;
    kIndex: number;
    prevMatrix: number[][];
    matrix: number[][];
    changedCells: [number, number][];
  }>[];
}

export function floydWarshall(graph: Graph): FloydWarshallResult {
  const order = graph.vertices.map((v) => v.id);
  const idx = new Map<VertexId, number>(order.map((id, i) => [id, i]));
  const n = order.length;
  const dist: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity))
  );

  for (const e of graph.edges) {
    const u = idx.get(e.from);
    const v = idx.get(e.to);
    if (u === undefined || v === undefined) continue;
    const w = e.weight ?? 1;
    dist[u][v] = Math.min(dist[u][v], w);
    if (!graph.directed) dist[v][u] = Math.min(dist[v][u], w);
  }

  const initialMatrix = dist.map((row) => [...row]);
  const steps: FloydWarshallResult["steps"] = [];

  for (let k = 0; k < n; k++) {
    const prevMatrix = dist.map((row) => [...row]);
    const changedCells: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
          changedCells.push([i, j]);
        }
      }
    }
    steps.push({
      step: k,
      description:
        changedCells.length > 0
          ? `Allow intermediate ${order[k]}: updated ${changedCells.length} pair(s).`
          : `Allow intermediate ${order[k]}: no shorter pairs found.`,
      activeVertices: [order[k]],
      state: {
        k: order[k],
        kIndex: k,
        prevMatrix,
        matrix: dist.map((row) => [...row]),
        changedCells,
      },
    });
  }

  return { order, initialMatrix, matrix: dist, steps };
}

export interface AStarResult {
  path: VertexId[];
  cost: number;
  explored: VertexId[];
  steps: AlgorithmStep<{
    current: VertexId;
    gScore: Record<VertexId, number>;
    fScore: Record<VertexId, number>;
    explored: VertexId[];
  }>[];
}

export function aStar(
  graph: Graph,
  startId: VertexId,
  goalId: VertexId,
  heuristic: (u: VertexId, goal: VertexId, graph: Graph) => number
): AStarResult {
  const adj = adjacencyList(graph);
  // Without non-negative weights a reachable negative cycle re-opens vertices
  // forever. Fail closed rather than freezing the browser.
  if (graph.edges.some((e) => (e.weight ?? 1) < 0)) {
    return { path: [], cost: Infinity, explored: [], steps: [] };
  }
  const gScore: Record<VertexId, number> = {};
  const fScore: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  for (const v of graph.vertices) {
    gScore[v.id] = Infinity;
    fScore[v.id] = Infinity;
    parent[v.id] = null;
  }
  gScore[startId] = 0;
  fScore[startId] = heuristic(startId, goalId, graph);

  const open = new Set<VertexId>([startId]);
  const explored: VertexId[] = [];
  const steps: AStarResult["steps"] = [];
  let stepCount = 0;

  while (open.size > 0) {
    let current: VertexId | null = null;
    for (const id of open) {
      if (current === null || fScore[id] < fScore[current]) {
        current = id;
      }
    }
    if (!current) break;

    open.delete(current);
    explored.push(current);

    steps.push({
      step: stepCount++,
      description: `Expand ${current} (g=${gScore[current]}, f=${fScore[current].toFixed(1)}).`,
      activeVertices: [current],
      state: {
        current,
        gScore: { ...gScore },
        fScore: { ...fScore },
        explored: [...explored],
      },
    });

    if (current === goalId) {
      const path: VertexId[] = [];
      let cur: VertexId | null = goalId;
      while (cur !== null) {
        path.unshift(cur);
        cur = parent[cur];
      }
      return { path, cost: gScore[goalId], explored, steps };
    }

    for (const { to, edge } of adj[current] ?? []) {
      const tentative = gScore[current] + (edge.weight ?? 1);
      if (tentative < gScore[to]) {
        parent[to] = current;
        gScore[to] = tentative;
        fScore[to] = tentative + heuristic(to, goalId, graph);
        open.add(to);
      }
    }
  }

  return { path: [], cost: Infinity, explored, steps };
}
