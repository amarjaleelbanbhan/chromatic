import { describe, expect, it } from "vitest";
import {
  bellmanFord,
  buildResidualGraph,
  floydWarshall,
  greedyDominatingSet,
  hungarianWithTrace,
  minDominatingSet,
  tspNearestNeighborWithTrace,
  tspOptimalWithTrace,
} from "@/lib/graph";
import { getLevel } from "@/lib/levels";
import { MECHANICS } from "@/lib/mechanics";

describe("Chromatic 1.1 interactive features", () => {
  it("produces Bellman-Ford round diffs and negative-cycle check for green-4", () => {
    const lvl = getLevel("green-4")!;
    const mainBf = bellmanFord(lvl.graph, "S");
    expect(mainBf.hasNegativeCycle).toBe(false);
    expect(mainBf.distances.C).toBe(1);
    expect(mainBf.steps.some((s) => s.state.isNegativeCycleCheck && !s.state.negativeCycleDetected)).toBe(true);

    const chalBf = bellmanFord(lvl.challenge.graph, "S");
    expect(chalBf.hasNegativeCycle).toBe(true);
    expect(chalBf.steps.some((s) => s.state.isNegativeCycleCheck && s.state.negativeCycleDetected)).toBe(true);
  });

  it("produces Floyd-Warshall intermediate-k diffs for green-5", () => {
    const lvl = getLevel("green-5")!;
    const fw = floydWarshall(lvl.graph);
    expect(fw.initialMatrix[0][3]).toBe(9);
    expect(fw.matrix[0][3]).toBe(6);
    expect(fw.steps.length).toBe(lvl.graph.vertices.length);
    expect(fw.steps.some((s) => s.state.changedCells.length > 0)).toBe(true);
  });

  it("produces 4-stage Hungarian matrix trace for purple-6", () => {
    const lvl = getLevel("purple-6")!;
    const matrix = lvl.params.costMatrix as number[][];
    const trace = hungarianWithTrace(matrix);
    expect(trace.minCost).toBe(5);
    expect(trace.steps.map((s) => s.phase)).toEqual([
      "initial",
      "row-reduce",
      "col-reduce",
      "assign",
    ]);
    expect(trace.steps[3].selectedCells.length).toBe(3);
  });

  it("exposes reverse residual back-edge on blue-3 when S->A->B->T is saturated", () => {
    const lvl = getLevel("blue-3")!;
    const residual = buildResidualGraph(lvl.graph, { e1: 1, e2: 0, e3: 1, e4: 0, e5: 1 });
    const backEdge = residual.find((r) => r.from === "B" && r.to === "A" && r.isReverse);
    expect(backEdge).toBeDefined();
    expect(backEdge?.residual).toBe(1);
  });

  it("produces TSP and dominating set comparison traces for brown-5 and black-4", () => {
    const br5 = getLevel("brown-5")!;
    const nn = tspNearestNeighborWithTrace(br5.graph, "A");
    const opt = tspOptimalWithTrace(br5.graph, "A");
    expect(nn?.cost).toBeGreaterThan(opt!.cost);
    expect(nn!.steps.length).toBe(5);
    expect(opt!.steps.length).toBe(5);

    const bl4 = getLevel("black-4")!;
    const greedy = greedyDominatingSet(bl4.graph);
    const minDom = minDominatingSet(bl4.graph);
    expect(greedy.steps.length).toBeGreaterThan(0);
    expect(minDom.length).toBe(2);
  });

  it("initializes black-6 with select tool and supports deterministic build actions", () => {
    const bl6 = getLevel("black-6")!;
    const s0 = MECHANICS.build.createInitialState(bl6.graph, bl6.params);
    expect(s0.activeTool).toBe("select");
    const s1 = MECHANICS.build.applyAction(s0, { type: "tap-vertex", vertexId: "A" }, bl6.params);
    expect(s1.selectedVertices).toEqual(["A"]);
  });
});
