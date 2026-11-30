import { adjacencyList, degree, inDegree, outDegree } from "./basics";
import { dijkstra } from "./shortest-paths";
import { connectedComponents } from "./traversal";
import type { AlgorithmStep, Graph, VertexId } from "./types";

export interface EulerConditionResult {
  hasCircuit: boolean;
  hasPath: boolean;
  oddVertices: VertexId[];
}

export function eulerCondition(graph: Graph): EulerConditionResult {
  const nonIsolated = graph.vertices.filter((v) => degree(graph, v.id) > 0);
  if (nonIsolated.length === 0) {
    return { hasCircuit: true, hasPath: true, oddVertices: [] };
  }

  const comps = connectedComponents({
    vertices: nonIsolated,
    edges: graph.edges,
    directed: false,
  });
  if (comps.length > 1) {
    return { hasCircuit: false, hasPath: false, oddVertices: [] };
  }

  if (graph.directed) {
    let startCount = 0;
    let endCount = 0;
    const imbalanced: VertexId[] = [];
    for (const v of nonIsolated) {
      const diff = outDegree(graph, v.id) - inDegree(graph, v.id);
      if (diff === 1) {
        startCount++;
        imbalanced.push(v.id);
      } else if (diff === -1) {
        endCount++;
        imbalanced.push(v.id);
      } else if (diff !== 0) {
        imbalanced.push(v.id);
      }
    }
    const hasCircuit = imbalanced.length === 0;
    const hasPath = hasCircuit || (startCount === 1 && endCount === 1 && imbalanced.length === 2);
    return { hasCircuit, hasPath, oddVertices: imbalanced };
  }

  const oddVertices = nonIsolated.filter((v) => degree(graph, v.id) % 2 === 1).map((v) => v.id);
  return {
    hasCircuit: oddVertices.length === 0,
    hasPath: oddVertices.length === 0 || oddVertices.length === 2,
    oddVertices,
  };
}

export function hierholzer(
  graph: Graph,
  startId?: VertexId
): { path: VertexId[]; steps: AlgorithmStep<{ stack: VertexId[]; circuit: VertexId[] }>[] } {
  const cond = eulerCondition(graph);
  if (!cond.hasPath) return { path: [], steps: [] };

  const start =
    startId ??
    (cond.oddVertices.length > 0
      ? graph.directed
        ? cond.oddVertices.find((id) => outDegree(graph, id) - inDegree(graph, id) === 1) ?? cond.oddVertices[0]
        : cond.oddVertices[0]
      : graph.vertices.find((v) => degree(graph, v.id) > 0)?.id);

  if (!start) return { path: [], steps: [] };

  const adj = adjacencyList(graph);
  const usedEdge = new Set<string>();
  const stack: VertexId[] = [start];
  const circuit: VertexId[] = [];
  const steps: AlgorithmStep<{ stack: VertexId[]; circuit: VertexId[] }>[] = [];
  let stepCount = 0;

  while (stack.length > 0) {
    const u = stack[stack.length - 1];
    const next = (adj[u] ?? []).find((item) => !usedEdge.has(item.edge.id));
    if (next) {
      usedEdge.add(next.edge.id);
      stack.push(next.to);
      steps.push({
        step: stepCount++,
        description: `Traverse ${u} -> ${next.to}.`,
        activeVertices: [u, next.to],
        activeEdges: [next.edge.id],
        state: { stack: [...stack], circuit: [...circuit] },
      });
    } else {
      const done = stack.pop()!;
      circuit.push(done);
      steps.push({
        step: stepCount++,
        description: `Splice ${done} into circuit.`,
        activeVertices: [done],
        state: { stack: [...stack], circuit: [...circuit] },
      });
    }
  }

  return { path: circuit.reverse(), steps };
}

export function hamiltonianPath(graph: Graph, requireCycle = false): VertexId[] | null {
  const n = graph.vertices.length;
  if (n === 0) return null;
  const adj = new Map<VertexId, Set<VertexId>>();
  for (const v of graph.vertices) adj.set(v.id, new Set());
  for (const e of graph.edges) {
    adj.get(e.from)?.add(e.to);
    if (!graph.directed) adj.get(e.to)?.add(e.from);
  }

  const starts = requireCycle ? [graph.vertices[0].id] : graph.vertices.map((v) => v.id);

  for (const start of starts) {
    const path: VertexId[] = [start];
    const visited = new Set<VertexId>([start]);

    const search = (): boolean => {
      if (path.length === n) {
        if (!requireCycle) return true;
        return adj.get(path[n - 1])?.has(start) ?? false;
      }
      const cur = path[path.length - 1];
      for (const next of adj.get(cur) ?? []) {
        if (visited.has(next)) continue;
        visited.add(next);
        path.push(next);
        if (search()) return true;
        path.pop();
        visited.delete(next);
      }
      return false;
    };

    if (search()) {
      return requireCycle ? [...path, start] : path;
    }
  }
  return null;
}

export function hamiltonianCycle(graph: Graph): VertexId[] | null {
  return hamiltonianPath(graph, true);
}

export function tspBruteForce(graph: Graph, startId?: VertexId): { tour: VertexId[]; cost: number } | null {
  const n = graph.vertices.length;
  if (n < 2) return null;
  const start = startId ?? graph.vertices[0].id;
  const weightMap = new Map<string, number>();
  for (const e of graph.edges) {
    const w = e.weight ?? 1;
    weightMap.set(`${e.from}->${e.to}`, Math.min(w, weightMap.get(`${e.from}->${e.to}`) ?? Infinity));
    if (!graph.directed) {
      weightMap.set(`${e.to}->${e.from}`, Math.min(w, weightMap.get(`${e.to}->${e.from}`) ?? Infinity));
    }
  }

  const others = graph.vertices.map((v) => v.id).filter((id) => id !== start);
  let bestCost = Infinity;
  let bestTour: VertexId[] | null = null;

  function permute(prefix: VertexId[], remaining: VertexId[], acc: number) {
    if (acc >= bestCost) return;
    if (remaining.length === 0) {
      const back = weightMap.get(`${prefix[prefix.length - 1]}->${start}`);
      if (back !== undefined && acc + back < bestCost) {
        bestCost = acc + back;
        bestTour = [...prefix, start];
      }
      return;
    }
    const last = prefix[prefix.length - 1];
    for (let i = 0; i < remaining.length; i++) {
      const next = remaining[i];
      const w = weightMap.get(`${last}->${next}`);
      if (w === undefined) continue;
      permute(
        [...prefix, next],
        [...remaining.slice(0, i), ...remaining.slice(i + 1)],
        acc + w
      );
    }
  }

  permute([start], others, 0);
  return bestTour ? { tour: bestTour, cost: bestCost } : null;
}

export function tspNearestNeighbor(graph: Graph, startId?: VertexId): { tour: VertexId[]; cost: number } | null {
  const start = startId ?? graph.vertices[0]?.id;
  if (!start) return null;
  const adj = adjacencyList(graph);
  const visited = new Set<VertexId>([start]);
  const tour: VertexId[] = [start];
  let cost = 0;
  let cur = start;

  while (visited.size < graph.vertices.length) {
    let bestNext: { to: VertexId; w: number } | null = null;
    for (const { to, edge } of adj[cur] ?? []) {
      if (visited.has(to)) continue;
      const w = edge.weight ?? 1;
      if (!bestNext || w < bestNext.w) {
        bestNext = { to, w };
      }
    }
    if (!bestNext) return null;
    visited.add(bestNext.to);
    tour.push(bestNext.to);
    cost += bestNext.w;
    cur = bestNext.to;
  }

  const backEdge = (adj[cur] ?? []).find((item) => item.to === start);
  if (!backEdge) return null;
  tour.push(start);
  cost += backEdge.edge.weight ?? 1;
  return { tour, cost };
}

export function routeInspectionCost(graph: Graph): {
  baseWeight: number;
  extraWeight: number;
  totalCost: number;
  oddVertices: VertexId[];
} {
  const baseWeight = graph.edges.reduce((sum, e) => sum + (e.weight ?? 1), 0);
  const odd = graph.vertices.filter((v) => degree(graph, v.id) % 2 === 1).map((v) => v.id);
  if (odd.length === 0) {
    return { baseWeight, extraWeight: 0, totalCost: baseWeight, oddVertices: [] };
  }

  const dists = new Map<string, number>();
  for (const u of odd) {
    const res = dijkstra(graph, u);
    for (const v of odd) {
      dists.set(`${u}->${v}`, res.distances[v]);
    }
  }

  function minPairMatching(remaining: VertexId[]): number {
    if (remaining.length === 0) return 0;
    const first = remaining[0];
    let best = Infinity;
    for (let i = 1; i < remaining.length; i++) {
      const partner = remaining[i];
      const d = dists.get(`${first}->${partner}`) ?? Infinity;
      const rest = remaining.filter((_, idx) => idx !== 0 && idx !== i);
      best = Math.min(best, d + minPairMatching(rest));
    }
    return best;
  }

  const extraWeight = minPairMatching(odd);
  return {
    baseWeight,
    extraWeight,
    totalCost: baseWeight + extraWeight,
    oddVertices: odd,
  };
}


export function tspNearestNeighborWithTrace(
  graph: Graph,
  startId?: VertexId
): {
  tour: VertexId[];
  cost: number;
  steps: AlgorithmStep<{ tour: VertexId[]; cost: number }>[];
} | null {
  const res = tspNearestNeighbor(graph, startId);
  if (!res) return null;
  const steps: AlgorithmStep<{ tour: VertexId[]; cost: number }>[] = [];
  let acc = 0;
  for (let i = 0; i < res.tour.length; i++) {
    const partial = res.tour.slice(0, i + 1);
    const activeEdges: string[] = [];
    if (i > 0) {
      const u = res.tour[i - 1];
      const v = res.tour[i];
      const match = graph.edges.find(
        (e) => (e.from === u && e.to === v) || (!graph.directed && e.from === v && e.to === u)
      );
      if (match) {
        acc += match.weight ?? 1;
        activeEdges.push(match.id);
      }
    }
    steps.push({
      step: i,
      description:
        i === 0
          ? `Start tour at ${res.tour[0]}.`
          : i === res.tour.length - 1
            ? `Return to ${res.tour[i]} (total cost ${acc}).`
            : `Pick nearest unvisited neighbor ${res.tour[i]} (running cost ${acc}).`,
      activeVertices: [res.tour[i]],
      activeEdges,
      state: { tour: partial, cost: acc },
    });
  }
  return { ...res, steps };
}

export function tspOptimalWithTrace(
  graph: Graph,
  startId?: VertexId
): {
  tour: VertexId[];
  cost: number;
  steps: AlgorithmStep<{ tour: VertexId[]; cost: number }>[];
} | null {
  const res = tspBruteForce(graph, startId);
  if (!res) return null;
  const steps: AlgorithmStep<{ tour: VertexId[]; cost: number }>[] = [];
  let acc = 0;
  for (let i = 0; i < res.tour.length; i++) {
    const partial = res.tour.slice(0, i + 1);
    const activeEdges: string[] = [];
    if (i > 0) {
      const u = res.tour[i - 1];
      const v = res.tour[i];
      const match = graph.edges.find(
        (e) => (e.from === u && e.to === v) || (!graph.directed && e.from === v && e.to === u)
      );
      if (match) {
        acc += match.weight ?? 1;
        activeEdges.push(match.id);
      }
    }
    steps.push({
      step: i,
      description:
        i === 0
          ? `Optimal tour starts at ${res.tour[0]}.`
          : i === res.tour.length - 1
            ? `Close optimal tour at ${res.tour[i]} (total cost ${acc}).`
            : `Advance optimal tour to ${res.tour[i]} (running cost ${acc}).`,
      activeVertices: [res.tour[i]],
      activeEdges,
      state: { tour: partial, cost: acc },
    });
  }
  return { ...res, steps };
}
