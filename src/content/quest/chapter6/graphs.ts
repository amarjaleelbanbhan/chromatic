import type { Graph } from "@/lib/graph";
import {
  bowtieGraph,
  completeBipartite,
  completeGraph,
  cubeGraph,
  cycleGraph,
  digraphExample,
  e,
  g,
  multigraphExample,
  petersenGraph,
  v,
} from "../graphs";

/**
 * Chapter 6 local graph library.
 *
 * Every figure used by the Euler and Hamiltonian levels is defined here so the
 * same object is drawn, discussed and machine-checked. All coordinates stay in
 * the 760 x 460 playfield.
 */

export {
  v,
  e,
  g,
  cycleGraph,
  completeGraph,
  completeBipartite,
  cubeGraph,
  petersenGraph,
};

/** The shared multigraph: A-B twice, B-C, C-D, D-A and a loop at C. */
export const loopAndParallel: Graph = multigraphExample();

/** Two triangles sharing the cut vertex A. Every degree is even. */
export const figureEight: Graph = g(
  [
    v("A", 380, 230),
    v("B", 210, 140),
    v("C", 210, 320),
    v("D", 550, 140),
    v("E", 550, 320),
  ],
  [
    e("f1", "A", "B"),
    e("f2", "B", "C"),
    e("f3", "C", "A"),
    e("f4", "A", "D"),
    e("f5", "D", "E"),
    e("f6", "E", "A"),
  ]
);

/** Two disjoint triangles: every degree is even but the graph is disconnected. */
export const disconnectedTriangles: Graph = g(
  [
    v("A", 170, 130),
    v("B", 300, 230),
    v("C", 170, 330),
    v("D", 490, 130),
    v("E", 620, 230),
    v("F", 490, 330),
  ],
  [
    e("t1", "A", "B"),
    e("t2", "B", "C"),
    e("t3", "C", "A"),
    e("t4", "D", "E"),
    e("t5", "E", "F"),
    e("t6", "F", "D"),
  ]
);

/** The star K1,3: four vertices of odd degree, so it has no Euler trail. */
export const starK13: Graph = g(
  [v("H", 380, 230), v("A", 190, 110), v("B", 570, 110), v("C", 380, 390)],
  [e("s1", "H", "A"), e("s2", "H", "B"), e("s3", "H", "C")]
);

/** Triangle A-B-C with one loop at A and one loop at B. All degrees are even. */
export const loopTriangle: Graph = g(
  [v("A", 190, 140), v("B", 570, 140), v("C", 380, 350)],
  [
    e("t1", "A", "B"),
    e("t2", "B", "C"),
    e("t3", "C", "A"),
    e("l1", "A", "A"),
    e("l2", "B", "B"),
  ]
);

/** Three distinct parallel edges between A and B: two odd-degree vertices. */
export const parallelTriple: Graph = g(
  [v("A", 230, 230), v("B", 540, 230)],
  [e("p1", "A", "B"), e("p2", "A", "B"), e("p3", "A", "B")]
);

/** Triangle A-B-C with a pendant edge at A and a pendant edge at B: four odd vertices. */
export const twoPendants: Graph = g(
  [
    v("A", 300, 140),
    v("B", 300, 330),
    v("C", 560, 235),
    v("D", 120, 140),
    v("E", 120, 330),
  ],
  [
    e("t1", "A", "B"),
    e("t2", "B", "C"),
    e("t3", "C", "A"),
    e("t4", "D", "A"),
    e("t5", "E", "B"),
  ]
);

/** The complete bipartite graph K2,3: 2-connected but not Hamiltonian. */
export const k23: Graph = completeBipartite(2, 3);

/** The complete bipartite graph K3,3: Hamiltonian with a tight component count. */
export const k33: Graph = completeBipartite(3, 3);

/** The complete bipartite graph K4,4: Dirac applies because every degree is 4. */
export const k44: Graph = completeBipartite(4, 4);

/** K6: Dirac applies and every Hamiltonian route exists. */
export const k6: Graph = completeGraph(6);

/** The 5-cycle: Hamiltonian although Dirac and Ore both fail. */
export const c5: Graph = cycleGraph(5);

/** A directed graph used for the balanced in/out-degree extension. */
export const directedBalance: Graph = digraphExample();

/**
 * Ore's hypotheses hold but Dirac's do not.
 *
 * Vertices v, a, b, c, d; edges v-a, v-b, plus the graph K4 minus the edge a-b
 * on {a, b, c, d}. Then n = 5, deg(v) = 2 < 5/2, yet every non-adjacent pair
 * has degree sum at least 5.
 */
export const oreExample: Graph = g(
  [v("v", 130, 230), v("a", 330, 100), v("b", 330, 360), v("c", 610, 100), v("d", 610, 360)],
  [
    e("o1", "v", "a"),
    e("o2", "v", "b"),
    e("o3", "a", "d"),
    e("o4", "b", "d"),
    e("o5", "d", "c"),
    e("o6", "c", "a"),
    e("o7", "c", "b"),
  ]
);

/** Two triangles joined by the bridge B-D: a bridge and a cut vertex. */
export const bowtie: Graph = bowtieGraph();

/** The Petersen graph: 3-regular, 3-connected, non-Hamiltonian, with a Hamiltonian path. */
export const petersen: Graph = petersenGraph();

/** The cube Q3: bipartite, 3-regular, Hamiltonian. */
export const cube: Graph = cubeGraph();
