import type { Graph, VertexId } from "@/lib/graph/types";
import type { StudentSubmission } from "@/lib/levels/validators";
import type { MechanicId } from "@/lib/levels/types";

export interface MechanicState {
  mechanic: MechanicId;
  graph: Graph;
  selectedVertices: VertexId[];
  selectedEdges: string[];
  sequence: VertexId[];
  assignments: Record<string, number>;
  numericAnswer?: number;
  choiceAnswer?: string;
  boolAnswer?: boolean;
  activeTool: string;
  pendingEdgeStart: VertexId | null;
  activeColor: number;
  moves: number;
  ledgerMessage: string;
}

export interface MechanicAction {
  type:
    | "tap-vertex"
    | "tap-edge"
    | "tap-canvas"
    | "drag-vertex"
    | "end-drag"
    | "set-tool"
    | "set-color"
    | "set-number"
    | "set-choice"
    | "set-bool"
    | "set-assignment"
    | "reorder-sequence";
  vertexId?: VertexId;
  edgeId?: string;
  x?: number;
  y?: number;
  tool?: string;
  color?: number;
  value?: number;
  choice?: string;
  boolValue?: boolean;
  targetId?: string;
  sequence?: VertexId[];
}

export interface MechanicHandler {
  id: MechanicId;
  tools: { id: string; label: string; icon: string }[];
  createInitialState: (graph: Graph, params: Record<string, unknown>) => MechanicState;
  applyAction: (state: MechanicState, action: MechanicAction, params: Record<string, unknown>) => MechanicState;
  toSubmission: (state: MechanicState) => StudentSubmission;
}

export function cloneGraph(graph: Graph): Graph {
  return {
    directed: graph.directed,
    vertices: graph.vertices.map((v) => ({ ...v })),
    edges: graph.edges.map((e) => ({ ...e })),
  };
}
