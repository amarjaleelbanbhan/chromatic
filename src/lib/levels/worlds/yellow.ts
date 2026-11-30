import type { Level } from "../types";
import { e, g, v } from "./helpers";

const y1Base = g(
  [v("A", 160, 150), v("B", 340, 120), v("C", 520, 150), v("D", 250, 320), v("E", 440, 320)],
  []
);
const y1Sol = g(y1Base.vertices, [
  e("e1", "A", "B"),
  e("e2", "B", "C"),
  e("e3", "B", "D"),
  e("e4", "D", "E"),
]);

const y2Graph = g(
  [v("A", 200, 140), v("B", 460, 140), v("C", 460, 320), v("D", 200, 320)],
  [
    e("e1", "A", "B"),
    e("e2", "B", "C"),
    e("e3", "C", "D"),
    e("e4", "D", "A"),
    e("e5", "A", "C"),
  ]
);

const y2Challenge = g(
  [v("A", 200, 130), v("B", 460, 130), v("C", 460, 330), v("D", 200, 330)],
  [
    e("k1", "A", "B"),
    e("k2", "B", "C"),
    e("k3", "C", "D"),
    e("k4", "D", "A"),
    e("k5", "A", "C"),
    e("k6", "B", "D"),
  ]
);

const y3Graph = g(
  [v("A", 150, 220), v("B", 310, 110), v("C", 310, 330), v("D", 490, 140), v("E", 490, 300)],
  [
    e("e1", "A", "B", 2),
    e("e2", "A", "C", 5),
    e("e3", "B", "C", 3),
    e("e4", "B", "D", 4),
    e("e5", "C", "E", 6),
    e("e6", "D", "E", 1),
    e("e7", "B", "E", 7),
  ]
);

const y5Tree = g(
  [v("1", 150, 230), v("2", 290, 130), v("3", 290, 330), v("4", 440, 230), v("5", 580, 230)],
  [e("e1", "1", "2"), e("e2", "2", "4"), e("e3", "3", "4"), e("e4", "4", "5")]
);

const y5Challenge = g(
  [v("1", 140, 140), v("2", 140, 320), v("3", 320, 230), v("4", 490, 230), v("5", 620, 140)],
  [e("c1", "1", "3"), e("c2", "2", "3"), e("c3", "3", "4"), e("c4", "4", "5")]
);

const y6Graph = g(
  [v("A", 160, 220), v("B", 330, 110), v("C", 330, 330), v("D", 520, 220)],
  [
    e("e1", "A", "B", 3),
    e("e2", "A", "C", 4),
    e("e3", "B", "C", 2),
    e("e4", "B", "D", 6),
    e("e5", "C", "D", 5),
  ]
);

const y6Challenge = g(
  [v("A", 160, 220), v("B", 330, 110), v("C", 330, 330), v("D", 520, 220)],
  [
    e("e1", "A", "B", 3),
    e("e2", "A", "C", 4),
    e("e3", "B", "C", 2),
    e("e4", "B", "D", 1),
    e("e5", "C", "D", 5),
  ]
);

export const YELLOW_LEVELS: Level[] = [
  {
    id: "yellow-1",
    world: "yellow",
    order: 1,
    title: "No Loops Allowed",
    mission: "Connect all 5 vertices into a single network with zero cycles.",
    mechanic: "build",
    graph: y1Base,
    params: { validationKind: "build-tree" },
    hints: [
      "A tree on 5 vertices always needs exactly 4 edges.",
      "Do not close any loop.",
      "Connect A-B, B-C, B-D, and D-E.",
    ],
    referenceSolution: { graph: y1Sol },
    challenge: {
      graph: g(
        [
          v("A", 140, 160),
          v("B", 290, 120),
          v("C", 450, 120),
          v("D", 580, 220),
          v("E", 420, 330),
          v("F", 220, 330),
        ],
        []
      ),
      params: { validationKind: "build-tree" },
      referenceSolution: {
        graph: g(
          [
            v("A", 140, 160),
            v("B", 290, 120),
            v("C", 450, 120),
            v("D", 580, 220),
            v("E", 420, 330),
            v("F", 220, 330),
          ],
          [e("c1", "A", "B"), e("c2", "B", "C"), e("c3", "C", "D"), e("c4", "D", "E"), e("c5", "E", "F")]
        ),
      },
      mission: "Connect all 6 vertices into a single network with zero cycles.",
      hints: [
        "A tree on 6 vertices needs exactly 5 edges.",
        "Do not close any loop.",
        "One valid tree: A-B, B-C, C-D, D-E, E-F.",
      ],
    },
    par: 4,
    discoveryId: "yellow-1",
  },
  {
    id: "yellow-2",
    world: "yellow",
    order: 2,
    title: "Cover Them All",
    mission: "Select a spanning tree of 3 edges, then enter the total number of spanning trees in this graph.",
    mechanic: "pick-edges",
    graph: y2Graph,
    params: { validationKind: "pick-spanning-tree", requireCount: true, inputLabel: "Total spanning trees" },
    hints: [
      "A spanning tree on 4 vertices has 3 edges and no cycle.",
      "Removing the diagonal leaves C4 (4 trees); keeping the diagonal splits two triangles (2 x 2 = 4 more).",
      "Pick edges A-B, B-C, C-D and enter 8.",
    ],
    referenceSolution: { selectedEdges: ["e1", "e2", "e3"], numericAnswer: 8 },
    challenge: {
      graph: y2Challenge,
      params: { validationKind: "pick-spanning-tree", requireCount: true, inputLabel: "Spanning trees in K4" },
      referenceSolution: { selectedEdges: ["k1", "k2", "k3"], numericAnswer: 16 },
    },
    par: 4,
    discoveryId: "yellow-2",
  },
  {
    id: "yellow-3",
    world: "yellow",
    order: 3,
    title: "Cheapest Cables",
    mission: "Select edges from cheapest to costliest without forming a cycle to build a minimum spanning tree.",
    mechanic: "pick-edges",
    graph: y3Graph,
    params: { validationKind: "pick-mst" },
    hints: [
      "Start with the cheapest edge D-E (weight 1), then A-B (2), then B-C (3).",
      "Skip A-C (weight 5) because A-B-C already connects A and C.",
      "Select D-E (1), A-B (2), B-C (3), and B-D (4) for total cost 10.",
    ],
    referenceSolution: { selectedEdges: ["e6", "e1", "e3", "e4"] },
    challenge: {
      graph: y6Graph,
      params: { validationKind: "pick-mst" },
      referenceSolution: { selectedEdges: ["e3", "e1", "e5"] },
    },
    par: 4,
    discoveryId: "yellow-3",
  },
  {
    id: "yellow-4",
    world: "yellow",
    order: 4,
    title: "Grow From Home",
    mission: "Grow a minimum spanning tree starting at A by tapping the next vertex reached by the cheapest crossing edge.",
    mechanic: "traverse",
    graph: y3Graph,
    params: { validationKind: "traverse-prim", startVertex: "A" },
    hints: [
      "From {A}, the cheapest crossing edge goes to B (weight 2).",
      "From {A, B}, compare B-C (3), B-D (4), A-C (5), B-E (7).",
      "Order: A -> B -> C -> D -> E.",
    ],
    referenceSolution: { sequence: ["A", "B", "C", "D", "E"] },
    challenge: {
      graph: y3Graph,
      params: { validationKind: "traverse-prim", startVertex: "E" },
      referenceSolution: { sequence: ["E", "D", "B", "A", "C"] },
      mission: "Grow a minimum spanning tree starting at E by tapping the next vertex reached by the cheapest crossing edge.",
      hints: [
        "From {E}, the cheapest crossing edge goes to D (weight 1).",
        "From {D, E}, the cheapest crossing edge is D-B (weight 4).",
        "Order: E -> D -> B -> A -> C.",
      ],
    },
    par: 4,
    discoveryId: "yellow-4",
  },
  {
    id: "yellow-5",
    world: "yellow",
    order: 5,
    title: "Code the Tree",
    mission: "Tap the neighbor of the smallest-labeled leaf each step to build the length-3 Prufer sequence.",
    mechanic: "assign",
    graph: y5Tree,
    params: { validationKind: "assign-prufer" },
    hints: [
      "Leaves right now are 1, 3, and 5. The smallest leaf is 1; its neighbor is 2.",
      "After deleting 1, the new leaves are 2, 3, and 5. Smallest is 2; its neighbor is 4.",
      "Prufer sequence: 2, 4, 4.",
    ],
    referenceSolution: { sequence: ["2", "4", "4"] },
    challenge: {
      graph: y5Challenge,
      params: { validationKind: "assign-prufer" },
      referenceSolution: { sequence: ["3", "3", "4"] },
    },
    par: 3,
    discoveryId: "yellow-5",
  },
  {
    id: "yellow-6",
    world: "yellow",
    order: 6,
    title: "Budget Boss",
    mission: "Select the unique minimum spanning tree for this budget network.",
    mechanic: "pick-edges",
    graph: y6Graph,
    params: { validationKind: "pick-mst" },
    hints: [
      "Drop the heaviest edge on each cycle: B-D (6) on B-C-D and A-C (4) on A-B-C.",
      "Total cost of the unique MST is 10.",
      "Select B-C (2), A-B (3), and C-D (5).",
    ],
    referenceSolution: { selectedEdges: ["e3", "e1", "e5"] },
    challenge: {
      graph: y6Challenge,
      params: { validationKind: "pick-mst" },
      referenceSolution: { selectedEdges: ["e4", "e3", "e1"] },
    },
    par: 3,
    discoveryId: "yellow-6",
  },
];
