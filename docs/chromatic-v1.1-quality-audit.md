# Chromatic v1.1 — Complete Codebase & Product Quality Audit

## Audit Scope
Inspected all 78 TypeScript/TSX files across `src/` and `tests/`, `package.json`, all configuration files, `scripts/check-slop.mjs`, all 11 pure graph algorithm modules, all 10 mechanics, all 66 level definitions, all 66 Discovery Cards, and all 5 Next.js App Router routes.

---

## Findings

### High Severity

#### AUD-001: Ledger numeric input desynchronizes on Undo, Redo, Reset, and Challenge transition
- **Location:** `src/components/graph/Ledger.tsx` (lines 28-30)
- **Root Cause:** `numDraft` is initialized once via `useState(state.numericAnswer !== undefined ? String(state.numericAnswer) : "")` and never synced when `state.numericAnswer` changes externally (Undo, Redo, Reset, or transitioning from Main puzzle to Challenge variant).
- **Reproduction:** Open `red-2`, type `12`, click Reset (or solve and advance to Challenge). The input field still displays `12` while `state.numericAnswer` is `undefined`.
- **Proposed Correction:** Sync `numDraft` with `state.numericAnswer` via `useEffect` (and key `Ledger` by `phase` in `PlaySession`) so external state resets always update the input cleanly.
- **Verification:** Unit test + static inspection of state sync flow.

#### AUD-002: Unused imports fail strict ESLint (`@typescript-eslint/no-unused-vars`)
- **Location:** `src/components/graph/Playfield.tsx` (`Graph` type import), `src/lib/levels/validators.ts` (`adjacencyMatrix` and `Edge` imports)
- **Root Cause:** Leftover imports after refactoring components and validators.
- **Reproduction:** Run `npm run lint` (`eslint-config-next` with TypeScript rules).
- **Proposed Correction:** Remove unused imports cleanly without suppressions.
- **Verification:** Static unused-import scan + `npm run lint` (when `node_modules` installed).

#### AUD-003: `black-6` ("Reduction Boss") starts with wrong active tool
- **Location:** `src/lib/mechanics/build.ts` (`createInitialState`), `src/lib/levels/worlds/black.ts` (`black-6`)
- **Root Cause:** `buildMechanic.createInitialState` hardcodes `activeTool: "add-edge"`, whereas `black-6` asks the student to select 3 vertices (`selectedVertices`) forming an independent set in the complement graph.
- **Reproduction:** Open `/play/black-6` and tap vertex `A`. Instead of selecting `A`, it starts drawing an edge.
- **Proposed Correction:** Honor `params.initialTool` in `buildMechanic.createInitialState` and set `initialTool: "select"` on `black-6` (both main and challenge).
- **Verification:** Mechanic unit test verifying `black-6` initializes with `activeTool === "select"`.

#### AUD-004: Discovery Card and Reward slide-up overlays can clip on 360px mobile viewports
- **Location:** `src/app/play/[levelId]/page.tsx` (`phase === "discovery"` and `phase === "reward"` fixed bottom containers)
- **Root Cause:** Fixed bottom container lacks `max-h-[85vh] overflow-y-auto`, so long theorem statements or small portrait viewports (360x640) can push the header off-screen.
- **Reproduction:** Solve any level on a 360px-wide viewport with short height.
- **Proposed Correction:** Add `max-h-[85vh] overflow-y-auto` and safe padding to both slide-up panels and `Dialog.tsx`.
- **Verification:** Responsive class inspection and viewport audit.

---

### Medium Severity

#### AUD-005: Missing step traces for interactive playback and matrix levels
- **Location:** `src/lib/graph/shortest-paths.ts` (`bellmanFord`, `floydWarshall`), `src/lib/graph/matching.ts` (`hungarianAssignment`), `src/lib/graph/circuits.ts` (`tspBruteForce`, `tspNearestNeighbor`), `src/lib/graph/hard.ts` (missing `greedyDominatingSet`)
- **Root Cause:** v1.0 exposed step traces for BFS, DFS, Kruskal, Prim, Dijkstra, A*, Edmonds-Karp, and greedy coloring, but omitted rich diff traces for Bellman-Ford relaxations, Floyd-Warshall matrix diffs, Hungarian reduction steps, TSP tours, and greedy dominating set.
- **Reproduction:** Inspect `green-4`, `green-5`, `purple-6`, `brown-5`, and `black-4`.
- **Proposed Correction:** Extend pure graph functions in `src/lib/graph/*` to return real `AlgorithmStep[]` traces and connect them to `AlgorithmPlayback` and `InteractiveMatrix` components.
- **Verification:** Unit tests asserting step counts, intermediate matrices, and final equivalence to optimal results.

#### AUD-006: Blue flow levels (`blue-2`, `blue-3`) lack live residual network overlay
- **Location:** `src/components/graph/Playfield.tsx`, `src/lib/levels/worlds/blue.ts`
- **Root Cause:** `buildResidualGraph` exists in `src/lib/graph/flow.ts` but is never visualized on the playfield, so students cannot visually see reverse back edges or flow cancellation capacity.
- **Reproduction:** Open `/play/blue-3` and tap edges to push flow along `S->A->B->T`; no reverse residual edge `B->A` appears.
- **Proposed Correction:** Add a toggleable residual-graph layer in `Playfield` driven directly by `buildResidualGraph(state.graph, state.assignments)`, distinguishing forward spare capacity from dashed reverse cancellation arcs.
- **Verification:** Unit tests for `buildResidualGraph` updates after flow changes + component integration check.

#### AUD-007: `EdgeCable` lacks keyboard focusability and Enter/Space activation
- **Location:** `src/components/graph/EdgeCable.tsx`
- **Root Cause:** `EdgeCable` has `role="button"` but no `tabIndex={0}` or `onKeyDown` handler, blocking keyboard-only play on `pick-edges` and `assign-flow` levels.
- **Reproduction:** Tab through `/play/yellow-3` using only the keyboard; edges cannot be focused or toggled.
- **Proposed Correction:** Add `tabIndex={0}`, keyboard Enter/Space activation, and a clear focus outline on `EdgeCable` (plus `onKeyDown` on `VertexToken`).
- **Verification:** Accessibility check across keyboard-only interaction paths.

#### AUD-008: No first-time interactive control tutorial
- **Location:** `src/lib/progress/schema.ts`, `src/components/layout/TopBar.tsx`, `src/app/play/[levelId]/page.tsx`
- **Root Cause:** First-time players immediately enter `red-1` without an optional, skippable walkthrough of how to select vertices, connect edges, drag, undo/redo, request hints, and use the Ledger.
- **Reproduction:** Launch with fresh `localStorage` and enter `/play/red-1`.
- **Proposed Correction:** Add `tutorialDismissed: boolean` to `UserSettings` (with migration default `false`), build a skippable `ControlTutorial` dialog that explains controls without revealing any theorem, and add a "Replay control tutorial" button in Settings.
- **Verification:** Progress store migration test + UI flow verification.

---

### Low Severity

#### AUD-009: Redundant branch in `degree()` and non-deterministic edge IDs in `buildMechanic`
- **Location:** `src/lib/graph/basics.ts` (lines 7-13), `src/lib/mechanics/build.ts` (line 84)
- **Root Cause:** `degree()` had an `if/else` where both branches executed `count += 1`. `buildMechanic` used `Date.now()` for edge IDs, which can collide in rapid automated tests.
- **Proposed Correction:** Simplify `degree()` cleanly and use deterministic edge IDs (`e-${from}-${to}-${nextSeq}`).
- **Verification:** Unit tests for self-loops, directed/undirected degrees, and deterministic build actions.

#### AUD-010: Mathematical & Content Audit Summary (All 66 Discovery Cards & 66 Levels)
- **Status:** Audited all 66 entries in `src/content/discoveries.ts` and all 66 levels in `src/lib/levels/worlds/*.ts`.
- **Findings:**
  - All 66 theorem statements, formal formulas, and 1-line proofs (Handshaking Lemma, Cayley's formula, Cut/Cycle properties, Dijkstra non-negativity, Bellman-Ford negative cycles, Max-Flow Min-Cut, Hall's, Berge's, Konig's, Vizing's, Dirac's, Euler's, Redei's, Kuratowski's, Four Color Theorem, NP certificates & CLIQUE <=_p IS reduction) are mathematically accurate.
  - All 66 `plain` explanations are <= 34 words (well within the 60-word limit).
  - Minor polish: `brown-4` Discovery Card mentions Dirac's sufficient condition; add Ore's condition (`deg(u) + deg(v) >= n` for non-adjacent `u, v`) to match Section 6's specification ("Hamiltonian vs Euler; Dirac and Ore conditions").
