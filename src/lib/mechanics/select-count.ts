import { degree, inDegree, outDegree, uniqueEdgeId } from "@/lib/graph";
import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

export const selectCountMechanic: MechanicHandler = {
  id: "select-count",
  tools: [
    { id: "select", label: "Inspect", icon: "select" },
    { id: "add-edge", label: "Connect", icon: "addEdge" },
  ],
  createInitialState: (graph) => ({
    mechanic: "select-count",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: "select",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Tap vertices to inspect properties in the Ledger.",
  }),
  applyAction: (state, action): MechanicState => {
    const next = { ...state, graph: cloneGraph(state.graph) };
    if (action.type === "set-tool" && action.tool) {
      return { ...next, activeTool: action.tool, pendingEdgeStart: null };
    }
    if (action.type === "set-number") {
      // Typing an answer is not a graph manipulation; counting each keystroke
      // as a move made par values unreachable.
      return { ...next, numericAnswer: action.value, moves: state.moves };
    }
    if (action.type === "set-choice") {
      return { ...next, choiceAnswer: action.choice, moves: state.moves + 1 };
    }
    if (action.type === "set-bool") {
      return { ...next, boolAnswer: action.boolValue, moves: state.moves + 1 };
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      const vid = action.vertexId;
      if (state.activeTool === "add-edge") {
        if (!state.pendingEdgeStart) {
          return { ...next, pendingEdgeStart: vid, ledgerMessage: `Connect from ${vid}...` };
        }
        if (state.pendingEdgeStart !== vid) {
          const from = state.pendingEdgeStart;
          next.graph.edges.push({
            id: uniqueEdgeId(next.graph, from, vid),
            from,
            to: vid,
          });
          next.pendingEdgeStart = null;
          next.moves += 1;
          next.ledgerMessage = `Added edge ${from}-${vid}.`;
          return next;
        }
        return { ...next, pendingEdgeStart: null };
      }

      const exists = state.selectedVertices.includes(vid);
      const selectedVertices = exists
        ? state.selectedVertices.filter((v) => v !== vid)
        : [...state.selectedVertices, vid];
      const d = degree(next.graph, vid);
      const msg = next.graph.directed
        ? `Vertex ${vid}: in-degree ${inDegree(next.graph, vid)}, out-degree ${outDegree(next.graph, vid)}.`
        : `Vertex ${vid}: degree ${d}.`;
      return {
        ...next,
        selectedVertices,
        moves: state.moves + 1,
        ledgerMessage: msg,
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
