# Chapter 18: Graphs

> **Pattern 18 · 15 Problems · 1 Easy · 13 Medium · 1 Hard**

**Graphs** generalize trees by allowing arbitrary directions, edge weights, disconnected components, and cycles. Nearly every graph problem maps to one of five core engines: **DFS/BFS + visited timing**, **multi-source wavefronts**, **topological sort**, **Union-Find (DSU)**, or **shortest paths / MST**.

## Core Intuition

Ask which structural property the problem needs: **reachability** (DFS/BFS), **minimum unweighted hops** (BFS), **dependency order / cycles** (Kahn's / DSU), or **minimum weighted cost** (Dijkstra / Bellman-Ford / MST).

### Graph Representation Trade-Offs

| Representation | Structure | Space | Edge Check | Best For |
| :--- | :--- | :--- | :---: | :--- |
| **Adjacency List** | `vector<vector<int>>` | $O(V + E)$ | $O(\deg u)$ | Sparse graphs (default choice) |
| **Adjacency Matrix** | `mat[V][V]` | $O(V^2)$ | **$O(1)$** | Dense graphs, Floyd-Warshall |
| **Edge List** | `vector<array<int,3>>` | $O(E)$ | $O(E)$ | Kruskal MST, Bellman-Ford |
| **Implicit Grid** | `grid[r][c]` + 4 dirs | $O(1)$ extra | $O(1)$ | Floods, islands, wavefronts |

**Four Graph Shapes to Spot Immediately:**

- **Undirected** — two-way friendships or roads; each edge stores both `u -> v` and `v -> u` (classic islands, components, DSU).

<div class="viz-widget" data-viz="graph-types" data-mode="undirected"></div>

- **Directed** — one-way prerequisites or flights; reachability is asymmetric (Kahn's topo sort, SCCs).

<div class="viz-widget" data-viz="graph-types" data-mode="directed"></div>

- **Weighted** — edges carry travel time, toll, or distance; fewest hops no longer equals cheapest path (Dijkstra, Bellman-Ford, MST).

<div class="viz-widget" data-viz="graph-types" data-mode="weighted"></div>

- **Cyclic** — loops let a naive walk spin forever; a `visited` set or recursion-stack state turns infinite loops into clean exits.

<div class="viz-widget" data-viz="graph-types" data-mode="cyclic"></div>

### Visited-Timing Trap (BFS & Graph Cloning)

- **BFS — mark `visited` on ENQUEUE, never on DEQUEUE:** marking on pop lets multiple neighbors enqueue duplicates of the same node, blowing up queue memory and triggering TLE.
- **Graph Clone — record `cloned[u] = copy` BEFORE recursing:** otherwise cyclic back-edges recurse infinitely into stack overflow.

## Concept Guides & Implementations

### 1. Multi-Source BFS Wavefronts & Reverse Flow

> **Level: Core**

When computing distance from every cell to its **nearest** target (or simultaneous spread from all initial sources), seed **every source into the queue at step 0**. Because BFS processes layers in non-decreasing distance, the first wave reaching any cell is guaranteed shortest — turning $O((mn)^2)$ into **$O(mn)$**.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 218" class="diagram-svg" role="img" aria-label="Multi-source BFS wavefront progressing from minute 0 to minute 2">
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
  <text x="340" y="198" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Corner (2,2) stays isolated → return -1</text>
</svg>
<figcaption>Each BFS level expands outward from all initial sources simultaneously by distance 1.</figcaption>
</figure>

<div class="viz-widget" data-viz="graph-bfs"></div>

- **Practice:** [733. Flood Fill](../solutions/lc-0733.md), [200. Number of Islands](../solutions/lc-0200.md), [695. Max Area of Island](../solutions/lc-0695.md), [994. Rotting Oranges](../solutions/lc-0994.md), [542. 01 Matrix](../solutions/lc-0542.md), [417. Pacific Atlantic](../solutions/lc-0417.md), [127. Word Ladder](../solutions/lc-0127.md), [133. Clone Graph](../solutions/lc-0133.md)

### 2. Topological Sort & Directed Cycle Detection (Kahn's Algorithm)

> **Level: Core**

A directed graph has a valid prerequisite ordering **if and only if it is a DAG** (acyclic). Kahn's BFS peels off zero-indegree vertices; if `order.size() < n` at termination, the remaining vertices contain a directed cycle.

<div class="viz-widget" data-viz="topo-sort"></div>

| Step | Queue | Popped `u` | Updated `indeg` | `order` |
| :---: | :--- | :---: | :--- | :--- |
| Init | `[0]` | — | `0:0, 1:1, 2:1` | `[]` |
| 1 | `[1, 2]` | `0` | `1:0, 2:0` | `[0]` |
| 2 | `[2]` | `1` | — | `[0, 1]` |
| 3 | `[]` | `2` | — | **`[0, 1, 2]`** |

```cpp
// Time: O(V + E) | Space: O(V + E)
vector<int> topoSort(int n, const vector<vector<int>>& adj, vector<int> indeg) {
    queue<int> q;
    for (int i = 0; i < n; ++i)
        if (indeg[i] == 0) q.push(i);             // prerequisite-free nodes
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop();
        order.push_back(u);
        for (int v : adj[u])
            if (--indeg[v] == 0) q.push(v);
    }
    return (int)order.size() == n ? order : vector<int>{}; // empty if cycle
}
```

- **Code walkthrough:** Edge direction matters — for "`b` must precede `a`", add directed edge **`b -> a`** and increment `indeg[a]`. Returning `{}` when `order.size() != n` flags cycles cleanly.
- **Practice:** [207. Course Schedule](../solutions/lc-0207.md), [210. Course Schedule II](../solutions/lc-0210.md)

### 3. Disjoint Set Union (Union-Find)

> **Level: Core**

**DSU** tracks dynamic undirected components using two optimizations together: **path compression** (`parent[x] = find(parent[x])`) and **union by size** (attach smaller tree under larger). Together they guarantee amortized **$O(\alpha(n))$** per operation — where the inverse Ackermann function $\alpha(n) \le 4$ for every input size up to the number of atoms in the universe.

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
<figcaption>Path compression flattens every lookup chain straight to the component root.</figcaption>
</figure>

| Edge Added | `find(u), find(v)` | Action | Result |
| :---: | :---: | :--- | :--- |
| `(1, 2)` | `1, 2` | Attach `2` under `1` (`sz[1]=2`) | `true` |
| `(2, 3)` | `1, 3` | Attach `3` under `1` (`sz[1]=3`) | `true` |
| `(1, 3)` | `1, 1` | Same root → **cycle detected** | **`false`** |

```cpp
// find / unite: amortized O(alpha(n)) | Space: O(n)
struct DSU {
    vector<int> parent, sz;
    DSU(int n) : parent(n), sz(n, 1) { iota(parent.begin(), parent.end(), 0); }
    int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
    bool unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return false;                 // already connected -> cycle
        if (sz[a] < sz[b]) swap(a, b);            // union by size
        parent[b] = a;
        sz[a] += sz[b];
        return true;
    }
};
```

- **Code walkthrough:** Allocate `DSU(n + 1)` whenever vertices are **1-indexed**. Returning `false` on `a == b` flags redundant cycle edges instantly.
- **Practice:** [684. Redundant Connection](../solutions/lc-0684.md), [547. Number of Provinces](../solutions/lc-0547.md)

### 4. Shortest-Path Decision Tree

> **Level: Core / Intermediate**

| Weights / Goal | Algorithm | Neg? | Time |
| :--- | :--- | :---: | :--- |
| Unweighted (`w = 1`) | **BFS** | N/A | $O(V+E)$ |
| Binary (`w ∈ {0,1}`) | **0-1 BFS (`deque`)** | No | $O(V+E)$ |
| Acyclic (**DAG**) | **Topo + Relax** | Yes | $O(V+E)$ |
| Non-negative (`w ≥ 0`) | **Dijkstra** | No | $O((V+E)\log V)$ |
| Neg / `≤ K` stops | **Bellman-Ford** | Yes | $O(V E)$ |
| All-pairs (`V ≤ 500`) | **Floyd-Warshall** | Yes | $O(V^3)$ |

### 5. Dijkstra's Algorithm (Non-Negative Weights)

> **Level: Core**

Pop the unvisited vertex with the smallest tentative distance `d` from a min-heap. Because `std::priority_queue` lacks `decrease-key`, push improved pairs freely and discard stale entries with `if (d > dist[u]) continue;`.

<div class="viz-widget" data-viz="dijkstra"></div>

| Step | Popped `(d, u)` | Action | `dist` (`0,1,2,3`) |
| :---: | :---: | :--- | :--- |
| 1 | `(0, 0)` | Relax `0→1 (4)`, `0→2 (1)` | `[0, 4, 1, INF]` |
| 2 | `(1, 2)` | Relax `2→1 (2)`, `2→3 (5)` | `[0, 3, 1, 6]` |
| 3 | `(3, 1)` | Push `(4, 3)` via `1→3 (1)` | `[0, 3, 1, 4]` |
| 4 | `(4, 1)` | `4 > dist[1]=3` → stale skip | `[0, 3, 1, 4]` |

```cpp
// Time: O((V + E) log V) | Space: O(V + E)
vector<int> dijkstra(int n, const vector<vector<pair<int,int>>>& adj, int src) {
    const int INF = 1e9;
    vector<int> dist(n, INF);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;                // skip stale heap entry
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    return dist;
}
```

- **Code walkthrough:** Negative edges break Dijkstra's greedy lock-in because a later negative detour can reduce an already-popped vertex.
- **Practice:** [743. Network Delay Time](../solutions/lc-0743.md)

### 6. Bellman-Ford with Hop-Count Snapshot

> **Level: Intermediate**

Running `k + 1` rounds reading from snapshot `dist` and writing to `tmp` guarantees each round extends paths by **at most one edge** — preventing multi-hop chaining inside a single pass.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 198" class="diagram-svg" role="img" aria-label="Hop-bounded shortest path graph showing 0 to 1 to 2 costs 200 versus direct 500">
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
  <text x="340" y="184" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Round 0: dist[2]=500 · Round 1 (1 stop): 200</text>
</svg>
<figcaption>Reading dist and writing tmp caps path growth to 1 edge per round.</figcaption>
</figure>

<div class="viz-widget" data-viz="bellman-ford"></div>

| Round | Max Edges | `dist` (read) | `tmp` (write) |
| :---: | :---: | :--- | :--- |
| 0 | `1` | `[0, INF, INF]` | `[0, 100, 500]` |
| 1 | `2` | `[0, 100, 500]` | **`[0, 100, 200]`** |

```cpp
// Time: O(K * E) | Space: O(V)
int bellmanFordKStops(int n, const vector<vector<int>>& flights, int src, int dst, int k) {
    const int INF = 1e9;
    vector<int> dist(n, INF);
    dist[src] = 0;
    for (int round = 0; round <= k; ++round) {
        vector<int> tmp = dist;                   // snapshot blocks >1 edge/round
        for (const auto& e : flights) {
            if (dist[e[0]] != INF && dist[e[0]] + e[2] < tmp[e[1]])
                tmp[e[1]] = dist[e[0]] + e[2];
        }
        dist.swap(tmp);
    }
    return dist[dst] == INF ? -1 : dist[dst];
}
```

- **Code walkthrough:** Guard `dist[u] != INF` before adding edge weight `w` so unreachable nodes never corrupt distances via negative weights.
- **Practice:** [787. Cheapest Flights Within K Stops](../solutions/lc-0787.md)

### 7. 0-1 BFS (`deque`), Floyd-Warshall & Bipartite Check

> **Level: Intermediate**

When all edge weights are **`0` or `1`**, push relaxed `0`-cost neighbors to the **front** of a `deque` and `1`-cost neighbors to the **back** for exact **$O(V + E)$** shortest paths.

| Edge `(u → v, w)` | Relax? | Deque Op | Invariant |
| :---: | :---: | :--- | :--- |
| `(u → v, 0)` | `dist[u] < dist[v]` | `push_front(v)` | Same wave (front stays min) |
| `(u → v, 1)` | `dist[u] + 1 < dist[v]` | `push_back(v)` | Next wave (back is `+1`) |

```cpp
// 0-1 BFS: weights strictly 0 or 1 | Time: O(V + E) | Space: O(V)
vector<int> zeroOneBFS(int n, const vector<vector<pair<int, int>>>& adj, int src) {
    const int INF = 1e9;
    vector<int> dist(n, INF); deque<int> dq;
    dist[src] = 0; dq.push_front(src);
    while (!dq.empty()) {
        int u = dq.front(); dq.pop_front();
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.push_front(v); else dq.push_back(v);
            }
        }
    }
    return dist;
}
```

- **Code walkthrough:** Pushing `0`-cost edges to front preserves non-decreasing distance order across `dq`, removing Dijkstra's $\log V$ heap overhead.

| Phase `k` | Path Allowed | Sample Update `dist[0][2]` |
| :---: | :--- | :--- |
| Init | Direct edges only | `min(INF, w(0,2))` |
| `k = 1` | Via `{0, 1}` | `min(dist[0][2], dist[0][1] + dist[1][2])` |
| After `n-1` | Any intermediate | Negative cycle iff any `dist[i][i] < 0` |

```cpp
// Floyd-Warshall all-pairs: Time: O(V^3) | Space: O(V^2)
void floydWarshall(vector<vector<long long>>& dist) {
    int n = dist.size(); const long long INF = 1e15;
    for (int k = 0; k < n; ++k)
        for (int i = 0; i < n; ++i)
            if (dist[i][k] < INF)
                for (int j = 0; j < n; ++j)
                    if (dist[k][j] < INF)
                        dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]);
}
```

- **Code walkthrough:** Intermediate node `k` **must** be the outermost loop; after completion, any `dist[i][i] < 0` detects a negative cycle.

| Popped `u` (`color`) | Neighbor `v` | Action | Result |
| :---: | :---: | :--- | :--- |
| `0` (`0`) | `1` (`-1`) | Set `color[1] = 1`, enqueue | OK |
| `1` (`1`) | `2` (`-1`) | Set `color[2] = 0`, enqueue | OK |
| `2` (`0`) | `0` (`0`) | `color[v] == color[u]` | **`false` (odd cycle)** |

```cpp
// Bipartite 2-color check (no odd cycles): Time: O(V + E) | Space: O(V)
bool isBipartite(const vector<vector<int>>& adj) {
    int n = adj.size(); vector<int> color(n, -1);
    for (int s = 0; s < n; ++s) {
        if (color[s] != -1) continue;
        queue<int> q; color[s] = 0; q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int v : adj[u]) {
                if (color[v] == -1) { color[v] = color[u] ^ 1; q.push(v); }
                else if (color[v] == color[u]) return false;
            }
        }
    }
    return true;
}
```

- **Code walkthrough:** Looping `s = 0..n-1` ensures disconnected components with odd-length cycles are always caught.

### 8. Minimum Spanning Tree: Kruskal vs. Prim

> **Level: Intermediate**

| Algorithm | Strategy | Time | Space | Best For |
| :--- | :--- | :--- | :--- | :--- |
| **Kruskal** | Sort edges + DSU `unite` | $O(E \log E)$ | $O(V)$ | Sparse edge lists |
| **Prim (Array)** | Greedy nearest vertex scan | $O(V^2)$ | $O(V)$ | Dense / complete graphs |
| **Prim (Heap)** | Min-heap frontier | $O(E \log V)$ | $O(V + E)$ | Sparse adjacency lists |

**Kruskal's MST — global bargain hunter:** sort every edge cheapest-first and stitch disconnected islands with DSU, skipping any edge that would close a cycle.

<div class="viz-widget" data-viz="kruskal-prim" data-mode="kruskal"></div>

```cpp
// Kruskal MST: edges = {u, v, w} | Time: O(E log E) | Space: O(V)
int kruskalMST(int n, vector<array<int, 3>>& edges) {
    sort(edges.begin(), edges.end(),
         [](const auto& a, const auto& b) { return a[2] < b[2]; });
    DSU dsu(n); int total = 0, used = 0;
    for (auto& [u, v, w] : edges)
        if (dsu.unite(u, v) && (total += w, ++used == n - 1)) break;
    return used == n - 1 ? total : -1;
}
```

- **Code walkthrough:** Stopping at `used == n - 1` finishes immediately once all `n` vertices span one tree; returning `-1` handles disconnected graphs.

**Prim's MST — growing one frontier:** start at node `0` and repeatedly pull in the single closest unvisited neighbor to expand the tree like an ink blot.

<div class="viz-widget" data-viz="kruskal-prim" data-mode="prim"></div>

| Step | Picked `u` | `minDist[u]` Added | Remaining `minDist` Update |
| :---: | :---: | :---: | :--- |
| 0 | `0` | `0` | Distances from point `0` |
| 1 | Nearest unvisited | `minDist[u]` | `min(minDist[v], dist(u, v))` |
| `n - 1` | Last vertex | `minDist[u]` | All `inMST[i] == true` → return `total` |

```cpp
// Dense O(V^2) Prim MST (complete graphs): Space: O(V)
int primDenseMST(const vector<vector<int>>& pts) {
    int n = (int)pts.size(), total = 0;
    vector<int> minDist(n, INT_MAX); vector<bool> inMST(n, false);
    minDist[0] = 0;
    for (int step = 0; step < n; ++step) {
        int u = -1;
        for (int i = 0; i < n; ++i)
            if (!inMST[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
        inMST[u] = true; total += minDist[u];
        for (int v = 0; v < n; ++v)
            if (!inMST[v])
                minDist[v] = min(minDist[v], abs(pts[u][0]-pts[v][0]) + abs(pts[u][1]-pts[v][1]));
    }
    return total;
}
```

- **Code walkthrough:** Ideal for all-pairs point graphs (~$n^2/2$ edges) because it never materializes the edge list.
- **Practice:** [1584. Min Cost to Connect All Points](../solutions/lc-1584.md)

### 9. SCCs, Bridges & Articulation Points (`Advanced`)

> **Level: Advanced**

Three **$O(V + E)$** DFS-timestamp algorithms analyze deep graph connectivity:

- **Kosaraju's SCC (Directed, 2-Pass):** Push nodes by DFS finish time on $G$, then run DFS on reversed graph $G^T$ in stack order — each tree yields one Strongly Connected Component.
- **Tarjan's SCC (Directed, 1-Pass):** Track `disc[u]` and `low[u]` on active stack; emit an SCC whenever `low[u] == disc[u]`.
- **Tarjan's Bridges (Undirected):** Edge `(u, v)` is a critical bridge iff **`low[v] > disc[u]`**.

| Edge `(u → v)` | Condition | Meaning | Action |
| :---: | :--- | :--- | :--- |
| Tree edge | `!disc[v]` | First visit to `v` | Recurse, `low[u] = min(low[u], low[v])` |
| Bridge test | `low[v] > disc[u]` | No back-edge reaches `≤ u` | Record `{u, v}` |
| Back-edge | `disc[v] > 0`, `v != parent` | Cycle shortcut | `low[u] = min(low[u], disc[v])` |

```cpp
// Tarjan's Bridges (Advanced): Time: O(V + E) | Space: O(V + E)
void bridgeDFS(int u, int parent, int& timer, const vector<vector<int>>& adj,
               vector<int>& disc, vector<int>& low, vector<pair<int, int>>& bridges) {
    disc[u] = low[u] = ++timer;
    for (int v : adj[u]) {
        if (v == parent) continue;
        if (!disc[v]) {
            bridgeDFS(v, u, timer, adj, disc, low, bridges);
            low[u] = min(low[u], low[v]);
            if (low[v] > disc[u]) bridges.push_back({u, v});
        } else {
            low[u] = min(low[u], disc[v]);        // back-edge
        }
    }
}
```

- **Code walkthrough:** Ignoring `v == parent` prevents treating the tree edge back to the caller as a cycle. Changing `>` to `>=` (plus checking root has $\ge 2$ DFS children) finds **articulation points**.
- **Practice:** LC 1192 (*Critical Connections in a Network*)

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Marking BFS `visited` on pop instead of push | Duplicate enqueues cause TLE | Mark immediately before `q.push` |
| Missing `if (d > dist[u]) continue;` in Dijkstra | Stale heap pairs cause redundant work | Skip stale entries right after `pq.pop()` |
| Updating `dist` in place for `K`-stop Bellman-Ford | Chains `> K` stops in one round | Snapshot `tmp = dist` every round |
| Reversing prerequisite edges in Kahn's | Outputs reversed invalid order | `[a, b]` ("`b` before `a`") → edge `b -> a` |
| `DSU(n)` on 1-indexed vertices | Out-of-bounds access on vertex `n` | Allocate `DSU(n + 1)` |

## Key Takeaways

1. **Match the engine to edge structure:** unweighted → BFS; `0/1` → `0-1 BFS`; DAG → Topo; non-negative → Dijkstra; negative / `K`-stop → Bellman-Ford; all-pairs → Floyd-Warshall.
2. **Preserve invariants strictly:** mark visited on enqueue, skip stale heap pops, snapshot `tmp = dist` for hop caps, and clone before recursing.
3. **Choose MST by density:** Kruskal for sparse edge lists, $O(V^2)$ array Prim for complete graphs.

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
