import { describe, expect, it } from "vitest";
import {
  aStar,
  countEdgeCrossings,
  criticalPathDAG,
  hungarianAssignment,
  isProperColoring,
  isProperEdgeColoring,
  isTree,
  uniqueEdgeId,
  validateFlow,
  type Graph,
} from "@/lib/graph";
import { getLevel, validateLevelAnswer, type StudentSubmission } from "@/lib/levels";
import { runLabAlgorithm } from "@/lib/lab/runners";
import { MECHANICS, type MechanicAction, type MechanicState } from "@/lib/mechanics";
import {
  MAX_IMPORTED_VERTICES,
  parseImportedGraphJson,
  SAMPLE_GRAPHS,
} from "@/lib/playground/samples";
import { validateImportedProgress } from "@/lib/progress/schema";

const triangle: Graph = {
  directed: false,
  vertices: [
    { id: "A", x: 100, y: 100 },
    { id: "B", x: 300, y: 100 },
    { id: "C", x: 200, y: 300 },
  ],
  edges: [
    { id: "e1", from: "A", to: "B" },
    { id: "e2", from: "B", to: "C" },
    { id: "e3", from: "C", to: "A" },
  ],
};

const emptyTriangle: Graph = { ...triangle, edges: [] };

function apply(
  handler: (typeof MECHANICS)[keyof typeof MECHANICS],
  state: MechanicState,
  action: MechanicAction,
  params: Record<string, unknown> = {}
): MechanicState {
  return handler.applyAction(state, action, params);
}

describe("regression: interactive editors", () => {
  it("generates collision-free edge ids after deletions (build mechanic)", () => {
    const handler = MECHANICS.build;
    const params = { allowParallelEdges: true };
    let state = handler.createInitialState(emptyTriangle, params);
    for (let i = 0; i < 3; i += 1) {
      state = apply(handler, state, { type: "tap-vertex", vertexId: "A" }, params);
      state = apply(handler, state, { type: "tap-vertex", vertexId: "B" }, params);
    }
    const firstIds = state.graph.edges.map((edge) => edge.id);
    expect(firstIds).toHaveLength(3);
    expect(new Set(firstIds).size).toBe(firstIds.length);

    // Delete the first parallel edge, then add another A-B. A naive
    // `length + 1` suffix would now collide with a surviving edge id.
    state = apply(handler, state, { type: "set-tool", tool: "delete" }, params);
    state = apply(handler, state, { type: "tap-edge", edgeId: firstIds[0] }, params);
    state = apply(handler, state, { type: "set-tool", tool: "add-edge" }, params);
    state = apply(handler, state, { type: "tap-vertex", vertexId: "A" }, params);
    state = apply(handler, state, { type: "tap-vertex", vertexId: "B" }, params);
    const ids = state.graph.edges.map((edge) => edge.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uniqueEdgeId walks suffixes deterministically", () => {
    const graph: Graph = {
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 10, y: 10 },
      ],
      edges: [
        { id: "e-A-B-1", from: "A", to: "B" },
        { id: "e-A-B-2", from: "A", to: "B" },
      ],
      directed: false,
    };
    expect(uniqueEdgeId(graph, "A", "B")).toBe("e-A-B-3");
    expect(uniqueEdgeId(graph, "A", "B", "pg")).toBe("pg-A-B-1");
  });

  it("does not count numeric answer keystrokes as moves", () => {
    for (const id of ["select-count", "predict", "compare", "pick-edges", "assign", "traverse"] as const) {
      const handler = MECHANICS[id];
      const start = handler.createInitialState(triangle, {});
      const typed = apply(handler, start, { type: "set-number", value: 12 });
      expect(typed.moves, `${id} incremented moves while typing`).toBe(0);
      expect(typed.numericAnswer).toBe(12);
      const cleared = apply(handler, typed, { type: "set-number", value: undefined });
      expect(cleared.numericAnswer).toBeUndefined();
    }
  });

  it("counts one move per drag gesture and clamps vertices inside the board", () => {
    const handler = MECHANICS.embed;
    const start = handler.createInitialState(triangle, {});
    let dragged = apply(handler, start, { type: "drag-vertex", vertexId: "A", x: 9999, y: -50 });
    expect(dragged.moves).toBe(0);
    expect(dragged.graph.vertices.find((v) => v.id === "A")).toMatchObject({ x: 730, y: 30 });

    // A burst of pointer-move updates stays at zero moves.
    for (let i = 0; i < 20; i += 1) {
      dragged = apply(handler, dragged, { type: "drag-vertex", vertexId: "A", x: 300 + i, y: 200 });
    }
    expect(dragged.moves).toBe(0);

    const committed = apply(handler, dragged, { type: "end-drag" });
    expect(committed.moves).toBe(1);
  });
});

describe("regression: answer validation cannot be bypassed", () => {
  it("rejects duplicate vertices in a Dijkstra settling order", () => {
    const level = getLevel("green-2")!;
    const expectedOrder = ["S", "B", "A", "C", "T"];
    const duplicated = [expectedOrder[0], expectedOrder[1], expectedOrder[2], expectedOrder[3], expectedOrder[3]];
    const res = validateLevelAnswer(
      level.mechanic,
      { graph: level.graph, params: level.params, referenceSolution: level.referenceSolution },
      { sequence: duplicated } as StudentSubmission
    );
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/exactly once/i);

    const missing = [expectedOrder[0], expectedOrder[1], expectedOrder[2], expectedOrder[3], expectedOrder[1]];
    const res2 = validateLevelAnswer(
      level.mechanic,
      { graph: level.graph, params: level.params, referenceSolution: level.referenceSolution },
      { sequence: missing } as StudentSubmission
    );
    expect(res2.valid).toBe(false);
  });

  it("rejects NaN / Infinity / fractional vertex colours", () => {
    expect(isProperColoring(triangle, { A: 0, B: 1, C: 2 }).valid).toBe(true);
    expect(isProperColoring(triangle, { A: Number.NaN, B: Number.NaN, C: Number.NaN }).valid).toBe(false);
    expect(isProperColoring(triangle, { A: Number.POSITIVE_INFINITY, B: 1, C: 0 }).valid).toBe(false);
    expect(isProperColoring(triangle, { A: 0.5, B: 1, C: 0 }).valid).toBe(false);
  });

  it("rejects NaN / Infinity edge colours", () => {
    expect(isProperEdgeColoring(triangle, { e1: 0, e2: 1, e3: 2 }).valid).toBe(true);
    expect(isProperEdgeColoring(triangle, { e1: Number.NaN, e2: 1, e3: 2 }).valid).toBe(false);
    expect(isProperEdgeColoring(triangle, { e1: Number.POSITIVE_INFINITY, e2: 1, e3: 2 }).valid).toBe(false);
  });

  it("rejects non-finite flow values instead of leaking a NaN total", () => {
    const graph: Graph = {
      directed: true,
      vertices: [
        { id: "S", x: 0, y: 0 },
        { id: "T", x: 100, y: 0 },
      ],
      edges: [{ id: "e1", from: "S", to: "T", capacity: 5 }],
    };
    const result = validateFlow(graph, "S", "T", { e1: Number.NaN });
    expect(result.valid).toBe(false);
    expect(result.totalFlow).toBe(0);
  });

  it("rejects duplicate vertices in a Hall-violator subset", () => {
    const level = getLevel("purple-4")!;
    const res = validateLevelAnswer(
      level.mechanic,
      { graph: level.graph, params: level.params, referenceSolution: level.referenceSolution },
      { selectedVertices: ["L1", "L1"] } as StudentSubmission
    );
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/at most once/i);
  });
});

describe("regression: progress and graph import hardening", () => {
  it("drops unknown level/world/discovery ids from imported progress", () => {
    const parsed = validateImportedProgress({
      version: 1,
      levels: {
        "red-1": {
          completed: true,
          challengeCompleted: true,
          stars: 9,
          bestMoves: Number.NaN,
          hintsUsed: -3,
          mistakes: Number.POSITIVE_INFINITY,
          lastReviewedAt: "yesterday",
        },
        "evil-9": { completed: true, stars: 3 },
      },
      restoredWorlds: { red: true, evil: true },
      discoveries: ["red-1", "evil-9", 42],
      settings: { reducedMotion: true, colorBlindGlyphs: true, tutorialDismissed: true },
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(Object.keys(parsed.data.levels)).toEqual(["red-1"]);
    expect(parsed.data.levels["red-1"].stars).toBe(3);
    expect(parsed.data.levels["red-1"].bestMoves).toBeNull();
    expect(parsed.data.levels["red-1"].hintsUsed).toBe(0);
    expect(parsed.data.levels["red-1"].mistakes).toBe(0);
    expect(parsed.data.levels["red-1"].lastReviewedAt).toBeNull();
    expect(parsed.data.restoredWorlds).toEqual({ red: true });
    expect(parsed.data.discoveries).toEqual(["red-1"]);
  });

  it("rejects oversized playground imports and duplicate edge ids", () => {
    const tooManyVertices = {
      vertices: Array.from({ length: MAX_IMPORTED_VERTICES + 1 }, (_, i) => ({ id: `v${i}`, x: 10, y: 10 })),
      edges: [],
      directed: false,
    };
    expect(parseImportedGraphJson(JSON.stringify(tooManyVertices)).ok).toBe(false);

    const duplicateEdges = {
      vertices: [
        { id: "A", x: 10, y: 10 },
        { id: "B", x: 20, y: 20 },
      ],
      edges: [
        { id: "same", from: "A", to: "B" },
        { id: "same", from: "B", to: "A" },
      ],
      directed: false,
    };
    const dup = parseImportedGraphJson(JSON.stringify(duplicateEdges));
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.error).toMatch(/duplicate edge id/i);
  });

  it("clamps dangerous numeric values and rejects non-finite JSON numbers", () => {
    const raw = `{
      "directed": true,
      "vertices": [
        { "id": "A", "x": 1e999, "y": -1e999 },
        { "id": "B", "x": 10, "y": 10 }
      ],
      "edges": [{ "id": "e1", "from": "A", "to": "B", "weight": 1e999, "capacity": -40 }]
    }`;
    const parsed = parseImportedGraphJson(raw);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.graph.vertices[0]).toMatchObject({ x: 380, y: 230 });
    expect(parsed.graph.edges[0].weight).toBeUndefined();
    expect(parsed.graph.edges[0].capacity).toBe(0);
  });
});

describe("regression: challenge briefings expose changed rules", () => {
  const ruleChangingChallenges = [
    "red-1",
    "red-4",
    "orange-1",
    "orange-3",
    "orange-4",
    "orange-5",
    "green-3",
    "green-4",
    "green-5",
    "green-6",
    "blue-2",
    "blue-3",
    "blue-6",
    "purple-5",
    "brown-1",
    "brown-2",
    "brown-4",
    "brown-5",
    "pink-1",
    "pink-2",
    "pink-4",
    "pink-5",
    "pink-6",
    "grey-1",
    "grey-2",
    "grey-3",
    "grey-6",
    "white-2",
    "white-3",
    "white-4",
    "white-5",
    "white-6",
    "black-1",
    "black-2",
    "black-3",
    "black-4",
    "black-6",
  ];

  it("gives every rule-changing challenge its own mission", () => {
    for (const id of ruleChangingChallenges) {
      const level = getLevel(id);
      expect(level, id).toBeDefined();
      expect(level!.challenge.mission, `${id} challenge mission`).toBeTruthy();
      expect(level!.challenge.mission!.length, `${id} challenge mission length`).toBeGreaterThan(20);
    }
  });

  it("keeps optional challenge hints well-formed", () => {
    for (const level of [getLevel("red-1")!, getLevel("purple-5")!, getLevel("brown-4")!]) {
      expect(level.challenge.hints).toHaveLength(3);
      for (const hint of level.challenge.hints!) {
        expect(hint.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it("surfaces the partner graph, preferences, and certificate used by validators", () => {
    expect(getLevel("red-5")!.params.partnerGraph).toBeDefined();
    expect(getLevel("white-5")!.params.primalGraph).toBeDefined();
    expect(getLevel("purple-5")!.challenge.params.proposerPrefs).toBeDefined();
    expect(getLevel("purple-5")!.challenge.params.receiverPrefs).toBeDefined();
    expect(getLevel("black-1")!.challenge.params.certificate).toEqual(["A", "C", "D"]);
  });

  it("never offers more colour swatches than the validator allows in a challenge", () => {
    for (const id of ["pink-1", "pink-6", "white-6"]) {
      const level = getLevel(id)!;
      for (const variant of [
        { params: level.params, label: "main" },
        { params: level.challenge.params, label: "challenge" },
      ]) {
        const palette = Number(variant.params.paletteSize ?? 0);
        const max = Number(variant.params.maxColors ?? palette);
        if (variant.params.validationKind === "assign-vertex-coloring" && Number.isFinite(max)) {
          expect(palette, `${id} ${variant.label} palette`).toBeLessThanOrEqual(max);
        }
        if (variant.params.validationKind === "assign-edge-coloring" && Number.isFinite(max)) {
          expect(palette, `${id} ${variant.label} palette`).toBeLessThanOrEqual(max);
        }
      }
    }
  });
});

describe("regression: algorithm guards do not freeze", () => {
  it("handles empty and undirected critical-path inputs", () => {
    expect(criticalPathDAG({ vertices: [], edges: [], directed: true })).toEqual({
      duration: 0,
      path: [],
      earliest: {},
    });
    expect(
      criticalPathDAG({
        directed: false,
        vertices: [
          { id: "A", x: 0, y: 0 },
          { id: "B", x: 10, y: 0 },
        ],
        edges: [{ id: "e1", from: "A", to: "B" }],
      })
    ).toBeNull();
  });

  it("fails closed on ragged Hungarian cost matrices", () => {
    expect(hungarianAssignment([[]]).minCost).toBe(Number.POSITIVE_INFINITY);
    expect(hungarianAssignment([[1, 2], [3]] as number[][]).minCost).toBe(
      Number.POSITIVE_INFINITY
    );
    expect(hungarianAssignment([[1, 2], [3, 4]]).minCost).toBe(5);
  });

  it("returns no path for A* with negative weights instead of looping", () => {
    const graph: Graph = {
      directed: true,
      vertices: [
        { id: "S", x: 0, y: 0 },
        { id: "A", x: 10, y: 0 },
        { id: "T", x: 20, y: 0 },
      ],
      edges: [
        { id: "e1", from: "S", to: "A", weight: -1 },
        { id: "e2", from: "A", to: "S", weight: -1 },
        { id: "e3", from: "A", to: "T", weight: 1 },
      ],
    };
    const result = aStar(graph, "S", "T", () => 0);
    expect(result.path).toEqual([]);
    expect(result.cost).toBe(Number.POSITIVE_INFINITY);
  });

  it("detects collinear and touching edge overlaps as crossings", () => {
    const collinear: Graph = {
      directed: false,
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 100, y: 0 },
        { id: "C", x: 50, y: 0 },
        { id: "D", x: 150, y: 0 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B" },
        { id: "e2", from: "C", to: "D" },
      ],
    };
    expect(countEdgeCrossings(collinear).count).toBe(1);

    const touch: Graph = {
      directed: false,
      vertices: [
        { id: "A", x: 0, y: 0 },
        { id: "B", x: 100, y: 0 },
        { id: "C", x: 50, y: 0 },
        { id: "D", x: 50, y: 100 },
      ],
      edges: [
        { id: "e1", from: "A", to: "B" },
        { id: "e2", from: "C", to: "D" },
      ],
    };
    expect(countEdgeCrossings(touch).count).toBe(1);
  });
});

describe("regression: validator trust boundary and bypasses", () => {
  const variantFor = (id: string) => {
    const level = getLevel(id)!;
    return {
      level,
      variant: {
        graph: level.graph,
        params: level.params,
        referenceSolution: level.referenceSolution,
      },
    };
  };

  it("ignores a submitted graph on read-only counting levels", () => {
    const { level, variant } = variantFor("red-2");
    const tampered: Graph = {
      ...level.graph,
      edges: [...level.graph.edges, { id: "extra", from: "B", to: "E" }],
    };
    const original = validateLevelAnswer(level.mechanic, variant, {
      graph: level.graph,
      numericAnswer: 12,
    } as StudentSubmission);
    expect(original.valid).toBe(true);

    const edited = validateLevelAnswer(level.mechanic, variant, {
      graph: tampered,
      numericAnswer: 14,
    } as StudentSubmission);
    expect(edited.valid).toBe(false);
    const editedOriginal = validateLevelAnswer(level.mechanic, variant, {
      graph: tampered,
      numericAnswer: 12,
    } as StudentSubmission);
    expect(editedOriginal.valid).toBe(true);
  });

  it("rejects collapsing a spanning-tree level to a single vertex", () => {
    const { level, variant } = variantFor("yellow-1");
    const res = validateLevelAnswer(level.mechanic, variant, {
      graph: {
        directed: false,
        vertices: [level.graph.vertices[0]],
        edges: [],
      },
    } as StudentSubmission);
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/original vertices/i);
  });

  it("rejects deleting original edges in the Chinese Postman level", () => {
    const { level, variant } = variantFor("brown-6");
    const withoutEdge = {
      ...level.graph,
      edges: level.graph.edges.filter((edge) => edge.id !== "e5"),
    };
    const res = validateLevelAnswer(level.mechanic, variant, {
      graph: withoutEdge,
    } as StudentSubmission);
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/original edges/i);
  });

  it("rejects a fully collinear planar embedding", () => {
    const { level, variant } = variantFor("white-1");
    const collapsed: Graph = {
      ...level.graph,
      vertices: level.graph.vertices.map((vertex, index) => ({
        ...vertex,
        x: 100 + index * 120,
        y: 230,
      })),
    };
    const res = validateLevelAnswer(level.mechanic, variant, {
      graph: collapsed,
    } as StudentSubmission);
    expect(res.valid).toBe(false);
  });

  it("does not accept duplicate vertices as enough for a clique", () => {
    const { level, variant } = variantFor("black-2");
    const res = validateLevelAnswer(level.mechanic, variant, {
      selectedVertices: ["A", "B", "C", "A"],
    } as StudentSubmission);
    expect(res.valid).toBe(false);
  });

  it("rejects a Prufer submission on a non-tree", () => {
    const { level } = variantFor("yellow-5");
    const withCycle: Graph = {
      ...level.graph,
      edges: [...level.graph.edges, { id: "cycle", from: "1", to: "3" }],
    };
    const res = validateLevelAnswer(
      level.mechanic,
      { graph: withCycle, params: level.params, referenceSolution: level.referenceSolution },
      { sequence: [] } as StudentSubmission
    );
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/tree/i);
  });

  it("rejects foreign ids in a topological order", () => {
    const { level, variant } = variantFor("grey-2");
    const sequence = [...((level.referenceSolution as { sequence: string[] }).sequence)];
    sequence[sequence.length - 1] = "not-a-vertex";
    const res = validateLevelAnswer(level.mechanic, variant, {
      sequence,
    } as StudentSubmission);
    expect(res.valid).toBe(false);
    expect(res.message).toMatch(/vertex from this graph/i);
  });

  it("does not run directed-only lab algorithms on undirected samples", () => {
    const sample = SAMPLE_GRAPHS.find((item) => item.id === "undirected-mst")!;
    const res = runLabAlgorithm("scc-kosaraju", sample.graph);
    expect(res.valid).toBe(false);
    expect(res.summary).toMatch(/directed graph/i);
  });

  it("rejects reserved prototype ids in imported playground graphs", () => {
    const raw = JSON.stringify({
      directed: false,
      vertices: [{ id: "__proto__", x: 10, y: 10 }],
      edges: [],
    });
    const parsed = parseImportedGraphJson(raw);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error).toMatch(/reserved/i);
  });
});
