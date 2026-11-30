import type { Level } from "../types";
import { e, g, v } from "./helpers";

const p1Graph = g(
  [v("A", 180, 140), v("B", 460, 140), v("C", 460, 320), v("D", 180, 320)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "A")]
);

const p1OddCycle = g(
  [v("A", 320, 100), v("B", 490, 210), v("C", 430, 360), v("D", 210, 360), v("E", 150, 210)],
  [e("c1", "A", "B"), e("c2", "B", "C"), e("c3", "C", "D"), e("c4", "D", "E"), e("c5", "E", "A")]
);

const p2Graph = g(
  [v("A", 140, 230), v("B", 290, 230), v("C", 440, 230), v("D", 590, 230)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D")]
);

const p3Graph = g(
  [
    v("L1", 180, 120),
    v("L2", 180, 230),
    v("L3", 180, 340),
    v("R1", 480, 120),
    v("R2", 480, 230),
    v("R3", 480, 340),
  ],
  [
    e("e1", "L1", "R1"),
    e("e2", "L1", "R2"),
    e("e3", "L2", "R2"),
    e("e4", "L2", "R3"),
    e("e5", "L3", "R3"),
  ]
);

const p4Graph = g(
  [
    v("L1", 180, 110),
    v("L2", 180, 210),
    v("L3", 180, 310),
    v("L4", 180, 410),
    v("R1", 480, 140),
    v("R2", 480, 260),
    v("R3", 480, 380),
  ],
  [
    e("e1", "L1", "R1"),
    e("e2", "L2", "R1"),
    e("e3", "L3", "R1"),
    e("e4", "L3", "R2"),
    e("e5", "L4", "R3"),
  ]
);

const p5Graph = g(
  [v("A", 180, 150), v("B", 180, 310), v("X", 480, 150), v("Y", 480, 310)],
  [e("e1", "A", "X"), e("e2", "A", "Y"), e("e3", "B", "X"), e("e4", "B", "Y")]
);

export const PURPLE_LEVELS: Level[] = [
  {
    id: "purple-1",
    world: "purple",
    order: 1,
    title: "Two Sides",
    mission: "Assign vertices into 2 groups so no two adjacent vertices share a group.",
    mechanic: "assign",
    graph: p1Graph,
    params: { validationKind: "assign-bipartite", paletteSize: 2 },
    hints: [
      "Give A group 1; its neighbors B and D must get group 2.",
      "C touches B and D, so C gets group 1.",
      "Color A and C with color 1; B and D with color 2.",
    ],
    referenceSolution: { assignments: { A: 0, B: 1, C: 0, D: 1 } },
    challenge: {
      graph: p1OddCycle,
      params: {
        validationKind: "assign-bipartite",
        expectNonBipartite: true,
        boolOptions: ["Bipartite", "Not Bipartite (Odd Cycle)"],
      },
      referenceSolution: { boolAnswer: false },
    },
    par: 4,
    discoveryId: "purple-1",
  },
  {
    id: "purple-2",
    world: "purple",
    order: 2,
    title: "Pair Them Up",
    mission: "Select a maximum matching of disjoint edges. Picking B-C alone is maximal, not maximum.",
    mechanic: "pick-edges",
    graph: p2Graph,
    params: { validationKind: "pick-max-matching" },
    hints: [
      "Picking B-C blocks both A-B and C-D, giving size 1.",
      "Skip the middle edge to pair both ends.",
      "Select A-B and C-D for a maximum matching of size 2.",
    ],
    referenceSolution: { selectedEdges: ["e1", "e3"] },
    challenge: {
      graph: p3Graph,
      params: { validationKind: "pick-max-matching" },
      referenceSolution: { selectedEdges: ["e1", "e3", "e5"] },
    },
    par: 2,
    discoveryId: "purple-2",
  },
  {
    id: "purple-3",
    world: "purple",
    order: 3,
    title: "Alternate and Augment",
    mission: "Find a maximum matching of size 3 across the bipartite graph.",
    mechanic: "pick-edges",
    graph: p3Graph,
    params: { validationKind: "pick-max-matching" },
    hints: [
      "L3 only connects to R3, so match L3-R3.",
      "That forces L2 to take R2, and L1 to take R1.",
      "Select L1-R1, L2-R2, and L3-R3.",
    ],
    referenceSolution: { selectedEdges: ["e1", "e3", "e5"] },
    challenge: {
      graph: p2Graph,
      params: { validationKind: "pick-max-matching" },
      referenceSolution: { selectedEdges: ["e1", "e3"] },
    },
    par: 3,
    discoveryId: "purple-3",
  },
  {
    id: "purple-4",
    world: "purple",
    order: 4,
    title: "Not Everyone Fits",
    mission: "Tap a subset S of left-side vertices whose combined right-side neighbors |N(S)| is smaller than |S|.",
    mechanic: "pick-edges",
    graph: p4Graph,
    params: { validationKind: "pick-hall-violator", leftVertices: ["L1", "L2", "L3", "L4"] },
    hints: [
      "Look at vertices that only connect to R1.",
      "L1 and L2 both connect exclusively to R1.",
      "Select L1 and L2: |S| = 2, |N(S)| = 1.",
    ],
    referenceSolution: { selectedVertices: ["L1", "L2"] },
    challenge: {
      graph: p4Graph,
      params: { validationKind: "pick-hall-violator", leftVertices: ["L1", "L2", "L3", "L4"] },
      referenceSolution: { selectedVertices: ["L1", "L2", "L3"] },
    },
    par: 2,
    discoveryId: "purple-4",
  },
  {
    id: "purple-5",
    world: "purple",
    order: 5,
    title: "Stable Pairs",
    mission: "Run Gale-Shapley with A preferring X>Y, B preferring X>Y, and X preferring B>A, Y preferring A>B. Pick the stable matching.",
    mechanic: "traverse",
    graph: p5Graph,
    params: {
      validationKind: "traverse-gale-shapley",
      proposers: ["A", "B"],
      proposerPrefs: { A: ["X", "Y"], B: ["X", "Y"] },
      receiverPrefs: { X: ["B", "A"], Y: ["A", "B"] },
      choices: [
        { id: "A-X,B-Y", label: "A-X and B-Y" },
        { id: "A-Y,B-X", label: "A-Y and B-X" },
      ],
    },
    hints: [
      "Both A and B propose to X first.",
      "X prefers B over A, so X rejects A and keeps B.",
      "A then proposes to Y and is accepted: A-Y and B-X.",
    ],
    referenceSolution: { choiceAnswer: "A-Y,B-X" },
    challenge: {
      graph: p5Graph,
      params: {
        validationKind: "traverse-gale-shapley",
        proposers: ["A", "B"],
        proposerPrefs: { A: ["X", "Y"], B: ["Y", "X"] },
        receiverPrefs: { X: ["B", "A"], Y: ["A", "B"] },
        choices: [
          { id: "A-X,B-Y", label: "A-X and B-Y" },
          { id: "A-Y,B-X", label: "A-Y and B-X" },
        ],
      },
      referenceSolution: { choiceAnswer: "A-X,B-Y" },
      mission:
        "The preferences changed: B now prefers Y over X, while A prefers X over Y, X prefers B>A, and Y prefers A>B. Choose the stable matching.",
      hints: [
        "A proposes to X and is accepted; B proposes to Y and is accepted.",
        "No pair would rather swap, so both proposals stand.",
        "The stable matching is A-X and B-Y.",
      ],
    },
    par: 1,
    discoveryId: "purple-5",
  },
  {
    id: "purple-6",
    world: "purple",
    order: 6,
    title: "Cheapest Assignment",
    mission: "Inspect the 3x3 cost matrix [[4,1,3],[2,0,5],[3,2,2]] in the Ledger and enter the minimum total assignment cost.",
    mechanic: "assign",
    graph: p3Graph,
    params: {
      validationKind: "assign-hungarian-konig",
      costMatrix: [
        [4, 1, 3],
        [2, 0, 5],
        [3, 2, 2],
      ],
      inputLabel: "Minimum assignment cost",
    },
    hints: [
      "Pick one entry per row and one per column.",
      "Row 1 -> col 2 (1), Row 2 -> col 1 (2), Row 3 -> col 3 (2) gives 5.",
      "Minimum total cost is 5.",
    ],
    referenceSolution: { numericAnswer: 5 },
    challenge: {
      graph: p3Graph,
      params: {
        validationKind: "assign-hungarian-konig",
        inputLabel: "Minimum vertex cover size (= max matching)",
      },
      referenceSolution: { numericAnswer: 3 },
      mission:
        "This variant drops the cost matrix: use Konig's theorem to enter the minimum vertex cover size, which equals the maximum matching size.",
      hints: [
        "Konig's theorem: in a bipartite graph, min vertex cover = max matching.",
        "Find a maximum matching in the graph.",
        "The maximum matching, and therefore the minimum cover, has size 3.",
      ],
    },
    par: 1,
    discoveryId: "purple-6",
  },
];
