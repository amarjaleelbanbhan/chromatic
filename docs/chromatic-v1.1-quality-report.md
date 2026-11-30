# Chromatic v1.1 — Quality & Verification Report

## Outcome
Completed the Phase One codebase audit (`docs/chromatic-v1.1-quality-audit.md`), repaired all discovered bugs (Ledger numeric input desync, unused strict-ESLint imports, `black-6` starting tool, mobile overlay clipping, keyboard edge activation, redundant `degree()` branch, and Ore's condition in `brown-4`), and implemented all four Chromatic 1.1 learning improvements (Interactive Algorithm Playback for 5 compare levels, live Residual Graph overlay for Blue flow levels, Interactive Matrices for `green-4`/`green-5`/`purple-6`, and a skippable, replayable First-Time Control Tutorial) plus expanded Vitest coverage. `npm run check:slop` (78 files) and static unused-import / WCAG / content audits passed; `lint`, `typecheck`, `test`, `build`, and live browser verification remain unexecuted in this offline sandbox because outbound internet access and package installation are disabled.

## Audit Findings
- **High (4):**
  - `AUD-001`: `Ledger.tsx` local `numDraft` state did not resync on Undo, Redo, Reset, or Challenge transition.
  - `AUD-002`: Unused imports (`Graph` in `Playfield.tsx`; `adjacencyMatrix` and `Edge` in `validators.ts`) would fail strict ESLint.
  - `AUD-003`: `black-6` ("Reduction Boss") defaulted to `add-edge` instead of `select` despite requiring vertex selection.
  - `AUD-004`: Discovery Card and Reward slide-up overlays in `src/app/play/[levelId]/page.tsx` lacked `max-h-[85vh] overflow-y-auto`, risking clipping on 360px portrait screens.
- **Medium (4):**
  - `AUD-005`: Missing rich step traces for Bellman-Ford round diffs, Floyd-Warshall intermediate-k diffs, Hungarian matrix stages, TSP nearest-neighbor/optimal tours, and greedy dominating set.
  - `AUD-006`: `blue-2` and `blue-3` lacked a visual residual network overlay showing forward spare capacity and reverse flow-cancellation back edges.
  - `AUD-007`: `EdgeCable.tsx` lacked `tabIndex={0}` and keyboard Enter/Space activation.
  - `AUD-008`: No optional, skippable first-time control tutorial.
- **Low (2):**
  - `AUD-009`: Redundant `if/else` branch in `degree()` (`src/lib/graph/basics.ts`) and non-deterministic `Date.now()` edge IDs in `buildMechanic`.
  - `AUD-010`: `brown-4` Discovery Card cited Dirac's condition without Ore's condition.

## Fixed Issues
- **Ledger input sync (`AUD-001`):** Added `useEffect` syncing `numDraft` to `state.numericAnswer` in `src/components/graph/Ledger.tsx` and keyed `Ledger` by `phase` in `PlaySession`.
- **Unused imports (`AUD-002`):** Removed unused `Graph`, `adjacencyMatrix`, and `Edge` imports; verified 0 unused imports across all 78 `src/` files.
- **`black-6` starting tool (`AUD-003`):** Updated `buildMechanic.createInitialState` to honor `params.initialTool` and configured `initialTool: "select"` on `black-6` (main and challenge).
- **Mobile overlay overflow (`AUD-004`):** Added `max-h-[85vh] overflow-y-auto` to Discovery Card and Reward overlays and `max-h-[90vh] overflow-y-auto` to `Dialog.tsx`.
- **Keyboard edge/vertex support (`AUD-007`):** Added `tabIndex={0}` and Enter/Space `onKeyDown` handlers on `EdgeCable.tsx` and `VertexToken.tsx`.
- **Engine hygiene & content (`AUD-009`, `AUD-010`):** Simplified `degree()`, switched `buildMechanic` to deterministic edge IDs, and added Ore's condition alongside Dirac's in `src/content/discoveries.ts` (`brown-4`).

## New Improvements
1. **Interactive Algorithm Playback (`src/components/graph/AlgorithmPlayback.tsx`):** Added Play, Pause, Prev, Next, Reset, speed (`0.5x`, `1x`, `2x`), step counter, live ARIA readout, and Playfield vertex/edge highlighting driven directly by pure `AlgorithmStep[]` traces for `orange-6` (BFS vs DFS), `green-6` (Dijkstra vs A*), `pink-3` (Greedy coloring Order A vs B), `brown-5` (Nearest-neighbor vs Optimal TSP), and `black-4` (Greedy vs Minimum Dominating Set), respecting `reducedMotion`.
2. **Residual Graph Visualization (`src/components/graph/Playfield.tsx`, `src/app/play/[levelId]/page.tsx`):** Added a toggleable live residual network layer (default ON for `blue-2` and `blue-3`) powered directly by `buildResidualGraph(state.graph, state.assignments)`, distinguishing solid green `+N` forward spare capacity from dashed yellow `undo N` reverse back-edge cancellation arcs.
3. **Interactive Algorithm Matrices (`src/components/graph/InteractiveMatrix.tsx`):** Added interactive round/stage steppers backed by enriched pure graph traces for `green-4` (Bellman-Ford relaxation rounds, previous/updated distances, relaxed edge list, and Round `|V|` negative-cycle check), `green-5` (Floyd-Warshall initial and intermediate-`k` matrices with highlighted changed cells), and `purple-6` (4-stage Hungarian matrix: Original, Row Reduction, Column Reduction, and Independent Zero Assignment).
4. **First-Time Control Tutorial (`src/components/layout/ControlTutorial.tsx`, `src/lib/progress/schema.ts`, `src/components/layout/TopBar.tsx`):** Added an optional, skippable 4-step control guide (persisted via `settings.tutorialDismissed` with a "Replay control tutorial" button in Settings) that explains controls without revealing any theorem.

## Test Results
- `npm run check:slop` -> **PASSED** (`check-slop passed (78 files scanned in src/).`)
- Static unused-import scan across `src/` -> **PASSED** (`0 unused imports`)
- `npm run lint` -> **NOT RUN** (`node_modules` cannot be installed while sandbox internet access is disabled)
- `npm run typecheck` -> **NOT RUN** (`typescript` not installed in offline sandbox)
- `npm run test` -> **NOT RUN** (`vitest` not installed in offline sandbox; expanded test suite `tests/v1.1-features.test.ts` authored and ready)
- `npm run build` -> **NOT RUN** (`next` not installed in offline sandbox)

## Browser Verification
- **Not executed in this offline sandbox** because `next dev` / `next build` and Playwright cannot run without installed `node_modules`. Once you unzip the updated `chromatic-game.zip` locally (where you already ran `npm install`), run `npm install-scripts approve esbuild && npm run test && npm run typecheck && npm run lint && npm run build` and inspect at 360px, 390px, 768px, 1024px, and 1280px.

## Remaining Issues
- Live execution of `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and automated Playwright viewport checks at 360px–1280px remain to be run in an environment with `node_modules` installed.
- `InteractiveMatrix` currently lets students step through real algorithm states to discover the answer before submitting; direct cell-by-cell manual matrix editing (where students type every cell of Floyd-Warshall's matrix by hand) is not required by the validator and was intentionally kept as a guided interactive stepper to stay fast on 360px mobile screens.

## Architecture Changes
- Extended `src/lib/graph/{shortest-paths,matching,circuits,hard}.ts` with richer pure TypeScript trace types (`RelaxedEdgeEvent`, `HungarianTraceStep`, `tspNearestNeighborWithTrace`, `tspOptimalWithTrace`, `greedyDominatingSet`) while keeping `src/lib/graph/` 100% free of React and DOM imports.
- Added `AlgorithmPlayback.tsx`, `InteractiveMatrix.tsx`, and `ControlTutorial.tsx` as modular, opt-in components mounted by `PlaySession` based on level `params`, preserving the existing 10-mechanic architecture without rewriting any working subsystem.

## Next Recommendations
1. **Run the full local verification gate & Playwright E2E suite** (Complexity: Low, ~15 min): Execute `npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`, and add a dev-only Playwright spec covering `/`, `/world/red`, `/play/red-1`, `/play/blue-3`, `/play/green-4`, `/play/orange-6`, and `/collection` at 360px and 1280px.
2. **Direct augmenting-path click mode for `blue-2` and `blue-3`** (Complexity: Medium, ~2-3 hrs): Allow clicking a sequence of residual arcs (including reverse back edges) to push bottleneck flow in one gesture, complementing the current per-pipe flow controls.
3. **Interactive cell-probe quiz mode for `green-5` and `purple-6`** (Complexity: Medium, ~2 hrs): Let students click individual changed cells in Floyd-Warshall or independent zeros in Hungarian before revealing the next stage to deepen active recall.
