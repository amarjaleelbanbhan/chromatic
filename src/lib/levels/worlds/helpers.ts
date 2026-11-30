import type { Edge, Graph, Vertex } from "@/lib/graph/types";

export function v(id: string, x: number, y: number, label?: string): Vertex {
  return { id, x, y, label: label ?? id };
}

export function e(
  id: string,
  from: string,
  to: string,
  weight?: number,
  capacity?: number
): Edge {
  const edge: Edge = { id, from, to };
  if (weight !== undefined) edge.weight = weight;
  if (capacity !== undefined) edge.capacity = capacity;
  return edge;
}

export function g(vertices: Vertex[], edges: Edge[], directed = false): Graph {
  return { vertices, edges, directed };
}
