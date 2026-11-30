import type { Edge, Graph, Vertex } from "@/lib/graph/types";

export interface SampleGraph {
  id: string;
  name: string;
  description: string;
  graph: Graph;
}

export const SAMPLE_GRAPHS: SampleGraph[] = [
  {
    id: "weighted-network",
    name: "Weighted Shortest Path",
    description: "5-vertex weighted directed network ideal for Dijkstra, Bellman-Ford, and Floyd-Warshall.",
    graph: {
      directed: true,
      vertices: [
        { id: "S", label: "S", x: 120, y: 230 },
        { id: "A", label: "A", x: 300, y: 120 },
        { id: "B", label: "B", x: 300, y: 340 },
        { id: "C", label: "C", x: 480, y: 130 },
        { id: "T", label: "T", x: 620, y: 240 },
      ],
      edges: [
        { id: "e1", from: "S", to: "A", weight: 4 },
        { id: "e2", from: "S", to: "B", weight: 2 },
        { id: "e3", from: "B", to: "A", weight: 1 },
        { id: "e4", from: "A", to: "C", weight: 3 },
        { id: "e5", from: "B", to: "T", weight: 8 },
        { id: "e6", from: "C", to: "T", weight: 2 },
      ],
    },
  },
  {
    id: "undirected-mst",
    name: "Undirected Weighted Mesh",
    description: "6-vertex connected graph for BFS, DFS, Kruskal, Prim, coloring, and TSP.",
    graph: {
      directed: false,
      vertices: [
        { id: "A", label: "A", x: 130, y: 230 },
        { id: "B", label: "B", x: 280, y: 110 },
        { id: "C", label: "C", x: 280, y: 350 },
        { id: "D", label: "D", x: 460, y: 110 },
        { id: "E", label: "E", x: 460, y: 350 },
        { id: "F", label: "F", x: 610, y: 230 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B", weight: 2 },
        { id: "e2", from: "A", to: "C", weight: 5 },
        { id: "e3", from: "B", to: "C", weight: 3 },
        { id: "e4", from: "B", to: "D", weight: 4 },
        { id: "e5", from: "C", to: "E", weight: 2 },
        { id: "e6", from: "D", to: "E", weight: 1 },
        { id: "e7", from: "D", to: "F", weight: 6 },
        { id: "e8", from: "E", to: "F", weight: 3 },
      ],
    },
  },
  {
    id: "flow-network",
    name: "Flow Network (S -> T)",
    description: "Capacitated directed network demonstrating augmenting paths and min-cut.",
    graph: {
      directed: true,
      vertices: [
        { id: "S", label: "S", x: 120, y: 230 },
        { id: "A", label: "A", x: 350, y: 120 },
        { id: "B", label: "B", x: 350, y: 340 },
        { id: "T", label: "T", x: 590, y: 230 },
      ],
      edges: [
        { id: "e1", from: "S", to: "A", weight: 4, capacity: 4 },
        { id: "e2", from: "S", to: "B", weight: 2, capacity: 2 },
        { id: "e3", from: "A", to: "B", weight: 2, capacity: 2 },
        { id: "e4", from: "A", to: "T", weight: 2, capacity: 2 },
        { id: "e5", from: "B", to: "T", weight: 4, capacity: 4 },
      ],
    },
  },
  {
    id: "bipartite-pairs",
    name: "Bipartite Matching",
    description: "Two-sided graph with 3 left and 3 right vertices for matching and 2-coloring.",
    graph: {
      directed: false,
      vertices: [
        { id: "L1", label: "L1", x: 200, y: 120 },
        { id: "L2", label: "L2", x: 200, y: 230 },
        { id: "L3", label: "L3", x: 200, y: 340 },
        { id: "R1", label: "R1", x: 520, y: 120 },
        { id: "R2", label: "R2", x: 520, y: 230 },
        { id: "R3", label: "R3", x: 520, y: 340 },
      ],
      edges: [
        { id: "e1", from: "L1", to: "R1", weight: 1 },
        { id: "e2", from: "L1", to: "R2", weight: 1 },
        { id: "e3", from: "L2", to: "R2", weight: 1 },
        { id: "e4", from: "L2", to: "R3", weight: 1 },
        { id: "e5", from: "L3", to: "R3", weight: 1 },
      ],
    },
  },
  {
    id: "dag-tasks",
    name: "Project Dependency DAG",
    description: "Acyclic directed graph for Kahn topological sort and critical path analysis.",
    graph: {
      directed: true,
      vertices: [
        { id: "S", label: "S", x: 120, y: 230 },
        { id: "A", label: "A", x: 290, y: 130 },
        { id: "B", label: "B", x: 290, y: 330 },
        { id: "C", label: "C", x: 470, y: 130 },
        { id: "T", label: "T", x: 620, y: 230 },
      ],
      edges: [
        { id: "e1", from: "S", to: "A", weight: 4 },
        { id: "e2", from: "S", to: "B", weight: 6 },
        { id: "e3", from: "A", to: "C", weight: 5 },
        { id: "e4", from: "C", to: "T", weight: 3 },
        { id: "e5", from: "B", to: "T", weight: 4 },
      ],
    },
  },
  {
    id: "euler-bowtie",
    name: "Eulerian Bowtie",
    description: "All-even-degree connected graph admitting a single Euler circuit via Hierholzer.",
    graph: {
      directed: false,
      vertices: [
        { id: "A", label: "A", x: 160, y: 130 },
        { id: "B", label: "B", x: 160, y: 330 },
        { id: "C", label: "C", x: 380, y: 230 },
        { id: "D", label: "D", x: 600, y: 130 },
        { id: "E", label: "E", x: 600, y: 330 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B", weight: 1 },
        { id: "e2", from: "B", to: "C", weight: 1 },
        { id: "e3", from: "C", to: "A", weight: 1 },
        { id: "e4", from: "C", to: "D", weight: 1 },
        { id: "e5", from: "D", to: "E", weight: 1 },
        { id: "e6", from: "E", to: "C", weight: 1 },
      ],
    },
  },
];

export function layoutCircle(graph: Graph): Graph {
  const n = graph.vertices.length;
  if (n === 0) return graph;
  const cx = 380;
  const cy = 230;
  const r = Math.min(175, 70 + n * 16);
  const vertices: Vertex[] = graph.vertices.map((v, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return {
      ...v,
      x: Math.round(cx + r * Math.cos(angle)),
      y: Math.round(cy + r * Math.sin(angle)),
    };
  });
  return { ...graph, vertices };
}

export function layoutGrid(graph: Graph): Graph {
  const n = graph.vertices.length;
  if (n === 0) return graph;
  const cols = Math.max(2, Math.ceil(Math.sqrt(n)));
  const rows = Math.ceil(n / cols);
  const vertices: Vertex[] = graph.vertices.map((v, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = Math.round(130 + (col / Math.max(1, cols - 1)) * 500);
    const y = Math.round(110 + (row / Math.max(1, rows - 1)) * 240);
    return { ...v, x, y };
  });
  return { ...graph, vertices };
}

export function exportGraphJson(graph: Graph): string {
  return JSON.stringify(
    {
      format: "chromatic-graph-v1",
      directed: graph.directed,
      vertices: graph.vertices,
      edges: graph.edges,
    },
    null,
    2
  );
}

export const MAX_IMPORTED_VERTICES = 80;
export const MAX_IMPORTED_EDGES = 400;
const MAX_ID_LENGTH = 32;
const MAX_LABEL_LENGTH = 24;
const MAX_ABS_WEIGHT = 1_000_000;

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function parseImportedGraphJson(
  rawText: string
): { ok: true; graph: Graph } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "Graph file must be a JSON object." };
    }
    if (!Array.isArray(parsed.vertices) || !Array.isArray(parsed.edges)) {
      return { ok: false, error: "Graph JSON must include vertices and edges arrays." };
    }
    if (parsed.directed !== undefined && typeof parsed.directed !== "boolean") {
      return { ok: false, error: "The directed flag must be true or false." };
    }
    if (parsed.vertices.length > MAX_IMPORTED_VERTICES) {
      return {
        ok: false,
        error: `Graph has ${parsed.vertices.length} vertices; the limit is ${MAX_IMPORTED_VERTICES}.`,
      };
    }
    if (parsed.edges.length > MAX_IMPORTED_EDGES) {
      return {
        ok: false,
        error: `Graph has ${parsed.edges.length} edges; the limit is ${MAX_IMPORTED_EDGES}.`,
      };
    }

    const vertices: Vertex[] = [];
    const seenIds = new Set<string>();
    for (const item of parsed.vertices) {
      if (!item || typeof item !== "object") continue;
      const v = item as Record<string, unknown>;
      if (typeof v.id !== "string" || !v.id.trim()) {
        return { ok: false, error: "Every vertex must have a non-empty string id." };
      }
      const id = v.id.trim();
      if (id.length > MAX_ID_LENGTH) {
        return { ok: false, error: `Vertex id "${id.slice(0, 12)}..." is too long.` };
      }
      if (id in Object.prototype) {
        return { ok: false, error: `Vertex id "${id}" is reserved.` };
      }
      if (seenIds.has(id)) {
        return { ok: false, error: `Duplicate vertex id "${id}".` };
      }
      seenIds.add(id);
      const x = typeof v.x === "number" && Number.isFinite(v.x) ? clampNumber(v.x, 40, 720) : 380;
      const y = typeof v.y === "number" && Number.isFinite(v.y) ? clampNumber(v.y, 40, 420) : 230;
      vertices.push({
        id,
        label:
          typeof v.label === "string" && v.label.trim()
            ? v.label.trim().slice(0, MAX_LABEL_LENGTH)
            : id,
        x: Math.round(x),
        y: Math.round(y),
      });
    }

    const edges: Edge[] = [];
    const edgeIds = new Set<string>();
    for (let i = 0; i < parsed.edges.length; i++) {
      const item = parsed.edges[i];
      if (!item || typeof item !== "object") continue;
      const e = item as Record<string, unknown>;
      if (typeof e.from !== "string" || typeof e.to !== "string") {
        return { ok: false, error: `Edge at index ${i} is missing valid from/to vertex IDs.` };
      }
      if (!seenIds.has(e.from) || !seenIds.has(e.to)) {
        return { ok: false, error: `Edge ${e.from}->${e.to} references an unknown vertex.` };
      }
      const edge: Edge = {
        id: typeof e.id === "string" && e.id.trim() ? e.id.trim() : `imp-e-${i + 1}`,
        from: e.from,
        to: e.to,
      };
      if (edge.id in Object.prototype) {
        return { ok: false, error: `Edge id "${edge.id}" is reserved.` };
      }
      if (edgeIds.has(edge.id)) {
        return { ok: false, error: `Duplicate edge id "${edge.id}".` };
      }
      edgeIds.add(edge.id);
      if (typeof e.weight === "number" && Number.isFinite(e.weight)) {
        edge.weight = clampNumber(e.weight, -MAX_ABS_WEIGHT, MAX_ABS_WEIGHT);
      }
      if (typeof e.capacity === "number" && Number.isFinite(e.capacity)) {
        edge.capacity = clampNumber(e.capacity, 0, MAX_ABS_WEIGHT);
      }
      edges.push(edge);
    }

    return {
      ok: true,
      graph: {
        directed: Boolean(parsed.directed),
        vertices,
        edges,
      },
    };
  } catch {
    return { ok: false, error: "File is not valid JSON." };
  }
}
