import type { Level } from "@/lib/quest/types";
import { completeGraph, cycleGraph, e, g, v, wheelGraph } from "../graphs";

const k4 = completeGraph(4);
const w4 = wheelGraph(4);
const w5 = wheelGraph(5);
const w7 = wheelGraph(7);

const k33 = g(
  [
    v("L1", 150, 90),
    v("L2", 150, 230),
    v("L3", 150, 370),
    v("R1", 590, 90),
    v("R2", 590, 230),
    v("R3", 590, 370),
  ],
  [
    e("b1", "L1", "R1"),
    e("b2", "L1", "R2"),
    e("b3", "L1", "R3"),
    e("b4", "L2", "R1"),
    e("b5", "L2", "R2"),
    e("b6", "L2", "R3"),
    e("b7", "L3", "R1"),
    e("b8", "L3", "R2"),
    e("b9", "L3", "R3"),
  ]
);

const c6 = cycleGraph(6);

export const LEVEL_4_1: Level = {
  id: "4.1",
  chapter: "ch4",
  index: 1,
  title: "The Four-Colour Problem",
  subtitle: "Maps, planarity, and the theorem that started it all",
  objectives: [
    "Explain the Four-Colour Problem as a statement about planar maps and planar graphs.",
    "Distinguish face colouring from vertex colouring and pass between them using the dual graph.",
    "State the Four-Colour Theorem and the Five-Colour Theorem with their exact hypotheses.",
    "Use Euler's formula and the planar edge bounds to prove that K5 and K3,3 are non-planar.",
    "Recognise that a planar graph may require four colours even though four always suffice.",
  ],
  examWeight: "high",
  theory: [
    {
      id: "4.1-t1",
      kind: "intuition",
      title: "Why colour a map?",
      body:
        "Imagine printing a political map. Two regions that share a stretch of border must receive different colours so the border stays visible. Regions that meet only at a single point may share a colour. The question that obsessed mathematicians for more than a century is simple: how many colours are enough for every possible map?",
      bullets: [
        "Adjacent means sharing a boundary segment, not merely a corner.",
        "The map is drawn on a flat sheet of paper: no bridges, tunnels, or regions on both sides of the page.",
        "The answer turns out to be four, but proving it took 124 years and a computer.",
      ],
    },
    {
      id: "4.1-t2",
      kind: "definition",
      title: "Planar graphs, faces, and the dual",
      body:
        "A graph is planar if it can be drawn in the plane so that no two edges cross. A plane graph is a particular drawing with no crossings. The regions cut out by a connected plane graph are its faces, including the unbounded outer face.",
      formal:
        "Planar: there exists a drawing of G in R^2 in which edges meet only at shared endpoints.\nFace: a connected component of R^2 minus the drawing.\nDual G*: one vertex per face of G, and one edge between two faces for every edge they share.",
      bullets: [
        "A single edge is a bridge exactly when both of its sides border the same face; in the dual it becomes a loop.",
        "The dual of a plane graph is planar. Different plane drawings can give different duals.",
        "Colouring faces of a map so that adjacent faces differ is exactly vertex-colouring the dual graph.",
      ],
      graph: w4,
      graphCaption:
        "The wheel W4 drawn as a plane graph: the hub is joined to the four vertices of C4. Its faces correspond to the regions of a small map.",
    },
    {
      id: "4.1-t3",
      kind: "theorem",
      title: "Euler's formula and planar edge bounds",
      body:
        "Euler's formula is the engine behind almost every planarity argument in the course. It counts vertices, edges, and faces of a connected plane graph. Combining it with the fact that every face has at least three sides gives an upper bound on the number of edges.",
      formal:
        "Euler: if G is a connected plane graph with V vertices, E edges, and F faces, then V - E + F = 2.\nSimple planar bound: if G is simple, planar and V >= 3, then E <= 3V - 6.\nTriangle-free bound: if, in addition, G has no triangle, then E <= 2V - 4.",
      formula: "V - E + F = 2     and     E <= 3V - 6",
      bullets: [
        "Every face of a simple plane graph with at least three vertices has at least 3 boundary edges, and every edge borders at most 2 faces: 3F <= 2E.",
        "Substituting F = 2 - V + E gives 3(2 - V + E) <= 2E, hence E <= 3V - 6.",
        "If the graph is triangle-free, every face has at least 4 sides, giving 4F <= 2E and E <= 2V - 4.",
      ],
    },
    {
      id: "4.1-t4",
      kind: "example",
      title: "Worked example: K5 and K3,3 are not planar",
      body:
        "The bounds are sharp enough to eliminate the two obstruction graphs of Kuratowski's theorem. K5 has V = 5 and E = 10, while 3V - 6 = 9. K3,3 is triangle-free with V = 6 and E = 9, while 2V - 4 = 8. In both cases the edge bound is violated, so neither graph can be drawn without crossings.",
      formal:
        "K5: E = 10 > 9 = 3*5 - 6, so K5 is non-planar.\nK3,3: E = 9 > 8 = 2*6 - 4, so K3,3 is non-planar.",
      graph: k33,
      graphCaption:
        "K3,3 is triangle-free. If it were planar, Euler's formula would force at most 2*6 - 4 = 8 edges, but it has 9.",
    },
    {
      id: "4.1-t5",
      kind: "theorem",
      title: "The Four-Colour Theorem",
      body:
        "The Four-Colour Theorem settles the map question completely. It is an upper bound: four colours always suffice for a planar graph. It is not a statement that four colours are necessary for every planar graph — many planar graphs are bipartite and need only two.",
      formal:
        "Theorem (Four-Colour Theorem, Appel and Haken 1976; Robertson, Sanders, Seymour and Thomas 1996).\nEvery planar graph is 4-colourable. Equivalently, the regions of every map in the plane can be coloured with at most four colours so that regions sharing a boundary segment receive different colours.",
      bullets: [
        "K4 is planar and needs four colours, so the bound four cannot be lowered for planar graphs in general.",
        "The theorem says nothing about non-planar graphs: K5 needs five colours and K3,3 needs only two.",
        "The Five-Colour Theorem (every planar graph is 5-colourable) has a short proof by induction using the fact that every planar graph has a vertex of degree at most 5.",
      ],
    },
    {
      id: "4.1-t6",
      kind: "history",
      title: "A 124-year gap between conjecture and proof",
      body:
        "Francis Guthrie raised the problem in 1852 while colouring a map of English counties. Alfred Kempe published a supposed proof in 1879; Percy Heawood found the error in 1890 but salvaged the Five-Colour Theorem. The final proof by Kenneth Appel and Wolfgang Haken in 1976 used a computer to check a large unavoidable set of reducible configurations — the first major theorem whose proof relied on extensive machine computation. A simplified proof by Robertson, Sanders, Seymour and Thomas followed in 1996.",
      bullets: [
        "Kempe's argument was wrong, but his chain-swapping idea still proves the Five-Colour Theorem.",
        "The computer-assisted proof was controversial because humans could not check every case by hand.",
        "The theorem is about existence of a colouring, not about an efficient way to find one.",
      ],
    },
    {
      id: "4.1-t7",
      kind: "misconception",
      title: "Three common traps",
      body:
        "Examination questions test precise statements, not slogans. Read each option as a logical sentence.",
      bullets: [
        "Wrong: 'Every planar graph needs four colours.' Correct: every planar graph needs at most four, and some need exactly four.",
        "Wrong: 'If a graph is non-planar then it needs more than four colours.' K3,3 is non-planar but bipartite, so chi(K3,3) = 2.",
        "Wrong: 'Regions touching at a point are adjacent.' A single shared point does not force different colours.",
      ],
    },
  ],
  understand: {
    checks: [
      {
        id: "4.1-k1",
        prompt:
          "A map has four regions, every pair of which shares a boundary segment. What is the minimum number of colours needed, assuming the map is planar?",
        options: [
          { id: "a", text: "2" },
          { id: "b", text: "3" },
          { id: "c", text: "4" },
          { id: "d", text: "5" },
        ],
        correctId: "c",
        explanation:
          "The region-adjacency graph is K4 because all four pairs are adjacent. K4 is planar and chi(K4) = 4, so four colours are necessary. They are also sufficient because the map is planar and the Four-Colour Theorem applies.",
      },
      {
        id: "4.1-k2",
        prompt: "Which statement is exactly equivalent to the Four-Colour Theorem?",
        options: [
          { id: "a", text: "Every graph with at most four colours is planar." },
          { id: "b", text: "Every planar graph has a proper vertex-colouring with at most four colours." },
          { id: "c", text: "Every planar graph contains K4." },
          { id: "d", text: "Every planar graph has a vertex of degree at most four." },
        ],
        correctId: "b",
        explanation:
          "The theorem is an upper bound on the chromatic number of planar graphs: chi(G) <= 4 for every planar G. Option (d) is a true-looking but false statement in general, and option (c) confuses containing K4 with needing four colours.",
      },
    ],
    demo: {
      kind: "coloring",
      graph: w4,
      caption:
        "W4 is planar and 3-colourable but not 2-colourable. The engine finds a minimum proper colouring; each colour class is an independent set.",
    },
  },
  labs: [
    {
      id: "4.1-lab1",
      title: "Colour the map with three colours",
      mission:
        "The wheel W4 is the dual of a small planar map. Colour every vertex so that adjacent vertices differ, using at most three colours.",
      mechanic: "assign",
      graph: w4,
      params: { validationKind: "assign-vertex-coloring", maxColors: 3, paletteSize: 3 },
      referenceSolution: { assignments: { H: 0, A: 1, B: 2, C: 1, D: 2 } },
      hints: [
        "Give the hub H one colour.",
        "The rim is C4, an even cycle, so it can be coloured with the other two colours.",
        "Use H = colour 1, then alternate A = 2, B = 3, C = 2, D = 3.",
      ],
      explanation:
        "The hub removes one colour from the rim. Since C4 is bipartite, the remaining two colours suffice, so chi(W4) = 3. Three colours are necessary because the hub together with any two adjacent rim vertices forms a triangle.",
      difficulty: "easy",
    },
    {
      id: "4.1-lab2",
      title: "Why four are necessary",
      mission:
        "K4 is planar. Colour it with the minimum possible number of colours, proving that three colours do not suffice for planar graphs.",
      mechanic: "assign",
      graph: k4,
      params: { validationKind: "assign-vertex-coloring", requireChromaticNumber: true, paletteSize: 4 },
      referenceSolution: { assignments: { A: 0, B: 1, C: 2, D: 3 } },
      hints: [
        "Every pair of vertices of K4 is joined by an edge.",
        "If two vertices shared a colour, that edge would be monochromatic.",
        "Use four distinct colours, one per vertex.",
      ],
      explanation:
        "A proper colouring of K4 must assign distinct colours to all four vertices, so chi(K4) = 4. Since K4 is planar, the Four-Colour Theorem's bound cannot be improved to three for all planar graphs.",
      difficulty: "easy",
    },
  ],
  practice: [
    {
      id: "4.1-p1",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "beginner",
      type: "mcq",
      prompt: "Which sentence states the Four-Colour Theorem correctly?",
      options: [
        {
          id: "a",
          text: "Every planar graph can be properly vertex-coloured with at most four colours.",
          whyWrong: "",
        },
        {
          id: "b",
          text: "Every graph can be properly vertex-coloured with at most four colours.",
          whyWrong: "K5 is non-planar and chi(K5) = 5, so the statement fails for general graphs.",
        },
        {
          id: "c",
          text: "Every planar graph needs exactly four colours.",
          whyWrong: "Trees are planar and need only two colours; K4 needs four.",
        },
        {
          id: "d",
          text: "Every map can be coloured with four colours so that regions sharing a point differ.",
          whyWrong: "Sharing a single point does not force different colours, and adding that requirement can need more than four colours.",
        },
      ],
      answer: "a",
      marks: 2,
      hint: "The theorem is an upper bound on the chromatic number of planar graphs.",
      solution:
        "The Four-Colour Theorem states chi(G) <= 4 for every planar graph G. It does not claim that four colours are necessary, and it does not apply to non-planar graphs.",
      reasoning: [
        "Identify the class of graphs: planar graphs.",
        "Identify the quantity being bounded: the chromatic number.",
        "The theorem says at most four, not exactly four.",
      ],
      theorem: "Four-Colour Theorem: every planar graph is 4-colourable.",
      commonMistake: "Replacing 'at most four' by 'exactly four'.",
    },
    {
      id: "4.1-p2",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "easy",
      type: "mcq",
      prompt:
        "Colouring the faces of a plane map so that faces sharing a boundary segment differ is equivalent to which graph problem?",
      options: [
        { id: "a", text: "Vertex-colouring the dual graph of the map.", whyWrong: "" },
        {
          id: "b",
          text: "Edge-colouring the dual graph of the map.",
          whyWrong: "Adjacency between faces is a vertex-adjacency condition in the dual, not an edge-adjacency condition.",
        },
        {
          id: "c",
          text: "Finding a matching in the dual graph.",
          whyWrong: "A matching pairs vertices; it has nothing to do with assigning colours to faces.",
        },
        {
          id: "d",
          text: "Finding an Euler circuit in the dual graph.",
          whyWrong: "An Euler circuit traverses edges; it does not assign colours.",
        },
      ],
      answer: "a",
      marks: 2,
      hint: "In the dual, faces become vertices and shared boundaries become edges.",
      solution:
        "Construct the dual G*: one vertex per face, one edge per shared boundary. Two faces are adjacent exactly when their dual vertices are adjacent. A proper face-colouring of the map is therefore exactly a proper vertex-colouring of G*.",
      reasoning: [
        "Map faces -> vertices of the dual.",
        "Shared boundary -> edge of the dual.",
        "Different colours on adjacent faces -> different colours on adjacent dual vertices.",
      ],
      theorem: "Face colouring of a plane map = vertex colouring of its planar dual.",
      commonMistake: "Confusing the dual with the complement graph.",
    },
    {
      id: "4.1-p3",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "easy",
      type: "numeric",
      prompt:
        "The graph shown is K4. Enter its chromatic number chi(K4).",
      graph: k4,
      graphCaption: "K4: every pair of vertices is adjacent.",
      answer: 4,
      marks: 2,
      hint: "In K4 every pair of vertices is adjacent, so no two vertices may share a colour.",
      solution:
        "K4 has four vertices and all six possible edges. Any two vertices are adjacent, so every vertex needs its own colour. Hence chi(K4) = 4.",
      reasoning: [
        "K4 is complete, so all pairs are adjacent.",
        "A proper colouring assigns distinct colours to adjacent vertices.",
        "Therefore all four vertices get different colours: chi(K4) = 4.",
      ],
      theorem: "chi(Kn) = n.",
      commonMistake: "Answering 3 by forgetting the edge between one pair of vertices.",
      verify: { kind: "chromatic", expected: 4 },
    },
    {
      id: "4.1-p4",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "easy",
      type: "truefalse",
      prompt: "Every planar graph is 3-colourable.",
      options: [
        { id: "true", text: "True" },
        { id: "false", text: "False" },
      ],
      answer: false,
      marks: 2,
      hint: "Look for a planar graph that contains K4.",
      solution:
        "False. K4 is planar but needs four colours. The correct general statement is the Four-Colour Theorem: every planar graph is 4-colourable.",
      reasoning: [
        "K4 is planar (draw a triangle with one vertex inside).",
        "chi(K4) = 4, so K4 is not 3-colourable.",
        "Therefore not every planar graph is 3-colourable.",
      ],
      theorem: "Four-Colour Theorem; chi(K4) = 4.",
      commonMistake: "Assuming planarity lowers the chromatic number below 4.",
    },
    {
      id: "4.1-p5",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "intermediate",
      type: "numeric",
      prompt:
        "What is the largest possible number of edges in a simple planar graph with 7 vertices?",
      answer: 15,
      marks: 3,
      hint: "Use the edge bound E <= 3V - 6 for simple planar graphs with V >= 3.",
      solution:
        "For a simple planar graph with V = 7 >= 3, E <= 3V - 6 = 3(7) - 6 = 15. The bound is attained by a maximal planar graph (a triangulation) on 7 vertices.",
      reasoning: [
        "State the bound E <= 3V - 6 for simple planar graphs with V >= 3.",
        "Substitute V = 7.",
        "Compute 21 - 6 = 15.",
      ],
      theorem: "Simple planar edge bound: E <= 3V - 6.",
      commonMistake: "Using 2V - 4, which only applies to triangle-free planar graphs.",
    },
    {
      id: "4.1-p6",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "intermediate",
      type: "mcq",
      prompt: "Which of the following graphs is non-planar?",
      options: [
        {
          id: "a",
          text: "K3,3",
          whyWrong: "",
        },
        { id: "b", text: "C6", whyWrong: "C6 is a cycle; it draws as a hexagon with no crossings, so it is planar." },
        { id: "c", text: "K4", whyWrong: "K4 draws as a triangle with one vertex inside, so it is planar." },
        {
          id: "d",
          text: "The wheel W5",
          whyWrong: "W5 is a cycle with a hub joined to every rim vertex; drawing the rim as a pentagon and the hub at the centre is planar.",
        },
      ],
      answer: "a",
      marks: 2,
      hint: "Use the triangle-free planar edge bound on the bipartite candidate.",
      solution:
        "K3,3 is triangle-free with V = 6 and E = 9. If it were planar, the triangle-free bound would give E <= 2V - 4 = 8, contradicting E = 9. Hence K3,3 is non-planar. The other three graphs have explicit plane drawings.",
      reasoning: [
        "K3,3 is bipartite, hence triangle-free.",
        "Triangle-free planar graphs satisfy E <= 2V - 4.",
        "With V = 6 this gives E <= 8, but K3,3 has 9 edges.",
      ],
      theorem: "Triangle-free planar edge bound: E <= 2V - 4; K3,3 is non-planar.",
      commonMistake: "Testing with 3V - 6 (9 <= 12) and wrongly concluding planarity.",
    },
    {
      id: "4.1-p7",
      levelId: "4.1",
      chapter: "ch4",
      phase: "practice",
      topic: "4.1",
      difficulty: "intermediate",
      type: "numeric",
      prompt:
        "The graph shown is the wheel W5: a 5-cycle with a hub joined to every rim vertex. Enter chi(W5).",
      graph: w5,
      graphCaption: "Wheel W5: hub H plus a rim C5.",
      answer: 4,
      marks: 3,
      hint: "The rim is an odd cycle. Give the hub one colour and see how many colours the rim needs.",
      solution:
        "The hub needs one colour. Every rim vertex is adjacent to the hub, so the rim cannot use the hub's colour. The rim is C5, which needs three colours. Therefore chi(W5) = 1 + 3 = 4.",
      reasoning: [
        "The hub is adjacent to all five rim vertices, so it must differ from all rim colours.",
        "The rim C5 is an odd cycle, so chi(C5) = 3.",
        "The rim colours must avoid the hub colour, so chi(W5) = 1 + 3 = 4.",
      ],
      theorem: "For an odd cycle Cn, chi(Cn) = 3; for a wheel with odd rim, chi = 4.",
      commonMistake: "Answering 3 by forgetting that the rim's odd cycle forces a third rim colour.",
      verify: { kind: "chromatic", expected: 4 },
    },
  ],
  challenge: [
    {
      id: "4.1-c1",
      levelId: "4.1",
      chapter: "ch4",
      phase: "challenge",
      topic: "4.1",
      difficulty: "advanced",
      type: "proof",
      prompt:
        "Let G be a simple planar graph with at least three vertices. Prove that G has a vertex of degree at most 5.",
      answer: "rubric",
      marks: 6,
      hint: "Use Euler's formula V - E + F = 2 together with 3F <= 2E, then average the degrees.",
      solution:
        "Assume G is connected; otherwise apply the argument to a component with at least three vertices. Euler gives F = 2 - V + E. Every face of a simple plane graph with V >= 3 has at least 3 boundary edges, and every edge borders at most two faces, so 3F <= 2E. Substituting gives 3(2 - V + E) <= 2E, which simplifies to E <= 3V - 6. By the handshake lemma, the sum of the degrees is 2E <= 6V - 12. If every vertex had degree at least 6, the degree sum would be at least 6V, a contradiction. Hence some vertex has degree at most 5.",
      reasoning: [
        "Reduce to a connected component if necessary.",
        "Apply Euler's formula and count face-edge incidences to get E <= 3V - 6.",
        "Use the handshake lemma: sum of degrees = 2E <= 6V - 12.",
        "If all degrees were at least 6, the sum would be at least 6V, contradiction.",
      ],
      theorem: "Euler's formula and the handshake lemma.",
      commonMistake: "Quoting 'every planar graph has a vertex of degree at most 5' without proving the edge bound.",
      proofRubric: [
        { criterion: "Applies Euler's formula correctly and states what V, E, F mean.", marks: 2 },
        { criterion: "Derives E <= 3V - 6 from 3F <= 2E.", marks: 2 },
        { criterion: "Uses the handshake lemma and concludes a vertex of degree at most 5.", marks: 2 },
      ],
    },
    {
      id: "4.1-c2",
      levelId: "4.1",
      chapter: "ch4",
      phase: "challenge",
      topic: "4.1",
      difficulty: "advanced",
      type: "mcq",
      prompt:
        "Which argument correctly proves that K3,3 is non-planar using only Euler's formula?",
      options: [
        {
          id: "a",
          text: "K3,3 is triangle-free, so if it were planar then E <= 2V - 4 = 8; but E = 9.",
          whyWrong: "",
        },
        {
          id: "b",
          text: "K3,3 has 9 edges, and 9 > 3V - 6 = 12, so it is non-planar.",
          whyWrong: "The inequality is false: 9 is not greater than 12, so no contradiction is obtained.",
        },
        {
          id: "c",
          text: "K3,3 is bipartite, and no bipartite graph is planar.",
          whyWrong: "C4 and the cube Q3 are bipartite and planar, so bipartiteness alone proves nothing.",
        },
        {
          id: "d",
          text: "K3,3 contains a triangle, so it must be non-planar.",
          whyWrong: "K3,3 is bipartite and therefore has no triangle at all.",
        },
      ],
      answer: "a",
      marks: 4,
      hint: "The 3V - 6 bound is too weak here; use the triangle-free improvement.",
      solution:
        "Because K3,3 is bipartite it has no triangle. A simple triangle-free planar graph with V >= 3 satisfies E <= 2V - 4. For V = 6 this allows at most 8 edges, but K3,3 has 9. The contradiction proves non-planarity.",
      reasoning: [
        "Observe K3,3 is bipartite, hence triangle-free.",
        "Apply the triangle-free bound E <= 2V - 4.",
        "Substitute V = 6 to get E <= 8, but E = 9.",
      ],
      theorem: "Triangle-free planar bound E <= 2V - 4.",
      commonMistake: "Applying the general bound 3V - 6, which gives 12 and no contradiction.",
    },
    {
      id: "4.1-c3",
      levelId: "4.1",
      chapter: "ch4",
      phase: "challenge",
      topic: "4.1",
      difficulty: "advanced",
      type: "numeric",
      prompt:
        "The graph shown is the wheel W7: a 7-cycle with a hub joined to every rim vertex. Enter chi(W7).",
      graph: w7,
      graphCaption: "Wheel W7: hub plus a rim C7.",
      answer: 4,
      marks: 4,
      hint: "The rim is an odd cycle. The hub must differ from all rim colours.",
      solution:
        "The hub takes one colour. The rim is C7, an odd cycle, so chi(C7) = 3, and the hub colour is unavailable to the rim. Hence chi(W7) = 1 + 3 = 4. Four colours suffice, which is consistent with the Four-Colour Theorem because W7 is planar.",
      reasoning: [
        "Remove the hub: the rim is C7, an odd cycle needing 3 colours.",
        "The hub is adjacent to every rim vertex, so it needs a fourth colour.",
        "Thus chi(W7) = 4.",
      ],
      theorem: "chi(Cn) = 3 for odd n; the wheel with odd rim has chromatic number 4.",
      commonMistake: "Answering 3 because the wheel looks like a cycle.",
      verify: { kind: "chromatic", expected: 4 },
    },
    {
      id: "4.1-c4",
      levelId: "4.1",
      chapter: "ch4",
      phase: "challenge",
      topic: "4.1",
      difficulty: "advanced",
      type: "truefalse",
      prompt: "If a planar graph contains K4 as a subgraph, then its chromatic number is exactly 4.",
      options: [
        { id: "true", text: "True" },
        { id: "false", text: "False" },
      ],
      answer: true,
      marks: 3,
      hint: "Containment gives a lower bound; planarity gives an upper bound.",
      solution:
        "True. A subgraph of G cannot need fewer colours than the subgraph itself, so K4 <= G implies chi(G) >= chi(K4) = 4. Planarity of G gives chi(G) <= 4 by the Four-Colour Theorem. Therefore chi(G) = 4.",
      reasoning: [
        "Monotonicity: if H is a subgraph of G then chi(H) <= chi(G).",
        "Hence chi(G) >= 4.",
        "The Four-Colour Theorem gives chi(G) <= 4.",
        "Both bounds give chi(G) = 4.",
      ],
      theorem: "Monotonicity of chi under subgraphs; Four-Colour Theorem.",
      commonMistake: "Forgetting that planarity supplies the matching upper bound.",
    },
  ],
  exam: {
    durationMin: 12,
    passPercent: 70,
    questions: [
      {
        id: "4.1-e1",
        levelId: "4.1",
        chapter: "ch4",
        phase: "exam",
        topic: "4.1",
        difficulty: "easy",
        type: "mcq",
        prompt: "The Four-Colour Theorem was first proved by:",
        options: [
          {
            id: "a",
            text: "Appel and Haken, using a computer-assisted case check.",
            whyWrong: "",
          },
          {
            id: "b",
            text: "Euler, from his formula V - E + F = 2.",
            whyWrong: "Euler's formula is essential to planarity arguments, but Euler did not prove the Four-Colour Theorem.",
          },
          {
            id: "c",
            text: "Kuratowski, from his characterisation of planar graphs.",
            whyWrong: "Kuratowski characterised planar graphs via forbidden subdivisions; he did not prove the colouring theorem.",
          },
          {
            id: "d",
            text: "Hall, from his marriage theorem.",
            whyWrong: "Hall's theorem is about matchings in bipartite graphs, not planar colouring.",
          },
        ],
        answer: "a",
        marks: 2,
        hint: "The proof was famous for being the first major computer-assisted theorem.",
        solution:
          "Kenneth Appel and Wolfgang Haken proved the Four-Colour Theorem in 1976 by computer-checking an unavoidable set of reducible configurations. Robertson, Sanders, Seymour and Thomas gave a simplified proof in 1996.",
        reasoning: [
          "Recall the historical milestone: 1976, Appel and Haken.",
          "The key feature was extensive computer case-checking.",
        ],
        theorem: "Four-Colour Theorem (1976).",
        commonMistake: "Attributing the theorem to Euler because Euler's formula appears in planar arguments.",
      },
      {
        id: "4.1-e2",
        levelId: "4.1",
        chapter: "ch4",
        phase: "exam",
        topic: "4.1",
        difficulty: "easy",
        type: "truefalse",
        prompt: "K5 is a planar graph.",
        options: [
          { id: "true", text: "True" },
          { id: "false", text: "False" },
        ],
        answer: false,
        marks: 2,
        hint: "Compare its edge count with 3V - 6.",
        solution:
          "False. K5 has V = 5 and E = 10, but a simple planar graph on 5 vertices has at most 3(5) - 6 = 9 edges. Hence K5 is non-planar.",
        reasoning: [
          "K5 has 10 edges.",
          "The planar bound allows at most 9.",
          "Contradiction, so K5 is non-planar.",
        ],
        theorem: "Simple planar edge bound E <= 3V - 6.",
        commonMistake: "Judging planarity by whether the graph can be drawn badly without crossings.",
      },
      {
        id: "4.1-e3",
        levelId: "4.1",
        chapter: "ch4",
        phase: "exam",
        topic: "4.1",
        difficulty: "easy",
        type: "numeric",
        prompt: "Enter the chromatic number of the complete graph K3.",
        answer: 3,
        marks: 2,
        hint: "In K3 each vertex is adjacent to the other two.",
        solution: "K3 is a triangle. Its three vertices are pairwise adjacent, so each needs a different colour and chi(K3) = 3.",
        reasoning: ["K3 has three pairwise-adjacent vertices.", "Thus chi(K3) = 3."],
        theorem: "chi(Kn) = n.",
        commonMistake: "Answering 2 by confusing K3 with a path.",
      },
      {
        id: "4.1-e4",
        levelId: "4.1",
        chapter: "ch4",
        phase: "exam",
        topic: "4.1",
        difficulty: "intermediate",
        type: "short",
        prompt:
          "Name the theorem that guarantees every planar graph is 5-colourable and has a short elementary proof.",
        answer: "five-colour theorem",
        acceptableAnswers: [
          "five colour theorem",
          "five-color theorem",
          "five colour theorem",
          "the five colour theorem",
          "5-colour theorem",
          "5 colour theorem",
          "five-colour theorem",
        ],
        marks: 3,
        hint: "It is the weaker version of the Four-Colour Theorem that survived Kempe's flawed argument.",
        solution:
          "The Five-Colour Theorem states that every planar graph is 5-colourable. It follows by induction using the fact that every planar graph has a vertex of degree at most 5, with Kempe-chain swaps handling the degree-5 case.",
        reasoning: [
          "Every planar graph has a vertex of degree at most 5.",
          "Induct on the number of vertices, removing such a vertex.",
          "Extend the colouring using Kempe chains in the degree-5 case.",
        ],
        theorem: "Five-Colour Theorem.",
        commonMistake: "Naming the Four-Colour Theorem, which is stronger but not elementary.",
      },
      {
        id: "4.1-e5",
        levelId: "4.1",
        chapter: "ch4",
        phase: "exam",
        topic: "4.1",
        difficulty: "intermediate",
        type: "numeric",
        prompt:
          "A simple planar graph has 6 vertices and contains no triangles. What is the largest possible number of edges it can have?",
        answer: 8,
        marks: 3,
        hint: "Use the triangle-free bound 2V - 4.",
        solution:
          "For a simple triangle-free planar graph with V >= 3, E <= 2V - 4 = 2(6) - 4 = 8. The bound is attained by K2,4, which is planar and triangle-free.",
        reasoning: [
          "Select the triangle-free planar bound.",
          "Substitute V = 6.",
          "2(6) - 4 = 8.",
        ],
        theorem: "Triangle-free planar edge bound E <= 2V - 4.",
        commonMistake: "Using 3V - 6 = 12 and overestimating the maximum.",
      },
      {
        id: "4.1-e6",
        levelId: "4.1",
        chapter: "ch4",
        phase: "exam",
        topic: "4.1",
        difficulty: "advanced",
        type: "mcq",
        prompt:
          "A planar graph G has 9 vertices and 20 edges. Which conclusion is forced?",
        options: [
          {
            id: "a",
            text: "G contains a triangle.",
            whyWrong: "",
          },
          {
            id: "b",
            text: "G is bipartite.",
            whyWrong: "Bipartiteness would force at most 2(9) - 4 = 14 edges, so 20 edges is impossible for a bipartite planar graph.",
          },
          {
            id: "c",
            text: "G is not planar.",
            whyWrong: "20 <= 3(9) - 6 = 21, so the general planar bound is not violated.",
          },
          {
            id: "d",
            text: "chi(G) = 4.",
            whyWrong: "Planarity gives chi(G) <= 4, and containing a triangle only gives chi(G) >= 3; chi(G) could be 3.",
          },
        ],
        answer: "a",
        marks: 4,
        hint: "Assume G is triangle-free and apply the stronger edge bound.",
        solution:
          "If G were triangle-free, the triangle-free planar bound would give E <= 2V - 4 = 14, but E = 20. Therefore G contains a triangle. The other conclusions are not forced: the general bound 3V - 6 = 21 permits 20 edges, and planarity only bounds chi by 4.",
        reasoning: [
          "Suppose, for contradiction, that G is triangle-free.",
          "Then E <= 2(9) - 4 = 14.",
          "But E = 20 > 14, contradiction.",
          "Therefore G contains a triangle.",
        ],
        theorem: "Triangle-free planar bound E <= 2V - 4.",
        commonMistake: "Concluding non-planarity from 3V - 6 even though 20 <= 21.",
      },
    ],
  },
  revision: ["4.2", "4.3"],
};
