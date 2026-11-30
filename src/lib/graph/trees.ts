import { compareVertexIds } from "./basics";
import { connectedComponents } from "./traversal";
import type { AlgorithmStep, Edge, Graph, VertexId } from "./types";

export function isTree(graph: Graph): boolean {
  if (graph.vertices.length === 0) return false;
  if (graph.edges.length !== graph.vertices.length - 1) return false;
  return connectedComponents(graph).length === 1;
}

class UnionFind {
  private parent = new Map<VertexId, VertexId>();
  private rank = new Map<VertexId, number>();

  constructor(ids: VertexId[]) {
    for (const id of ids) {
      this.parent.set(id, id);
      this.rank.set(id, 0);
    }
  }

  find(x: VertexId): VertexId {
    const p = this.parent.get(x)!;
    if (p !== x) {
      const root = this.find(p);
      this.parent.set(x, root);
      return root;
    }
    return p;
  }

  union(a: VertexId, b: VertexId): boolean {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return false;
    const rankA = this.rank.get(ra) ?? 0;
    const rankB = this.rank.get(rb) ?? 0;
    if (rankA < rankB) {
      this.parent.set(ra, rb);
    } else if (rankA > rankB) {
      this.parent.set(rb, ra);
    } else {
      this.parent.set(rb, ra);
      this.rank.set(ra, rankA + 1);
    }
    return true;
  }
}

export interface MstResult {
  edgeIds: string[];
  totalWeight: number;
  steps: AlgorithmStep<{
    chosen: string[];
    rejected: string[];
    totalWeight: number;
  }>[];
}

export function kruskal(graph: Graph): MstResult {
  const uf = new UnionFind(graph.vertices.map((v) => v.id));
  const sorted = [...graph.edges].sort((a, b) => (a.weight ?? 1) - (b.weight ?? 1));
  const chosen: string[] = [];
  const rejected: string[] = [];
  const steps: MstResult["steps"] = [];
  let totalWeight = 0;

  sorted.forEach((edge, idx) => {
    const w = edge.weight ?? 1;
    if (uf.union(edge.from, edge.to)) {
      chosen.push(edge.id);
      totalWeight += w;
      steps.push({
        step: idx,
        description: `Accept edge ${edge.from}-${edge.to} (weight ${w}).`,
        activeEdges: [edge.id],
        state: { chosen: [...chosen], rejected: [...rejected], totalWeight },
      });
    } else {
      rejected.push(edge.id);
      steps.push({
        step: idx,
        description: `Reject edge ${edge.from}-${edge.to} (weight ${w}): forms a cycle.`,
        activeEdges: [edge.id],
        state: { chosen: [...chosen], rejected: [...rejected], totalWeight },
      });
    }
  });

  return { edgeIds: chosen, totalWeight, steps };
}

export function prim(graph: Graph, startId?: VertexId): MstResult {
  const start = startId ?? graph.vertices[0]?.id;
  if (!start) return { edgeIds: [], totalWeight: 0, steps: [] };

  const inTree = new Set<VertexId>([start]);
  const chosen: string[] = [];
  const steps: MstResult["steps"] = [];
  let totalWeight = 0;
  let stepCount = 0;

  while (inTree.size < graph.vertices.length) {
    let bestEdge: Edge | null = null;
    for (const e of graph.edges) {
      const aIn = inTree.has(e.from);
      const bIn = inTree.has(e.to);
      if (aIn === bIn) continue;
      if (!bestEdge || (e.weight ?? 1) < (bestEdge.weight ?? 1)) {
        bestEdge = e;
      }
    }
    if (!bestEdge) break;

    const added = inTree.has(bestEdge.from) ? bestEdge.to : bestEdge.from;
    inTree.add(added);
    chosen.push(bestEdge.id);
    totalWeight += bestEdge.weight ?? 1;

    steps.push({
      step: stepCount++,
      description: `Add ${added} via edge ${bestEdge.from}-${bestEdge.to} (weight ${bestEdge.weight ?? 1}).`,
      activeVertices: [added],
      activeEdges: [bestEdge.id],
      state: { chosen: [...chosen], rejected: [], totalWeight },
    });
  }

  return { edgeIds: chosen, totalWeight, steps };
}

export function pruferEncode(graph: Graph): VertexId[] {
  if (!isTree(graph) || graph.vertices.length <= 2) return [];
  const adj = new Map<VertexId, Set<VertexId>>();
  for (const v of graph.vertices) adj.set(v.id, new Set());
  for (const e of graph.edges) {
    adj.get(e.from)?.add(e.to);
    adj.get(e.to)?.add(e.from);
  }

  const remaining = new Set<VertexId>(graph.vertices.map((v) => v.id));
  const code: VertexId[] = [];

  while (remaining.size > 2) {
    const leaves = [...remaining]
      .filter((id) => (adj.get(id)?.size ?? 0) === 1)
      .sort(compareVertexIds);
    const leaf = leaves[0];
    if (!leaf) break;
    const neighbor = [...(adj.get(leaf) ?? [])][0];
    code.push(neighbor);
    adj.get(neighbor)?.delete(leaf);
    adj.delete(leaf);
    remaining.delete(leaf);
  }
  return code;
}

export function pruferDecode(code: VertexId[], vertexIds: VertexId[]): { from: VertexId; to: VertexId }[] {
  const sortedIds = [...vertexIds].sort(compareVertexIds);
  if (sortedIds.length !== code.length + 2) {
    throw new Error("Prufer code length must be |V| - 2.");
  }

  const deg = new Map<VertexId, number>(sortedIds.map((id) => [id, 1]));
  for (const id of code) {
    deg.set(id, (deg.get(id) ?? 0) + 1);
  }

  const edges: { from: VertexId; to: VertexId }[] = [];
  for (const c of code) {
    const leaf = sortedIds.find((id) => deg.get(id) === 1);
    if (!leaf) break;
    edges.push({ from: leaf, to: c });
    deg.set(leaf, 0);
    deg.set(c, (deg.get(c) ?? 1) - 1);
  }

  const lastTwo = sortedIds.filter((id) => deg.get(id) === 1);
  if (lastTwo.length === 2) {
    edges.push({ from: lastTwo[0], to: lastTwo[1] });
  }
  return edges;
}

export function countSpanningTrees(graph: Graph): number {
  const n = graph.vertices.length;
  if (n === 0) return 0;
  if (n === 1) return 1;
  if (connectedComponents(graph).length > 1) return 0;

  const idx = new Map<VertexId, number>(graph.vertices.map((v, i) => [v.id, i]));
  const lap: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (const e of graph.edges) {
    const u = idx.get(e.from);
    const v = idx.get(e.to);
    if (u === undefined || v === undefined || u === v) continue;
    lap[u][u] += 1;
    lap[v][v] += 1;
    lap[u][v] -= 1;
    lap[v][u] -= 1;
  }

  // Determinant of (n-1)x(n-1) cofactor via Gaussian elimination
  const m = n - 1;
  const mat = lap.slice(0, m).map((row) => row.slice(0, m));
  let det = 1;
  for (let i = 0; i < m; i++) {
    let pivot = i;
    for (let r = i + 1; r < m; r++) {
      if (Math.abs(mat[r][i]) > Math.abs(mat[pivot][i])) pivot = r;
    }
    if (Math.abs(mat[pivot][i]) < 1e-9) return 0;
    if (pivot !== i) {
      [mat[i], mat[pivot]] = [mat[pivot], mat[i]];
      det = -det;
    }
    det *= mat[i][i];
    for (let r = i + 1; r < m; r++) {
      const factor = mat[r][i] / mat[i][i];
      for (let c = i; c < m; c++) {
        mat[r][c] -= factor * mat[i][c];
      }
    }
  }
  return Math.round(Math.abs(det));
}
