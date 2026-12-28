# Dunno DSA

<p align="center">
  <img src="assets/images/cover.png" alt="Dunno DSA" width="230">
</p>

<p align="center">
  <strong>Complete C++ DSA handbook, interactive visualizers, cheat sheet, and 150-problem tracker.</strong><br>
  Distilled from 1,000+ LeetCode problems across 20 ordered patterns (45 Easy · 97 Medium · 8 Hard).
</p>

<p align="center">
  <a href="https://dunno-dsa.vercel.app"><strong>Open Dunno DSA</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/index.md">Notes</a>
  &nbsp;·&nbsp;
  <a href="docs/cheatsheet.md">Cheat Sheet</a>
  &nbsp;·&nbsp;
  <a href="docs/problems.md">DSA Sheet</a>
  &nbsp;·&nbsp;
  <a href="docs/roadmap.md">How to Use</a>
</p>

---

## How It Fits Together

```mermaid
flowchart LR
    Home["Dunno DSA (Home)"] --> Notes["Notes (Ch 0 to 20)"]
    Home --> Sheet["DSA Sheet (150 Tracker)"]
    Home --> CS["Cheat Sheet"]
    Home --> Guide["How to Use"]
    Notes --> Sol["Problem Solutions"]
    Sheet --> Sol
    Sol --> Viz["Interactive Visualizers & SVG Grids"]
```

- **Minimal Home:** Clean landing screen with direct access to **Notes**, **Cheat Sheet**, and **DSA Sheet**, plus a bottom **How to Use** link and dark/light theme toggle.
- **21 Chapters (Ch 0 to 20):** Complete theory from Big-O time/space complexity and C++ STL up through sorting, linked lists, trees, heaps, graphs, shortest paths, MSTs, and dynamic programming.
- **150 Curated Problems:** Ordered progression (`45` Easy · `97` Medium · `8` Hard) with bare-function C++ implementations progressing Brute $\rightarrow$ Better $\rightarrow$ Optimal.
- **335 Responsive Diagrams + 98 Interactive Visualizers:** Consistent `15px` minimum typography, crisp `1px solid` borders, visual grids for matrices/DP tables, and naked chevron step controls (`‹` / `›`).
- **Zero-Build SPA:** Pure HTML/CSS/ES modules with KaTeX math, Prism syntax highlighting, localStorage progress tracking, and dark/light themes.

---

## Curriculum Overview

| Ch | Topic | Core Algorithms & Data Structures | Problems |
| :--- | :--- | :--- | :---: |
| [0](docs/chapters/chapter-0.md) | **C++ STL & Complexity** | Big-O / $\Omega$ / $\Theta$, recurrences, amortized analysis, `vector`, `map`/`unordered_map`, `set`, `deque`, `priority_queue`, `<algorithm>` | Foundation |
| [1](docs/chapters/chapter-1.md) | **Arrays & Math** | Single-pass scans, compaction, 3-reverse rotation, digit math, overflow guards, XOR & Kernighan bit tricks | 10 |
| [2](docs/chapters/chapter-2.md) | **Strings** | ASCII/`<cctype>`, opposite-end pointers, fixed frequency arrays, LCP | 5 |
| [3](docs/chapters/chapter-3.md) | **Hashing** | Buckets/collisions/load factor, complement lookup, canonical keys, Top-K buckets, Boyer-Moore | 5 |
| [4](docs/chapters/chapter-4.md) | **Prefix Sum & Kadane** | 1-indexed sentinel, prefix + hash map, running min, Kadane, prefix/suffix product | 5 |
| [5](docs/chapters/chapter-5.md) | **Two Pointers** | Same-direction partition, backward merge, sorted pair/triplet sum, container bottleneck | 5 |
| [6](docs/chapters/chapter-6.md) | **Sorting & Intervals** | Bubble, Selection, Insertion, Merge, Quick, Heap, Counting, Radix, Quickselect, Dutch National Flag, Interval sweep | 5 |
| [7](docs/chapters/chapter-7.md) | **Matrix & Arrays** | Spiral boundaries, transpose + reverse grid rotation, cycle duplicate, next permutation, consecutive sequences | 5 |
| [8](docs/chapters/chapter-8.md) | **Sliding Window** | Fixed window, variable window, `matches` counter, stale-index guard, `maxFreq` | 5 |
| [9](docs/chapters/chapter-9.md) | **Binary Search** | Invariants, overflow-safe mid, rotated arrays, peak finding, 2D matrix, binary search on answer | 10 |
| [10](docs/chapters/chapter-10.md) | **Linked List** | Singly, Doubly & Circular lists, dummy sentinel, iterative/recursive reverse, fast/slow, Floyd cycle entry, Y-intersection, reorder | 10 |
| [11](docs/chapters/chapter-11.md) | **Stacks & Queues** | Stack (LIFO), Queue (FIFO), Circular Queue (ring buffer), Deque, 2-stack queue, Min Stack, RPN, decode string | 5 |
| [12](docs/chapters/chapter-12.md) | **Monotonic Stack** | Amortized stack proof, NGE/NSE variants, circular array scan, stock span, asteroid collision | 5 |
| [13](docs/chapters/chapter-13.md) | **Recursion & Backtracking** | Call stack, binary exponentiation, subsets, combinations, permutations, dedup, grid DFS | 10 |
| [14](docs/chapters/chapter-14.md) | **Trees & BSTs** | Pre/In/Post DFS, top-down vs bottom-up, BFS snapshots, BST bounds, LCA, rebuild from traversals | 15 |
| [15](docs/chapters/chapter-15.md) | **Heap / Priority Queue** | Array heap math, sift/heapify, comparator rules, Top-K, K-way merge, two-heap median | 5 |
| [16](docs/chapters/chapter-16.md) | **Greedy** | Exchange arguments, counterexamples, matching, jump frontiers, partition labels, gas station | 5 |
| [17](docs/chapters/chapter-17.md) | **Design & Trie** | Random-pointer clone, LRU Cache (`list::splice`), RandomizedSet, Trie, wildcard DFS | 5 |
| [18](docs/chapters/chapter-18.md) | **Graphs** | BFS/DFS, multi-source BFS, Kahn topo sort, DSU, Dijkstra, Bellman-Ford, Floyd-Warshall, Bipartite 2-color, Prim's & Kruskal's MST | 15 |
| [19](docs/chapters/chapter-19.md) | **Dynamic Programming** | Memo vs tab, 1D/circular DP, knapsack loop order, LIS, LCS, edit distance, 2D grid DP | 15 |
| [20](docs/chapters/chapter-20.md) | **Hard Capstone** | Trapping rain water, monotonic deque, largest histogram rectangle, minimum window substring, max tree path sum | 5 |

---

## Interactive Visualizers (29 Parameterized Types)

All visualizers share one multi-instance engine ([`assets/scripts/visualizer.js`](assets/scripts/visualizer.js)) with unique per-widget SVG IDs, keyboard navigation (`←` / `→` / `Home` / `End`), and minimal naked chevron controls (`‹` / `›`):

| Category | Visualizers |
| :--- | :--- |
| **Sorting & Arrays** | Sorting (`Bubble`, `Selection`, `Insertion`, `Merge`, `Quick`, `Heap`), Counting & Radix Sort, Prefix Sum, Kadane, Two Pointers, Sliding Window, Merge Intervals, Binary Search, Trapping Rain Water, Matrix Ops (`Spiral`, `Rotate`) |
| **Hashing & Linear** | Hashing (`Chaining`, `Linear Probing`), Linked List Reversal, Floyd Cycle Detection, Stack/Queue (`Stack`, `Queue`, `Circular Queue`, `Deque`), Monotonic Stack, Monotonic Deque, LRU Cache |
| **Trees, Heaps & Tries** | Tree Traversals (DFS / BFS toggle), Heap Sift, Backtracking Tree, Trie Insert |
| **Graphs & DP** | Graph Types (`Undirected`, `Directed`, `Weighted`, `Cyclic`), Dijkstra, Bellman-Ford, Kruskal & Prim MST, Multi-Source BFS (Grids / Islands), Topological Sort (Kahn), 1D DP Table, 2D LCS Grid |

---

## Cheat Sheet & DSA Sheet

- **[Cheat Sheet](docs/cheatsheet.md):** Constraints-to-complexity table, STL quick-lookup, 20-pattern trigger matrix, bare-function templates, compact 150-problem one-liner index, C++ pitfalls checklist, and a compact **Beyond the 150** reference table.
- **[DSA Sheet](docs/problems.md):** Interactive problem tracker in the web app with status chips (`Todo` / `Progress` / `Solved`), difficulty filters, company tag popovers, live search, and direct links to each chapter and solution.

---

## Running Locally

No build step or package install required:

```bash
python3 serve.py
# Open http://localhost:8000
```

Or with Node:

```bash
npx serve .
```

---

## Project Structure

```text
dsa-material/
├── index.html                  # Home view, SPA shell & problem tracker
├── serve.py                    # Local no-cache dev server
├── assets/
│   ├── images/                 # Cover, favicon, LeetCode icons
│   ├── scripts/                # router, nav, markdown, tracker, state, visualizer.js
│   └── styles/                 # variables, base, nav, markdown, tables, tracker, visualizer.css
└── docs/
    ├── index.md                # Notes directory (Chapters 0 to 20)
    ├── roadmap.md              # How to Use guide (linked from Home)
    ├── cheatsheet.md           # Last-minute STL, template & 150-problem sheet
    ├── problems.md             # 150-problem table grouped by pattern
    ├── problems.json           # Tracker metadata & exact 1..150 order
    ├── chapters/               # Chapters 0 to 20
    └── solutions/              # 150 bare-function C++ breakdowns with diagrams & visualizers
```

---

## Acknowledgments

- **Striver (take U forward)** for the SDE Sheet and clear algorithmic intuition.
- **NeetCode** for pattern-first problem curation.
- **LeetCode** for the problem platform.
