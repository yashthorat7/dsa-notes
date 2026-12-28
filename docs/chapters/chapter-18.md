# Chapter 18: Graphs

> **Pattern 18 · 15 Problems · 1 Easy · 13 Medium · 1 Hard**

Trees (Chapter 14) impose a strict hierarchy: one root, directed downward edges, and zero cycles. **Graphs** remove those limits: edges can be **directed** or **undirected**, carry **weights**, and form **cycles** anywhere.

Because graphs model grids, social networks, build dependencies, word transformations, flight routes, and cable networks, they form one of the largest chapters in the curriculum. Once you internalize **five core building blocks** (DFS/BFS + visited timing, multi-source wavefronts, topological sort, Union-Find, and shortest paths / MST), every problem in this chapter reduces to selecting the right engine.

## Core Intuition

Every graph problem asks one of four structural questions:
1. **Reachability / Components:** *"Which nodes are reachable, and how many separate islands or clusters exist?"* $\rightarrow$ **DFS or BFS** with a `visited` array (or in-place grid marking).
2. **Minimum Unweighted Hops:** *"What is the fewest steps from A (or from all sources simultaneously)?"* $\rightarrow$ **BFS** expanding layer by layer.
3. **Ordering / Cycle Detection:** *"Can tasks with prerequisites finish in order, or which edge closes a cycle?"* $\rightarrow$ **Kahn's Topological Sort / 3-Color DFS** (directed) or **Union-Find** (undirected).
4. **Minimum Weighted Cost:** *"What is the cheapest route, or cheapest spanning tree connecting all nodes?"* $\rightarrow$ **Dijkstra**, **Bellman-Ford**, **Prim's**, or **Kruskal's**.

The invariant for any graph traversal is simple: **never revisit a node unless a strictly shorter path improves its recorded cost.**

### Graph Representations

| Representation | Structure | Best For | Memory |
|---|---|---|---|
| **Adjacency List** | `vector<vector<int>> adj(n)` (or `{to, weight}`) | Sparse graphs (most problems) | $O(V + E)$ |
| **Adjacency Matrix** | `vector<vector<int>> mat(n, vector<int>(n))` | Dense graphs / `isConnected[i][j]` inputs (LC 547) | $O(V^2)$ |
| **Implicit 4-Dir Grid** | `grid[r][c]` + `dirs = {{1,0},{-1,0},{0,1},{0,-1}}` | Grids, floods, oranges, ocean flow (zero extra graph build) | $O(1)$ extra |

---

## When to Use This Pattern

| Problem Cue | Best Algorithm | Edge Weights / Type | Complexity | When NOT to Use |
|---|---|---|---|---|
| Flood fill, island count, max area, provinces | DFS or BFS (components) | Unweighted | $O(V + E)$ | Minimum hop distance (DFS does not guarantee shortest paths) |
| Deep copy of cyclic graph | DFS/BFS + `unordered_map<Node*, Node*>` | Unweighted | $O(V + E)$ | Acyclic trees (no cycle-guard map needed) |
| Shortest unweighted path or simultaneous spread | **BFS** (multi-source when multiple starts) | Unweighted | $O(V + E)$ | Varying positive weights (use Dijkstra) |
| Build order, prerequisites, directed cycles | **Kahn's BFS** or **3-color DFS** | Directed | $O(V + E)$ | Undirected cycles (use DSU or parent tracking) |
| Dynamic connectivity, first redundant edge | **Union-Find (DSU)** | Undirected | $O(E \cdot \alpha(V))$ | Directed edges (DSU ignores edge direction) |
| Single-source cheapest path | **Dijkstra** (min-heap + lazy skip) | Non-negative ($\ge 0$) | $O((V + E) \log V)$ | Negative weights or $\le K$ edge cap |
| Negative weights or at most **$K$ stops** | **Bellman-Ford** (snapshot `tmp = dist`) | Any (detects neg cycles) | $O(K \cdot E)$ or $O(V \cdot E)$ | Large non-negative graphs (Dijkstra is faster) |
| Connect all nodes with minimum total edge cost | **Prim's** or **Kruskal's** MST | Undirected weighted | $O(E \log V)$ / $O(V^2)$ | Shortest path from one source (MST minimizes total tree weight) |

---

## Deep Concepts

### 1. Graph Theory Fundamentals

A graph $G = (V, E)$ consists of vertices $V$ (nodes) and edges $E$ (connections). Before picking an algorithm, classify the graph along four axes:

- **Undirected vs. Directed (Digraph):**
  - *Undirected:* Edge `{u, v}` is symmetric (you can walk both ways). Every vertex has a single **degree** (`deg(u)`), and the sum of all degrees equals $2|E|$.
  - *Directed:* Edge `u -> v` is one-way (prerequisites, web links, flights). Every vertex splits its degree into **in-degree** (incoming edges) and **out-degree** (outgoing edges), with $\sum \text{in}(v) = \sum \text{out}(v) = |E|$.
- **Weighted vs. Unweighted:**
  - *Unweighted:* Every edge costs `1` hop, so BFS finds shortest paths directly.
  - *Weighted:* Each edge carries a cost `w` (distance, latency, fee). Non-negative weights use Dijkstra; negative weights require Bellman-Ford or Floyd-Warshall.
- **Cyclic vs. Acyclic (DAG):**
  - A **cycle** is a path that starts and ends at the same vertex.
  - A **tree** is a connected, acyclic undirected graph ($|E| = |V| - 1$).
  - A **DAG (Directed Acyclic Graph)** has directed edges with no cycles, which is the exact condition required for a valid **topological ordering**.
- **Connected vs. Disconnected & SCC Intuition:**
  - An undirected graph is **connected** if every vertex can reach every other vertex; otherwise it partitions into **connected components**.
  - In a directed graph, reachability is asymmetric. A **Strongly Connected Component (SCC)** is a maximal group of vertices where **every** vertex can reach **every other** vertex inside the group. If you collapse each SCC into one super-node, the resulting condensation graph is always a **DAG** (computed in $O(V + E)$ by Kosaraju's or Tarjan's algorithm).

#### Adjacency Matrix vs. Adjacency List

| Operation / Metric | Adjacency List | Adjacency Matrix |
| :--- | :--- | :--- |
| **Space** | $O(V + E)$ | $O(V^2)$ |
| **Check if edge `(u, v)` exists** | $O(\deg(u))$ | $O(1)$ |
| **Iterate all neighbors of `u`** | $O(\deg(u))$ | $O(V)$ |
| **Add an edge** | $O(1)$ | $O(1)$ |
| **Best for** | Sparse graphs ($E \ll V^2$), most interviews | Dense graphs ($E \approx V^2$), `O(1)` edge queries, Floyd-Warshall |

Explore undirected, directed, weighted, DAG, and disconnected graphs interactively:

<div class="viz-widget" data-viz="graph-types" data-mode="undirected"></div>

### 2. Connected Components, Visited Timing & Cloning (LC 733, 200, 695, 547, 133)

Every component problem runs the same outer loop: scan all nodes (or grid cells); whenever an unvisited valid node appears, launch DFS/BFS to consume its entire connected component.

- **LC 733 (Flood Fill):** Return early when `origColor == newColor`, otherwise recursion bounces infinitely between matching cells.
- **LC 200 (Number of Islands) & LC 695 (Max Area of Island):** Mark visited `'1'` cells as `'0'` in place (when input mutation is allowed) or use a `visited` grid. Max Area returns `1 + sum(4 neighbors)`.
- **LC 547 (Number of Provinces):** Same component count over an $n \times n$ adjacency matrix `isConnected[i][j]` (or Union-Find).
- **LC 133 (Clone Graph):** Maintain `unordered_map<Node*, Node*> cloned`. **Insert `cloned[node] = copy` before recursing into `node->neighbors`**, so any cycle pointing back to `node` immediately reuses the already-allocated clone.

**Critical BFS rule: mark `visited` on ENQUEUE, never on DEQUEUE.** Marking only upon popping allows multiple neighbors to enqueue duplicates of the same node, blowing up queue size and triggering TLE on grids.

### 3. Multi-Source BFS Wavefronts & Reverse Flow (LC 994, 542, 417, 127)

When asking for the distance from every cell to its **nearest** target (**LC 542: 01 Matrix**) or minutes until all fresh oranges rot from **all** initially rotten oranges (**LC 994: Rotting Oranges**), running a separate BFS from every cell costs $O((mn)^2)$. Instead, push **all starting sources into the queue at step 0**. Because BFS processes levels in non-decreasing distance, the first wave reaching any cell comes from its closest source.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 218" class="diagram-svg" role="img" aria-label="Multi-source BFS wavefront in Rotting Oranges progressing from minute 0 to minute 2">
  <defs>
    <marker id="ch18-ms-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
  </defs>
  <text x="108" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">Minute 0 (seed 2s)</text>
  <rect x="44" y="38" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="64" y="64" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">2</text>
  <rect x="88" y="38" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="108" y="64" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <rect x="132" y="38" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="152" y="64" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="44" y="82" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="64" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <rect x="88" y="82" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="108" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <rect x="132" y="82" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="152" y="108" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="44" y="126" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="64" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="88" y="126" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="108" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="132" y="126" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--text-primary)" stroke-width="1.5"/>
  <text x="152" y="152" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">1</text>
  <line x1="186" y1="102" x2="250" y2="102" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch18-ms-arr)"/>
  <text x="218" y="90" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">step 1</text>
  <text x="334" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">Minute 1</text>
  <rect x="270" y="38" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="290" y="64" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">2</text>
  <rect x="314" y="38" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="334" y="64" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">2</text>
  <rect x="358" y="38" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="378" y="64" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="270" y="82" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="290" y="108" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">2</text>
  <rect x="314" y="82" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="334" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <rect x="358" y="82" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="378" y="108" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="270" y="126" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="290" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="314" y="126" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="334" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="358" y="126" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--text-primary)" stroke-width="1.5"/>
  <text x="378" y="152" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">1</text>
  <line x1="412" y1="102" x2="476" y2="102" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch18-ms-arr)"/>
  <text x="444" y="90" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">step 2</text>
  <text x="560" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">Minute 2 (done)</text>
  <rect x="496" y="38" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="516" y="64" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">2</text>
  <rect x="540" y="38" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="560" y="64" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">2</text>
  <rect x="584" y="38" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="604" y="64" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="496" y="82" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="516" y="108" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">2</text>
  <rect x="540" y="82" width="40" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="560" y="108" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">2</text>
  <rect x="584" y="82" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="604" y="108" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="496" y="126" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="516" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="540" y="126" width="40" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="560" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <rect x="584" y="126" width="40" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--text-primary)" stroke-width="1.6"/>
  <text x="604" y="152" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">1</text>
  <text x="340" y="198" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Corner (2,2) stays isolated (1) → fresh &gt; 0 at end, return -1</text>
</svg>
<figcaption>Multi-source BFS pushes every initial source into the queue at step 0; each level expands outward by Manhattan distance 1.</figcaption>
</figure>

- **LC 417 (Pacific Atlantic Water Flow):** Start from the Pacific border (top + left) and Atlantic border (bottom + right) and traverse **uphill** (`height[nr][nc] >= height[r][c]`). Return the intersection of cells reachable from both borders.
- **LC 127 (Word Ladder):** Words are nodes with edges for 1-character mutations. Mutate each letter position across `'a'..'z'` ($26 \cdot L$ lookups per word) and erase visited words from the `unordered_set` immediately upon enqueue.

Step through the Multi-Source BFS wavefront (`Rotting Oranges`) minute by minute:

<div class="viz-widget" data-viz="graph-bfs"></div>

### 4. Directed Cycle Detection & Topological Sort (LC 207, 210: Course Schedule I & II)

For prerequisite `[a, b]` ("take `b` before `a`"), add the directed edge **`b` $\rightarrow$ `a`**. A valid linear order exists **if and only if** the directed graph is a **DAG** (acyclic).

- **Kahn's Algorithm (Indegree BFS):**
  1. Compute `indeg[v]` for every course.
  2. Enqueue all nodes with `indeg == 0`.
  3. Pop `u`, append to `order`, and decrement `indeg[v]` for each neighbor `v`; enqueue `v` when `indeg[v]` hits `0`.
  4. If `order.size() == n`, return `order`; otherwise some nodes sit inside a directed cycle.
- **3-Color DFS:** Mark nodes `0` (unvisited), `1` (visiting on active recursion stack), `2` (done). Re-entering state `1` proves a directed cycle; seeing state `2` is safe (diamond dependency).

Step through Kahn's indegree peel and queue updates:

<div class="viz-widget" data-viz="topo-sort"></div>

### 5. Union-Find / Disjoint Set Union (LC 684: Redundant Connection, LC 547)

**DSU** maintains disjoint components in **amortized $O(\alpha(n))$** per operation:
- `find(x)` applies **path compression** (`parent[x] = find(parent[x])`), flattening chains directly under the root.
- `unite(a, b)` attaches the smaller component under the larger (**union by size**). If `find(a) == find(b)` already, adding `(a, b)` forms a **cycle** (`return false`).

In **LC 684**, scanning undirected edges in input order identifies the first edge where `unite(u, v)` returns `false`.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 226" class="diagram-svg" role="img" aria-label="DSU path compression flattening a deep chain into a flat star">
  <defs>
    <marker id="ch18-dsu-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch18-dsu-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="155" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Before find(4)</text>
  <circle cx="155" cy="58" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="155" y="64" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">1</text>
  <text x="124" y="63" text-anchor="end" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">root</text>
  <line x1="155" y1="95" x2="155" y2="80" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch18-dsu-arr)"/>
  <circle cx="155" cy="116" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="155" y="122" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <line x1="155" y1="153" x2="155" y2="138" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch18-dsu-arr)"/>
  <circle cx="155" cy="174" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="155" y="180" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">3</text>
  <line x1="210" y1="174" x2="177" y2="174" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch18-dsu-arr)"/>
  <circle cx="232" cy="174" r="19" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="232" y="180" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">4</text>
  <line x1="292" y1="116" x2="378" y2="116" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch18-dsu-acc)"/>
  <text x="335" y="102" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">find(4)</text>
  <text x="335" y="140" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">compress</text>
  <text x="520" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">After compression</text>
  <circle cx="520" cy="64" r="20" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="520" y="70" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">1</text>
  <line x1="448" y1="138" x2="504" y2="82" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch18-dsu-acc)"/>
  <line x1="520" y1="136" x2="520" y2="88" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch18-dsu-acc)"/>
  <line x1="592" y1="138" x2="536" y2="82" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch18-dsu-acc)"/>
  <circle cx="436" cy="158" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="436" y="164" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <circle cx="520" cy="158" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="520" y="164" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">3</text>
  <circle cx="604" cy="158" r="19" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="604" y="164" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">4</text>
  <text x="520" y="210" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">All visited nodes point directly to root 1 → O(α(n))</text>
</svg>
<figcaption>Path compression rewires every visited node straight to its root during find(x), turning tall chains into flat trees.</figcaption>
</figure>

### 6. Weighted Shortest Paths: Dijkstra vs Bellman-Ford (LC 743, 787)

When edges carry non-negative weights, fewer hops can still cost more than longer detours:

- **Dijkstra (LC 743: Network Delay Time):** Runs a min-heap ordered by cumulative distance `d`. Because `std::priority_queue` has no `decrease-key`, push `{dist[v], v}` whenever an edge improves and discard stale entries with `if (d > dist[u]) continue;`. Negative edges violate Dijkstra's non-decreasing lock-in invariant.

<div class="viz-widget" data-viz="dijkstra"></div>

- **Bellman-Ford with $K$-Stop Snapshot (LC 787: Cheapest Flights Within K Stops):** At most `K` stops allows at most **`K + 1` edges**. Run `K + 1` relaxation rounds; in each round, snapshot `vector<int> tmp = dist;`, **read** from `dist`, and **write** to `tmp` so one pass cannot chain more than one edge.

<div class="viz-widget" data-viz="bellman-ford"></div>

- **Floyd-Warshall (All-Pairs Shortest Paths):** Three nested loops with intermediate node `k` on the outside compute shortest distances between every pair `(i, j)` in $O(V^3)$ time and $O(V^2)$ space, handling negative edges (detect negative cycles via `dist[i][i] < 0`).
- **Bipartite Check (2-Coloring):** BFS/DFS assigns alternating colors `0`/`1`; if any edge connects two same-color vertices, the graph contains an odd cycle and is not bipartite.

| Algorithm | Goal | Negative Weights? | Time | Space |
|---|---|---|---|---|
| **BFS** | Single-source (unweighted) | N/A | $O(V + E)$ | $O(V)$ |
| **Dijkstra** | Single-source (non-negative) | No | $O((V + E) \log V)$ | $O(V)$ |
| **Bellman-Ford** | Single-source (negative / $K$ stops) | Yes (detects cycles) | $O(V \cdot E)$ | $O(V)$ |
| **Floyd-Warshall** | All-pairs shortest path | Yes (detects cycles) | $O(V^3)$ | $O(V^2)$ |

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 198" class="diagram-svg" role="img" aria-label="LC 787 Cheapest Flights Within K=1 Stop graph showing 0 to 1 to 2 costs 200 versus direct 500">
  <defs>
    <marker id="ch18-bf-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch18-bf-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <line x1="158" y1="74" x2="516" y2="74" stroke="var(--text-secondary)" stroke-width="1.6" stroke-opacity="0.7" marker-end="url(#ch18-bf-arr)"/>
  <rect x="280" y="38" width="120" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="340" y="57" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">cost = 500</text>
  <line x1="154" y1="84" x2="314" y2="132" stroke="var(--accent-color)" stroke-width="2.2" marker-end="url(#ch18-bf-acc)"/>
  <text x="210" y="130" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">100</text>
  <line x1="366" y1="132" x2="526" y2="84" stroke="var(--accent-color)" stroke-width="2.2" marker-end="url(#ch18-bf-acc)"/>
  <text x="470" y="130" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">100</text>
  <circle cx="132" cy="76" r="22" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="132" y="82" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">0</text>
  <text x="132" y="40" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">src</text>
  <circle cx="340" cy="138" r="22" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="340" y="144" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">1</text>
  <circle cx="548" cy="76" r="22" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="548" y="82" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">2</text>
  <text x="548" y="40" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">dst</text>
  <text x="340" y="184" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Round 1: dist[2]=500 · Round 2 (1 stop): min(500, 100+100)=200</text>
</svg>
<figcaption>Bellman-Ford runs K + 1 snapshot rounds so each iteration extends paths by at most one edge.</figcaption>
</figure>

### 7. Minimum Spanning Tree: Prim's vs Kruskal's (LC 1584: Min Cost to Connect All Points)

A **Minimum Spanning Tree (MST)** connects all $V$ vertices with exactly $V - 1$ acyclic edges of minimum total weight:
- **Kruskal's ($O(E \log E)$):** Sort all edges ascending by weight and add `(u, v, w)` whenever `dsu.unite(u, v)` succeeds until `edgesUsed == n - 1`. Ideal for **sparse** edge lists.
- **Prim's ($O(E \log V)$ heap for sparse graphs; $O(V^2)$ array for dense graphs):** Grow one tree from vertex `0`, repeatedly adding the closest vertex not yet in the tree and updating `minDist[v]` to all unvisited neighbors. On complete $n$-point graphs like **LC 1584** ($\approx n^2/2$ edges), $O(V^2)$ array Prim's beats Kruskal's in both speed and $O(V)$ space.

Step through both **Kruskal's** (edge-sorted DSU) and **Prim's** (frontier growth) MST construction:

<div class="viz-widget" data-viz="kruskal-prim" data-mode="kruskal"></div>

---

## Templates (C++)

### Disjoint Set Union: Path Compression + Size (LC 684, LC 547)

```cpp
// find / unite: amortized O(alpha(n))
struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;       // already connected → cycle
        if (sz[a] < sz[b]) swap(a, b);  // attach smaller under larger
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};
```

### Kahn's Topological Sort (LC 207, LC 210)

```cpp
// Time: O(V + E) | Space: O(V + E)
vector<int> topoSort(int n, const vector<vector<int>>& adj, vector<int> indeg) {
    queue<int> q;
    for (int i = 0; i < n; ++i)
        if (indeg[i] == 0) q.push(i); // start with prerequisite-free nodes

    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v); // all prereqs of v satisfied
    }
    return (int)order.size() == n ? order : vector<int>{}; // empty if cycle
}
```

### Dijkstra: Min-Heap with Lazy Deletion (LC 743)

```cpp
// Time: O((V + E) log V) | Space: O(V + E)
vector<int> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int src) {
    const int INF = 1e9;
    vector<int> dist(n, INF);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue; // skip stale heap entry
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}
```

### Bellman-Ford K-Stops Snapshot (LC 787)

```cpp
// Time: O(K * E) | Space: O(V)
int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
    const int INF = 1e9;
    vector<int> dist(n, INF);
    dist[src] = 0;
    for (int round = 0; round <= k; ++round) { // k stops == k + 1 edges
        vector<int> tmp = dist;                // snapshot prevents >1 edge/round
        for (auto& e : flights) {
            int u = e[0], v = e[1], w = e[2];
            if (dist[u] != INF && dist[u] + w < tmp[v])
                tmp[v] = dist[u] + w;
        }
        dist.swap(tmp);
    }
    return dist[dst] == INF ? -1 : dist[dst];
}
```

### Kruskal's MST: Edge Sort + DSU

```cpp
// edges: {u, v, weight} | Time: O(E log E) | Space: O(V)
int kruskalMST(int n, vector<array<int, 3>>& edges) {
    sort(edges.begin(), edges.end(),
         [](const auto& a, const auto& b) { return a[2] < b[2]; });
    DSU dsu(n);
    int totalCost = 0, used = 0;
    for (auto& [u, v, w] : edges) {
        if (dsu.unite(u, v)) {
            totalCost += w;
            if (++used == n - 1) break;
        }
    }
    return used == n - 1 ? totalCost : -1;
}
```

### Prim's MST: Dense O(V^2) Array & Sparse Min-Heap (LC 1584)

```cpp
// 1. Dense O(V^2) Prim's (optimal for complete graphs like LC 1584) | Space: O(V)
int minCostConnectPoints(const vector<vector<int>>& pts) {
    int n = (int)pts.size();
    vector<int> minDist(n, INT_MAX);
    vector<bool> inMST(n, false);
    minDist[0] = 0;
    int totalCost = 0;

    for (int step = 0; step < n; ++step) {
        int u = -1;
        for (int i = 0; i < n; ++i)
            if (!inMST[i] && (u == -1 || minDist[i] < minDist[u]))
                u = i;

        inMST[u] = true;
        totalCost += minDist[u];

        for (int v = 0; v < n; ++v) {
            if (!inMST[v]) {
                int w = abs(pts[u][0] - pts[v][0]) + abs(pts[u][1] - pts[v][1]);
                minDist[v] = min(minDist[v], w);
            }
        }
    }
    return totalCost;
}

// 2. Sparse Heap Prim's | Time: O(E log V) | Space: O(V + E)
int primSparseMST(int n, const vector<vector<pair<int, int>>>& adj) {
    vector<bool> inMST(n, false);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    pq.push({0, 0}); // {edge_weight, vertex}
    int totalCost = 0, used = 0;

    while (!pq.empty() && used < n) {
        auto [w, u] = pq.top(); pq.pop();
        if (inMST[u]) continue; // skip stale edge to an already-added vertex
        inMST[u] = true;
        totalCost += w;
        ++used;
        for (auto [v, weight] : adj[u])
            if (!inMST[v]) pq.push({weight, v});
    }
    return used == n ? totalCost : -1;
}
```

### Floyd-Warshall (All-Pairs) & Bipartite 2-Color Check

```cpp
// dist initialized to INF, dist[i][i] = 0, edge (u, v, w) -> min(dist[u][v], w)
// Time: O(V^3) | Space: O(V^2)
void floydWarshall(vector<vector<long long>>& dist) {
    int n = dist.size();
    const long long INF = 1e15;
    for (int k = 0; k < n; ++k)
        for (int i = 0; i < n; ++i)
            if (dist[i][k] < INF)
                for (int j = 0; j < n; ++j)
                    if (dist[k][j] < INF)
                        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
}

// Returns true if graph is 2-colorable (no odd-length cycles)
// Time: O(V + E) | Space: O(V)
bool isBipartite(const vector<vector<int>>& adj) {
    int n = adj.size();
    vector<int> color(n, -1);
    for (int s = 0; s < n; ++s) {
        if (color[s] != -1) continue;
        queue<int> q;
        color[s] = 0;
        q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : adj[u]) {
                if (color[v] == -1) {
                    color[v] = color[u] ^ 1;
                    q.push(v);
                } else if (color[v] == color[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}
```

---

## Worked Walkthrough

Trace **LC 787** on `n = 3`, flights `(0,1,100), (1,2,100), (0,2,500)`, `src = 0, dst = 2, k = 1`:

| Round | Max Edges | Snapshot `dist` (read) | Updated `tmp` (write) | Key Relaxations |
|---|---|---|---|---|
| Init | 0 | `[0, INF, INF]` | nil | Start at `src = 0` |
| 0 | 1 (0 stops) | `[0, INF, INF]` | `[0, 100, 500]` | `0` $\rightarrow$ `1` = `100`; `0` $\rightarrow$ `2` = `500` (`1` $\rightarrow$ `2` skipped, `dist[1] == INF`) |
| 1 | 2 (1 stop) | `[0, 100, 500]` | `[0, 100, 200]` | `1` $\rightarrow$ `2` gives `min(500, 100 + 100) = 200` |

Answer: **`dist[2] = 200`**. Edge `1` $\rightarrow$ `2` stayed blocked in Round 0 strictly because we read `dist[1]` (`INF`) instead of `tmp[1]` (`100`).

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
|---|---|---|
| Marking BFS nodes `visited` when **popping** instead of **pushing** | Duplicate enqueues blow up memory and cause TLE | Mark `visited` immediately before `q.push(...)` |
| Cloning a graph before storing `cloned[node] = copy` | Cycles recurse infinitely into stack overflow | Populate `cloned` map **before** recursing on neighbors |
| Missing `if (d > dist[u]) continue;` in Dijkstra | Stale heap pairs trigger redundant relaxations and TLE | Keep stale check right after `pq.pop()` |
| Updating `dist` in place in LC 787 Bellman-Ford | Chains $> K$ stops inside a single pass | Copy `vector<int> tmp = dist;` each round |
| Reversing prerequisite edges in Course Schedule | `[a, b]` means "`b` before `a`" | Add edge `b` $\rightarrow$ `a` and increment `indeg[a]` |
| Flowing downhill from interior in Pacific Atlantic (LC 417) | Repeats work for every starting cell | Start from ocean borders and climb **uphill** (`>=`) |
| Ignoring `origColor == newColor` in Flood Fill (LC 733) | Infinite recursion bouncing between same-color neighbors | Return immediately if equal |
| Using `DSU(n)` on 1-indexed nodes in LC 684 | Vertex `n` accesses out of bounds | Allocate `DSU(n + 1)` |

---

## Key Takeaways

1. **Match the engine to the graph query:** components $\rightarrow$ DFS/BFS; unweighted shortest hops $\rightarrow$ BFS; directed order/cycle $\rightarrow$ Kahn's; undirected cycles $\rightarrow$ DSU; non-negative weights $\rightarrow$ Dijkstra; negative or $\le K$ stops $\rightarrow$ Bellman-Ford; total spanning cost $\rightarrow$ Prim's/Kruskal's.
2. **Invert direction when branching explodes:** seed all targets simultaneously (multi-source BFS) or climb uphill from borders (Pacific Atlantic).
3. **Preserve invariants strictly:** mark visited on enqueue, skip stale heap entries, snapshot `tmp = dist` for hop caps, and record graph clones *before* recursing.

---

## Problems in This Pattern

- [733. Flood Fill](../solutions/lc-0733.md)
- [200. Number of Islands](../solutions/lc-0200.md)
- [695. Max Area of Island](../solutions/lc-0695.md)
- [994. Rotting Oranges](../solutions/lc-0994.md)
- [133. Clone Graph](../solutions/lc-0133.md)
- [547. Number of Provinces](../solutions/lc-0547.md)
- [207. Course Schedule](../solutions/lc-0207.md)
- [210. Course Schedule II](../solutions/lc-0210.md)
- [684. Redundant Connection](../solutions/lc-0684.md)
- [417. Pacific Atlantic Water Flow](../solutions/lc-0417.md)
- [542. 01 Matrix](../solutions/lc-0542.md)
- [127. Word Ladder](../solutions/lc-0127.md)
- [743. Network Delay Time](../solutions/lc-0743.md)
- [787. Cheapest Flights Within K Stops](../solutions/lc-0787.md)
- [1584. Min Cost to Connect All Points](../solutions/lc-1584.md)
