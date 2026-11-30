import type { Level } from "../types";
import { e, g, v } from "./helpers";

const w1Tangled = g(
  [v("A", 180, 130), v("B", 480, 130), v("C", 480, 330), v("D", 180, 330)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "A"),
    e("e5", "A", "C"),
    e("e6", "B", "D"),
  ]
);
const w1Untangled = g(
  [v("A", 330, 80), v("B", 540, 340), v("C", 120, 340), v("D", 330, 240)],
  w1Tangled.edges
);

const w2Planar = g(
  [v("A", 180, 140), v("B", 480, 140), v("C", 480, 330), v("D", 180, 330)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "A"), e("e5", "A", "C")]
);

const w3K5 = g(
  [
    v("A", 330, 80),
    v("B", 520, 200),
    v("C", 450, 370),
    v("D", 210, 370),
    v("E", 140, 200),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "A", "C"),
    e("e3", "A", "D"),
    e("e4", "A", "E"),
    e("e5", "B", "C"),
    e("e6", "B", "D"),
    e("e7", "B", "E"),
    e("e8", "C", "D"),
    e("e9", "C", "E"),
    e("e10", "D", "E"),
  ]
);

const w3K33 = g(
  [
    v("U1", 180, 120),
    v("U2", 340, 120),
    v("U3", 500, 120),
    v("V1", 180, 330),
    v("V2", 340, 330),
    v("V3", 500, 330),
  ],
  [
    e("k1", "U1", "V1"),
    e("k2", "U1", "V2"),
    e("k3", "U1", "V3"),
    e("k4", "U2", "V1"),
    e("k5", "U2", "V2"),
    e("k6", "U2", "V3"),
    e("k7", "U3", "V1"),
    e("k8", "U3", "V2"),
    e("k9", "U3", "V3"),
  ]
);

const w4SubdivK33 = g(
  [...w3K33.vertices, v("S", 260, 225)],
  [
    ...w3K33.edges.filter((edge) => edge.id !== "k2"),
    e("s1", "U1", "S"),
    e("s2", "S", "V2"),
  ]
);

const w5Triangle = g(
  [v("A", 330, 110), v("B", 500, 330), v("C", 160, 330)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "A")]
);
const w5DualSol = g(
  [v("F1", 240, 220), v("F2", 460, 220)],
  [e("d1", "F1", "F2"), e("d2", "F1", "F2"), e("d3", "F1", "F2")]
);

export const WHITE_LEVELS: Level[] = [
  {
    id: "white-1",
    world: "white",
    order: 1,
    title: "Untangle",
    mission: "Drag vertices of K4 until there are zero edge crossings.",
    mechanic: "embed",
    graph: w1Tangled,
    params: { validationKind: "embed-planar" },
    hints: [
      "Pull one corner inside the triangle formed by the other three.",
      "Move D to the center of triangle A-B-C.",
      "Zero crossings proves K4 is planar.",
    ],
    referenceSolution: { graph: w1Untangled },
    challenge: {
      graph: w1Tangled,
      params: { validationKind: "embed-planar" },
      referenceSolution: { graph: w1Untangled },
    },
    par: 2,
    discoveryId: "white-1",
  },
  {
    id: "white-2",
    world: "white",
    order: 2,
    title: "Count the Faces",
    mission: "Count every region of this planar drawing — including the unbounded outer face — and enter F.",
    mechanic: "select-count",
    graph: w2Planar,
    params: {
      validationKind: "select-euler-faces",
      inputLabel: "Total faces F (including outer)",
      disableEdgeTool: true,
    },
    hints: [
      "The diagonal splits the square into 2 inner triangles.",
      "Do not forget the 1 unbounded region surrounding the whole graph.",
      "V=4, E=5 -> F = 3 (4 - 5 + 3 = 2).",
    ],
    referenceSolution: { numericAnswer: 3 },
    challenge: {
      graph: w1Untangled,
      params: {
        validationKind: "select-euler-faces",
        inputLabel: "Total faces F of planar K4",
        disableEdgeTool: true,
      },
      referenceSolution: { numericAnswer: 4 },
      mission: "Count every face of this planar K4 drawing, including the unbounded outer face.",
      hints: [
        "K4 has 4 vertices and 6 edges.",
        "Euler: V - E + F = 2, so 4 - 6 + F = 2.",
        "F = 4.",
      ],
    },
    par: 1,
    discoveryId: "white-2",
  },
  {
    id: "white-3",
    world: "white",
    order: 3,
    title: "Impossible Three",
    mission: "Try untangling K5 (5 vertices, 10 edges). Once you see E > 3V - 6, declare it non-planar.",
    mechanic: "embed",
    graph: w3K5,
    params: {
      validationKind: "embed-planar",
      expectNonPlanar: true,
      allowImpossibleButton: true,
    },
    hints: [
      "Count edges: K5 has 10 edges on 5 vertices.",
      "Planar graphs on V=5 can hold at most 3(5) - 6 = 9 edges.",
      "Tap Declare Impossible (Non-Planar).",
    ],
    referenceSolution: { boolAnswer: false },
    challenge: {
      graph: w3K33,
      params: {
        validationKind: "embed-planar",
        expectNonPlanar: true,
        allowImpossibleButton: true,
      },
      referenceSolution: { boolAnswer: false },
      mission: "Try untangling K3,3 (6 vertices, 9 edges). Once you see why it cannot be planar, declare it non-planar.",
      hints: [
        "K3,3 is bipartite, so it has no triangles.",
        "For triangle-free planar graphs E <= 2V - 4 = 8, but K3,3 has 9 edges.",
        "Tap Declare Impossible.",
      ],
    },
    par: 1,
    discoveryId: "white-3",
  },
  {
    id: "white-4",
    world: "white",
    order: 4,
    title: "Hidden Forbidden",
    mission: "This non-planar graph hides a stretched Kuratowski obstruction. Identify whether it is a K5 or K3,3 subdivision.",
    mechanic: "select-count",
    graph: w4SubdivK33,
    params: {
      validationKind: "select-forbidden-subdivision",
      choices: [
        { id: "K5", label: "K5 Subdivision" },
        { id: "K3,3", label: "K3,3 Subdivision" },
      ],
    },
    hints: [
      "Vertex S has degree 2, subdividing edge U1-V2.",
      "After suppressing S, count the remaining branch vertices (6 vertices of degree 3).",
      "Choose K3,3 Subdivision.",
    ],
    referenceSolution: { choiceAnswer: "K3,3" },
    challenge: {
      graph: w3K5,
      params: {
        validationKind: "select-forbidden-subdivision",
        choices: [
          { id: "K5", label: "K5 Subdivision" },
          { id: "K3,3", label: "K3,3 Subdivision" },
        ],
      },
      referenceSolution: { choiceAnswer: "K5" },
      mission: "Identify whether this obstruction is a K5 or K3,3 subdivision.",
      hints: [
        "Every vertex of K5 has degree 4.",
        "There are 5 branch vertices and no degree-2 subdivisions.",
        "Choose K5 Subdivision.",
      ],
    },
    par: 1,
    discoveryId: "white-4",
  },
  {
    id: "white-5",
    world: "white",
    order: 5,
    title: "Flip the Map",
    mission: "Build the dual graph of a triangle (2 faces sharing 3 border edges): 2 vertices joined by 3 parallel edges.",
    mechanic: "build",
    graph: g([v("F1", 240, 220), v("F2", 460, 220)], []),
    params: {
      validationKind: "build-dual",
      allowParallelEdges: true,
      primalGraph: w5Triangle,
    },
    hints: [
      "A triangle has 1 inner face and 1 outer face -> 2 dual vertices.",
      "Every edge of the triangle borders both faces, giving 3 parallel dual edges.",
      "Add 3 edges between F1 and F2.",
    ],
    referenceSolution: { graph: w5DualSol },
    challenge: {
      graph: g([v("F1", 240, 220), v("F2", 460, 220)], []),
      params: {
        validationKind: "build-dual",
        allowParallelEdges: true,
        primalGraph: w5Triangle,
      },
      referenceSolution: { graph: w5DualSol },
      mission: "Build the dual of the triangle shown above: two face-vertices joined by 3 parallel edges.",
      hints: [
        "A triangle has one inner face and one outer face.",
        "Each of the 3 triangle edges separates those two faces.",
        "Add 3 parallel edges between F1 and F2.",
      ],
    },
    par: 3,
    discoveryId: "white-5",
  },
  {
    id: "white-6",
    world: "white",
    order: 6,
    title: "Four Is Enough",
    mission: "Properly color this planar embedding of K4 using at most 4 colors.",
    mechanic: "assign",
    graph: w1Untangled,
    params: { validationKind: "assign-vertex-coloring", maxColors: 4, paletteSize: 4 },
    hints: [
      "Every pair of vertices in K4 is connected.",
      "Assign each of A, B, C, and D its own color from the 4-color palette.",
      "Use colors 1, 2, 3, and 4.",
    ],
    referenceSolution: { assignments: { A: 0, B: 1, C: 2, D: 3 } },
    challenge: {
      graph: w2Planar,
      params: { validationKind: "assign-vertex-coloring", maxColors: 3, paletteSize: 3 },
      referenceSolution: { assignments: { A: 0, B: 1, C: 2, D: 1 } },
      mission: "Properly color this planar graph with at most 3 colors.",
      hints: [
        "A and C are joined by the diagonal, so they need different colors.",
        "B and D are not adjacent and can share a color.",
        "Assign A=1, B=2, C=3, D=2.",
      ],
    },
    par: 4,
    discoveryId: "white-6",
  },
];
