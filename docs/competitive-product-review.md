# Competitive Product Review — Chromatic

## Purpose
Study established interactive computer science, algorithm visualization, and graph exploration tools to identify proven interaction patterns and pedagogical gaps without copying any competitor's interface, branding, or content.

## Reference Products Reviewed

### 1. VisuAlgo (`https://visualgo.net/`)
- **What it does well:** Developed at NUS School of Computing, VisuAlgo pairs 24 animated data-structure and algorithm modules (including BFS/DFS, SSSP, MST, and graph representations) with a custom graph drawing editor and an auto-graded online quiz generator. Step-by-step pseudocode/state inspection makes execution concrete.
- **Limitations for students:** Primarily animation-first (students watch an algorithm run rather than discovering the underlying theorem by solving a puzzle first); desktop-oriented layout with dense controls that remain challenging on narrow smartphone viewports.
- **Inspiration for Chromatic:** Allowing students to draw custom graphs and run real library algorithms step-by-step directly on their own graphs (implemented in Chromatic's `/playground` and `/lab` routes).
- **Does not fit Chromatic:** Server-side grading accounts, dense pseudocode sidebars that clutter mobile screens, or lecture-first exposition before play.

### 2. Red Blob Games (`https://www.redblobgames.com/pathfinding/a-star/introduction.html`)
- **What it does well:** Direct-manipulation interactive diagrams where dragging start/goal nodes or toggling obstacles immediately recomputes frontiers (BFS, Dijkstra, A*) in real time. Clear distinction between abstract graphs and grid layouts, with crisp side-by-side comparisons showing why heuristics prune search space.
- **Limitations for students:** Editorial essay format rather than a structured progression with mastery checks, challenges, or spaced revision across a full university graph theory syllabus.
- **Inspiration for Chromatic:** Side-by-side algorithm comparisons on the exact same graph (e.g., BFS vs DFS, Dijkstra vs A*, Prim vs Kruskal) and immediate visual feedback on every pointer interaction.
- **Does not fit Chromatic:** Long-form scrolling essays preceding interaction.

### 3. Brilliant (`https://brilliant.org/`)
- **What it does well:** Active-learning problem sequences organized into topic paths, immediate feedback on interactive prompts, and clean mobile-first pacing that breaks complex math into short solvable steps.
- **Limitations for students:** Subscription/account-gated, relies heavily on multiple-choice or constrained widgets rather than free-form graph construction, and does not provide an open algorithm laboratory for arbitrary student-built graphs.
- **Inspiration for Chromatic:** Short, focused missions paired with immediate misconception-specific feedback and structured revision of previously missed concepts.
- **Does not fit Chromatic:** Accounts, paywalls, gamified streaks, or opaque mastery scores.

### 4. Graph Online (`https://graphonline.top/en/`) & CS Academy Graph Editor (`https://csacademy.com/app/graph_editor/`)
- **What they do well:** Fast, zero-signup browser workspaces for constructing directed/undirected weighted graphs, inspecting adjacency matrices, and running classic graph algorithms on user-created inputs.
- **Limitations for students:** Pure utility tools with no discovery curriculum, no theorem cards, no misconception guidance, and limited step-by-step educational explanation of why an algorithm decision is valid.
- **Inspiration for Chromatic:** Clean JSON import/export of graphs, reusable verified sample graphs, and instant structural property readouts (degrees, connectivity, bipartiteness, adjacency matrix/list) inside `/playground`.
- **Does not fit Chromatic:** Utilitarian toolbar clutter or unstyled default browser forms.

## Strategic Differentiation for Chromatic
Chromatic combines what none of these tools unite in a single local-first, zero-signup web app:
1. **Discovery-first 66-level curriculum** where students uncover theorems before seeing formal names, rewarded by restoring color to an 11-world matte ink interface.
2. **Real pure-TS graph engine** shared across curriculum validators, the open **Graph Playground (`/playground`)**, and the **Algorithm Laboratory (`/lab`)**.
3. **Structured reference & spaced revision** (enriched Discovery Cards with concept types, applications, and misconceptions + mistake/time-based revision queue stored locally).
