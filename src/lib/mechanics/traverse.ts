import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const traverseMechanic: MechanicHandler = {
  id: "traverse",
  tools: [{ id: "step", label: "Visit Next", icon: "step" }],
  createInitialState: (graph, params) => {
    const start = typeof params.startVertex === "string" ? [params.startVertex] : [];
    return {
      mechanic: "traverse",
      graph: cloneGraph(graph),
      selectedVertices: [...start],
      selectedEdges: [],
      sequence: [...start],
      assignments: {},
      activeTool: "step",
      pendingEdgeStart: null,
      activeColor: 0,
      moves: 0,
      ledgerMessage:
        start.length > 0
          ? `Started at ${start[0]}. Tap the next vertex according to the frontier.`
          : "Tap vertices in traversal order.",
    };
  },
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
      if (state.sequence.includes(action.vertexId)) {
        return {
          ...state,
          ledgerMessage: `Vertex ${action.vertexId} is already visited.`,
        };
      }
      const sequence = [...state.sequence, action.vertexId];
      return {
        ...state,
        sequence,
        selectedVertices: sequence,
        moves: state.moves + 1,
        ledgerMessage: `Visited ${action.vertexId} (step ${sequence.length}).`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    sequence: state.sequence,
    numericAnswer: state.numericAnswer,
    choiceAnswer: state.choiceAnswer,
    boolAnswer: state.boolAnswer,
  }),
};
