import { describe, expect, it } from "vitest";
import {
  adjacencyMatrix,
  aStar,
  areIsomorphic,
  bellmanFord,
  bfs,
  buildDualGraph,
  complement,
  connectedComponents,
  countEdgeCrossings,
  countFaces,
  countSpanningTrees,
  criticalPathDAG,
  degree,
  degreeSequence,
  dfs,
  dijkstra,
  edmondsKarp,
  eulerCondition,
  exactChromaticNumber,
  findArticulationPoints,
  findBridges,
  findHallViolator,
  floydWarshall,
  galeShapley,
  greedyColoring,
  hamiltonianCycle,
  hasDirectedCycle,
  hasForbiddenSubdivision,
  hierholzer,
  hungarianAssignment,
  inDegree,
  isBipartite,
  isProperColoring,
  isProperEdgeColoring,
  isTree,
  kruskal,
  maxClique,
  maxIndependentSet,
  maxMatching,
  minDominatingSet,
  minVertexCover,
  minVertexCoverBipartite,
  outDegree,
  prim,
  pruferDecode,
  pruferEncode,
  routeInspectionCost,
  stronglyConnectedComponentsKosaraju,
  topologicalSortKahn,
  tournamentHamiltonianPath,
  tspBruteForce,
  tspNearestNeighbor,
  verifyClique,
  verifyDominatingSet,
  verifyIndependentSet,
  verifyVertexCover,
  type Graph,
} from "@/lib/graph";

const k4: Graph = {
  directed: false,
  vertices: [
    { id: "A", x: 0, y: 0 },
    { id: "B", x: 100, y: 0 },
    { id: "C", x: 100, y: 100 },
    { id: "D", x: 0, y: 100 },
  ],
  edges: [
    { id: "e1", from: "A", to: "B", weight: 1 },
    { id: "e2", from: "B", to: "C", weight: 2 },
    { id: "e3", from: "C", to: "D", weight: 3 },
    { id: "e4", from: "D", to: "A", weight: 4 },
    { id: "e5", from: "A", to: "C", weight: 5 },
    { id: "e6", from: "B", to: "D", weight: 6 },
  ],
};

describe("graph engine", () => {
  it("computes basics, matrix, complement, and isomorphism", () => {
    expect(degree(k4, "A")).toBe(3);
    expect(degreeSequence(k4)).toEqual([3, 3, 3, 3]);
    expect(adjacencyMatrix(k4).matrix[0]).toEqual([0, 1, 1, 1]);
    expect(complement(k4).edges.length).toBe(0);

    const p3a: Graph = {
      directed: false,
      vertices: [
        { id: "1", x: 0, y: 0 },
        { id: "2", x: 1, y: 0 },
        { id: "3", x: 2, y: 0 },
      ],
      edges: [
        { id: "a", from: "1", to: "2" },
        { id: "b", from: "2", to: "3" },
      ],
    };
    const p3b: Graph = {
      directed: false,
      vertices: [
        { id: "X", x: 0, y: 0 },
        { id: "Y", x: 1, y: 0 },
        { id: "Z", x: 2, y: 0 },
      ],
      edges: [
        { id: "a", from: "X", to: "Z" },
        { id: "b", from: "Z", to: "Y" },
      ],
    };
    expect(areIsomorphic(p3a, p3b).isomorphic).toBe(true);
  });

  it("runs BFS, DFS with step traces, components, bridges, and articulation points", () => {
    const chain: Graph = {
      directed: false,
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 10, y: 0 },
        { id: "C", x: 20, y: 0 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B" },
        { id: "e2", from: "B", to: "C" },
      ],
    };
    const b = bfs(chain, "A");
    expect(b.order).toEqual(["A", "B", "C"]);
    expect(b.steps.length).toBeGreaterThan(0);

    const d = dfs(chain, "A");
    expect(d.order).toEqual(["A", "B", "C"]);
    expect(d.steps.length).toBeGreaterThan(0);

    expect(connectedComponents(chain).length).toBe(1);
    expect(findBridges(chain).sort()).toEqual(["e1", "e2"]);
    expect(findArticulationPoints(chain)).toEqual(["B"]);
  });

  it("handles trees, Kruskal, Prim, Prufer, and Cayley spanning tree count", () => {
    expect(isTree(k4)).toBe(false);
    expect(countSpanningTrees(k4)).toBe(16);
    expect(kruskal(k4).totalWeight).toBe(6);
    expect(prim(k4, "A").totalWeight).toBe(6);

    const tree: Graph = {
      directed: false,
      vertices: [
        { id: "1", x: 0, y: 0 },
        { id: "2", x: 1, y: 0 },
        { id: "3", x: 2, y: 0 },
        { id: "4", x: 3, y: 0 },
      ],
      edges: [
        { id: "a", from: "1", to: "2" },
        { id: "b", from: "2", to: "3" },
        { id: "c", from: "3", to: "4" },
      ],
    };
    expect(isTree(tree)).toBe(true);
    const code = pruferEncode(tree);
    expect(code).toEqual(["2", "3"]);
    expect(pruferDecode(code, ["1", "2", "3", "4"]).length).toBe(3);
  });

  it("computes Dijkstra, Bellman-Ford, Floyd-Warshall, and A*", () => {
    const weighted: Graph = {
      directed: true,
      vertices: [
        { id: "S", x: 0, y: 0 },
        { id: "A", x: 100, y: 0 },
        { id: "T", x: 200, y: 0 },
      ],
      edges: [
        { id: "e1", from: "S", to: "A", weight: 2 },
        { id: "e2", from: "A", to: "T", weight: 3 },
        { id: "e3", from: "S", to: "T", weight: 9 },
      ],
    };
    expect(dijkstra(weighted, "S").distances.T).toBe(5);
    expect(bellmanFord(weighted, "S").distances.T).toBe(5);
    expect(bellmanFord(weighted, "S").hasNegativeCycle).toBe(false);
    expect(floydWarshall(weighted).matrix[0][2]).toBe(5);
    expect(aStar(weighted, "S", "T", () => 0).cost).toBe(5);
  });

  it("computes Edmonds-Karp max flow and min cut", () => {
    const flowNet: Graph = {
      directed: true,
      vertices: [
        { id: "S", x: 0, y: 0 },
        { id: "A", x: 1, y: 0 },
        { id: "B", x: 1, y: 1 },
        { id: "T", x: 2, y: 0 },
      ],
      edges: [
        { id: "e1", from: "S", to: "A", capacity: 3 },
        { id: "e2", from: "S", to: "B", capacity: 2 },
        { id: "e3", from: "A", to: "T", capacity: 2 },
        { id: "e4", from: "B", to: "T", capacity: 3 },
      ],
    };
    const res = edmondsKarp(flowNet, "S", "T");
    expect(res.maxFlow).toBe(4);
    expect(res.steps.length).toBeGreaterThan(0);
    expect(inDegree(flowNet, "T")).toBe(2);
    expect(outDegree(flowNet, "S")).toBe(2);
  });

  it("computes bipartite, matching, Hall violator, Gale-Shapley, Hungarian, and Konig", () => {
    const bip: Graph = {
      directed: false,
      vertices: [
        { id: "L1", x: 0, y: 0 },
        { id: "L2", x: 0, y: 1 },
        { id: "R1", x: 1, y: 0 },
      ],
      edges: [
        { id: "e1", from: "L1", to: "R1" },
        { id: "e2", from: "L2", to: "R1" },
      ],
    };
    expect(isBipartite(bip).bipartite).toBe(true);
    expect(maxMatching(bip).edgeIds.length).toBe(1);
    expect(minVertexCoverBipartite(bip).length).toBe(1);
    expect(findHallViolator(bip, ["L1", "L2"])?.subset.length).toBe(2);

    const gs = galeShapley(["A", "B"], { A: ["X", "Y"], B: ["X", "Y"] }, { X: ["B", "A"], Y: ["A", "B"] });
    expect(gs.matches).toEqual({ A: "Y", B: "X" });

    expect(
      hungarianAssignment([
        [4, 1, 3],
        [2, 0, 5],
        [3, 2, 2],
      ]).minCost
    ).toBe(5);
  });

  it("computes coloring, circuits, directed, planarity, and NP-hard verifiers", () => {
    expect(exactChromaticNumber(k4).chromaticNumber).toBe(4);
    expect(isProperColoring(k4, { A: 0, B: 1, C: 2, D: 3 }).valid).toBe(true);
    expect(greedyColoring(k4).colorsUsed).toBe(4);

    const tri: Graph = {
      directed: false,
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 100, y: 0 },
        { id: "C", x: 50, y: 100 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B", weight: 2 },
        { id: "e2", from: "B", to: "C", weight: 3 },
        { id: "e3", from: "C", to: "A", weight: 4 },
      ],
    };
    expect(isProperEdgeColoring(tri, { e1: 0, e2: 1, e3: 2 }).valid).toBe(true);
    expect(eulerCondition(tri).hasCircuit).toBe(true);
    expect(hierholzer(tri).path.length).toBe(4);
    expect(hamiltonianCycle(tri)?.length).toBe(4);
    expect(tspBruteForce(tri)?.cost).toBe(9);
    expect(tspNearestNeighbor(tri)?.cost).toBe(9);
    expect(routeInspectionCost(tri).extraWeight).toBe(0);

    const dag: Graph = {
      directed: true,
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 1, y: 0 },
        { id: "C", x: 2, y: 0 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B", weight: 3 },
        { id: "e2", from: "B", to: "C", weight: 4 },
      ],
    };
    expect(hasDirectedCycle(dag).hasCycle).toBe(false);
    expect(topologicalSortKahn(dag).order).toEqual(["A", "B", "C"]);
    expect(stronglyConnectedComponentsKosaraju(dag).components.length).toBe(3);
    expect(criticalPathDAG(dag)?.duration).toBe(7);

    const tourn: Graph = {
      directed: true,
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 1, y: 0 },
        { id: "C", x: 2, y: 0 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B" },
        { id: "e2", from: "B", to: "C" },
        { id: "e3", from: "C", to: "A" },
      ],
    };
    expect(tournamentHamiltonianPath(tourn).length).toBe(3);

    expect(countEdgeCrossings(k4).count).toBe(1);
    expect(countFaces(tri)).toBe(2);
    expect(buildDualGraph(tri).vertices.length).toBe(2);
    expect(hasForbiddenSubdivision(tri).type).toBeNull();

    expect(maxClique(k4).length).toBe(4);
    expect(verifyClique(k4, ["A", "B", "C"])).toBe(true);
    expect(maxIndependentSet(tri).length).toBe(1);
    expect(verifyIndependentSet(tri, ["A"])).toBe(true);
    expect(minVertexCover(tri).length).toBe(2);
    expect(verifyVertexCover(tri, ["A", "B"])).toBe(true);
    expect(minDominatingSet(tri).length).toBe(1);
    expect(verifyDominatingSet(tri, ["A"])).toBe(true);
  });
});
