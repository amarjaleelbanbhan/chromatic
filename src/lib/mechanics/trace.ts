import { adjacencyList } from "@/lib/graph";
import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const traceMechanic: MechanicHandler = {
  id: "trace",
  tools: [{ id: "trace", label: "Trace", icon: "step" }],
  createInitialState: (graph) => ({
    mechanic: "trace",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "trace",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Tap adjacent vertices in order to trace a continuous route.",
  }),
  applyAction: (state, action): MechanicState => {
    if (action.type === "set-bool") {
      return { ...state, boolAnswer: action.boolValue, moves: state.moves + 1 };
    }
    if (action.type === "set-choice") {
      return { ...state, choiceAnswer: action.choice, moves: state.moves + 1 };
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      const vid = action.vertexId;
      if (state.sequence.length === 0) {
        return {
          ...state,
          sequence: [vid],
          selectedVertices: [vid],
          moves: state.moves + 1,
          ledgerMessage: `Route starts at ${vid}.`,
        };
      }
      const prev = state.sequence[state.sequence.length - 1];
      const adj = adjacencyList(state.graph);
      const edgeMatch = (adj[prev] ?? []).find(
        (item) => item.to === vid && !state.selectedEdges.includes(item.edge.id)
      ) ?? (adj[prev] ?? []).find((item) => item.to === vid);

      if (!edgeMatch) {
        return {
          ...state,
          ledgerMessage: `No edge connects ${prev} to ${vid}. Choose a neighbor of ${prev}.`,
        };
      }

      const sequence = [...state.sequence, vid];
      const selectedEdges = [...state.selectedEdges, edgeMatch.edge.id];
      return {
        ...state,
        sequence,
        selectedVertices: [...new Set(sequence)],
        selectedEdges,
        moves: state.moves + 1,
        ledgerMessage: `Traced ${prev} -> ${vid} (${sequence.length - 1} edges).`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    sequence: state.sequence,
    selectedEdges: state.selectedEdges,
    boolAnswer: state.boolAnswer,
    choiceAnswer: state.choiceAnswer,
  }),
};
