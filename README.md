<p align="center">
  <img src="assets/images/hero-title.svg" alt="DUNNO DSA: Visual-first C++ Handbook" width="820">
</p>

<p align="center">
  A clean, friendly, visual-first <strong>C++ Data Structures &amp; Algorithms</strong> handbook built for real coding interviews, including <strong>FAANG</strong> rounds.<br>
  Researched across <strong>1,000+ LeetCode problems</strong>, <strong>Reddit</strong> prep threads, <strong>Striver's SDE Sheet</strong>, and <strong>NeetCode 150</strong>.
</p>

<p align="center">
  <a href="https://dunno-dsa.vercel.app"><strong>🚀 Launch App</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/problems.md">📋 DSA Sheet</a>
  &nbsp;·&nbsp;
  <a href="docs/index.md">📘 Notes</a>
  &nbsp;·&nbsp;
  <a href="docs/cheatsheet.md">⚡ Cheat Sheet</a>
</p>

---

## ✨ Why This Exists

Getting ready for FAANG and top product interviews usually means bouncing between dozens of Reddit threads, bloated 500-question sheets, dry textbooks, and half-finished playlists.

**Dunno DSA** pulls the highest-signal patterns and complete A-to-Z fundamentals into one fast, consistent, zero-build textbook and web app so you actually *understand* why algorithms work instead of memorizing them.

---

## 📊 At a Glance

| Metric | Details |
| :--- | :--- |
| 📘 **21 A-to-Z Chapters** | From Big-O complexity and C++ STL all the way through sorting, linked lists, trees, heaps, graphs, shortest paths, MSTs, and DP |
| 🎯 **170 Ordered Problems** | `49` Easy · `101` Medium · `20` Hard, structured across `20` progressive patterns |
| 🖼️ **379 SVG Diagrams** | Crisp responsive vector diagrams and real matrix/DP grids with zero ASCII art (all 150 solutions + 21 chapters + cheat sheet) |
| 🎮 **126 Interactive Traces** | `29` parameterized algorithm visualizers with naked chevron controls (`‹` / `›`) and keyboard support (`←` / `→`) |
| 🎬 **139 Complete Walkthroughs + 31 Coming Soon** | Every solution pairs a tailored Example-1 diagram with its own live-verified YouTube walkthrough (`138` NeetCode + `12` curated alternatives) |
| 💻 **Pure Bare-Function C++** | Zero `class Solution` boilerplate (DS classes only where genuinely required), progressing Brute $\rightarrow$ Better $\rightarrow$ Optimal |
| 🔍 **Strict `15px` Reading Floor** | Uniform legibility across prose, code, tables, captions, and SVG labels in dark and light themes |
| ⚡ **Zero Build Step** | Pure HTML, CSS, and ES modules with KaTeX math, Prism highlighting, and localStorage progress saving |

---

## 🧭 How It's Organized

| Section | What You Do There |
| :--- | :--- |
| **🏠 Home** | Jump cleanly straight to **DSA Sheet**, **Notes**, or **Cheat Sheet** with a single theme toggle |
| **📋 DSA Sheet** | Track `Todo`, `Progress`, and `Solved` in your browser with live search, difficulty filters, and company tags |
| **📘 Notes (Ch 0 to 20)** | Read complete A-to-Z CS fundamentals with interactive visualizers embedded right where each concept is taught |
| **⚡ Cheat Sheet** | Last-minute revision: constraints-to-complexity, C++ STL quick-lookup, pattern triggers, templates, and a 150-problem one-liner index |

---

## 🎮 Interactive Visualizers (`29` Types)

Every visualizer runs on a single multi-instance engine ([`assets/scripts/visualizer.js`](assets/scripts/visualizer.js)) with unique per-widget SVG IDs, clean horizontal scrolling on mobile, and minimal naked chevrons (`‹` / `›`).

| Category | Interactive Visualizers |
| :--- | :--- |
| 🔢 **Sorting & Selection** | Sorting (`Bubble`, `Selection`, `Insertion`, `Merge`, `Quick`, `Heap` synced tree + array), Counting & Radix Sort |
| 📈 **Arrays, Windows & Matrices** | Prefix Sum, Kadane, Two Pointers, Sliding Window, Merge Intervals, Binary Search, Trapping Rain Water, Matrix Ops (`Spiral`, `Rotate 90°`) |
| 🔗 **Hashing & Linear** | Hashing (`Chaining`, `Linear Probing`), Linked List Reversal, Floyd Cycle Detection, Stack/Queue (`Stack`, `Queue`, `Circular Queue`, `Deque`), Monotonic Stack, Monotonic Deque, LRU Cache |
| 🌳 **Trees, Heaps & Tries** | Tree Traversals (Inorder DFS, Level-Order BFS), Heap Sift, Backtracking Tree, Trie Insert |
| 🗺️ **Graphs & DP** | Graph Types (`Undirected`, `Directed`, `Weighted`, `Cyclic`), Dijkstra, Bellman-Ford, Kruskal & Prim MST, Multi-Source BFS (Grids / Islands), Topological Sort (Kahn), 1D DP Table, 2D LCS Grid |

---

## 📚 Complete Curriculum (Ch 0 to 20)

| Ch | Topic | Core Coverage | Qs |
| :--- | :--- | :--- | :---: |
| [0](docs/chapters/chapter-0.md) | **C++ STL & Complexity** | Big-O / $\Omega$ / $\Theta$, recurrences, amortized analysis, STL containers & `<algorithm>` | Base |
| [1](docs/chapters/chapter-1.md) | **Arrays & Math** | Single-pass scans, compaction, 3-reverse rotation, digit math, overflow guards, XOR | 14 |
| [2](docs/chapters/chapter-2.md) | **Strings** | ASCII / `<cctype>`, opposite-end pointers, frequency arrays, LCP | 9 |
| [3](docs/chapters/chapter-3.md) | **Hashing** | Hash functions, chaining vs probing, load factor, canonical keys, Boyer-Moore | 6 |
| [4](docs/chapters/chapter-4.md) | **Prefix Sum & Kadane** | 1-indexed sentinel, prefix + map, running min, Kadane, prefix/suffix product | 5 |
| [5](docs/chapters/chapter-5.md) | **Two Pointers** | Same-dir partition, backward merge, sorted pair/triplet, container water | 5 |
| [6](docs/chapters/chapter-6.md) | **Sorting & Intervals** | 22 sorting algorithms + $\Omega(n \log n)$ lower bound (Bubble, Selection, Insertion, Shell, Merge, Quick, Heap, Counting, Radix, Bucket, Timsort/Introsort), STL sorts, Quickselect, DNF, Intervals | 6 |
| [7](docs/chapters/chapter-7.md) | **Matrix & Arrays** | Spiral bounds, 90°/180° rotation, cycle duplicate, next permutation, consecutive seq | 7 |
| [8](docs/chapters/chapter-8.md) | **Sliding Window** | Fixed & variable windows, `matches` counter, stale-index guard, `maxFreq` | 6 |
| [9](docs/chapters/chapter-9.md) | **Binary Search** | Invariants, overflow-safe mid, rotated arrays, peaks, 2D matrix, search on answer | 9 |
| [10](docs/chapters/chapter-10.md) | **Linked List** | Singly, Doubly & Circular lists, reverse, Floyd cycle entry, intersection, reorder | 10 |
| [11](docs/chapters/chapter-11.md) | **Stacks & Queues** | Stack, Queue, Circular Queue, Deque, 2-stack queue, Min Stack, RPN, decode | 5 |
| [12](docs/chapters/chapter-12.md) | **Monotonic Stack** | Amortized proof, NGE/NSE, circular scan, stock span, asteroid collision | 3 |
| [13](docs/chapters/chapter-13.md) | **Recursion & Backtracking** | Call stack, binary exp, subsets, combos, permutations, dedup, grid DFS | 10 |
| [14](docs/chapters/chapter-14.md) | **Trees & BSTs** | Tree classifications, DFS/BFS orders, BST search/insert/delete, LCA, rebuild | 16 |
| [15](docs/chapters/chapter-15.md) | **Heap / Priority Queue** | Array heap math, sift/heapify, Heap Sort, comparators, Top-K, K-way merge, median | 4 |
| [16](docs/chapters/chapter-16.md) | **Greedy** | Exchange arguments, counterexamples, matching, jumps, partitions, gas station | 4 |
| [17](docs/chapters/chapter-17.md) | **Design & Trie** | Random-pointer clone, LRU Cache (`list::splice`), RandomizedSet, Trie, wildcard DFS | 5 |
| [18](docs/chapters/chapter-18.md) | **Graphs** | Graph types, BFS/DFS, multi-source BFS, Kahn, DSU, Dijkstra, Bellman-Ford, Floyd-Warshall, Bipartite, MST | 10 |
| [19](docs/chapters/chapter-19.md) | **Dynamic Programming** | Memo vs tab, 1D/circular, knapsack, LIS, LCS, edit distance, 2D grid DP | 16 |
| [20](docs/chapters/chapter-20.md) | **Hard Capstone** | Trapping rain water, monotonic deque, histogram, min window, max tree path | 20 |

---

## 💡 Design Philosophy

| Principle | Why It Matters |
| :--- | :--- |
| **Visual First** | Diagrams and step traces appear right beside the idea, not buried at the bottom |
| **No Boilerplate** | Pure bare-function C++ lets you focus straight on logic and edge cases |
| **Interview-Ready Flow** | Every solution walks cleanly from Brute $\rightarrow$ Better $\rightarrow$ Optimal |
| **Zero Noise** | Flat `1px solid` borders, `15px` minimum text, dark & light mode, zero distracting fluff |

---

## 🚀 Quick Start

No bundler, no `npm install`, no build step:

```bash
python3 serve.py
# Open http://localhost:8000
```

Or with Node.js:

```bash
npx serve .
```

---

## 🗂️ Project Structure

```text
dsa-material/
├── index.html              # Home screen, SPA shell & problem tracker
├── serve.py                # Local no-cache dev server
├── assets/
│   ├── images/             # Wordmark hero SVG, favicon, LeetCode icons
│   ├── scripts/            # router, nav, markdown, tracker, state, visualizer.js
│   └── styles/             # variables, base, nav, markdown, tables, tracker, visualizer.css
└── docs/
    ├── index.md            # Notes directory (Chapters 0 to 20)
    ├── cheatsheet.md       # STL, templates, 150-problem one-liner sheet & pitfalls
    ├── problems.md         # 150-problem sheet grouped by pattern
    ├── problems.json       # Tracker metadata & exact 1..150 order
    ├── chapters/           # 21 complete A-to-Z chapters (0 to 20)
    └── solutions/          # 150 bare-function C++ solutions with diagrams & visualizers
```

---

## 🤝 Contributing

PRs and issues are genuinely welcome. Great places to jump in:
- 📝 Fixing typos, edge cases, or clarifying a tricky step
- 🎨 Improving an SVG diagram or adding a new visualizer mode
- 💻 Suggesting a cleaner bare-function C++ approach
- 📖 Expanding the **Beyond the 150** notes in the cheat sheet

---

## 🙏 Credits

<p align="center">
  Built and maintained by <a href="https://github.com/yashthorat7"><strong>yashthorat7</strong></a><br>
  Curated with insights from <strong>Reddit DSA communities</strong>, <strong>Striver (take U forward)</strong>, <strong>NeetCode</strong>, and <strong>LeetCode</strong>.
</p>

<p align="center">
  If <strong>Dunno DSA</strong> helps your prep, please <a href="https://github.com/yashthorat7/dsa-notes"><strong>⭐ star it on GitHub</strong></a>.
</p>
