import type { Level } from "../types";
import { e, g, v } from "./helpers";

const b1Graph = g(
  [v("S", 120, 230), v("A", 340, 120), v("B", 340, 340), v("T", 580, 230)],
  [
    e("e1", "S", "A", 3, 3),
    e("e2", "S", "B", 2, 2),
    e("e3", "A", "T", 2, 2),
    e("e4", "B", "T", 3, 3),
  ],
  true
);

const b2Graph = g(
  [v("S", 120, 230), v("A", 340, 120), v("B", 340, 340), v("T", 580, 230)],
  [
    e("e1", "S", "A", 4, 4),
    e("e2", "S", "B", 2, 2),
    e("e3", "A", "B", 2, 2),
    e("e4", "A", "T", 2, 2),
    e("e5", "B", "T", 4, 4),
  ],
  true
);

const b3Graph = g(
  [v("S", 120, 230), v("A", 340, 120), v("B", 340, 340), v("T", 580, 230)],
  [
    e("e1", "S", "A", 1, 1),
    e("e2", "S", "B", 1, 1),
    e("e3", "A", "B", 1, 1),
    e("e4", "A", "T", 1, 1),
    e("e5", "B", "T", 1, 1),
  ],
  true
);

const b4Graph = g(
  [v("S", 120, 230), v("A", 320, 120), v("B", 320, 340), v("C", 470, 230), v("T", 620, 230)],
  [
    e("e1", "S", "A", 5, 5),
    e("e2", "S", "B", 4, 4),
    e("e3", "A", "C", 2, 2),
    e("e4", "B", "C", 2, 2),
    e("e5", "C", "T", 6, 6),
  ],
  true
);

const b6Graph = g(
  [
    v("S", 100, 230),
    v("W1", 260, 140),
    v("W2", 260, 320),
    v("J1", 440, 140),
    v("J2", 440, 320),
    v("T", 600, 230),
  ],
  [
    e("e1", "S", "W1", 1, 1),
    e("e2", "S", "W2", 1, 1),
    e("e3", "W1", "J1", 1, 1),
    e("e4", "W1", "J2", 1, 1),
    e("e5", "W2", "J1", 1, 1),
    e("e6", "J1", "T", 1, 1),
    e("e7", "J2", "T", 1, 1),
  ],
  true
);

export const BLUE_LEVELS: Level[] = [
  {
    id: "blue-1",
    world: "blue",
    order: 1,
    title: "Pipes",
    mission: "Tap pipes to increase their flow until you reach the maximum feasible flow from S to T.",
    mechanic: "assign",
    graph: b1Graph,
    params: { validationKind: "assign-flow", source: "S", sink: "T" },
    hints: [
      "Top path S->A->T is bottlenecked at capacity 2.",
      "Bottom path S->B->T is also bottlenecked at capacity 2.",
      "Set S->A=2, A->T=2, S->B=2, B->T=2 for max flow 4.",
    ],
    referenceSolution: { assignments: { e1: 2, e2: 2, e3: 2, e4: 2 } },
    challenge: {
      graph: b2Graph,
      params: { validationKind: "assign-flow", source: "S", sink: "T" },
      referenceSolution: { assignments: { e1: 4, e2: 2, e3: 2, e4: 2, e5: 4 } },
    },
    par: 8,
    discoveryId: "blue-1",
  },
  {
    id: "blue-2",
    world: "blue",
    order: 2,
    title: "Find a Route",
    mission: "Push flow along augmenting paths until no spare S-to-T route remains, reaching max flow 6.",
    mechanic: "assign",
    graph: b2Graph,
    params: { validationKind: "assign-flow", source: "S", sink: "T" },
    hints: [
      "Push 2 along S->A->T and 2 along S->B->T.",
      "There is still a residual path S->A->B->T with bottleneck 2.",
      "Final flows: S->A=4, S->B=2, A->B=2, A->T=2, B->T=4.",
    ],
    referenceSolution: { assignments: { e1: 4, e2: 2, e3: 2, e4: 2, e5: 4 } },
    challenge: {
      graph: b4Graph,
      params: { validationKind: "assign-flow", source: "S", sink: "T" },
      referenceSolution: { assignments: { e1: 2, e2: 2, e3: 2, e4: 2, e5: 4 } },
      mission: "Push flow along augmenting paths until no spare S-to-T route remains, reaching max flow 4.",
      hints: [
        "The top route S -> A -> C -> T is bottlenecked at 2.",
        "The bottom route S -> B -> C -> T is also bottlenecked at 2.",
        "Final flows: S->A=2, S->B=2, A->C=2, B->C=2, C->T=4.",
      ],
    },
    // Each pipe increments by one per tap, so the optimal 4+2+2+2+4 route
    // needs exactly 14 taps; the old par of 10 made the third star impossible.
    par: 14,
    discoveryId: "blue-2",
  },
  {
    id: "blue-3",
    world: "blue",
    order: 3,
    title: "Undo Button",
    mission: "Pushing S->A->B->T gets stuck at flow 1. Reroute via the residual back edge to reach max flow 2.",
    mechanic: "assign",
    graph: b3Graph,
    params: { validationKind: "assign-flow", source: "S", sink: "T" },
    hints: [
      "Sending 1 on A->B blocks both S->A->T and S->B->T.",
      "Canceling A->B via its reverse edge unlocks S->A->T and S->B->T in parallel.",
      "Set S->A=1, A->T=1, S->B=1, B->T=1, and A->B=0.",
    ],
    referenceSolution: { assignments: { e1: 1, e2: 1, e3: 0, e4: 1, e5: 1 } },
    challenge: {
      graph: b2Graph,
      params: { validationKind: "assign-flow", source: "S", sink: "T" },
      referenceSolution: { assignments: { e1: 4, e2: 2, e3: 2, e4: 2, e5: 4 } },
      mission: "This is the 6-unit network from the main puzzle: push flow until max flow 6.",
      hints: [
        "Push 2 along S->A->T and 2 along S->B->T.",
        "There is still a residual path S->A->B->T with bottleneck 2.",
        "Final flows: S->A=4, S->B=2, A->B=2, A->T=2, B->T=4.",
      ],
    },
    par: 4,
    discoveryId: "blue-3",
  },
  {
    id: "blue-4",
    world: "blue",
    order: 4,
    title: "Cut the Network",
    mission: "Select the cheapest set of edges that completely separates source S from sink T.",
    mechanic: "pick-edges",
    graph: b4Graph,
    params: { validationKind: "pick-min-cut", source: "S", sink: "T" },
    hints: [
      "Cutting C->T costs 6; cutting S->A and S->B costs 9.",
      "Check the middle edges entering C.",
      "Select A->C (2) and B->C (2) for minimum cut capacity 4.",
    ],
    referenceSolution: { selectedEdges: ["e3", "e4"] },
    challenge: {
      graph: b1Graph,
      params: { validationKind: "pick-min-cut", source: "S", sink: "T" },
      referenceSolution: { selectedEdges: ["e2", "e3"] },
    },
    par: 2,
    discoveryId: "blue-4",
  },
  {
    id: "blue-5",
    world: "blue",
    order: 5,
    title: "They Are Equal",
    mission: "Inspect the bottlenecks separating S and T, then predict the network's max flow (and min cut).",
    mechanic: "predict",
    graph: b2Graph,
    params: {
      validationKind: "predict-maxflow-mincut",
      source: "S",
      sink: "T",
      inputLabel: "Max flow (= Min cut)",
    },
    hints: [
      "Total capacity leaving S is 4 + 2 = 6.",
      "Total capacity entering T is 2 + 4 = 6, and both can be saturated.",
      "Enter 6.",
    ],
    referenceSolution: { numericAnswer: 6 },
    challenge: {
      graph: b4Graph,
      params: {
        validationKind: "predict-maxflow-mincut",
        source: "S",
        sink: "T",
        inputLabel: "Max flow (= Min cut)",
      },
      referenceSolution: { numericAnswer: 4 },
    },
    par: 1,
    discoveryId: "blue-5",
  },
  {
    id: "blue-6",
    world: "blue",
    order: 6,
    title: "Assignment via Flow",
    mission: "Solve the worker-to-job assignment by setting unit flows from supersource S to supersink T.",
    mechanic: "assign",
    graph: b6Graph,
    params: { validationKind: "assign-flow", source: "S", sink: "T" },
    hints: [
      "W2 can only do J1, so give J1 to W2.",
      "That leaves J2 for W1.",
      "Set S->W1=1, W1->J2=1, J2->T=1 and S->W2=1, W2->J1=1, J1->T=1.",
    ],
    referenceSolution: { assignments: { e1: 1, e2: 1, e3: 0, e4: 1, e5: 1, e6: 1, e7: 1 } },
    challenge: {
      graph: b3Graph,
      params: { validationKind: "assign-flow", source: "S", sink: "T" },
      referenceSolution: { assignments: { e1: 1, e2: 1, e3: 0, e4: 1, e5: 1 } },
      mission: "Solve the unit-flow routing challenge: reach max flow 2 from S to T.",
      hints: [
        "S->A->B->T is the only augmenting path at first.",
        "Reroute via the residual back edge to free S->B->T.",
        "Set S->A=1, A->T=1, S->B=1, B->T=1, A->B=0.",
      ],
    },
    par: 6,
    discoveryId: "blue-6",
  },
];
