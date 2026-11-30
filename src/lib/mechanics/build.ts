import { uniqueEdgeId } from "@/lib/graph";
import { cloneGraph, type MechanicHandler, type MechanicState } from "./types";

function nextVertexLabel(existing: string[]): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (const ch of letters) {
    if (!existing.includes(ch)) return ch;
  }
  return `V${existing.length + 1}`;
}

export const buildMechanic: MechanicHandler = {
  id: "build",
  tools: [
    { id: "add-edge", label: "Add Edge", icon: "addEdge" },
    { id: "add-vertex", label: "Add Vertex", icon: "addVertex" },
    { id: "delete", label: "Delete", icon: "delete" },
    { id: "select", label: "Select", icon: "select" },
  ],
  createInitialState: (graph, params) => ({
    mechanic: "build",
    graph: cloneGraph(graph),
    selectedVertices: [],
    selectedEdges: [],
    sequence: [],
    assignments: {},
    activeTool: typeof params.initialTool === "string" ? params.initialTool : "add-edge",
    pendingEdgeStart: null,
    activeColor: 0,
    moves: 0,
    ledgerMessage: "Add edges or vertices to satisfy the mission.",
  }),
  applyAction: (state, action, params): MechanicState => {
    const next = { ...state, graph: cloneGraph(state.graph) };
    if (action.type === "set-tool" && action.tool) {
      return { ...next, activeTool: action.tool, pendingEdgeStart: null };
    }
    if (action.type === "set-bool") {
      return { ...next, boolAnswer: action.boolValue, moves: state.moves + 1 };
    }
    if (action.type === "set-choice") {
      return { ...next, choiceAnswer: action.choice, moves: state.moves + 1 };
    }
    if (action.type === "tap-canvas" && state.activeTool === "add-vertex" && action.x != null && action.y != null) {
      const id = nextVertexLabel(next.graph.vertices.map((v) => v.id));
      next.graph.vertices.push({ id, label: id, x: Math.round(action.x), y: Math.round(action.y) });
      next.moves += 1;
      next.ledgerMessage = `Added vertex ${id}.`;
      return next;
    }
    if (action.type === "tap-vertex" && action.vertexId) {
      const vid = action.vertexId;
      if (state.activeTool === "select") {
        const exists = state.selectedVertices.includes(vid);
        const selectedVertices = exists
          ? state.selectedVertices.filter((v) => v !== vid)
          : [...state.selectedVertices, vid];
        return {
          ...next,
          selectedVertices,
          moves: state.moves + 1,
          ledgerMessage: `${selectedVertices.length} vertex(es) selected.`,
        };
      }
      if (state.activeTool === "delete") {
        next.graph.vertices = next.graph.vertices.filter((v) => v.id !== vid);
        next.graph.edges = next.graph.edges.filter((e) => e.from !== vid && e.to !== vid);
        next.moves += 1;
        next.ledgerMessage = `Removed vertex ${vid}.`;
        return next;
      }
      if (state.activeTool === "add-edge") {
        if (!state.pendingEdgeStart) {
          return { ...next, pendingEdgeStart: vid, ledgerMessage: `Edge start: ${vid}. Tap a second vertex.` };
        }
        if (state.pendingEdgeStart === vid) {
          return { ...next, pendingEdgeStart: null, ledgerMessage: "Cancelled self-edge." };
        }
        const from = state.pendingEdgeStart;
        const to = vid;
        const allowParallel = Boolean(params.allowParallelEdges);
        const duplicate = next.graph.edges.some(
          (e) =>
            (e.from === from && e.to === to) ||
            (!next.graph.directed && e.from === to && e.to === from)
        );
        if (duplicate && !allowParallel) {
          return {
            ...next,
            pendingEdgeStart: null,
            ledgerMessage: `Edge ${from}-${to} already exists.`,
          };
        }
        const weight =
          next.graph.edges.find(
            (e) =>
              (e.from === from && e.to === to) ||
              (!next.graph.directed && e.from === to && e.to === from)
          )?.weight ?? 1;
        next.graph.edges.push({ id: uniqueEdgeId(next.graph, from, to), from, to, weight });
        next.pendingEdgeStart = null;
        next.moves += 1;
        next.ledgerMessage = `Connected ${from} and ${to}.`;
        return next;
      }
    }
    if (action.type === "tap-edge" && action.edgeId && state.activeTool === "delete") {
      next.graph.edges = next.graph.edges.filter((e) => e.id !== action.edgeId);
      next.moves += 1;
      next.ledgerMessage = "Removed edge.";
      return next;
    }
    return state;
  },
  toSubmission: (state) => ({
    graph: state.graph,
    selectedVertices: state.selectedVertices,
    boolAnswer: state.boolAnswer,
    choiceAnswer: state.choiceAnswer,
  }),
};
