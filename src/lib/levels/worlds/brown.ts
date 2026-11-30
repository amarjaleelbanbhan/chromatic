import type { Level } from "../types";
import { e, g, v } from "./helpers";

const konigsberg = g(
  [v("N", 330, 90), v("I", 330, 230), v("S", 330, 370), v("E", 540, 230)],
  [
    e("b1", "N", "I"),
    e("b2", "N", "I"),
    e("b3", "S", "I"),
    e("b4", "S", "I"),
    e("b5", "N", "E"),
    e("b6", "I", "E"),
    e("b7", "S", "E"),
  ]
);

const br2Semi = g(
  [v("A", 160, 150), v("B", 340, 120), v("C", 520, 150), v("D", 340, 320)],
  [e("e1", "A", "B"), e("e2", "B", "C"), e("e3", "C", "D"), e("e4", "D", "A"), e("e5", "B", "D")]
);

const br3Bowtie = g(
  [
    v("A", 140, 140),
    v("B", 140, 320),
    v("C", 340, 230),
    v("D", 540, 140),
    v("E", 540, 320),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "A"),
    e("e4", "C", "D"),
    e("e5", "D", "E"),
    e("e6", "E", "C"),
  ]
);

const br4Graph = g(
  [
    v("A", 170, 140),
    v("B", 350, 100),
    v("C", 520, 160),
    v("D", 460, 340),
    v("E", 210, 340),
  ],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "E"),
    e("e5", "E", "A"),
    e("e6", "A", "C"),
    e("e7", "B", "D"),
  ]
);

const br5Tsp = g(
  [v("A", 160, 140), v("B", 480, 140), v("C", 480, 330), v("D", 160, 330)],
  [
    e("e1", "A", "B", 1),
    e("e2", "B", "C", 2),
    e("e3", "C", "D", 1),
    e("e4", "D", "A", 10),
    e("e5", "A", "C", 3),
    e("e6", "B", "D", 3),
  ]
);

const br6Base = g(
  [v("A", 170, 150), v("B", 470, 150), v("C", 470, 320), v("D", 170, 320)],
  [
    e("e1", "A", "B", 2),
    e("e2", "B", "C", 3),
    e("e3", "C", "D", 2),
    e("e4", "D", "A", 3),
    e("e5", "A", "C", 5),
  ]
);
const br6Sol = g(br6Base.vertices, [...br6Base.edges, e("dup1", "A", "B", 2), e("dup2", "B", "C", 3)]);

export const BROWN_LEVELS: Level[] = [
  {
    id: "brown-1",
    world: "brown",
    order: 1,
    title: "Seven Bridges",
    mission: "Try to cross all 7 bridges of Konigsberg once each, or declare it impossible.",
    mechanic: "trace",
    graph: konigsberg,
    params: {
      validationKind: "trace-euler",
      expectImpossible: true,
      allowImpossibleButton: true,
    },
    hints: [
      "Check the degree of all four landmasses: N=3, S=3, E=3, I=5.",
      "Every intermediate stop needs an even number of bridges (one in, one out).",
      "With 4 odd-degree vertices, no tour exists: tap Declare Impossible.",
    ],
    referenceSolution: { boolAnswer: false },
    challenge: {
      graph: br2Semi,
      params: { validationKind: "trace-euler", requireCircuit: false },
      referenceSolution: { sequence: ["B", "A", "D", "C", "B", "D"] },
      mission: "Trace an Euler trail that uses all 5 edges exactly once, starting and ending at the two odd-degree vertices.",
      hints: [
        "An open Euler trail must start at one odd-degree vertex and end at the other.",
        "Here B and D have odd degree, so start at B and finish at D.",
        "Trace B -> A -> D -> C -> B -> D.",
      ],
    },
    par: 2,
    discoveryId: "brown-1",
  },
  {
    id: "brown-2",
    world: "brown",
    order: 2,
    title: "Odd Ones Out",
    mission: "Count the odd-degree vertices and predict whether an Euler circuit, open path, or neither exists.",
    mechanic: "predict",
    graph: br2Semi,
    params: {
      validationKind: "predict-euler",
      choices: [
        { id: "circuit", label: "Euler Circuit" },
        { id: "path", label: "Euler Path (open)" },
        { id: "neither", label: "Neither" },
      ],
    },
    hints: [
      "Degrees: A=2, C=2, B=3, D=3.",
      "Exactly two vertices (B and D) have odd degree.",
      "Choose Euler Path (open).",
    ],
    referenceSolution: { choiceAnswer: "path" },
    challenge: {
      graph: br3Bowtie,
      params: {
        validationKind: "predict-euler",
        choices: [
          { id: "circuit", label: "Euler Circuit" },
          { id: "path", label: "Euler Path (open)" },
          { id: "neither", label: "Neither" },
        ],
      },
      referenceSolution: { choiceAnswer: "circuit" },
      mission: "Count the odd-degree vertices in the bowtie and predict whether an Euler circuit, open path, or neither exists.",
      hints: [
        "Every vertex in the bowtie has even degree.",
        "All degrees even and the graph is connected, so an Euler circuit exists.",
        "Choose Euler Circuit.",
      ],
    },
    par: 1,
    discoveryId: "brown-2",
  },
  {
    id: "brown-3",
    world: "brown",
    order: 3,
    title: "Build the Circuit",
    mission: "Trace a single Euler circuit through both triangles of the bowtie using every edge once.",
    mechanic: "trace",
    graph: br3Bowtie,
    params: { validationKind: "trace-euler", requireCircuit: true },
    hints: [
      "Start at C and trace the left triangle back to C.",
      "Then splice in the right triangle from C and return to C.",
      "Trace C -> A -> B -> C -> D -> E -> C.",
    ],
    referenceSolution: { sequence: ["C", "A", "B", "C", "D", "E", "C"] },
    challenge: {
      graph: br3Bowtie,
      params: { validationKind: "trace-euler", requireCircuit: true },
      referenceSolution: { sequence: ["A", "B", "C", "D", "E", "C", "A"] },
    },
    par: 7,
    discoveryId: "brown-3",
  },
  {
    id: "brown-4",
    world: "brown",
    order: 4,
    title: "Visit Every Stop",
    mission: "Trace a Hamiltonian cycle that visits every vertex once and returns to the start.",
    mechanic: "trace",
    graph: br4Graph,
    params: { validationKind: "trace-hamiltonian", requireCycle: true },
    hints: [
      "You do not need to use every edge — only every vertex.",
      "Follow the outer 5-cycle.",
      "Trace A -> B -> C -> D -> E -> A.",
    ],
    referenceSolution: { sequence: ["A", "B", "C", "D", "E", "A"] },
    challenge: {
      graph: br4Graph,
      params: { validationKind: "trace-hamiltonian", requireCycle: false },
      referenceSolution: { sequence: ["B", "A", "E", "D", "C"] },
      mission: "Trace a Hamiltonian path that visits every vertex exactly once and does not return to the start.",
      hints: [
        "A path uses n-1 edges and does not close the cycle.",
        "You still must visit all 5 vertices exactly once.",
        "Trace B -> A -> E -> D -> C.",
      ],
    },
    par: 6,
    discoveryId: "brown-4",
  },
  {
    id: "brown-5",
    world: "brown",
    order: 5,
    title: "Salesman",
    mission: "Starting at A, nearest neighbor gets trapped by the weight-10 edge D-A (total 14). Enter the optimal TSP tour cost.",
    mechanic: "compare",
    graph: br5Tsp,
    params: { validationKind: "compare-tsp", startVertex: "A", inputLabel: "Optimal TSP tour cost" },
    hints: [
      "Avoid edge D-A (weight 10).",
      "Try A -> B (1) -> D (3) -> C (1) -> A (3).",
      "Optimal tour cost is 8.",
    ],
    referenceSolution: { numericAnswer: 8 },
    challenge: {
      graph: br5Tsp,
      params: { validationKind: "compare-tsp", startVertex: "C", inputLabel: "Optimal TSP tour cost" },
      referenceSolution: { numericAnswer: 8 },
      mission: "Starting at C, avoid the weight-10 edge and enter the optimal TSP tour cost.",
      hints: [
        "You must return to C after visiting every vertex.",
        "Try C -> D (1) -> B (3) -> A (1) -> C (3).",
        "Optimal tour cost is 8.",
      ],
    },
    par: 1,
    discoveryId: "brown-5",
  },
  {
    id: "brown-6",
    world: "brown",
    order: 6,
    title: "Route Boss",
    mission: "Duplicate the cheapest path of edges between the odd-degree vertices so an Euler circuit exists.",
    mechanic: "build",
    graph: br6Base,
    params: { validationKind: "build-chinese-postman", allowParallelEdges: true },
    hints: [
      "Vertices A and C have degree 3 (odd); B and D have degree 2 (even).",
      "Shortest path between A and C is weight 5 (either A-C directly or A-B-C).",
      "Duplicate edge A-C (or A-B and B-C) for +5 extra cost.",
    ],
    referenceSolution: { graph: br6Sol },
    challenge: {
      graph: br6Base,
      params: { validationKind: "build-chinese-postman", allowParallelEdges: true },
      referenceSolution: { graph: g(br6Base.vertices, [...br6Base.edges, e("dup-ac", "A", "C", 5)]) },
    },
    par: 2,
    discoveryId: "brown-6",
  },
];
