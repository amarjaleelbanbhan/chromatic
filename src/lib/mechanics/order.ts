import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const orderMechanic: MechanicHandler = {
  id: "order",
  tools: [{ id: "order", label: "Place Next", icon: "step" }],
  createInitialState: (graph) => ({
    mechanic: "order",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "order",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Tap vertices in order so every arrow points forward.",
  }),
  applyAction: (state, action): MechanicState => {
    if (action.type === "reorder-sequence" && action.sequence) {
      return {
        ...state,
        sequence: [...action.sequence],
        selectedVertices: [...action.sequence],
        moves: state.moves + 1,
        ledgerMessage: `Order: ${action.sequence.join(" -> ")}.`,
      };
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      const exists = state.sequence.includes(action.vertexId);
      const sequence = exists
        ? state.sequence.filter((id) => id !== action.vertexId)
        : [...state.sequence, action.vertexId];
      return {
        ...state,
        sequence,
        selectedVertices: sequence,
        moves: state.moves + 1,
        ledgerMessage: `Current order (${sequence.length}/${state.graph.vertices.length}): ${sequence.join(" -> ") || "empty"}.`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    sequence: state.sequence,
  }),
};
