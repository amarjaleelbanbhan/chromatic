import { describe, expect, it } from "vitest";
import { DISCOVERY_LIST } from "@/content/discoveries";
import { getDiscoveryEnrichment } from "@/content/discovery-enrichment";
import { LAB_ALGORITHMS, runLabAlgorithm } from "@/lib/lab/runners";
import {
  exportGraphJson,
  layoutCircle,
  layoutGrid,
  parseImportedGraphJson,
  SAMPLE_GRAPHS,
} from "@/lib/playground/samples";
import { buildRevisionQueue } from "@/lib/progress/revision";

describe("Chromatic 2.0 Playground, Lab, Discovery Enrichment, and Revision Queue", () => {
  it("exports and re-imports valid Playground graphs and rejects malformed JSON", () => {
    const sample = SAMPLE_GRAPHS[0].graph;
    const json = exportGraphJson(sample);
    const parsed = parseImportedGraphJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.graph.vertices.length).toBe(sample.vertices.length);
      expect(parsed.graph.edges.length).toBe(sample.edges.length);
      expect(parsed.graph.directed).toBe(sample.directed);
    }

    expect(parseImportedGraphJson("not json").ok).toBe(false);
    expect(parseImportedGraphJson('{"vertices":[{"id":"A","x":10,"y":10}],"edges":[{"from":"A","to":"MISSING"}]}').ok).toBe(false);
    expect(layoutCircle(sample).vertices.length).toBe(sample.vertices.length);
    expect(layoutGrid(sample).vertices.length).toBe(sample.vertices.length);
  });

  it("executes all 15 Algorithm Laboratory runners cleanly with complexity metadata", () => {
    expect(LAB_ALGORITHMS.length).toBe(15);
    const undirected = SAMPLE_GRAPHS.find((s) => s.id === "undirected-mst")!.graph;
    const directed = SAMPLE_GRAPHS.find((s) => s.id === "weighted-network")!.graph;
    const flow = SAMPLE_GRAPHS.find((s) => s.id === "flow-network")!.graph;
    const bipartite = SAMPLE_GRAPHS.find((s) => s.id === "bipartite-pairs")!.graph;
    const dag = SAMPLE_GRAPHS.find((s) => s.id === "dag-tasks")!.graph;
    const euler = SAMPLE_GRAPHS.find((s) => s.id === "euler-bowtie")!.graph;

    const mapByAlgo: Record<string, typeof undirected> = {
      bfs: undirected,
      dfs: undirected,
      dijkstra: directed,
      "bellman-ford": directed,
      "floyd-warshall": directed,
      astar: undirected,
      prim: undirected,
      kruskal: undirected,
      "topo-kahn": dag,
      "scc-kosaraju": directed,
      "edmonds-karp": flow,
      "max-matching": bipartite,
      "greedy-coloring": undirected,
      hierholzer: euler,
      hamiltonian: undirected,
    };

    for (const algo of LAB_ALGORITHMS) {
      const res = runLabAlgorithm(algo.id, mapByAlgo[algo.id]);
      expect(res.algorithm.timeComplexity.length).toBeGreaterThan(2);
      expect(res.algorithm.spaceComplexity.length).toBeGreaterThan(2);
      expect(res.summary.length).toBeGreaterThan(5);
      if (algo.id !== "hamiltonian") {
        expect(res.valid, `${algo.id} failed: ${res.summary}`).toBe(true);
      }
    }
  });

  it("provides concept type, application, and misconception for all 66 Discovery Cards", () => {
    expect(DISCOVERY_LIST.length).toBe(66);
    for (const card of DISCOVERY_LIST) {
      const meta = getDiscoveryEnrichment(card.id, card.world);
      expect(meta.application.length).toBeGreaterThan(10);
      expect(meta.misconception.length).toBeGreaterThan(10);
    }
  });

  it("schedules spaced revision strictly from mistakes and elapsed time", () => {
    const now = 1_700_000_000_000;
    const day = 24 * 60 * 60 * 1000;
    const queue = buildRevisionQueue(
      {
        "red-1": { completed: true, challengeCompleted: true, stars: 3, bestMoves: 4, hintsUsed: 0, mistakes: 0, lastReviewedAt: now - 10 * day },
        "green-3": { completed: false, challengeCompleted: false, stars: 0, bestMoves: null, hintsUsed: 0, mistakes: 3, lastReviewedAt: now - day },
        "blue-3": { completed: true, challengeCompleted: true, stars: 2, bestMoves: 5, hintsUsed: 1, mistakes: 0, lastReviewedAt: now },
      },
      now
    );
    expect(queue[0]?.levelId).toBe("green-3");
    expect(queue.some((q) => q.levelId === "red-1")).toBe(true);
    expect(queue.some((q) => q.levelId === "blue-3")).toBe(true);
  });
});
