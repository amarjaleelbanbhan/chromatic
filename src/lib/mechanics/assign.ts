import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const assignMechanic: MechanicHandler = {
  id: "assign",
  tools: [{ id: "assign", label: "Assign", icon: "select" }],
  createInitialState: (graph) => ({
    mechanic: "assign",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "assign",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Pick a color or value and tap vertices or edges to assign it.",
  }),
  applyAction: (state, action, params): MechanicState => {
    if (action.type === "set-color" && action.color !== undefined) {
      return { ...state, activeColor: action.color };
    }
    if (action.type === "set-number") {
      return { ...state, numericAnswer: action.value, moves: state.moves };
    }
    if (action.type === "set-bool") {
      return { ...state, boolAnswer: action.boolValue, moves: state.moves + 1 };
    }
    if (action.type === "set-assignment" && action.targetId && action.value !== undefined) {
      return {
        ...state,
        assignments: { ...state.assignments, [action.targetId]: action.value },
        moves: state.moves + 1,
        ledgerMessage: `Set ${action.targetId} = ${action.value}.`,
      };
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      if (params.validationKind === "assign-prufer") {
        const sequence = [...state.sequence, action.vertexId];
        return {
          ...state,
          sequence,
          moves: state.moves + 1,
          ledgerMessage: `Prufer sequence: [${sequence.join(", ")}].`,
        };
      }
      return {
        ...state,
        assignments: { ...state.assignments, [action.vertexId]: state.activeColor },
        moves: state.moves + 1,
        ledgerMessage: `Assigned color ${state.activeColor + 1} to vertex ${action.vertexId}.`,
      };
    }
    if (action.type === "tap-edge" && action.edgeId) {
      const edge = state.graph.edges.find((e) => e.id === action.edgeId);
      if (params.validationKind === "assign-flow" && edge) {
        const cap = edge.capacity ?? edge.weight ?? 1;
        const cur = state.assignments[edge.id] ?? 0;
        const nextVal = cur >= cap ? 0 : cur + 1;
        return {
          ...state,
          assignments: { ...state.assignments, [edge.id]: nextVal },
          moves: state.moves + 1,
          ledgerMessage: `Edge ${edge.from}->${edge.to} flow set to ${nextVal}/${cap}.`,
        };
      }
      return {
        ...state,
        assignments: { ...state.assignments, [action.edgeId]: state.activeColor },
        moves: state.moves + 1,
        ledgerMessage: `Assigned color ${state.activeColor + 1} to edge.`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    assignments: state.assignments,
    sequence: state.sequence,
    numericAnswer: state.numericAnswer,
    boolAnswer: state.boolAnswer,
  }),
};
