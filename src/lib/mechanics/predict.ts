import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const predictMechanic: MechanicHandler = {
  id: "predict",
  tools: [{ id: "select", label: "Inspect", icon: "select" }],
  createInitialState: (graph) => ({
    mechanic: "predict",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "select",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Inspect the graph and enter your prediction in the Ledger.",
  }),
  applyAction: (state, action): MechanicState => {
    if (action.type === "set-number") {
      return { ...state, numericAnswer: action.value, moves: state.moves };
    }
    if (action.type === "set-choice") {
      return { ...state, choiceAnswer: action.choice, moves: state.moves + 1 };
    }
    if (action.type === "set-bool") {
      return { ...state, boolAnswer: action.boolValue, moves: state.moves + 1 };
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      const exists = state.selectedVertices.includes(action.vertexId);
      const selectedVertices = exists
        ? state.selectedVertices.filter((v) => v !== action.vertexId)
        : [...state.selectedVertices, action.vertexId];
      return {
        ...state,
        selectedVertices,
        ledgerMessage: `Inspecting vertex ${action.vertexId}.`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    selectedVertices: state.selectedVertices,
    numericAnswer: state.numericAnswer,
    choiceAnswer: state.choiceAnswer,
    boolAnswer: state.boolAnswer,
  }),
};
