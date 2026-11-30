import type { AlgorithmStep, Graph, VertexId } from "./types";

export interface ResidualEdge {
  from: VertexId;
  to: VertexId;
  residual: number;
  originalEdgeId: string | null;
  isReverse: boolean;
}

export interface MaxFlowResult {
  maxFlow: number;
  edgeFlows: Record<string, number>;
  minCutEdgeIds: string[];
  reachableFromSource: VertexId[];
  steps: AlgorithmStep<{
    path: VertexId[];
    bottleneck: number;
    totalFlow: number;
    edgeFlows: Record<string, number>;
  }>[];
}

export function buildResidualGraph(graph: Graph, edgeFlows: Record<string, number>): ResidualEdge[] {
  const res: ResidualEdge[] = [];
  for (const e of graph.edges) {
    const cap = e.capacity ?? e.weight ?? 1;
    const f = edgeFlows[e.id] ?? 0;
    if (cap - f > 0) {
      res.push({ from: e.from, to: e.to, residual: cap - f, originalEdgeId: e.id, isReverse: false });
    }
    if (f > 0) {
      res.push({ from: e.to, to: e.from, residual: f, originalEdgeId: e.id, isReverse: true });
    }
  }
  return res;
}

export function edmondsKarp(graph: Graph, source: VertexId, sink: VertexId): MaxFlowResult {
  const edgeFlows: Record<string, number> = {};
  for (const e of graph.edges) edgeFlows[e.id] = 0;

  let maxFlow = 0;
  const steps: MaxFlowResult["steps"] = [];
  let stepCount = 0;

  while (true) {
    const residual = buildResidualGraph(graph, edgeFlows);
    const parentEdge = new Map<VertexId, ResidualEdge>();
    const visited = new Set<VertexId>([source]);
    const queue: VertexId[] = [source];

    while (queue.length > 0 && !visited.has(sink)) {
      const u = queue.shift()!;
      for (const re of residual) {
        if (re.from === u && re.residual > 0 && !visited.has(re.to)) {
          visited.add(re.to);
          parentEdge.set(re.to, re);
          queue.push(re.to);
        }
      }
    }

    if (!visited.has(sink)) break;

    let bottleneck = Infinity;
    const path: VertexId[] = [sink];
    const usedEdges: ResidualEdge[] = [];
    let cur = sink;
    while (cur !== source) {
      const re = parentEdge.get(cur)!;
      usedEdges.push(re);
      bottleneck = Math.min(bottleneck, re.residual);
      cur = re.from;
      path.unshift(cur);
    }

    for (const re of usedEdges) {
      if (re.originalEdgeId) {
        edgeFlows[re.originalEdgeId] += re.isReverse ? -bottleneck : bottleneck;
      }
    }
    maxFlow += bottleneck;

    steps.push({
      step: stepCount++,
      description: `Augment ${bottleneck} along ${path.join(" -> ")} (total ${maxFlow}).`,
      activeVertices: path,
      activeEdges: usedEdges.map((r) => r.originalEdgeId).filter((id): id is string => Boolean(id)),
      state: { path, bottleneck, totalFlow: maxFlow, edgeFlows: { ...edgeFlows } },
    });
  }

  const { minCutEdgeIds, reachableFromSource } = extractMinCut(graph, source, edgeFlows);
  return { maxFlow, edgeFlows, minCutEdgeIds, reachableFromSource, steps };
}

export function extractMinCut(
  graph: Graph,
  source: VertexId,
  edgeFlows: Record<string, number>
): { minCutEdgeIds: string[]; reachableFromSource: VertexId[]; cutCapacity: number } {
  const residual = buildResidualGraph(graph, edgeFlows);
  const visited = new Set<VertexId>([source]);
  const queue: VertexId[] = [source];
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const re of residual) {
      if (re.from === u && re.residual > 0 && !visited.has(re.to)) {
        visited.add(re.to);
        queue.push(re.to);
      }
    }
  }

  const minCutEdgeIds: string[] = [];
  let cutCapacity = 0;
  for (const e of graph.edges) {
    if (visited.has(e.from) && !visited.has(e.to)) {
      minCutEdgeIds.push(e.id);
      cutCapacity += e.capacity ?? e.weight ?? 1;
    }
  }

  return {
    minCutEdgeIds,
    reachableFromSource: [...visited],
    cutCapacity,
  };
}

export function validateFlow(
  graph: Graph,
  source: VertexId,
  sink: VertexId,
  flows: Record<string, number>
): { valid: boolean; totalFlow: number; reason?: string } {
  if (source === sink) {
    return { valid: false, totalFlow: 0, reason: "Source and sink must be distinct." };
  }
  const vertexIds = new Set(graph.vertices.map((v) => v.id));
  if (!vertexIds.has(source) || !vertexIds.has(sink)) {
    return { valid: false, totalFlow: 0, reason: "Source or sink is not part of this graph." };
  }
  const balance = new Map<VertexId, number>();
  for (const v of graph.vertices) balance.set(v.id, 0);

  for (const e of graph.edges) {
    if (!vertexIds.has(e.from) || !vertexIds.has(e.to)) {
      return { valid: false, totalFlow: 0, reason: "An edge references a vertex that is not in the graph." };
    }
    const f = flows[e.id] ?? 0;
    const cap = e.capacity ?? e.weight ?? 1;
    if (!Number.isFinite(cap) || cap < 0) {
      return { valid: false, totalFlow: 0, reason: `Edge ${e.from}->${e.to} has an invalid capacity.` };
    }
    if (!Number.isFinite(f)) {
      return {
        valid: false,
        totalFlow: 0,
        reason: `Edge ${e.from}->${e.to} has a non-finite flow value.`,
      };
    }
    if (f < 0) {
      return { valid: false, totalFlow: 0, reason: `Edge ${e.from}->${e.to} has negative flow (${f}).` };
    }
    if (f > cap) {
      return {
        valid: false,
        totalFlow: 0,
        reason: `Edge ${e.from}->${e.to} carries ${f}, which exceeds capacity ${cap}.`,
      };
    }
    balance.set(e.from, (balance.get(e.from) ?? 0) - f);
    balance.set(e.to, (balance.get(e.to) ?? 0) + f);
  }

  for (const v of graph.vertices) {
    if (v.id === source || v.id === sink) continue;
    const net = balance.get(v.id) ?? 0;
    if (net !== 0) {
      return {
        valid: false,
        totalFlow: 0,
        reason: `Flow is not conserved at vertex ${v.label ?? v.id} (net ${net > 0 ? "+" : ""}${net}).`,
      };
    }
  }

  const totalFlow = -(balance.get(source) ?? 0);
  return { valid: true, totalFlow };
}
