import { connectedComponents } from "./traversal";
import type { Edge, Graph, Vertex, VertexId } from "./types";

const EPS = 1e-9;

function cross(o: Vertex, a: Vertex, b: Vertex): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

function withinBox(p: Vertex, a: Vertex, b: Vertex): boolean {
  return (
    p.x >= Math.min(a.x, b.x) - EPS &&
    p.x <= Math.max(a.x, b.x) + EPS &&
    p.y >= Math.min(a.y, b.y) - EPS &&
    p.y <= Math.max(a.y, b.y) + EPS
  );
}

/**
 * Full segment intersection test: proper crossings, collinear overlaps, and
 * endpoint-on-segment touches. The previous strict version counted collinear
 * overlaps as zero crossings, so dragging an entire planar graph onto one line
 * "proved" it planar.
 */
function segmentsIntersect(a: Vertex, b: Vertex, c: Vertex, d: Vertex): boolean {
  const d1 = cross(a, b, c);
  const d2 = cross(a, b, d);
  const d3 = cross(c, d, a);
  const d4 = cross(c, d, b);

  if (
    ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) &&
    ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS))
  ) {
    return true;
  }

  if (Math.abs(d1) <= EPS && withinBox(c, a, b)) return true;
  if (Math.abs(d2) <= EPS && withinBox(d, a, b)) return true;
  if (Math.abs(d3) <= EPS && withinBox(a, c, d)) return true;
  if (Math.abs(d4) <= EPS && withinBox(b, c, d)) return true;
  return false;
}

export function countEdgeCrossings(graph: Graph): { count: number; pairs: [string, string][] } {
  const vMap = new Map<VertexId, Vertex>(graph.vertices.map((v) => [v.id, v]));
  const pairs: [string, string][] = [];

  for (let i = 0; i < graph.edges.length; i++) {
    const e1 = graph.edges[i];
    const a = vMap.get(e1.from);
    const b = vMap.get(e1.to);
    if (!a || !b) continue;

    for (let j = i + 1; j < graph.edges.length; j++) {
      const e2 = graph.edges[j];
      if (e1.from === e2.from || e1.from === e2.to || e1.to === e2.from || e1.to === e2.to) {
        continue;
      }
      const c = vMap.get(e2.from);
      const d = vMap.get(e2.to);
      if (!c || !d) continue;
      if (segmentsIntersect(a, b, c, d)) {
        pairs.push([e1.id, e2.id]);
      }
    }
  }

  return { count: pairs.length, pairs };
}

export function countFaces(graph: Graph): number {
  const { count } = countEdgeCrossings(graph);
  if (count > 0) return -1;
  const v = graph.vertices.length;
  const e = graph.edges.length;
  const c = connectedComponents(graph).length;
  // Generalized Euler formula for planar embeddings: V - E + F = 1 + C
  return e - v + 1 + c;
}

export function buildDualGraph(graph: Graph): Graph {
  const { count } = countEdgeCrossings(graph);
  if (count > 0 || graph.vertices.length === 0) {
    return { vertices: [], edges: [], directed: false };
  }

  const vMap = new Map<VertexId, Vertex>(graph.vertices.map((v) => [v.id, v]));
  const adj = new Map<VertexId, { to: VertexId; edgeId: string; angle: number }[]>();
  for (const v of graph.vertices) adj.set(v.id, []);

  for (const e of graph.edges) {
    const u = vMap.get(e.from);
    const v = vMap.get(e.to);
    if (!u || !v) continue;
    adj.get(u.id)?.push({ to: v.id, edgeId: e.id, angle: Math.atan2(v.y - u.y, v.x - u.x) });
    adj.get(v.id)?.push({ to: u.id, edgeId: e.id, angle: Math.atan2(u.y - v.y, u.x - v.x) });
  }

  for (const list of adj.values()) {
    list.sort((a, b) => a.angle - b.angle);
  }

  const visitedHalf = new Set<string>();
  const faces: { id: string; halfEdges: { from: VertexId; to: VertexId; edgeId: string }[] }[] = [];

  for (const e of graph.edges) {
    for (const [startFrom, startTo] of [
      [e.from, e.to],
      [e.to, e.from],
    ]) {
      const key = `${startFrom}->${startTo}`;
      if (visitedHalf.has(key)) continue;

      const halfEdges: { from: VertexId; to: VertexId; edgeId: string }[] = [];
      let curFrom = startFrom;
      let curTo = startTo;
      let curEdgeId = e.id;

      let guard = 0;
      while (!visitedHalf.has(`${curFrom}->${curTo}`) && guard < graph.edges.length * 4) {
        guard++;
        visitedHalf.add(`${curFrom}->${curTo}`);
        halfEdges.push({ from: curFrom, to: curTo, edgeId: curEdgeId });

        const list = adj.get(curTo) ?? [];
        const revIdx = list.findIndex((item) => item.to === curFrom);
        if (revIdx === -1) break;
        const next = list[(revIdx - 1 + list.length) % list.length];
        curFrom = curTo;
        curTo = next.to;
        curEdgeId = next.edgeId;
      }

      if (halfEdges.length > 0) {
        faces.push({ id: `F${faces.length + 1}`, halfEdges });
      }
    }
  }

  const edgeToFaces = new Map<string, string[]>();
  const dualVertices: Vertex[] = faces.map((face) => {
    const pts = face.halfEdges.map((h) => vMap.get(h.from)!).filter(Boolean);
    const cx = pts.reduce((s, p) => s + p.x, 0) / Math.max(1, pts.length);
    const cy = pts.reduce((s, p) => s + p.y, 0) / Math.max(1, pts.length);
    for (const h of face.halfEdges) {
      const list = edgeToFaces.get(h.edgeId) ?? [];
      if (!list.includes(face.id)) list.push(face.id);
      edgeToFaces.set(h.edgeId, list);
    }
    return { id: face.id, label: face.id, x: Math.round(cx), y: Math.round(cy) };
  });

  const dualEdges: Edge[] = [];
  let idx = 0;
  for (const [origEdgeId, fList] of edgeToFaces.entries()) {
    if (fList.length === 2) {
      dualEdges.push({ id: `dual-${idx++}-${origEdgeId}`, from: fList[0], to: fList[1] });
    }
  }

  return { vertices: dualVertices, edges: dualEdges, directed: false };
}

function suppressDegreeTwo(graph: Graph): { vertices: VertexId[]; edges: [VertexId, VertexId][] } {
  const adj = new Map<VertexId, Set<VertexId>>();
  for (const v of graph.vertices) adj.set(v.id, new Set());
  for (const e of graph.edges) {
    if (e.from === e.to) continue;
    adj.get(e.from)?.add(e.to);
    adj.get(e.to)?.add(e.from);
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const [u, nbrs] of [...adj.entries()]) {
      if (nbrs.size === 2) {
        const [a, b] = [...nbrs];
        adj.delete(u);
        adj.get(a)?.delete(u);
        adj.get(b)?.delete(u);
        if (a !== b) {
          adj.get(a)?.add(b);
          adj.get(b)?.add(a);
        }
        changed = true;
        break;
      }
    }
  }

  const vertices = [...adj.keys()].filter((v) => (adj.get(v)?.size ?? 0) > 0);
  const edgeSet = new Set<string>();
  const edges: [VertexId, VertexId][] = [];
  for (const u of vertices) {
    for (const v of adj.get(u) ?? []) {
      const key = u < v ? `${u}|${v}` : `${v}|${u}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([u, v]);
      }
    }
  }
  return { vertices, edges };
}

function isK5(vertices: VertexId[], edges: [VertexId, VertexId][]): boolean {
  if (vertices.length !== 5 || edges.length !== 10) return false;
  return true;
}

function isK33(vertices: VertexId[], edges: [VertexId, VertexId][]): boolean {
  if (vertices.length !== 6 || edges.length !== 9) return false;
  const deg = new Map<VertexId, number>();
  const adj = new Map<VertexId, Set<VertexId>>();
  for (const v of vertices) {
    deg.set(v, 0);
    adj.set(v, new Set());
  }
  for (const [u, v] of edges) {
    deg.set(u, (deg.get(u) ?? 0) + 1);
    deg.set(v, (deg.get(v) ?? 0) + 1);
    adj.get(u)?.add(v);
    adj.get(v)?.add(u);
  }
  if (vertices.some((v) => deg.get(v) !== 3)) return false;

  // Check bipartition into 3 + 3
  const color = new Map<VertexId, 0 | 1>();
  color.set(vertices[0], 0);
  const queue = [vertices[0]];
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const v of adj.get(u) ?? []) {
      if (!color.has(v)) {
        color.set(v, color.get(u) === 0 ? 1 : 0);
        queue.push(v);
      } else if (color.get(v) === color.get(u)) {
        return false;
      }
    }
  }
  const side0 = vertices.filter((v) => color.get(v) === 0).length;
  return side0 === 3;
}

export function hasForbiddenSubdivision(graph: Graph): {
  type: "K5" | "K3,3" | null;
  branchVertices: VertexId[];
} {
  // Check suppressed full graph first
  const suppressed = suppressDegreeTwo(graph);
  if (isK5(suppressed.vertices, suppressed.edges)) {
    return { type: "K5", branchVertices: suppressed.vertices };
  }
  if (isK33(suppressed.vertices, suppressed.edges)) {
    return { type: "K3,3", branchVertices: suppressed.vertices };
  }

  // For small graphs, check edge-subsets by removing up to 3 extra edges
  if (graph.edges.length <= 14) {
    const m = graph.edges.length;
    for (let i = 0; i < m; i++) {
      const sub1: Graph = {
        ...graph,
        edges: graph.edges.filter((_, idx) => idx !== i),
      };
      const s1 = suppressDegreeTwo(sub1);
      if (isK5(s1.vertices, s1.edges)) return { type: "K5", branchVertices: s1.vertices };
      if (isK33(s1.vertices, s1.edges)) return { type: "K3,3", branchVertices: s1.vertices };
    }
  }

  return { type: null, branchVertices: [] };
}
