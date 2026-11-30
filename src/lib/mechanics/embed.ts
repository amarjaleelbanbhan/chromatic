import { countEdgeCrossings } from "@/lib/graph";
import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const embedMechanic: MechanicHandler = {
  id: "embed",
  tools: [{ id: "drag", label: "Move", icon: "select" }],
  createInitialState: (graph) => {
    const crossings = countEdgeCrossings(graph).count;
    return {
      mechanic: "embed",
      graph: cloneGraph(graph),
      selectedVertices: [],
      selectedEdges: [],
      sequence: [],
      assignments: {},
      activeTool: "drag",
      pendingEdgeStart: null,
      activeColor: 0,
      moves: 0,
      ledgerMessage: `Drag vertices to rearrange the drawing. Current crossings: ${crossings}.`,
    };
  },
  applyAction: (state, action): MechanicState => {
    if (action.type === "set-bool") {
      return { ...state, boolAnswer: action.boolValue, moves: state.moves + 1 };
    }
    if (action.type === "set-choice") {
      return { ...state, choiceAnswer: action.choice, moves: state.moves + 1 };
    }
    if (action.type === "drag-vertex" && action.vertexId && action.x != null && action.y != null) {
      const nextGraph = cloneGraph(state.graph);
      const target = nextGraph.vertices.find((v) => v.id === action.vertexId);
      if (target) {
        target.x = Math.max(30, Math.min(730, Math.round(action.x)));
        target.y = Math.max(30, Math.min(430, Math.round(action.y)));
      }
      const crossings = countEdgeCrossings(nextGraph).count;
      // Pointer moves are continuous; counting each one as a move (and pushing
      // a history entry per pixel) made par unreachable and Undo unusable.
      // The gesture is committed once on end-drag.
      return {
        ...state,
        graph: nextGraph,
        ledgerMessage: `Moved ${action.vertexId}. Edge crossings: ${crossings}.`,
      };
    }
    if (action.type === "end-drag") {
      return {
        ...state,
        moves: state.moves + 1,
        ledgerMessage: `Placement committed. Edge crossings: ${countEdgeCrossings(state.graph).count}.`,
      };
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    boolAnswer: state.boolAnswer,
    choiceAnswer: state.choiceAnswer,
  }),
};
