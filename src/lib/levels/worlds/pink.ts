import type { Level } from "../types";
import { e, g, v } from "./helpers";

const pk1Graph = g(
  [v("A", 160, 150), v("B", 340, 120), v("C", 520, 150), v("D", 340, 320)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "A", "D"), e("e4", "B", "D"), e("e5", "C", "D")]
);

const pk2Graph = g(
  [v("A", 200, 130), v("B", 460, 130), v("C", 460, 330), v("D", 200, 330)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "A"),
    e("e5", "A", "C"),
    e("e6", "B", "D"),
  ]
);

const pk3Graph = g(
  [
    v("A", 140, 140),
    v("B", 140, 320),
    v("C", 340, 140),
    v("D", 340, 320),
    v("E", 540, 140),
    v("F", 540, 320),
  ],
  [
    e("e1", "A", "D"),
    e("e2", "A", "F"),
    e("e3", "C", "B"),
    e("e4", "C", "F"),
    e("e5", "E", "B"),
    e("e6", "E", "D"),
  ]
);

const pk4Graph = g(
  [v("A", 320, 100), v("B", 490, 210), v("C", 430, 360), v("D", 210, 360), v("E", 150, 210)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "E"), e("e5", "E", "A")]
);

const pk5Graph = g(
  [
    v("Alg", 160, 150),
    v("OS", 340, 110),
    v("DB", 520, 150),
    v("Net", 250, 320),
    v("AI", 440, 320),
  ],
  [
    e("e1", "Alg", "OS"),
    e("e2", "OS", "DB"),
    e("e3", "Alg", "Net"),
    e("e4", "OS", "Net"),
    e("e5", "DB", "AI"),
    e("e6", "Net", "AI"),
  ]
);

const pk6Graph = g(
  [v("A", 330, 110), v("B", 500, 320), v("C", 160, 320)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "A")]
);

export const PINK_LEVELS: Level[] = [
  {
    id: "pink-1",
    world: "pink",
    order: 1,
    title: "Color the Map",
    mission: "Color every vertex so no two connected neighbors share the same color.",
    mechanic: "assign",
    graph: pk1Graph,
    params: { validationKind: "assign-vertex-coloring", maxColors: 3, paletteSize: 3 },
    hints: [
      "A, B, and D form a triangle, so they need 3 distinct colors.",
      "C is adjacent to B and D, so C can reuse A's color.",
      "Assign A=1, C=1, B=2, D=3.",
    ],
    referenceSolution: { assignments: { A: 0, B: 1, C: 0, D: 2 } },
    challenge: {
      graph: pk5Graph,
      params: { validationKind: "assign-vertex-coloring", maxColors: 3, paletteSize: 3 },
      referenceSolution: { assignments: { Alg: 0, OS: 1, DB: 0, Net: 2, AI: 1 } },
      mission: "Color every vertex of this scheduling graph so no two connected neighbours share a color.",
      hints: [
        "Alg, OS, and Net form a triangle, so they need three different colors.",
        "DB can reuse Alg's color and AI can reuse OS's color.",
        "Assign Alg=1, DB=1, OS=2, AI=2, Net=3.",
      ],
    },
    par: 4,
    discoveryId: "pink-1",
  },
  {
    id: "pink-2",
    world: "pink",
    order: 2,
    title: "Fewest Colors",
    mission: "Find a proper coloring of this graph using the exact minimum number of colors.",
    mechanic: "assign",
    graph: pk1Graph,
    params: { validationKind: "assign-vertex-coloring", requireChromaticNumber: true, paletteSize: 4 },
    hints: [
      "Triangle A-B-D forces at least 3 colors.",
      "Can you color C with one of the existing 3 colors?",
      "Use 3 colors: A=1, C=1, B=2, D=3.",
    ],
    referenceSolution: { assignments: { A: 0, B: 1, C: 0, D: 2 } },
    challenge: {
      graph: pk2Graph,
      params: { validationKind: "assign-vertex-coloring", requireChromaticNumber: true, paletteSize: 4 },
      referenceSolution: { assignments: { A: 0, B: 1, C: 2, D: 3 } },
      mission: "K4: find a proper coloring using the exact minimum number of colors.",
      hints: [
        "Every pair of the 4 vertices is adjacent in K4.",
        "Each vertex therefore needs its own color.",
        "Use 4 colors: A=1, B=2, C=3, D=4.",
      ],
    },
    par: 4,
    discoveryId: "pink-2",
  },
  {
    id: "pink-3",
    world: "pink",
    order: 3,
    title: "Order Matters",
    mission: "Compare greedy coloring under Order A (A,C,E,B,D,F) vs Order B (A,B,C,D,E,F) in the Ledger. Pick the optimal order.",
    mechanic: "compare",
    graph: pk3Graph,
    params: {
      validationKind: "compare-greedy-coloring",
      goodOrder: ["A", "C", "E", "B", "D", "F"],
      badOrder: ["A", "B", "C", "D", "E", "F"],
      choices: [
        { id: "good", label: "Order A: A, C, E, B, D, F" },
        { id: "bad", label: "Order B: A, B, C, D, E, F" },
      ],
    },
    hints: [
      "This graph is bipartite (crown graph), so chi(G) = 2.",
      "Order B forces 3 colors, while Order A colors one side completely first.",
      "Choose Order A.",
    ],
    referenceSolution: { choiceAnswer: "good" },
    challenge: {
      graph: pk3Graph,
      params: {
        validationKind: "compare-greedy-coloring",
        goodOrder: ["B", "D", "F", "A", "C", "E"],
        badOrder: ["A", "B", "C", "D", "E", "F"],
        choices: [
          { id: "good", label: "Order A: B, D, F, A, C, E" },
          { id: "bad", label: "Order B: A, B, C, D, E, F" },
        ],
      },
      referenceSolution: { choiceAnswer: "good" },
    },
    par: 1,
    discoveryId: "pink-3",
  },
  {
    id: "pink-4",
    world: "pink",
    order: 4,
    title: "Upper Bounds",
    mission: "Every vertex here has degree 2, yet Brooks' theorem has two exceptions. Predict chi(G).",
    mechanic: "predict",
    graph: pk4Graph,
    params: { validationKind: "predict-chromatic", inputLabel: "Chromatic number chi(G)" },
    hints: [
      "This is an odd cycle C5 with max degree Delta = 2.",
      "Try alternating 2 colors around 5 vertices: the last vertex clashes.",
      "Odd cycles need Delta + 1 = 3 colors.",
    ],
    referenceSolution: { numericAnswer: 3 },
    challenge: {
      graph: pk2Graph,
      params: { validationKind: "predict-chromatic", inputLabel: "Chromatic number of K4" },
      referenceSolution: { numericAnswer: 4 },
      mission: "This is K4. Predict its chromatic number.",
      hints: [
        "K4 contains all 6 possible edges.",
        "Every pair of vertices is adjacent, so no two can share a color.",
        "chi(K4) = 4.",
      ],
    },
    par: 1,
    discoveryId: "pink-4",
  },
  {
    id: "pink-5",
    world: "pink",
    order: 5,
    title: "Exam Timetable",
    mission: "Edges mark exams with shared students. Assign the fewest time slots (colors) with zero conflicts.",
    mechanic: "assign",
    graph: pk5Graph,
    params: { validationKind: "assign-vertex-coloring", requireChromaticNumber: true, paletteSize: 4 },
    hints: [
      "Alg, OS, and Net form a triangle, so at least 3 time slots are required.",
      "DB has no edge to Alg; AI has no edge to OS.",
      "Slot 1: Alg & DB; Slot 2: OS & AI; Slot 3: Net.",
    ],
    referenceSolution: { assignments: { Alg: 0, OS: 1, DB: 0, Net: 2, AI: 1 } },
    challenge: {
      graph: pk1Graph,
      params: { validationKind: "assign-vertex-coloring", requireChromaticNumber: true, paletteSize: 4 },
      referenceSolution: { assignments: { A: 0, B: 1, C: 0, D: 2 } },
      mission: "Color the challenge graph with the exact minimum number of colors.",
      hints: [
        "A, B, and D form a triangle, so at least 3 colors are needed.",
        "C is adjacent to B and D, so C can reuse A's color.",
        "Use 3 colors: A=1, C=1, B=2, D=3.",
      ],
    },
    par: 5,
    discoveryId: "pink-5",
  },
  {
    id: "pink-6",
    world: "pink",
    order: 6,
    title: "Edge Colors",
    mission: "Color every edge of this triangle so no two edges meeting at the same vertex share a color.",
    mechanic: "assign",
    graph: pk6Graph,
    params: { validationKind: "assign-edge-coloring", maxColors: 3, paletteSize: 3, colorEdges: true },
    hints: [
      "Max degree is 2, yet all 3 edges mutually meet at vertices.",
      "Vizing's theorem allows Delta + 1 = 3 edge colors.",
      "Give each of the 3 edges a distinct color (1, 2, 3).",
    ],
    referenceSolution: { assignments: { e1: 0, e2: 1, e3: 2 } },
    challenge: {
      graph: g(
        [v("A", 180, 140), v("B", 460, 140), v("C", 460, 320), v("D", 180, 320)],
        [e("c1", "A", "B"), e("c2", "B", "C"), e("c3", "C", "D"), e("c4", "D", "A")]
      ),
      params: { validationKind: "assign-edge-coloring", maxColors: 2, paletteSize: 2, colorEdges: true },
      referenceSolution: { assignments: { c1: 0, c2: 1, c3: 0, c4: 1 } },
      mission: "Edge-color this square with at most 2 colors so edges meeting at a vertex differ.",
      hints: [
        "A square is an even cycle, so 2 colors suffice.",
        "Alternate the two colors around the cycle.",
        "Color c1 and c3 with color 1; c2 and c4 with color 2.",
      ],
    },
    par: 3,
    discoveryId: "pink-6",
  },
];
