# Chapter 14: Trees

> **Pattern 14 · 15 Problems · 7 Easy · 8 Medium**

A binary tree is a recursive pointer structure where each node links to at most two disjoint subtrees (`left` and `right`). Because there are no cycles, every path from the root is unique and no `visited` set is needed.

## Core Intuition

Every tree traversal falls into one of two paradigms:
- **Depth-First Search (DFS):** Dive down one branch via recursion (or an explicit stack) before backing up. Ideal for structural checks, bottom-up heights/diameters, BST validation, and LCA.
- **Breadth-First Search (BFS):** Process nodes level by level using a queue, snapshotting `int sz = q.size()` at the start of each depth.

---

## When to Use This Pattern

| Problem Cue | Technique | Key Trick / Complexity |
| :--- | :--- | :--- |
| Depth, Same Tree, Symmetric, Invert | Structural DFS | Base case on `nullptr`, recurse on `(left, right)` ($O(n)$) |
| Diameter, Balanced Tree, General LCA | **Bottom-up post-order DFS** | Child returns height/match; parent combines |
| Level-order, Zigzag, Right View | **BFS with `sz = q.size()`** | One depth per outer loop ($O(n)$ time, $O(w)$ space) |
| Ordered BST property (`left < root < right`) | **BST DFS / Inorder** | Validate with `(lo, hi)` bounds; inorder gives sorted order |
| Reconstruct tree from two traversals | **Preorder + Inorder split** | Hash map for `inorder` index; build **left before right** |
| LCA of $p, q$ in a BST | Iterative BST walk | First node where $p$ and $q$ split ($O(h)$ time, $O(1)$ space) |

---

## Deep Concepts

### 1. Binary Tree Anatomy & DFS Traversal Orders

- **Depth** (top-down): edges from `root` down to a node (`depth(root) = 0`).
- **Height** (bottom-up): max nodes (`LC 104`) or edges (`LC 543`) from a node down to a leaf.
- **Balanced:** $|height(left) - height(right)| \le 1$ at every node.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 245" class="diagram-svg" role="img" aria-label="Binary tree anatomy showing root, internal nodes, leaves, and Preorder, Inorder, Postorder outputs">
  <line x1="250" y1="62" x2="152" y2="122" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="250" y1="62" x2="348" y2="122" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="152" y1="122" x2="96" y2="184" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="152" y1="122" x2="208" y2="184" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="348" y1="122" x2="292" y2="184" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="348" y1="122" x2="404" y2="184" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="end" fill="var(--text-tertiary)">
    <text x="52" y="68">d=0</text>
    <text x="52" y="128">d=1</text>
    <text x="52" y="190">d=2</text>
  </g>
  <circle cx="250" cy="62" r="21" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="250" y="68" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">4</text>
  <circle cx="152" cy="122" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="152" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">2</text>
  <circle cx="348" cy="122" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="348" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">6</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle" fill="var(--text-primary)">
    <circle cx="96" cy="184" r="19" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="96" y="190">1</text>
    <circle cx="208" cy="184" r="19" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="208" y="190">3</text>
    <circle cx="292" cy="184" r="19" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="292" y="190">5</text>
    <circle cx="404" cy="184" r="19" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="404" y="190">7</text>
  </g>
  <text x="250" y="28" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">root</text>
  <text x="250" y="228" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">leaves (height of root = 2 edges / 3 nodes)</text>
  <rect x="466" y="24" width="296" height="186" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="484" y="54" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Preorder (N → L → R)</text>
  <text x="484" y="76" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">4 2 1 3 6 5 7</text>
  <text x="484" y="112" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Inorder (L → N → R)</text>
  <text x="484" y="134" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">1 2 3 4 5 6 7 (sorted)</text>
  <text x="484" y="170" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Postorder (L → R → N)</text>
  <text x="484" y="192" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1 3 2 5 7 6 4</text>
</svg>
<figcaption>Preorder visits root first (copy/serialize), Inorder yields sorted order on BSTs, and Postorder finishes children first (height, balance, diameter).</figcaption>
</figure>

Toggle between **DFS** and **BFS** traversal order step by step:

<div class="viz-widget" data-viz="tree-traversals"></div>

### 2. Binary Tree Classifications

Four structural labels show up constantly in interviews and complexity proofs:

| Type | Exact Rule | Height (for $n$ nodes) | Where You Meet It |
| :--- | :--- | :--- | :--- |
| **Full (Strict)** | Every node has either `0` or `2` children | $O(\log n)$ to $O(n)$ | Expression trees, decision trees |
| **Complete** | All levels full except possibly the last, which fills **left to right** | $\lfloor \log_2 n \rfloor$ | Binary heaps (`Chapter 15`), array-backed trees |
| **Perfect** | All internal nodes have `2` children and all leaves sit at the **same depth** | $\log_2(n + 1) - 1$ | Exact node count $n = 2^{h+1} - 1$ |
| **Balanced / Skewed** | Balanced: `|h(L) - h(R)| <= 1` everywhere. Skewed: every node has at most 1 child | Balanced: $O(\log n)$; Skewed: $O(n)$ | AVL/Red-Black trees vs worst-case BST |

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 206" class="diagram-svg" role="img" aria-label="Binary tree classifications: Full, Complete, Perfect, and Skewed">
  <rect x="14" y="14" width="176" height="178" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="102" y="40" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Full</text>
  <line x1="102" y1="68" x2="66" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="102" y1="68" x2="138" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="66" y1="112" x2="44" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="66" y1="112" x2="88" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <circle cx="102" cy="68" r="12" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="66" cy="112" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="138" cy="112" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="44" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="88" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="102" y="182" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">0 or 2 children</text>
  <rect x="206" y="14" width="176" height="178" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="294" y="40" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Complete</text>
  <line x1="294" y1="68" x2="258" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="294" y1="68" x2="330" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="258" y1="112" x2="236" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="258" y1="112" x2="280" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="330" y1="112" x2="314" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <circle cx="294" cy="68" r="12" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="258" cy="112" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="330" cy="112" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="236" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="280" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="314" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="294" y="182" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">filled left→right</text>
  <rect x="398" y="14" width="176" height="178" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="486" y="40" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Perfect</text>
  <line x1="486" y1="68" x2="450" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="486" y1="68" x2="522" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="450" y1="112" x2="428" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="450" y1="112" x2="472" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="522" y1="112" x2="500" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="522" y1="112" x2="544" y2="154" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <circle cx="486" cy="68" r="12" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="450" cy="112" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="522" cy="112" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="428" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="472" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="500" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="544" cy="154" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="486" y="182" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">all levels full</text>
  <rect x="590" y="14" width="176" height="178" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="678" y="40" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Skewed</text>
  <line x1="650" y1="68" x2="678" y2="110" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="678" y1="110" x2="706" y2="152" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <circle cx="650" cy="68" r="12" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="678" cy="110" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="706" cy="152" r="12" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="678" y="182" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">height = O(n)</text>
</svg>
<figcaption>Every Perfect tree is both Full and Complete; Complete trees pack tightly into flat arrays (heaps); Skewed trees degrade BST operations to O(n).</figcaption>
</figure>

### 3. Top-Down vs. Bottom-Up Recursion

- **Structural DFS:** Invert (`LC 226`), Same Tree (`LC 100`), Symmetric (`LC 101`).
- **Bottom-Up Post-Order:** Diameter (`LC 543`) updates `ans = max(ans, L + R)` while returning `1 + max(L, R)`; Balanced (`LC 110`) bubbles up `-1` on any imbalance for $O(n)$ runtime.

### 4. Level-Order BFS Snapshotting (`LC 102, 103, 199`)

Freeze `int sz = q.size();` before the inner `for` loop so each outer iteration processes exactly one depth level.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 232" class="diagram-svg" role="img" aria-label="BFS level-order bands showing sz snapshot, zigzag alternation, and right-side view nodes">
  <defs>
    <marker id="ch14-bfs-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <rect x="20" y="20" width="490" height="52" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <rect x="20" y="88" width="490" height="52" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <rect x="20" y="156" width="490" height="52" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <line x1="264" y1="46" x2="184" y2="114" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="264" y1="46" x2="344" y2="114" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="184" y1="114" x2="136" y2="182" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="344" y1="114" x2="296" y2="182" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="344" y1="114" x2="392" y2="182" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">
    <text x="34" y="52">sz=1 →</text>
    <text x="34" y="120">sz=2 ←</text>
    <text x="34" y="188">sz=3 →</text>
  </g>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <circle cx="264" cy="46" r="18" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="264" y="52" font-weight="600" fill="var(--text-primary)">3</text>
    <circle cx="184" cy="114" r="18" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="184" y="120" fill="var(--text-primary)">9</text>
    <circle cx="344" cy="114" r="18" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="344" y="120" font-weight="600" fill="var(--text-primary)">20</text>
    <circle cx="136" cy="182" r="18" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="136" y="188" fill="var(--text-primary)">4</text>
    <circle cx="296" cy="182" r="18" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="296" y="188" fill="var(--text-primary)">15</text>
    <circle cx="392" cy="182" r="18" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="392" y="188" font-weight="600" fill="var(--text-primary)">7</text>
  </g>
  <line x1="494" y1="46" x2="290" y2="46" stroke="var(--accent-color)" stroke-width="1.3" marker-end="url(#ch14-bfs-arr)"/>
  <line x1="494" y1="114" x2="370" y2="114" stroke="var(--accent-color)" stroke-width="1.3" marker-end="url(#ch14-bfs-arr)"/>
  <line x1="494" y1="182" x2="418" y2="182" stroke="var(--accent-color)" stroke-width="1.3" marker-end="url(#ch14-bfs-arr)"/>
  <text x="532" y="42" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Level Order:</text>
  <text x="532" y="64" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[3], [9,20], [4,15,7]</text>
  <text x="532" y="108" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Zigzag (LC 103):</text>
  <text x="532" y="130" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[3], [20,9], [4,15,7]</text>
  <text x="532" y="174" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Right View (LC 199):</text>
  <text x="532" y="196" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[3, 20, 7] (i == sz-1)</text>
</svg>
<figcaption>Snapshotting sz = q.size() isolates every depth for Level Order, Zigzag, and Right Side View.</figcaption>
</figure>

### 5. Binary Search Tree (BST) Invariants, Operations & LCA (`LC 98, 230, 235, 236`)

Pass strict open bounds `(lo, hi)` initialized to `(LLONG_MIN, LLONG_MAX)` when validating a BST; checking immediate children misses invalid grandchildren deep in a subtree.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 228" class="diagram-svg" role="img" aria-label="Invalid BST showing node 3 in right subtree of 5 violating ancestor lower bound (5, +infinity)">
  <line x1="252" y1="54" x2="152" y2="116" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="252" y1="54" x2="352" y2="116" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="352" y1="116" x2="292" y2="180" stroke="var(--accent-color)" stroke-width="1.8"/>
  <line x1="352" y1="116" x2="412" y2="180" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="252" y="24" fill="var(--text-tertiary)">(-∞, +∞)</text>
    <circle cx="252" cy="54" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
    <text x="252" y="60" fill="var(--text-primary)">5</text>
    <text x="86" y="122" fill="var(--text-tertiary)">(-∞, 5)</text>
    <circle cx="152" cy="116" r="20" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="152" y="122" fill="var(--text-secondary)">4</text>
    <circle cx="352" cy="116" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
    <text x="352" y="122" fill="var(--text-primary)">6</text>
    <text x="418" y="122" fill="var(--text-tertiary)">(5, +∞)</text>
    <circle cx="292" cy="180" r="21" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
    <text x="292" y="186" font-weight="600" fill="var(--text-primary)">3</text>
    <text x="184" y="186" font-weight="600" fill="var(--accent-color)">must ∈ (5, 6)</text>
    <circle cx="412" cy="180" r="20" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="412" y="186" fill="var(--text-secondary)">7</text>
  </g>
  <rect x="490" y="54" width="272" height="122" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="626" y="82" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Why local check fails:</text>
  <text x="626" y="108" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">3 &lt; 6 looks valid locally,</text>
  <text x="626" y="132" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">but 3 ≤ 5 violates root</text>
  <text x="626" y="158" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Pass (LLONG_MIN, LLONG_MAX)</text>
</svg>
<figcaption>Every node inherits a strict open interval (lo, hi) from all ancestors: left tightens hi, right tightens lo.</figcaption>
</figure>

#### Core BST Operations (`Search`, `Insert`, `Delete`)

All three run in **$O(h)$** time: $O(\log n)$ on a balanced tree, $O(n)$ on a skewed chain.

- **Search:** At each node, go left if `key < root->val`, right if `key > root->val`, else found.
- **Insert:** Follow the exact same comparison until reaching `nullptr`, then attach a new leaf node and return it to the parent link.
- **Delete:** Locate the target node, then handle three structural cases:
  1. **Leaf (0 children):** Delete it and return `nullptr`.
  2. **One child:** Delete it and splice its single child directly into the parent link.
  3. **Two children:** Find the **inorder successor** (leftmost node in `root->right`), copy its value into `root->val`, and recursively delete that successor from `root->right` (which is guaranteed to have at most one child).

### 6. Reconstructing from Preorder + Inorder (`LC 105`)

Preorder gives roots in order; a hash map of inorder indices splits `[lo, hi]` around `mid` in $O(1)$. Always build `root->left` before `root->right` to consume `preIdx` in preorder sequence.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 218" class="diagram-svg" role="img" aria-label="Preorder [3,9,20,15,7] and Inorder [9,3,15,20,7] splitting around root 3">
  <defs>
    <marker id="ch14-rec-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="16" y="58" font-weight="600" fill="var(--text-secondary)">preorder:</text>
    <text x="150" y="22" text-anchor="middle" fill="var(--accent-color)">preIdx=0</text>
    <rect x="120" y="34" width="60" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="150" y="58" text-anchor="middle" font-weight="600" fill="var(--text-primary)">3</text>
    <rect x="188" y="34" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="218" y="58" text-anchor="middle" fill="var(--text-primary)">9</text>
    <rect x="256" y="34" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="286" y="58" text-anchor="middle" fill="var(--text-primary)">20</text>
    <rect x="324" y="34" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="354" y="58" text-anchor="middle" fill="var(--text-primary)">15</text>
    <rect x="392" y="34" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="422" y="58" text-anchor="middle" fill="var(--text-primary)">7</text>
    <path d="M 150 72 C 150 96, 218 90, 218 112" fill="none" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch14-rec-arr)"/>
    <text x="16" y="138" font-weight="600" fill="var(--text-secondary)">inorder:</text>
    <rect x="120" y="114" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="150" y="138" text-anchor="middle" fill="var(--text-primary)">9</text>
    <rect x="188" y="114" width="60" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="218" y="138" text-anchor="middle" font-weight="600" fill="var(--text-primary)">3</text>
    <rect x="256" y="114" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="286" y="138" text-anchor="middle" fill="var(--text-primary)">15</text>
    <rect x="324" y="114" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="354" y="138" text-anchor="middle" fill="var(--text-primary)">20</text>
    <rect x="392" y="114" width="60" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="422" y="138" text-anchor="middle" fill="var(--text-primary)">7</text>
    <text x="150" y="176" text-anchor="middle" fill="var(--text-secondary)">L[0,0]</text>
    <text x="218" y="176" text-anchor="middle" fill="var(--accent-color)">m=1</text>
    <text x="354" y="176" text-anchor="middle" fill="var(--text-secondary)">right [2,4]</text>
  </g>
  <line x1="636" y1="54" x2="574" y2="108" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="636" y1="54" x2="698" y2="108" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="698" y1="108" x2="656" y2="164" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="698" y1="108" x2="740" y2="164" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <circle cx="636" cy="54" r="19" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="636" y="60" font-weight="600" fill="var(--text-primary)">3</text>
    <circle cx="574" cy="108" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="574" y="114" fill="var(--text-primary)">9</text>
    <circle cx="698" cy="108" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="698" y="114" fill="var(--text-primary)">20</text>
    <circle cx="656" cy="164" r="19" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="656" y="170" fill="var(--text-primary)">15</text>
    <circle cx="740" cy="164" r="19" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="740" y="170" fill="var(--text-primary)">7</text>
  </g>
  <text x="300" y="206" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Build LEFT before RIGHT (preorder visits root → left → right).</text>
</svg>
<figcaption>Preorder supplies roots in order; a hash map of inorder indices splits each slice in O(1) for O(n) total construction.</figcaption>
</figure>

---

## Templates (C++)

### Post-Order DFS (`Diameter` & `Balanced`)

```cpp
// Diameter: Time: O(n) | Space: O(h)
int heightForDiameter(TreeNode* root, int& diameter) {
    if (!root) return 0;
    int L = heightForDiameter(root->left, diameter);
    int R = heightForDiameter(root->right, diameter);
    diameter = max(diameter, L + R);
    return 1 + max(L, R);
}

// Balanced check with -1 sentinel: Time: O(n) | Space: O(h)
int checkHeight(TreeNode* root) {
    if (!root) return 0;
    int L = checkHeight(root->left);  if (L == -1) return -1;
    int R = checkHeight(root->right); if (R == -1) return -1;
    if (abs(L - R) > 1) return -1;
    return 1 + max(L, R);
}
```

### Level-Order BFS (`LC 102`), Validate BST (`LC 98`), LCA (`LC 236`) & Build (`LC 105`)

```cpp
// LC 102: Time: O(n) | Space: O(w)
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level(sz);
        for (int i = 0; i < sz; ++i) {
            TreeNode* node = q.front(); q.pop();
            level[i] = node->val;
            if (node->left)  q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(move(level));
    }
    return res;
}

// LC 98: Time: O(n) | Space: O(h)
bool isValidBST(TreeNode* root, long long lo = LLONG_MIN, long long hi = LLONG_MAX) {
    if (!root) return true;
    if (root->val <= lo || root->val >= hi) return false;
    return isValidBST(root->left, lo, root->val)
        && isValidBST(root->right, root->val, hi);
}

// LC 236: Time: O(n) | Space: O(h)
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* L = lowestCommonAncestor(root->left, p, q);
    TreeNode* R = lowestCommonAncestor(root->right, p, q);
    if (L && R) return root;
    return L ? L : R;
}

// LC 105: Time: O(n) | Space: O(n)
TreeNode* buildTreeHelper(const vector<int>& pre, int& preIdx,
                          int lo, int hi, const unordered_map<int, int>& inPos) {
    if (lo > hi) return nullptr;
    int val = pre[preIdx++];
    TreeNode* root = new TreeNode(val);
    int mid = inPos.at(val);
    root->left  = buildTreeHelper(pre, preIdx, lo, mid - 1, inPos);
    root->right = buildTreeHelper(pre, preIdx, mid + 1, hi, inPos);
    return root;
}
```

### BST Operations (`Search`, `Insert`, `Delete`)

```cpp
// BST Search: Time: O(h) | Space: O(1)
TreeNode* bstSearch(TreeNode* root, int key) {
    while (root && root->val != key)
        root = (key < root->val) ? root->left : root->right;
    return root;
}

// BST Insert: Time: O(h) | Space: O(h)
TreeNode* bstInsert(TreeNode* root, int val) {
    if (!root) return new TreeNode(val);
    if (val < root->val) root->left  = bstInsert(root->left, val);
    else if (val > root->val) root->right = bstInsert(root->right, val);
    return root;
}

// BST Delete (leaf, 1 child, 2 children via inorder successor): Time: O(h) | Space: O(h)
TreeNode* bstDelete(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val) {
        root->left = bstDelete(root->left, key);
    } else if (key > root->val) {
        root->right = bstDelete(root->right, key);
    } else {
        if (!root->left)  { TreeNode* r = root->right; delete root; return r; }
        if (!root->right) { TreeNode* l = root->left;  delete root; return l; }
        TreeNode* succ = root->right;
        while (succ->left) succ = succ->left;
        root->val = succ->val;
        root->right = bstDelete(root->right, succ->val);
    }
    return root;
}
```

---

## Worked Walkthrough

Trace iterative inorder (`LC 94`) on `root = [4, 2, 6, 1, 3]`:

| Step | Action | Stack (bottom $\rightarrow$ top) | Output |
| :---: | :--- | :--- | :--- |
| 1 | Slide left from `4` $\rightarrow$ `2` $\rightarrow$ `1` | `[4, 2, 1]` | `[]` |
| 2 | Hit `nullptr`, pop `1`, move right (`null`) | `[4, 2]` | `[1]` |
| 3 | Pop `2`, move right to `3`, push `3` | `[4, 3]` | `[1, 2]` |
| 4 | Pop `3`, move right (`null`) | `[4]` | `[1, 2, 3]` |
| 5 | Pop `4`, move right to `6`, push `6` | `[6]` | `[1, 2, 3, 4]` |
| 6 | Pop `6`, stack empty and `cur == null` | `[]` | `[1, 2, 3, 4, 6]` |

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Comparing only immediate children in `Validate BST` | Misses deep grandchild violating ancestor bound | Pass strict `(lo, hi)` bounds down recursion |
| Using `INT_MIN` / `INT_MAX` as BST bounds | Fails when node value equals `INT_MIN` or `INT_MAX` | Use `LLONG_MIN` / `LLONG_MAX` |
| Mixing edge count vs node count in `Diameter` | Off-by-one answer | Diameter counts edges (`L + R`); Depth counts nodes (`1 + max`) |
| Putting `q.size()` inside `for` condition in BFS | Mixes levels as children are enqueued | Snapshot `int sz = q.size();` before the loop |
| Building right subtree before left in `LC 105` | Consumes `preIdx` entries belonging to left subtree | Build `root->left` before `root->right` |

---

## Key Takeaways

1. **Define the recursive contract** clearly (height, validity, node pointer) and handle `nullptr`.
2. **Use `-1` sentinels** to combine height and balance checks in one $O(n)$ pass.
3. **Snapshot `sz = q.size()`** to cleanly isolate each BFS depth level.

---

## Problems in This Pattern

- [94. Binary Tree Inorder Traversal](../solutions/lc-0094.md)
- [104. Maximum Depth of Binary Tree](../solutions/lc-0104.md)
- [226. Invert Binary Tree](../solutions/lc-0226.md)
- [100. Same Tree](../solutions/lc-0100.md)
- [101. Symmetric Tree](../solutions/lc-0101.md)
- [543. Diameter of Binary Tree](../solutions/lc-0543.md)
- [110. Balanced Binary Tree](../solutions/lc-0110.md)
- [102. Binary Tree Level Order Traversal](../solutions/lc-0102.md)
- [103. Binary Tree Zigzag Level Order Traversal](../solutions/lc-0103.md)
- [199. Binary Tree Right Side View](../solutions/lc-0199.md)
- [235. Lowest Common Ancestor of a Binary Search Tree](../solutions/lc-0235.md)
- [236. Lowest Common Ancestor of a Binary Tree](../solutions/lc-0236.md)
- [98. Validate Binary Search Tree](../solutions/lc-0098.md)
- [230. Kth Smallest Element in a BST](../solutions/lc-0230.md)
- [105. Construct Binary Tree from Preorder and Inorder Traversal](../solutions/lc-0105.md)
