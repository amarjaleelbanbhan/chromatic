import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const compareMechanic: MechanicHandler = {
  id: "compare",
  tools: [{ id: "select", label: "Compare", icon: "play" }],
  createInitialState: (graph) => ({
    mechanic: "compare",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "select",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Compare both methods in the Ledger, then submit your finding.",
  }),
  applyAction: (state, action): MechanicState => {
    if (action.type === "set-choice") {
      return { ...state, choiceAnswer: action.choice, moves: state.moves + 1 };
    }
    if (action.type === "set-number") {
      return { ...state, numericAnswer: action.value, moves: state.moves };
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
        ledgerMessage: `Selected ${selectedVertices.length} vertex(es).`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    selectedVertices: state.selectedVertices,
    choiceAnswer: state.choiceAnswer,
    numericAnswer: state.numericAnswer,
  }),
};
