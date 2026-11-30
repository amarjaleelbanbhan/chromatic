import type { Edge, Graph, VertexId } from "./types";

/** Locale-independent ordering so algorithms and expected sequences are stable. */
export function compareVertexIds(a: VertexId, b: VertexId): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function degree(graph: Graph, vertexId: VertexId): number {
  let count = 0;
  for (const edge of graph.edges) {
    if (edge.from === vertexId) count += 1;
    // In undirected graphs a self-loop touches the vertex at both endpoints (+2 total)
    if (edge.to === vertexId) count += 1;
  }
  return count;
}

export function inDegree(graph: Graph, vertexId: VertexId): number {
  let count = 0;
  for (const edge of graph.edges) {
    if (edge.to === vertexId) count += 1;
  }
  return count;
}

export function outDegree(graph: Graph, vertexId: VertexId): number {
  let count = 0;
  for (const edge of graph.edges) {
    if (edge.from === vertexId) count += 1;
  }
  return count;
}

export function degreeSequence(graph: Graph): number[] {
  return graph.vertices.map((v) => degree(graph, v.id)).sort((a, b) => b - a);
}

export function adjacencyList(graph: Graph): Record<VertexId, { to: VertexId; edge: Edge }[]> {
  const list: Record<VertexId, { to: VertexId; edge: Edge }[]> = {};
  for (const v of graph.vertices) {
    list[v.id] = [];
  }
  for (const edge of graph.edges) {
    if (list[edge.from]) {
      list[edge.from].push({ to: edge.to, edge });
    }
    if (!graph.directed && edge.from !== edge.to && list[edge.to]) {
      list[edge.to].push({ to: edge.from, edge });
    }
  }
  return list;
}

export function adjacencyMatrix(graph: Graph): { order: VertexId[]; matrix: number[][] } {
  const order = graph.vertices.map((v) => v.id);
  const index = new Map<VertexId, number>(order.map((id, idx) => [id, idx]));
  const n = order.length;
  const matrix: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0));

  for (const edge of graph.edges) {
    const i = index.get(edge.from);
    const j = index.get(edge.to);
    if (i === undefined || j === undefined) continue;
    matrix[i][j] += 1;
    if (!graph.directed && i !== j) {
      matrix[j][i] += 1;
    }
  }
  return { order, matrix };
}

/**
 * Deterministic, collision-free edge id for interactive editors.
 *
 * `Date.now()`-based ids could collide when two edges are added within the
 * same millisecond, and `edges.length + 1` based ids could collide after a
 * deletion (e.g. delete e-…-2 then add another edge while length is 2). This
 * walks the suffix until the id is unused.
 */
export function uniqueEdgeId(
  graph: Graph,
  from: VertexId,
  to: VertexId,
  prefix = "e"
): string {
  const taken = new Set(graph.edges.map((edge) => edge.id));
  const base = `${prefix}-${from}-${to}`;
  let suffix = 1;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export function complement(graph: Graph): Graph {
  const existing = new Set<string>();
  for (const e of graph.edges) {
    existing.add(`${e.from}->${e.to}`);
    if (!graph.directed) existing.add(`${e.to}->${e.from}`);
  }
  const edges: Edge[] = [];
  let counter = 0;
  for (let i = 0; i < graph.vertices.length; i++) {
    for (let j = graph.directed ? 0 : i + 1; j < graph.vertices.length; j++) {
      if (i === j) continue;
      const u = graph.vertices[i].id;
      const v = graph.vertices[j].id;
      if (!existing.has(`${u}->${v}`)) {
        edges.push({ id: `comp-${counter++}`, from: u, to: v });
      }
    }
  }
  return {
    vertices: graph.vertices.map((v) => ({ ...v })),
    edges,
    directed: graph.directed,
  };
}

export function inducedSubgraph(graph: Graph, subset: Iterable<VertexId>): Graph {
  const allowed = new Set<VertexId>(subset);
  return {
    vertices: graph.vertices.filter((v) => allowed.has(v.id)).map((v) => ({ ...v })),
    edges: graph.edges
      .filter((e) => allowed.has(e.from) && allowed.has(e.to))
      .map((e) => ({ ...e })),
    directed: graph.directed,
  };
}

export function areIsomorphic(g1: Graph, g2: Graph): { isomorphic: boolean; mapping: Record<VertexId, VertexId> | null } {
  if (g1.directed !== g2.directed) return { isomorphic: false, mapping: null };
  if (g1.vertices.length !== g2.vertices.length || g1.edges.length !== g2.edges.length) {
    return { isomorphic: false, mapping: null };
  }

  const seq1 = degreeSequence(g1);
  const seq2 = degreeSequence(g2);
  if (seq1.some((d, i) => d !== seq2[i])) return { isomorphic: false, mapping: null };

  const adj1 = new Map<VertexId, Set<VertexId>>();
  const adj2 = new Map<VertexId, Set<VertexId>>();
  for (const v of g1.vertices) adj1.set(v.id, new Set());
  for (const v of g2.vertices) adj2.set(v.id, new Set());

  for (const e of g1.edges) {
    adj1.get(e.from)?.add(e.to);
    if (!g1.directed) adj1.get(e.to)?.add(e.from);
  }
  for (const e of g2.edges) {
    adj2.get(e.from)?.add(e.to);
    if (!g2.directed) adj2.get(e.to)?.add(e.from);
  }

  const ids1 = [...g1.vertices]
    .sort((a, b) => degree(g1, b.id) - degree(g1, a.id))
    .map((v) => v.id);
  const ids2 = g2.vertices.map((v) => v.id);

  const mapping = new Map<VertexId, VertexId>();
  const used = new Set<VertexId>();

  function backtrack(idx: number): boolean {
    if (idx === ids1.length) return true;
    const u = ids1[idx];
    const degU = degree(g1, u);
    const inU = g1.directed ? inDegree(g1, u) : 0;

    for (const v of ids2) {
      if (used.has(v)) continue;
      if (degree(g2, v) !== degU) continue;
      if (g1.directed && inDegree(g2, v) !== inU) continue;

      let ok = true;
      for (const [mappedU, mappedV] of mapping.entries()) {
        const edge1 = adj1.get(u)?.has(mappedU) ?? false;
        const edge2 = adj2.get(v)?.has(mappedV) ?? false;
        if (edge1 !== edge2) {
          ok = false;
          break;
        }
        if (g1.directed) {
          const rev1 = adj1.get(mappedU)?.has(u) ?? false;
          const rev2 = adj2.get(mappedV)?.has(v) ?? false;
          if (rev1 !== rev2) {
            ok = false;
            break;
          }
        }
      }
      if (!ok) continue;

      mapping.set(u, v);
      used.add(v);
      if (backtrack(idx + 1)) return true;
      mapping.delete(u);
      used.delete(v);
    }
    return false;
  }

  if (!backtrack(0)) return { isomorphic: false, mapping: null };
  return { isomorphic: true, mapping: Object.fromEntries(mapping.entries()) };
}
