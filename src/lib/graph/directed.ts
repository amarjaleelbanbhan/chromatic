import { adjacencyList, compareVertexIds, inDegree } from "./basics";
import type { AlgorithmStep, Graph, VertexId } from "./types";

export function hasDirectedCycle(graph: Graph): { hasCycle: boolean; cycle: VertexId[] | null } {
  const adj = adjacencyList(graph);
  const color = new Map<VertexId, 0 | 1 | 2>();
  const parent = new Map<VertexId, VertexId | null>();
  for (const v of graph.vertices) color.set(v.id, 0);

  let foundCycle: VertexId[] | null = null;

  function dfs(u: VertexId): boolean {
    color.set(u, 1);
    for (const { to } of adj[u] ?? []) {
      const c = color.get(to) ?? 0;
      if (c === 1) {
        const cyc: VertexId[] = [to];
        let cur: VertexId | null | undefined = u;
        while (cur && cur !== to) {
          cyc.push(cur);
          cur = parent.get(cur);
        }
        cyc.push(to);
        foundCycle = cyc.reverse();
        return true;
      }
      if (c === 0) {
        parent.set(to, u);
        if (dfs(to)) return true;
      }
    }
    color.set(u, 2);
    return false;
  }

  for (const v of graph.vertices) {
    if (color.get(v.id) === 0 && dfs(v.id)) {
      return { hasCycle: true, cycle: foundCycle };
    }
  }
  return { hasCycle: false, cycle: null };
}

export interface TopoSortResult {
  order: VertexId[] | null;
  steps: AlgorithmStep<{ ready: VertexId[]; ordered: VertexId[] }>[];
}

export function topologicalSortKahn(graph: Graph): TopoSortResult {
  const adj = adjacencyList(graph);
  const inDeg = new Map<VertexId, number>();
  for (const v of graph.vertices) inDeg.set(v.id, inDegree(graph, v.id));

  const ready = graph.vertices
    .map((v) => v.id)
    .filter((id) => (inDeg.get(id) ?? 0) === 0)
    .sort(compareVertexIds);

  const order: VertexId[] = [];
  const steps: TopoSortResult["steps"] = [];
  let stepCount = 0;

  while (ready.length > 0) {
    const u = ready.shift()!;
    order.push(u);

    for (const { to } of adj[u] ?? []) {
      const nextDeg = (inDeg.get(to) ?? 1) - 1;
      inDeg.set(to, nextDeg);
      if (nextDeg === 0) {
        ready.push(to);
        ready.sort(compareVertexIds);
      }
    }

    steps.push({
      step: stepCount++,
      description: `Place ${u} next; ready queue: [${ready.join(", ")}].`,
      activeVertices: [u],
      state: { ready: [...ready], ordered: [...order] },
    });
  }

  return {
    order: order.length === graph.vertices.length ? order : null,
    steps,
  };
}

export function stronglyConnectedComponentsKosaraju(graph: Graph): {
  components: VertexId[][];
  steps: AlgorithmStep<{ component: VertexId[] }>[];
} {
  const adj = adjacencyList(graph);
  const visited = new Set<VertexId>();
  const finishStack: VertexId[] = [];

  function dfs1(u: VertexId) {
    visited.add(u);
    for (const { to } of adj[u] ?? []) {
      if (!visited.has(to)) dfs1(to);
    }
    finishStack.push(u);
  }

  for (const v of graph.vertices) {
    if (!visited.has(v.id)) dfs1(v.id);
  }

  const revAdj = new Map<VertexId, VertexId[]>();
  for (const v of graph.vertices) revAdj.set(v.id, []);
  for (const e of graph.edges) {
    revAdj.get(e.to)?.push(e.from);
  }

  visited.clear();
  const components: VertexId[][] = [];
  const steps: AlgorithmStep<{ component: VertexId[] }>[] = [];
  let stepCount = 0;

  while (finishStack.length > 0) {
    const u = finishStack.pop()!;
    if (visited.has(u)) continue;
    const comp: VertexId[] = [];
    const stack: VertexId[] = [u];
    visited.add(u);
    while (stack.length > 0) {
      const cur = stack.pop()!;
      comp.push(cur);
      for (const prev of revAdj.get(cur) ?? []) {
        if (!visited.has(prev)) {
          visited.add(prev);
          stack.push(prev);
        }
      }
    }
    components.push(comp);
    steps.push({
      step: stepCount++,
      description: `Identified strongly connected component {${comp.join(", ")}}.`,
      activeVertices: comp,
      state: { component: comp },
    });
  }

  return { components, steps };
}

export function tournamentHamiltonianPath(graph: Graph): VertexId[] {
  const hasEdge = (u: VertexId, v: VertexId) =>
    graph.edges.some((e) => e.from === u && e.to === v);

  const path: VertexId[] = [];
  for (const v of graph.vertices) {
    if (path.length === 0) {
      path.push(v.id);
      continue;
    }
    if (hasEdge(v.id, path[0])) {
      path.unshift(v.id);
    } else if (hasEdge(path[path.length - 1], v.id)) {
      path.push(v.id);
    } else {
      let inserted = false;
      for (let i = 0; i < path.length - 1; i++) {
        if (hasEdge(path[i], v.id) && hasEdge(v.id, path[i + 1])) {
          path.splice(i + 1, 0, v.id);
          inserted = true;
          break;
        }
      }
      if (!inserted) path.push(v.id);
    }
  }
  return path;
}

export function criticalPathDAG(graph: Graph): {
  duration: number;
  path: VertexId[];
  earliest: Record<VertexId, number>;
} | null {
  // A critical path is defined on a DAG. Treating undirected edges as forward
  // arcs can create parent cycles and made path reconstruction loop forever.
  if (!graph.directed) return null;
  const topo = topologicalSortKahn(graph);
  if (!topo.order) return null;
  if (topo.order.length === 0) return { duration: 0, path: [], earliest: {} };

  const adj = adjacencyList(graph);
  const earliest: Record<VertexId, number> = {};
  const parent: Record<VertexId, VertexId | null> = {};
  for (const v of topo.order) {
    earliest[v] = 0;
    parent[v] = null;
  }

  for (const u of topo.order) {
    for (const { to, edge } of adj[u] ?? []) {
      const cand = earliest[u] + (edge.weight ?? 1);
      if (cand > earliest[to]) {
        earliest[to] = cand;
        parent[to] = u;
      }
    }
  }

  let end = topo.order[0];
  for (const v of topo.order) {
    if (earliest[v] > earliest[end]) end = v;
  }

  const path: VertexId[] = [];
  const seen = new Set<VertexId>();
  let cur: VertexId | null = end ?? null;
  while (cur !== null) {
    // Defensive: never spin if malformed data produced a parent cycle.
    if (seen.has(cur)) return null;
    seen.add(cur);
    path.unshift(cur);
    cur = parent[cur] ?? null;
  }

  return { duration: earliest[end] ?? 0, path, earliest };
}
