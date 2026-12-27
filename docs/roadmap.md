# How to Use This Guide

> A structured curriculum covering **150 essential problems** across **20 core patterns** (45 Easy · 97 Medium · 8 Hard), preceded by a **Chapter 0 C++ STL & Complexity Toolkit**.

---

## Study Workflow

### The Loop: Learn $\rightarrow$ Trace $\rightarrow$ Solve $\rightarrow$ Review

1. **Learn (10 min):** Skim the pattern chapter for *when to use it*, invariants, and templates.
2. **Trace (5 min):** Step through the chapter's interactive visualizers and inline diagrams, or dry-run one example on paper.
3. **Solve (30 min):** Attempt the pattern's problems on LeetCode using the **30-Minute Rule** below.
4. **Review (5 min):** Read the solution note for edge cases and optimal complexity, then re-code from scratch if stuck.

### The 30-Minute Rule

| Time | What to Do |
| :--- | :--- |
| **0 to 20 min** | Read constraints, test small examples on paper, identify the pattern and invariant. |
| **20 to 30 min** | If stuck, open the optimal approach in the solution note and trace the key idea. |
| **30+ min** | Close all notes and write the full C++ solution cleanly from memory. Flag it for review. |

---

## Curriculum Overview

| Ch | Pattern | Problems | Split |
| :---: | :--- | :---: | :--- |
| **0** | [C++ STL & Complexity Toolkit](chapters/chapter-0.md) | Toolkit | Containers, `<algorithm>`, Big-O |
| **1** | [Arrays & Math](chapters/chapter-1.md) | 10 | 8E · 2M |
| **2** | [Strings](chapters/chapter-2.md) | 5 | 5E |
| **3** | [Hashing](chapters/chapter-3.md) | 5 | 3E · 2M |
| **4** | [Prefix Sum & Kadane](chapters/chapter-4.md) | 5 | 2E · 3M |
| **5** | [Two Pointers](chapters/chapter-5.md) | 5 | 2E · 3M |
| **6** | [Sorting & Intervals](chapters/chapter-6.md) | 5 | 5M |
| **7** | [Matrix & Arrays](chapters/chapter-7.md) | 5 | 5M |
| **8** | [Sliding Window](chapters/chapter-8.md) | 5 | 1E · 4M |
| **9** | [Binary Search](chapters/chapter-9.md) | 10 | 3E · 7M |
| **10** | [Linked List](chapters/chapter-10.md) | 10 | 6E · 4M |
| **11** | [Stack](chapters/chapter-11.md) | 5 | 2E · 3M |
| **12** | [Monotonic Stack](chapters/chapter-12.md) | 5 | 1E · 4M |
| **13** | [Recursion & Backtracking](chapters/chapter-13.md) | 10 | 1E · 9M |
| **14** | [Trees](chapters/chapter-14.md) | 15 | 7E · 8M |
| **15** | [Heap](chapters/chapter-15.md) | 5 | 1E · 2M · 2H |
| **16** | [Greedy](chapters/chapter-16.md) | 5 | 1E · 4M |
| **17** | [Design & Trie](chapters/chapter-17.md) | 5 | 5M |
| **18** | [Graphs](chapters/chapter-18.md) | 15 | 1E · 13M · 1H |
| **19** | [Dynamic Programming](chapters/chapter-19.md) | 15 | 1E · 14M |
| **20** | [Hard Capstone](chapters/chapter-20.md) | 5 | 5H |

> **Quick jumps:** [Chapter Directory](index.md) · [Problem Tracker](#problems) · [Master Cheat Sheet](cheatsheet.md)

---

## Constraints $\rightarrow$ Target Complexity

In interviews, the input size $n$ almost always gives away the intended algorithm (assuming ~$10^8$ simple ops/second):

| Max Input ($n$) | Target Time | Typical Patterns / Algorithms |
| :--- | :--- | :--- |
| $n \le 10$ | $O(n!)$ | Permutations, N-Queens, brute-force backtracking |
| $n \le 20$ | $O(2^n)$ | Subsets, include/exclude recursion, bitmask DP |
| $n \le 100$ | $O(n^3)$ | Floyd-Warshall, interval DP, triple nested loops |
| $n \le 2{,}000$ to $5{,}000$ | $O(n^2)$ | 2D DP (LCS, Edit Distance), 3Sum, pairwise checks |
| $n \le 10^5$ to $2 \times 10^5$ | $O(n \log n)$ | Sorting, Heap, Binary Search on Answer, Merge Sort, $O(n \log n)$ LIS |
| $n \le 10^6$ | $O(n)$ | Hashing, Two Pointers, Sliding Window, Prefix Sum, Monotonic Stack, BFS/DFS |
| $n \ge 10^9$ | $O(\log n)$ / $O(1)$ | Binary Search, math formulas, binary exponentiation, bit tricks |

---

## Pattern Recognition Decision Tree

<figure class="diagram-figure diagram-wide">
<svg width="886" viewBox="0 0 886 444" class="diagram-svg" role="img" aria-label="Decision flowchart mapping problem input type and key cue to the corresponding DSA pattern and chapter">
<defs>
  <marker id="rm-tree-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
    <path d="M0,1 L7,4 L0,7 z" fill="var(--text-tertiary)"/>
  </marker>
</defs>
<text x="102" y="22" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">INPUT / SHAPE</text>
<text x="357" y="22" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">CORE SIGNAL</text>
<text x="697" y="22" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">PATTERN (CHAPTER)</text>
<rect x="12" y="38" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="59" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Array / String</text>
<line x1="192" y1="54" x2="218" y2="54" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="38" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="59" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Sorted or monotonic answer?</text>
<line x1="492" y1="54" x2="518" y2="54" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="38" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="59" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Binary Search (9) · 2-Ptr (5)</text>
<rect x="12" y="78" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="99" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Contiguous Range</text>
<line x1="192" y1="94" x2="218" y2="94" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="78" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="99" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Monotonic window vs negatives?</text>
<line x1="492" y1="94" x2="518" y2="94" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="78" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="99" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Window (8) · Prefix Sum (4)</text>
<rect x="12" y="118" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="139" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Order / Nesting</text>
<line x1="192" y1="134" x2="218" y2="134" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="118" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="139" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Next greater or bracket undo?</text>
<line x1="492" y1="134" x2="518" y2="134" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="118" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="139" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Mono Stack (12) · Stack (11)</text>
<rect x="12" y="158" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="179" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Intervals / Grid</text>
<line x1="192" y1="174" x2="218" y2="174" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="158" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="179" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Overlaps or in-place 2D?</text>
<line x1="492" y1="174" x2="518" y2="174" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="158" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="179" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Intervals (6) · Matrix (7)</text>
<rect x="12" y="198" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="219" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Pairs / Top-K</text>
<line x1="192" y1="214" x2="218" y2="214" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="198" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="219" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Freq lookup or running K?</text>
<line x1="492" y1="214" x2="518" y2="214" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="198" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="219" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Hashing (3) · Heap (15)</text>
<rect x="12" y="238" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="259" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Linked List</text>
<line x1="192" y1="254" x2="218" y2="254" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="238" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="259" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Cycle, mid, reverse, merge?</text>
<line x1="492" y1="254" x2="518" y2="254" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="238" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="259" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Fast/Slow &amp; 3-Ptr (10)</text>
<rect x="12" y="278" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="299" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Enumerate All</text>
<line x1="192" y1="294" x2="218" y2="294" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="278" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="299" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Subsets / perms (n ≤ 20)?</text>
<line x1="492" y1="294" x2="518" y2="294" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="278" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="299" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Backtracking (13)</text>
<rect x="12" y="318" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="339" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Tree / Words</text>
<line x1="192" y1="334" x2="218" y2="334" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="318" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="339" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Levels, LCA, or prefixes?</text>
<line x1="492" y1="334" x2="518" y2="334" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="318" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="339" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">BFS / DFS (14) · Trie (17)</text>
<rect x="12" y="358" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="379" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Graph / Network</text>
<line x1="192" y1="374" x2="218" y2="374" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="358" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="379" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Paths, DAG, DSU, or MST?</text>
<line x1="492" y1="374" x2="518" y2="374" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="358" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="379" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">BFS · Dijkstra · DSU (18)</text>
<rect x="12" y="398" width="180" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1"/>
<text x="102" y="419" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="15">Optimize / Design</text>
<line x1="192" y1="414" x2="218" y2="414" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="222" y="398" width="270" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="357" y="419" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Local choice, DP, or O(1)?</text>
<line x1="492" y1="414" x2="518" y2="414" stroke="var(--text-tertiary)" stroke-width="1.2" marker-end="url(#rm-tree-arrow)"/>
<rect x="522" y="398" width="352" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1"/>
<text x="698" y="419" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">Greedy (16) · DP (19) · Design (17)</text>
</svg>
<figcaption>High-level routing map from problem shape and cue to the matching chapter pattern.</figcaption>
</figure>

| Category | Specific Cue | Go-To Pattern / Algorithm |
| :--- | :--- | :--- |
| **Array / String** | Sorted or monotonic answer space | [Binary Search](chapters/chapter-9.md) / [Two Pointers](chapters/chapter-5.md) |
| | Contiguous window with monotonic validity | [Sliding Window](chapters/chapter-8.md) |
| | Negatives allowed or range sum queries | [Prefix Sum + HashMap / Kadane](chapters/chapter-4.md) |
| | Next greater or smaller element | [Monotonic Stack](chapters/chapter-12.md) |
| | Overlapping ranges / scheduling | [Sorting & Intervals](chapters/chapter-6.md) |
| | Pairs, grouping, or frequency count | [Hashing](chapters/chapter-3.md) |
| | In-place 2D grid or permutation | [Matrix & Arrays](chapters/chapter-7.md) |
| **Linked List** | Cycle, middle, or $k$-th from end | Fast & Slow / Two Pointers ([Ch 10](chapters/chapter-10.md)) |
| | Reordering, reversal, or merging | Sentinel node + 3-ptr reverse ([Ch 10](chapters/chapter-10.md)) |
| **Nesting / Undo** | Bracket matching, RPN, nested decode | [Stack](chapters/chapter-11.md) |
| **Enumeration** | All subsets / permutations / paths ($n \le 20$) | [Recursion & Backtracking](chapters/chapter-13.md) |
| **Tree / Prefix** | Level-by-level, right view, zigzag | BFS Queue ([Ch 14](chapters/chapter-14.md)) |
| | Depth, diameter, LCA, validate BST | DFS Recursion ([Ch 14](chapters/chapter-14.md)) |
| | Prefix dictionary or wildcard lookup | Trie ([Ch 17](chapters/chapter-17.md)) |
| **Ordering / K** | Top-$K$, $K$-th largest, running median | [Heap / Priority Queue](chapters/chapter-15.md) |
| **Graph / Network** | Unweighted shortest path / spreading wave | BFS / Multi-Source BFS ([Ch 18](chapters/chapter-18.md)) |
| | Weighted shortest path ($w \ge 0$) | Dijkstra ([Ch 18](chapters/chapter-18.md)) |
| | Weighted with $\le K$ stops / negative edges | Bellman-Ford ([Ch 18](chapters/chapter-18.md)) |
| | Prerequisites / ordering / cycle check | Kahn's Topological Sort ([Ch 18](chapters/chapter-18.md)) |
| | Connected components / redundant edge | DSU / Union-Find ([Ch 18](chapters/chapter-18.md)) |
| | Connect all nodes at minimum cost | Prim / Kruskal MST ([Ch 18](chapters/chapter-18.md)) |
| **Optimization** | Local choice provably safe | [Greedy](chapters/chapter-16.md) |
| | Overlapping subproblems / choices | [Dynamic Programming](chapters/chapter-19.md) |
| **System Design** | Custom $O(1)$ data structure | HashMap + DLL / Vector Swap ([Ch 17](chapters/chapter-17.md)) |

---

## Quick C++ STL Note

| Container / Tool | Common Operations | Complexity |
| :--- | :--- | :--- |
| `vector<T>` | `push_back`, `pop_back`, `[]` | $O(1)$ amortized |
| `unordered_map<K, V>` | `find`, `count`, `insert`, `erase` | $O(1)$ avg, $O(n)$ worst |
| `map<K, V>` / `set<T>` | ordered insert, erase, `lower_bound` | $O(\log n)$ |
| `stack` / `queue` / `deque` | `push`, `pop`, `top` / `front` | $O(1)$ |
| `priority_queue<T>` | `push`, `pop` (`top` is $O(1)$) | $O(\log n)$ |
| `sort(a.begin(), a.end())` | Introsort ($O(\log n)$ stack space) | $O(n \log n)$ |

**Fast habits for interviews:**
- Pass large inputs as `const vector<int>&` (avoids $O(n)$ copies).
- Compute midpoints as `lo + (hi - lo) / 2` to avoid `int` overflow.
- Cast products/sums that can exceed $2 \times 10^9$ using `long long` (`1LL * a * b`).
- Use `mp.find(k) != mp.end()` instead of `mp[k]` when only checking membership.
- For min-heaps in C++, write `priority_queue<int, vector<int>, greater<int>>`.
- Full STL toolkit and algorithm examples live in [Chapter 0: C++ STL & Complexity Toolkit](chapters/chapter-0.md).
