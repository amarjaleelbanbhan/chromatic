import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const pickEdgesMechanic: MechanicHandler = {
  id: "pick-edges",
  tools: [{ id: "select", label: "Toggle", icon: "select" }],
  createInitialState: (graph) => ({
    mechanic: "pick-edges",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "select",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Tap edges (or vertices when required) to build your selection.",
  }),
  applyAction: (state, action): MechanicState => {
    if (action.type === "set-number") {
      return { ...state, numericAnswer: action.value, moves: state.moves };
    }
    if (action.type === "tap-edge" && action.edgeId) {
      const exists = state.selectedEdges.includes(action.edgeId);
      const selectedEdges = exists
        ? state.selectedEdges.filter((id) => id !== action.edgeId)
        : [...state.selectedEdges, action.edgeId];
      const totalWeight = state.graph.edges
        .filter((e) => selectedEdges.includes(e.id))
        .reduce((s, e) => s + (e.weight ?? e.capacity ?? 1), 0);
      return {
        ...state,
        selectedEdges,
        moves: state.moves + 1,
        ledgerMessage: `${selectedEdges.length} edge(s) selected (total weight ${totalWeight}).`,
      };
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      const exists = state.selectedVertices.includes(action.vertexId);
      const selectedVertices = exists
        ? state.selectedVertices.filter((v) => v !== action.vertexId)
        : [...state.selectedVertices, action.vertexId];
      return {
        ...state,
        selectedVertices,
        moves: state.moves + 1,
        ledgerMessage: `${selectedVertices.length} vertex(es) selected.`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    selectedEdges: state.selectedEdges,
    selectedVertices: state.selectedVertices,
    numericAnswer: state.numericAnswer,
  }),
};
