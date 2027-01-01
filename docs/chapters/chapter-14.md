# Chapter 14: Trees

> **Pattern 14 · Hierarchical Recursion · Level-Order BFS · BST & Range Trees**

A binary tree is a recursive pointer structure where each node links to at most two disjoint subtrees (`left` and `right`). Because trees are acyclic, every path from the root is unique and no `visited` set is required.

## Core Intuition

Every tree problem reduces to choosing **DFS** (dive down branches to aggregate bottom-up results or enforce ancestor bounds) or **BFS** (snapshot `sz = q.size()` to process one depth layer at a time).

## When to Use This Pattern

| Problem Cue | Technique | Key Trick / Complexity |
| :--- | :--- | :--- |
| Depth, equality, symmetry, invert | Structural DFS | Base case `nullptr`, recurse on `(L, R)` ($O(n)$) |
| Diameter, balance, general LCA | Post-order DFS | Return height/match; combine at parent |
| Level-order, zigzag, right view | BFS with `sz = q.size()` | One depth per outer loop ($O(w)$ space) |
| Ordered BST rules (`left < root < right`) | Bounds DFS / Inorder | Pass `(lo, hi)`; inorder yields sorted order |
| Reconstruct tree from two traversals | Preorder + Inorder split | Hash map `inorder` index; build left first |
| LCA of two nodes inside a BST | Iterative BST walk | First split point ($O(h)$ time, $O(1)$ space) |

## Tree Terminology & Traversal Foundations

### Height, Depth, Level & Structural Classifications

Three measurements govern every tree proof and off-by-one check:

| Term | Direction | Definition | Root Value |
| :--- | :--- | :--- | :--- |
| **Depth** | Top-down | Edges from `root` down to node `u` | `0` |
| **Level** | Top-down | Depth layer (`depth + 1` in 1-based specs) | `1` (or `0`) |
| **Height** | Bottom-up | Longest downward path to a leaf (edges or nodes) | `h(tree)` |

<figure class="diagram-figure diagram-wide">
<svg width="780" height="245" viewBox="0 0 780 245" class="diagram-svg" role="img" aria-label="Binary tree anatomy showing root, internal nodes, leaves, and Preorder, Inorder, Postorder outputs">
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

> [!TIP]
> **Mental model:** **DFS** is exploring a maze by following one hallway all the way to a dead end before backtracking; **BFS** is ripples expanding outward across a pond, one full ring at a time.

### DFS vs BFS Traversal Comparison

Pick traversal order and memory profile before writing code.

| Traversal | Order | Memory | Best Use Case |
| :--- | :--- | :---: | :--- |
| **Preorder DFS** | `N → L → R` | $O(h)$ | Clone, serialize, top-down state |
| **Inorder DFS** | `L → N → R` | $O(h)$ | Sorted output from a BST |
| **Postorder DFS** | `L → R → N` | $O(h)$ | Height, diameter, balance, free nodes |
| **Level-Order BFS** | Depth by depth | $O(w)$ | Shortest path, right view, zigzag |

*Note:* Skewed trees push DFS stack space to $O(n)$; perfect trees push BFS queue width $w$ to $O(n/2) = O(n)$.

### Binary Tree Shape Classifications

Four structural labels govern complexity proofs and heap array packing.

| Type | Rule | Height ($n$ nodes) | Typical Use |
| :--- | :--- | :--- | :--- |
| **Full** | `0` or `2` children per node | $O(\log n)$–$O(n)$ | Expression / decision trees |
| **Complete** | Full except last level (left→right) | $\lfloor \log_2 n \rfloor$ | Binary heaps (Ch 15) |
| **Perfect** | Internal=`2` children; leaves same depth | $\log_2(n+1)-1$ | Exact $n = 2^{h+1}-1$ |
| **Skewed** | At most `1` child per node | $O(n)$ | Worst-case unbalanced BST |

<figure class="diagram-figure diagram-wide">
<svg width="780" height="206" viewBox="0 0 780 206" class="diagram-svg" role="img" aria-label="Binary tree classifications: Full, Complete, Perfect, and Skewed">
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
<figcaption>Every Perfect tree is Full and Complete; Complete trees pack tightly into arrays (heaps); Skewed trees degrade BST ops to O(n).</figcaption>
</figure>

## Recursive DFS & BFS Patterns

### Bottom-Up Subtree Diameter

At each node, the longest path **passing through** it forms an arch of length `L + R` edges, while the single longest branch returned upward to its parent is `1 + max(L, R)`.

Trace on tree `1 -> (2 -> (4, 5), 3)`:

| Node | Left `L` | Right `R` | Arch `L + R` | `diameter` | Return Up |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `4, 5, 3` | `0` | `0` | `0` | `0` | `1` |
| `2` | `1` | `1` | `2` | `2` | `2` |
| `1` | `2` | `1` | `3` | **`3`** | `3` |

```cpp
int heightForDiameter(TreeNode* root, int& diameter) {
    if (!root) return 0;
    int L = heightForDiameter(root->left, diameter);
    int R = heightForDiameter(root->right, diameter);
    diameter = max(diameter, L + R);            // best arch in edges through root
    return 1 + max(L, R);                       // single tallest branch upward
}
```

**Code walkthrough:**
- **Dual role:** Updates `diameter` globally as `L + R` (edges) while returning `1 + max(L, R)` (nodes) so parents only extend one branch.
- **Complexity:** $O(n)$ time · $O(h)$ recursion stack.
- **Pitfall:** Returning `L + R` upward treats a bent path as a straight branch.

*Practice:* [543. Diameter of Binary Tree](../solutions/lc-0543.md) · [104. Maximum Depth of Binary Tree](../solutions/lc-0104.md)

### Height-Balanced Check with Sentinel Short-Circuit

Calling `height()` repeatedly from every node costs $O(n^2)$. Return actual height when balanced and bubble up sentinel **`-1`** on the very first imbalance for a single $O(n)$ post-order pass.

| Node | `L` | `R` | $\lvert L - R \rvert > 1$? | Return |
| :---: | :---: | :---: | :---: | :---: |
| Leaf | `0` | `0` | no | `1` |
| Unbalanced `u` | `2` | `0` | **yes** | **`-1`** |
| Ancestor of `u` | `-1` | any | short-circuit | **`-1`** |

```cpp
int checkHeight(TreeNode* root) {
    if (!root) return 0;
    int L = checkHeight(root->left);  if (L == -1) return -1;
    int R = checkHeight(root->right); if (R == -1) return -1;
    if (abs(L - R) > 1) return -1;              // propagate imbalance upward
    return 1 + max(L, R);
}
```

**Code walkthrough:**
- **Early exit:** Checking `if (L == -1) return -1;` skips recursing into the right subtree completely once imbalance is detected.
- **Complexity:** $O(n)$ time · $O(h)$ stack.

*Practice:* [110. Balanced Binary Tree](../solutions/lc-0110.md)

### Level-Order BFS Snapshotting

Freeze `int sz = q.size();` before the inner loop so newly pushed children never leak into the current depth level.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="232" viewBox="0 0 780 232" class="diagram-svg" role="img" aria-label="BFS level-order bands showing sz snapshot, zigzag alternation, and right-side view nodes">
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
  <text x="532" y="108" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Zigzag:</text>
  <text x="532" y="130" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[3], [20,9], [4,15,7]</text>
  <text x="532" y="174" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Right View:</text>
  <text x="532" y="196" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[3, 20, 7] (i == sz-1)</text>
</svg>
<figcaption>Snapshotting sz = q.size() isolates every depth for Level Order, Zigzag, and Right Side View.</figcaption>
</figure>

<div class="viz-widget" data-viz="tree-traversals" data-mode="bfs"></div>

| Round | `sz` | Popped Nodes | Level Output | Next Queue |
| :---: | :---: | :--- | :--- | :--- |
| 1 | `1` | `3` | `[3]` | `[9, 20]` |
| 2 | `2` | `9, 20` | `[9, 20]` | `[4, 15, 7]` |
| 3 | `3` | `4, 15, 7` | `[4, 15, 7]` | `[]` |

```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = static_cast<int>(q.size());     // freeze current depth count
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
```

**Code walkthrough:**
- **Freeze `sz`:** Calling `q.size()` inside the `for` condition mixes two depths together as children are pushed.
- **Easy variations:** Write `level[sz - 1 - i]` on odd depths for Zigzag; record `i == sz - 1` for Right Side View.
- **Complexity:** $O(n)$ time · $O(w)$ queue space (max level width).

*Practice:* [102. Binary Tree Level Order Traversal](../solutions/lc-0102.md) · [103. Binary Tree Zigzag Level Order Traversal](../solutions/lc-0103.md) · [199. Binary Tree Right Side View](../solutions/lc-0199.md)

### Lowest Common Ancestor (Post-Order Split)

Post-order DFS reports whichever target (`p` or `q`) exists inside a subtree. The **first** node receiving non-null pointers from **both** left and right subtrees is the lowest common ancestor.

| Node | `L` Returned | `R` Returned | Result Returned Up |
| :---: | :---: | :---: | :--- |
| Matches `p` | — | — | `p` (base case) |
| One side hit | `p` | `nullptr` | `p` |
| Split point | `p` | `q` | **`root` (LCA found)** |

```cpp
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root || root == p || root == q) return root;
    TreeNode* L = lowestCommonAncestor(root->left, p, q);
    TreeNode* R = lowestCommonAncestor(root->right, p, q);
    if (L && R) return root;                    // p and q split across subtrees
    return L ? L : R;                           // bubble up whichever was found
}
```

**Code walkthrough:**
- **Ancestor-of-self case:** Returning `root` immediately when `root == p` correctly handles `p` being an ancestor of `q`.
- **Complexity:** $O(n)$ time · $O(h)$ stack. *(In a BST, walk down iteratively in $O(h)$ time and $O(1)$ space until `p` and `q` diverge.)*

*Practice:* [236. Lowest Common Ancestor of a Binary Tree](../solutions/lc-0236.md) · [235. Lowest Common Ancestor of a Binary Search Tree](../solutions/lc-0235.md)

### Tree Reconstruction from Preorder + Inorder

Preorder always gives the next subtree root; a hash map of inorder indices splits `[lo, hi]` into left and right subtrees in $O(1)$.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="218" viewBox="0 0 780 218" class="diagram-svg" role="img" aria-label="Preorder [3,9,20,15,7] and Inorder [9,3,15,20,7] splitting around root 3">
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

| Call `(lo, hi)` | `preIdx` Used | Root Val | Split `mid` | Children |
| :---: | :---: | :---: | :---: | :--- |
| `(0, 4)` | `0` | `3` | `1` | `L(0,0)`, `R(2,4)` |
| `(0, 0)` | `1` | `9` | `0` | leaf |
| `(2, 4)` | `2` | `20` | `3` | `L(2,2)=15`, `R(4,4)=7` |

```cpp
TreeNode* buildTreeHelper(const vector<int>& pre, int& preIdx,
                          int lo, int hi, const unordered_map<int, int>& inPos) {
    if (lo > hi) return nullptr;
    int val = pre[preIdx++];
    TreeNode* root = new TreeNode(val);
    int mid = inPos.at(val);                    // O(1) split index
    root->left  = buildTreeHelper(pre, preIdx, lo, mid - 1, inPos);
    root->right = buildTreeHelper(pre, preIdx, mid + 1, hi, inPos);
    return root;
}
```

**Code walkthrough:**
- **Left before right:** Because `preIdx` is passed by reference, building `left` first consumes preorder entries in exact `N → L → R` order.
- **Complexity:** $O(n)$ time · $O(n)$ hash map + stack space.
- **Pitfall:** Reversing left/right recursion corrupts every node in both subtrees.

*Practice:* [105. Construct Binary Tree from Preorder and Inorder Traversal](../solutions/lc-0105.md)

## Binary Search Tree Invariants & Operations

### BST Global Bounds Validation

Checking only `left->val < root->val < right->val` **fails** because a deep grandchild in the right subtree can still violate an ancestor's lower bound. Pass strict open intervals `(lo, hi)` down the recursion.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="228" viewBox="0 0 780 228" class="diagram-svg" role="img" aria-label="Invalid BST showing node 3 in right subtree of 5 violating ancestor lower bound (5, +infinity)">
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

| Node | Allowed `(lo, hi)` | `val` | Valid? |
| :---: | :---: | :---: | :---: |
| `5` | `(-∞, +∞)` | `5` | yes |
| `6` | `(5, +∞)` | `6` | yes |
| `3` | `(5, 6)` | `3` | **no (`3 <= 5`)** |

```cpp
bool isValidBST(TreeNode* root, long long lo = LLONG_MIN, long long hi = LLONG_MAX) {
    if (!root) return true;
    if (root->val <= lo || root->val >= hi) return false;
    return isValidBST(root->left, lo, root->val)
        && isValidBST(root->right, root->val, hi);
}
```

**Code walkthrough:**
- **Use `LLONG_MIN`/`LLONG_MAX`:** Prevents false rejections when node values equal `INT_MIN` or `INT_MAX`.
- **Complexity:** $O(n)$ time · $O(h)$ stack.

*Practice:* [98. Validate Binary Search Tree](../solutions/lc-0098.md) · [230. Kth Smallest Element in a BST](../solutions/lc-0230.md)

### BST Search

Descend iteratively along one root-to-leaf path, discarding half the tree at every comparison.

| Step | Current Node | `key = 6` vs `val` | Branch |
| :---: | :---: | :---: | :--- |
| 1 | `5` | `6 > 5` | right |
| 2 | `8` | `6 < 8` | left |
| 3 | `6` | `6 == 6` | **return `6`** |

```cpp
TreeNode* bstSearch(TreeNode* root, int key) {
    while (root && root->val != key)
        root = (key < root->val) ? root->left : root->right;
    return root;
}
```

**Code walkthrough:**
- **Iterative $O(1)$ space:** Avoids recursion stack overhead completely.
- **Complexity:** $O(h)$ time ($O(\log n)$ balanced, $O(n)$ skewed) · $O(1)$ space.

### BST Insert

Follow the BST comparison down to the exact `nullptr` slot where the new value belongs, allocate it, and return it to reattach to the parent link.

| Step | Current Node | `val = 7` vs `node->val` | Action |
| :---: | :---: | :---: | :--- |
| 1 | `5` | `7 > 5` | descend right |
| 2 | `8` | `7 < 8` | descend left |
| 3 | `nullptr` | base case | return `new TreeNode(7)` |

```cpp
TreeNode* bstInsert(TreeNode* root, int val) {
    if (!root) return new TreeNode(val);
    if (val < root->val)      root->left  = bstInsert(root->left, val);
    else if (val > root->val) root->right = bstInsert(root->right, val);
    return root;                                // duplicates ignored
}
```

**Code walkthrough:**
- **Return-and-assign pattern:** Keeps parent pointers clean without special-casing an empty root.
- **Complexity:** $O(h)$ time · $O(h)$ stack.

### BST Delete (Three Structural Cases)

Removing a node splits into leaf removal, single-child splicing, or two-child replacement using its **inorder successor** (leftmost node in `root->right`).

<figure class="diagram-figure diagram-wide">
<svg width="780" height="198" viewBox="0 0 780 198" class="diagram-svg" role="img" aria-label="BST delete three structural cases: leaf removal, single child splice, and two children replacement via inorder successor">
  <defs>
    <marker id="ch14-bstdel-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <rect x="14" y="14" width="234" height="170" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="131" y="38" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Case 1: Leaf (0 children)</text>
  <line x1="131" y1="74" x2="100" y2="122" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <circle cx="131" cy="74" r="16" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="131" y="80" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">5</text>
  <circle cx="100" cy="122" r="16" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-width="1.6" stroke-dasharray="4 3"/>
  <text x="100" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">3</text>
  <text x="164" y="128" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">→ null</text>
  <text x="131" y="166" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">delete &amp; return nullptr</text>
  <rect x="273" y="14" width="234" height="170" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="390" y="38" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Case 2: 1 Child (splice)</text>
  <line x1="390" y1="68" x2="362" y2="104" stroke="var(--text-tertiary)" stroke-width="1.3" stroke-dasharray="3 3"/>
  <line x1="362" y1="104" x2="390" y2="140" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <path d="M 404 78 Q 436 106 406 134" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch14-bstdel-arr)"/>
  <circle cx="390" cy="68" r="15" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="390" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">8</text>
  <circle cx="362" cy="104" r="14" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-dasharray="4 3"/>
  <text x="362" y="110" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">3</text>
  <circle cx="390" cy="140" r="15" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="390" y="146" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">5</text>
  <text x="390" y="170" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">link parent to child</text>
  <rect x="532" y="14" width="234" height="170" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="649" y="38" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Case 3: 2 Children</text>
  <line x1="649" y1="68" x2="604" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="649" y1="68" x2="694" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="694" y1="112" x2="668" y2="144" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <path d="M 658 130 Q 638 106 644 86" fill="none" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch14-bstdel-arr)"/>
  <circle cx="649" cy="68" r="15" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="649" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">5</text>
  <circle cx="604" cy="112" r="15" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="604" y="118" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">3</text>
  <circle cx="694" cy="112" r="15" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="694" y="118" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">8</text>
  <circle cx="668" cy="144" r="14" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="668" y="150" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">6</text>
  <text x="649" y="172" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">copy succ (6), delete 6</text>
</svg>
<figcaption>BST Delete always reduces Case 3 to Case 1 or Case 2 because the inorder successor has no left child.</figcaption>
</figure>

| Case | Children | Action |
| :---: | :---: | :--- |
| 1 | `0` (leaf) | Delete node, return `nullptr` |
| 2 | `1` | Delete node, return its non-null child |
| 3 | `2` | Copy inorder successor `succ->val`, delete `succ` in `root->right` |

```cpp
TreeNode* bstDelete(TreeNode* root, int key) {
    if (!root) return nullptr;
    if (key < root->val)      root->left  = bstDelete(root->left, key);
    else if (key > root->val) root->right = bstDelete(root->right, key);
    else {
        if (!root->left)  { TreeNode* r = root->right; delete root; return r; }
        if (!root->right) { TreeNode* l = root->left;  delete root; return l; }
        TreeNode* succ = root->right;
        while (succ->left) succ = succ->left;   // leftmost in right subtree
        root->val = succ->val;
        root->right = bstDelete(root->right, succ->val);
    }
    return root;
}
```

**Code walkthrough:**
- **Why Case 3 terminates cleanly:** Because `succ` has no left child, the recursive call always hits Case 1 or Case 2.
- **Complexity:** $O(h)$ time · $O(h)$ stack.

## Iterative DFS & Morris Traversal

### Iterative Preorder Traversal (N → L → R)

Push `right` **before** `left` onto an explicit stack so the left child pops and visits first.

| Step | Popped | Pushed | Output |
| :---: | :---: | :--- | :--- |
| 1 | `4` | `6, 2` | `[4]` |
| 2 | `2` | `3, 1` | `[4, 2]` |
| 3 | `1` | — | `[4, 2, 1]` |
| 4 | `3` | — | `[4, 2, 1, 3]` |
| 5 | `6` | — | `[4, 2, 1, 3, 6]` |

```cpp
vector<int> preorderIterative(TreeNode* root) {
    vector<int> out; if (!root) return out;
    stack<TreeNode*> st; st.push(root);
    while (!st.empty()) {
        TreeNode* u = st.top(); st.pop();
        out.push_back(u->val);
        if (u->right) st.push(u->right);        // right first so left pops first
        if (u->left)  st.push(u->left);
    }
    return out;
}
```

**Code walkthrough:**
- **LIFO order:** Pushing `right` underneath `left` mirrors recursive `dfs(left); dfs(right);`.
- **Complexity:** $O(n)$ time · $O(h)$ stack space.

### Iterative Inorder Traversal (L → N → R)

Slide left pushing ancestors, then pop, record, and step right — yielding sorted output on BSTs.

<div class="viz-widget" data-viz="tree-traversals" data-mode="inorder"></div>

Trace on `root = [4, 2, 6, 1, 3]`:

| Step | Action | Stack (bottom → top) | Output |
| :---: | :--- | :--- | :--- |
| 1 | Slide left `4 → 2 → 1` | `[4, 2, 1]` | `[]` |
| 2 | Pop `1`, move right (`null`) | `[4, 2]` | `[1]` |
| 3 | Pop `2`, move right to `3`, push | `[4, 3]` | `[1, 2]` |
| 4 | Pop `3`, move right (`null`) | `[4]` | `[1, 2, 3]` |
| 5 | Pop `4`, push `6` | `[6]` | `[1, 2, 3, 4]` |
| 6 | Pop `6`, done | `[]` | `[1, 2, 3, 4, 6]` |

```cpp
vector<int> inorderIterative(TreeNode* root) {
    vector<int> out; stack<TreeNode*> st; TreeNode* cur = root;
    while (cur || !st.empty()) {
        while (cur) { st.push(cur); cur = cur->left; }
        cur = st.top(); st.pop();
        out.push_back(cur->val);
        cur = cur->right;
    }
    return out;
}
```

**Code walkthrough:**
- **Invariant:** Every node on `st` has finished nothing yet; popping visits `N` right after its entire left subtree finishes.
- **Complexity:** $O(n)$ time · $O(h)$ stack space.

*Practice:* [94. Binary Tree Inorder Traversal](../solutions/lc-0094.md)

### Iterative Postorder Traversal (L → R → N)

Track `lastVisited` on a single stack to tell whether you are entering `top->right` for the first time or returning from it.

| Peek `top` | `top->right` State | Action |
| :---: | :--- | :--- |
| `2` | exists & `!= lastVisited` | descend `cur = top->right` |
| `2` | `== lastVisited` | emit `2`, set `lastVisited = 2`, pop |

```cpp
vector<int> postorderIterative(TreeNode* root) {
    vector<int> out; stack<TreeNode*> st;
    TreeNode* cur = root; TreeNode* lastVisited = nullptr;
    while (cur || !st.empty()) {
        if (cur) { st.push(cur); cur = cur->left; }
        else {
            TreeNode* top = st.top();
            if (top->right && lastVisited != top->right) {
                cur = top->right;               // explore right subtree first
            } else {
                out.push_back(top->val);
                lastVisited = top;
                st.pop();
            }
        }
    }
    return out;
}
```

**Code walkthrough:**
- **One stack vs two:** Tracking `lastVisited` matches standard postorder in $O(h)$ stack space without reversing a list.
- **Complexity:** $O(n)$ time · $O(h)$ space.

### Morris Inorder Traversal (O(1) Extra Space)

Temporarily thread each node's **inorder predecessor** (rightmost node of `cur->left`) back to `cur`, then restore `nullptr` on the second visit.

| Visit | `pred->right` State | Action |
| :---: | :--- | :--- |
| First | `nullptr` | link `pred->right = cur`, go `cur = cur->left` |
| Second | `== cur` | restore `nullptr`, emit `cur`, go `cur = cur->right` |

```cpp
vector<int> morrisInorder(TreeNode* root) {
    vector<int> out; TreeNode* cur = root;
    while (cur) {
        if (!cur->left) {
            out.push_back(cur->val);
            cur = cur->right;
        } else {
            TreeNode* pred = cur->left;
            while (pred->right && pred->right != cur) pred = pred->right;
            if (!pred->right) {
                pred->right = cur;              // temporary return thread
                cur = cur->left;
            } else {
                pred->right = nullptr;          // restore original tree
                out.push_back(cur->val);
                cur = cur->right;
            }
        }
    }
    return out;
}
```

**Code walkthrough:**
- **Amortized $O(n)$:** Each edge is traversed at most 3 times total, and the tree exits completely unmodified.
- **Complexity:** $O(n)$ time · **$O(1)$ extra space** (immune to stack overflow on skewed trees).
- **Pitfall:** Do not abort midway without cleaning temporary threads, and avoid concurrent reads during traversal.

## Balanced & Range Query Trees Overview

| Tree | Core Invariant | Ops | Where Used |
| :--- | :--- | :---: | :--- |
| **AVL Tree** | $\lvert h(L) - h(R) \rvert \le 1$ (LL/RR/LR/RL rotations) | $O(\log n)$ | Read-heavy ordered sets |
| **Red-Black** | Equal black-height $\implies h \le 2\log_2(n+1)$ | $O(\log n)$ | C++ `std::map` / `std::set` |
| **B / B+ Tree** | High fan-out disk pages; linked leaves | $O(\log_B n)$ | Databases & filesystems |
| **Segment Tree** | Binary tree over `[l, r]` + lazy tags | $O(\log n)$ | Dynamic range min/max/sum |
| **Fenwick (BIT)** | Lowbit `i & -i` prefix jumps | $O(\log n)$ | Prefix sums & inversions |

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Local child-only BST check | Misses deep descendant violating ancestor bound | Pass strict `(lo, hi)` bounds down |
| `INT_MIN` / `INT_MAX` BST bounds | Fails on extreme 32-bit node values | Use `LLONG_MIN` / `LLONG_MAX` |
| Mixing edge vs node count in diameter | Off-by-one answer | Diameter = edges (`L + R`); depth = nodes |
| `q.size()` inside BFS `for` condition | Mixes depth levels as children enqueue | Snapshot `sz = q.size()` before loop |
| Building right before left in reconstruction | Consumes left subtree's preorder slots | Always build `root->left` first |

## Key Takeaways

1. **Define the recursive contract** first (returned value vs side-effect metric) and guard `nullptr`.
2. **Use `-1` sentinels** to combine height and balance validation in one $O(n)$ pass.
3. **Snapshot `sz = q.size()`** to isolate depth layers cleanly in BFS.
4. **Escalation ladder:** skewed BST → AVL/Red-Black (RAM) or B+ Tree (disk); dynamic range queries → Fenwick / Segment Tree.

## Problems in This Pattern

- [94. Binary Tree Inorder Traversal](../solutions/lc-0094.md)
- [104. Maximum Depth of Binary Tree](../solutions/lc-0104.md) ⭐
- [226. Invert Binary Tree](../solutions/lc-0226.md) ⭐
- [100. Same Tree](../solutions/lc-0100.md) ⭐
- [572. Subtree of Another Tree](../solutions/lc-0572.md) ⭐ *(coming soon)*
- [101. Symmetric Tree](../solutions/lc-0101.md)
- [543. Diameter of Binary Tree](../solutions/lc-0543.md)
- [110. Balanced Binary Tree](../solutions/lc-0110.md)
- [102. Binary Tree Level Order Traversal](../solutions/lc-0102.md) ⭐
- [103. Binary Tree Zigzag Level Order Traversal](../solutions/lc-0103.md)
- [199. Binary Tree Right Side View](../solutions/lc-0199.md)
- [235. Lowest Common Ancestor of a Binary Search Tree](../solutions/lc-0235.md) ⭐
- [236. Lowest Common Ancestor of a Binary Tree](../solutions/lc-0236.md)
- [98. Validate Binary Search Tree](../solutions/lc-0098.md) ⭐
- [230. Kth Smallest Element in a BST](../solutions/lc-0230.md) ⭐
- [105. Construct Binary Tree from Preorder and Inorder Traversal](../solutions/lc-0105.md) ⭐
