export type VertexId = string;

export type Vertex = {
  id: VertexId;
  x: number;
  y: number;
  label?: string;
};

export type Edge = {
  id: string;
  from: VertexId;
  to: VertexId;
  weight?: number;
  capacity?: number;
};

export type Graph = {
  vertices: Vertex[];
  edges: Edge[];
  directed: boolean;
};

export interface AlgorithmStep<TState = Record<string, unknown>> {
  step: number;
  description: string;
  activeVertices?: VertexId[];
  activeEdges?: string[];
  state: TState;
}
