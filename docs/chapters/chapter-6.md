# Chapter 6: Sorting & Intervals

> **Pattern 6 · 6 Problems · 6 Medium**

Imposing order turns global pairwise comparisons into local neighborhood checks. Once numbers or ranges are sorted, duplicates sit side by side, overlapping intervals collide only with the last merged block, and greedy choices collapse to a single sweep.

## Core Intuition

Comparing every interval against every other costs $O(n^2)$. Sort by **start time** to merge overlapping blocks in one sweep, or by **end time** to keep the maximum number of non-overlapping intervals.

> [!TIP]
> Pick the right sorting key before coding:
> - **Sort by start time** to **merge** or **sweep left-to-right** (`LC 56`, `LC 57`).
> - **Sort by end time** to **maximize non-overlapping intervals** (`LC 435`).

## When to Use This Pattern

| Cue in the Problem | Approach | Why / When NOT to Use |
| :--- | :--- | :--- |
| Sort arbitrary keys in $O(n \log n)$ worst-case | **Merge Sort** or **Heap Sort** | Use Counting/Radix Sort if keys are small bounded integers |
| Fast in-memory sort or $k$-th order statistic | **Quick Sort** / **Quickselect** | Worst-case $O(n^2)$ without randomized pivot |
| Exactly **3 distinct categories** (`0, 1, 2`) in 1 pass | **Dutch National Flag** | Does not generalize cheaply to $k$ arbitrary keys |
| Combine overlapping `[start, end]` ranges | Sort by **start**, linear merge | Do not re-sort already sorted disjoint input |
| Sorted disjoint intervals + **one new interval** | **3-phase linear scan** ($O(n)$) | Do not pay $O(n \log n)$ to re-sort |
| Remove **minimum** intervals to eliminate overlaps | Greedy: sort by **end time** | Sorting by start time or length fails on long early blocks |

## Sorting Foundations

### Five Core Sorting Properties

Evaluate every sorting algorithm along five independent axes before choosing it.

| Property | Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Stability** | Equal keys preserve their original relative order | Required for multi-key sorting and LSD Radix Sort passes |
| **In-Place** | Uses $O(1)$ auxiliary array space (or $O(\log n)$ stack) | Critical in tight-memory / embedded environments |
| **Adaptive** | Runs faster (often $O(n)$) when input is nearly sorted | Exploits low **inversions** (`i < j` with `a[i] > a[j]`) |
| **Comparison** | Inspects only pairwise `a[i] < a[j]` (strict weak ordering) | Works on any comparable type; see [Ch 2 Lexicographical Order](chapter-2.md#5-lexicographical-order-strings-arrays-permutations) |
| **Internal / External** | Fits in RAM vs. streams disk chunks via $k$-way min-heap | External Merge Sort scales past RAM (Ch 15) |

### Comparison Lower Bound: Ω(n log n) Decision Tree

Every comparison sort maps to a binary **decision tree** whose leaves represent all $n!$ possible input permutations. A binary tree of height $h$ has at most $2^h$ leaves, forcing a hard worst-case floor.

$$2^h \ge n! \implies h \ge \log_2(n!) = \Omega(n \log n) \quad\text{(Stirling: } \log_2(n!) \approx n \log_2 n - 1.44n\text{)}$$

<figure class="diagram-figure diagram-wide">
<svg width="760" height="212" viewBox="0 0 760 212" class="diagram-svg" role="img" aria-label="Binary decision tree for sorting 3 elements showing 6 permutation leaves and height ceil log2(6) = 3">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Decision Tree Lower Bound (n = 3): 3! = 6 Leaves ⇒ Height ≥ ⌈log₂(6)⌉ = 3</text>
  <line x1="380" y1="68" x2="210" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="380" y1="68" x2="550" y2="112" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="210" y1="128" x2="110" y2="170" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="210" y1="128" x2="310" y2="170" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="550" y1="128" x2="450" y2="170" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="550" y1="128" x2="650" y2="170" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="330" y="42" width="100" height="32" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="380" y="63" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">a &lt; b ?</text>
  <text x="274" y="84" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">Y</text>
  <text x="480" y="84" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">N</text>
  <rect x="160" y="102" width="100" height="30" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="210" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">b &lt; c ?</text>
  <rect x="500" y="102" width="100" height="30" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="550" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">a &lt; c ?</text>
  <rect x="54" y="164" width="112" height="30" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.3"/>
  <text x="110" y="184" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[a, b, c]</text>
  <rect x="228" y="164" width="164" height="30" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="310" y="184" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[a,c,b] / [c,a,b]</text>
  <rect x="404" y="164" width="112" height="30" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.3"/>
  <text x="460" y="184" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[b, a, c]</text>
  <rect x="568" y="164" width="164" height="30" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="650" y="184" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[b,c,a] / [c,b,a]</text>
</svg>
<figcaption>Each comparison splits remaining permutations in two; 1 more comparison resolves the 2-leaf branches at depth 3.</figcaption>
</figure>

> [!IMPORTANT]
> Only **non-comparison** sorts (Counting, Radix, Bucket, Pigeonhole) break $\Omega(n \log n)$ by indexing directly on key values or digits instead of pairwise `<`.

### Master Sorting Comparison Table

Compare all 23 sorting and selection algorithms across runtime, memory, and guarantees before diving into each dedicated section (`LC 912`).

| Algorithm | Tier | Best | Avg | Worst | Space | S/I/A | Best For |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **[Bubble Sort](#bubble-sort)** | Core | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Y/Y/Y | Teaching / tiny checks |
| **[Cocktail Shaker](#cocktail-shaker-sort)** | Int. | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Y/Y/Y | Fixes Bubble turtles |
| **[Comb Sort](#comb-sort)** | Int. | $O(n\log n)$ | $O(n^2/2^p)$ | $O(n^2)$ | $O(1)$ | N/Y/N | Gap-shrinking Bubble |
| **[Selection Sort](#selection-sort)** | Core | $O(n^2)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | N/Y/N | Min swaps ($\le n-1$) |
| **[Insertion Sort](#insertion-sort)** | Core | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Y/Y/Y | Tiny ($n\le 32$) / online |
| **[Binary Insertion](#binary-insertion-sort)** | Int. | $O(n\log n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Y/Y/P | Costly comparisons |
| **[Shell Sort](#shell-sort)** | Int. | $O(n\log n)$ | Gap-dep. | $O(n^2)$ | $O(1)$ | N/Y/Y | Iterative, low memory |
| **[Merge (Top-Down)](#merge-sort-top-down)** | Core | $O(n\log n)$ | $O(n\log n)$ | $O(n\log n)$ | $O(n)$ | Y/N/N | Stable worst-case |
| **[Merge (Bottom-Up)](#merge-sort-bottom-up-iterative)** | Int. | $O(n\log n)$ | $O(n\log n)$ | $O(n\log n)$ | $O(n)$† | Y/N†/N | Linked lists (`LC 148`) |
| **[Quick (Lomuto)](#quick-sort-lomuto-partition)** | Core | $O(n\log n)$ | $O(n\log n)$ | $O(n^2)$ | $O(\log n)$ | N/Y/N | Simple pivot scheme |
| **[Quick (Hoare)](#quick-sort-hoare-partition)** | Int. | $O(n\log n)$ | $O(n\log n)$ | $O(n^2)$ | $O(\log n)$ | N/Y/N | ~3× fewer swaps |
| **[Quick (3-Way)](#quick-sort-3-way-dutch-national-flag)** | Int. | $O(n)$ | $O(n\log n)$ | $O(n^2)$ | $O(\log n)$ | N/Y/D | Many duplicate keys |
| **[Heap Sort](#heap-sort)** | Core | $O(n\log n)$ | $O(n\log n)$ | $O(n\log n)$ | $O(1)$ | N/Y/N | $O(1)$ space worst-case |
| **[Counting Sort](#counting-sort-stable)** | Core | $O(n+K)$ | $O(n+K)$ | $O(n+K)$ | $O(n+K)$ | Y/N/N | Small integer range $K$ |
| **[Radix (LSD)](#radix-sort-lsd-signed-safe)** | Int. | $O(d(n+b))$ | $O(d(n+b))$ | $O(d(n+b))$ | $O(n+b)$ | Y/N/N | Fixed-width integers |
| **[Radix (MSD)](#radix-sort-msd-strings)** | Adv. | $O(n)$ | $O(d(n+b))$ | $O(d(n+b))$ | $O(n+db)$ | Y*/N/N | Variable-length strings |
| **[Bucket Sort](#bucket-sort)** | Int. | $O(n+k)$ | $O(n+k)$ | $O(n^2)$ | $O(n+k)$ | Y*/N/N | Uniform floats `[0,1)` |
| **[Cycle Sort](#cycle-sort)** | Adv. | $O(n^2)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | N/Y/N | Min memory writes |
| **[Timsort](#timsort)** | Int. | $O(n)$ | $O(n\log n)$ | $O(n\log n)$ | $O(n)$ | Y/N/Y | Python / Java objects |
| **[Introsort](#introsort)** | Int. | $O(n\log n)$ | $O(n\log n)$ | $O(n\log n)$ | $O(\log n)$ | N/Y/N | C++ `std::sort` hybrid |
| **[Pigeonhole Sort](#pigeonhole-sort)** | Adv. | $O(n+K)$ | $O(n+K)$ | $O(n+K)$ | $O(n+K)$ | Y/N/N | Small $K$ + payloads |
| **[Pancake Sort](#pancake-sort)** | Adv. | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | N/Y/N | Prefix flips (`LC 969`) |
| **[Quickselect](#quickselect)** | Int. | $O(n)$ | $O(n)$ | $O(n^2)$ | $O(1)$ | N/Y/N | $k$-th item (`LC 215`) |

*Legend: **S/I/A** = Stable / In-Place / Adaptive (`Y` = yes, `N` = no, `P` = partial, `D` = duplicate-adaptive, `*` = if bucket/sub-sort is stable, `†` = $O(1)$ in-place on linked lists). **Tier**: `Core`, `Int.` (Intermediate), `Adv.` (Advanced). Shell Sort improves to $O(n^{4/3})$ with Knuth/Sedgewick gaps.*

## Elementary & Gap-Based Sorts

### Bubble Sort

> **Tier:** `Core`

Bubble Sort repeatedly compares adjacent pairs `a[j]` and `a[j + 1]`, swapping any out-of-order pair so the largest unsorted value floats to the right end each pass — **like heavy air bubbles rising to the top of a glass**. A `swapped` flag stops early in $O(n)$ once the array is sorted.

<div class="viz-widget" data-viz="sorting" data-mode="bubble"></div>

Trace on `[5, 1, 4, 2, 8]`:

| Pass `i` | Array After Pass | Locked Tail | `swapped` |
| :---: | :--- | :--- | :---: |
| Init | `[5, 1, 4, 2, 8]` | `[]` | — |
| `0` | `[1, 4, 2, 5, 8]` | `[8]` | `true` |
| `1` | `[1, 2, 4, 5, 8]` | `[5, 8]` | `true` |
| `2` | `[1, 2, 4, 5, 8]` | `[4, 5, 8]` | `false` (stop) |

```cpp
void bubbleSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j) {
            if (a[j] > a[j + 1]) {
                swap(a[j], a[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break; // early exit when already sorted
    }
}
```

**Code walkthrough:**
- **Inner bound `n - 1 - i`:** After pass `i`, the last `i` elements are locked in final order and never re-checked.
- **Early exit `swapped`:** Drops already-sorted inputs from $O(n^2)$ down to **$O(n)$** in one clean sweep.
- **Complexity:** $O(n)$ best · $O(n^2)$ avg/worst · $O(1)$ space · Stable · In-place.
- **Pitfall:** Using `>=` instead of `>` breaks stability by swapping equal neighbors unnecessarily.

### Cocktail Shaker Sort

> **Tier:** `Intermediate`

Cocktail Shaker Sort runs Bubble Sort in **both directions**: sweeping left-to-right pushes the maximum to `hi`, then right-to-left sinks the minimum to `lo` — **like shaking a bottle back and forth so sediment settles at both ends**. This eliminates Bubble Sort's "turtle" bottleneck, where a tiny value at the far right crawls left by only 1 slot per pass.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="176" viewBox="0 0 760 176" class="diagram-svg" role="img" aria-label="Cocktail Shaker Sort bidirectional sweep pushing max right and sinking min left">
  <defs>
    <marker id="ch06-cocktail-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Bidirectional Pass Eliminates Right-Side "Turtles"</text>
  <rect x="60" y="54" width="116" height="40" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="118" y="79" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">sorted lo</text>
  <rect x="184" y="54" width="392" height="40" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="380" y="79" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[lo .. hi]  active window</text>
  <rect x="584" y="54" width="116" height="40" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="642" y="79" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">sorted hi</text>
  <line x1="196" y1="116" x2="564" y2="116" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch06-cocktail-arr)"/>
  <text x="380" y="135" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">1. Forward: bubble max to hi, then hi--</text>
  <line x1="564" y1="150" x2="196" y2="150" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch06-cocktail-arr)"/>
  <text x="380" y="169" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">2. Backward: sink min to lo, then lo++</text>
</svg>
<figcaption>Each full cycle locks both the largest and smallest remaining elements at the boundaries.</figcaption>
</figure>

Trace on `[5, 1, 4, 2, 8, 0]`:

| Step | Range `[lo..hi]` | Array After Sweep | Locked Ends |
| :--- | :---: | :--- | :--- |
| Forward 1 | `[0..5]` | `[1, 4, 2, 5, 0, 8]` | `hi`: `[8]` |
| Backward 1 | `[0..4]` | `[0, 1, 4, 2, 5, 8]` | `lo`: `[0]` |
| Forward 2 | `[1..4]` | `[0, 1, 2, 4, 5, 8]` | `hi`: `[5, 8]` |
| Backward 2 | `[1..3]` | `[0, 1, 2, 4, 5, 8]` | `swapped = false` (stop) |

```cpp
void cocktailShakerSort(vector<int>& a) {
    int lo = 0, hi = static_cast<int>(a.size()) - 1;
    bool swapped = true;
    while (swapped) {
        swapped = false;
        for (int i = lo; i < hi; ++i) {         // bubble max right
            if (a[i] > a[i + 1]) { swap(a[i], a[i + 1]); swapped = true; }
        }
        if (!swapped) break;
        swapped = false;
        --hi;
        for (int i = hi; i > lo; --i) {         // sink min left (kills turtles)
            if (a[i - 1] > a[i]) { swap(a[i - 1], a[i]); swapped = true; }
        }
        ++lo;
    }
}
```

**Code walkthrough:**
- **Shrink both ends:** Forward pass locks `hi--` (largest); backward pass locks `lo++` (smallest).
- **Mid-cycle exit:** Checking `if (!swapped) break;` after the forward pass skips an extra backward scan on sorted data.
- **Complexity:** $O(n)$ best · $O(n^2)$ avg/worst · $O(1)$ space · Stable · In-place.
- **Pitfall:** Forgetting `--hi` before the backward loop re-compares the already-settled maximum.

### Comb Sort

> **Tier:** `Intermediate`

Comb Sort compares elements separated by a `gap` starting at `n` and shrinking by factor `1.3` each pass (`gap = max(1, gap * 10 / 13)`) — **like running wide-toothed hairbrush strokes before a fine-tooth comb**. Large gaps teleport small values leftward in big jumps before finishing with adjacent `gap = 1` Bubble Sort.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="172" viewBox="0 0 760 172" class="diagram-svg" role="img" aria-label="Comb Sort comparing elements across shrinking gaps of 4, 3, 2, 1">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Comb Sort: Shrink Gap by 1.3 Until gap = 1 and !swapped</text>
  <rect x="64" y="64" width="84" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="106" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">a[0]</text>
  <rect x="164" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="206" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a[1]</text>
  <rect x="264" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="306" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a[2]</text>
  <rect x="364" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="406" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a[3]</text>
  <rect x="464" y="64" width="84" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="506" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">a[4]</text>
  <rect x="564" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="606" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a[5]</text>
  <path d="M 106 64 Q 306 28 506 64" fill="none" stroke="var(--accent-color)" stroke-width="2"/>
  <text x="306" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">gap = 4 (n = 6)</text>
  <path d="M 206 108 Q 406 144 606 108" fill="none" stroke="var(--text-secondary)" stroke-width="1.6" stroke-dasharray="5 4"/>
  <text x="406" y="156" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Next gaps: floor(4×10/13) = 3 → 2 → 1</text>
</svg>
<figcaption>Long-range swaps kill turtles in O(1) passes before the final adjacent pass cleans up.</figcaption>
</figure>

Trace on `[8, 4, 1, 56, 3, -44]` (`n = 6`):

| Pass | `gap` | Array After Pass | `swapped` |
| :---: | :---: | :--- | :---: |
| Init | `6` | `[8, 4, 1, 56, 3, -44]` | `true` |
| 1 | `4` | `[3, -44, 1, 56, 8, 4]` | `true` |
| 2 | `3` | `[3, -44, 1, 56, 8, 4]` | `false` |
| 3 | `2` | `[1, -44, 3, 4, 8, 56]` | `true` |
| 4 | `1` | `[-44, 1, 3, 4, 8, 56]` | `true` |
| 5 | `1` | `[-44, 1, 3, 4, 8, 56]` | `false` (stop) |

```cpp
void combSort(vector<int>& a) {
    int n = static_cast<int>(a.size()), gap = n;
    bool swapped = true;
    while (gap > 1 || swapped) {
        gap = max(1, (gap * 10) / 13);          // shrink factor ~1.3
        swapped = false;
        for (int i = 0; i + gap < n; ++i) {
            if (a[i] > a[i + gap]) {
                swap(a[i], a[i + gap]);
                swapped = true;
            }
        }
    }
}
```

**Code walkthrough:**
- **Shrink factor `10 / 13`:** Empirically (~`1.3`) eliminates turtles rapidly before finishing with adjacent `gap = 1` swaps.
- **Termination `gap > 1 || swapped`:** Ensures at least one clean `gap = 1` pass confirms full sorted order.
- **Complexity:** $O(n\log n)$ best · $O(n^2/2^p)$ avg · $O(n^2)$ worst · $O(1)$ space · Unstable · In-place.
- **Pitfall:** Stopping as soon as `gap == 1` without checking `!swapped` leaves adjacent inversions behind.

### Selection Sort

> **Tier:** `Core`

Selection Sort partitions the array into a sorted prefix `[0, i)` and an unsorted suffix `[i, n)` — **like scanning a hand of books for the shortest spine and placing it on the left shelf once**. Each pass finds `minIdx` in the suffix and performs **at most one swap** into position `i`.

<div class="viz-widget" data-viz="sorting" data-mode="selection"></div>

Trace on `[64, 25, 12, 22, 11]`:

| Pass `i` | `minIdx` (val) | Swap | Array After Pass |
| :---: | :---: | :---: | :--- |
| `0` | `4` (`11`) | `a[0] ↔ a[4]` | `[11, 25, 12, 22, 64]` |
| `1` | `2` (`12`) | `a[1] ↔ a[2]` | `[11, 12, 25, 22, 64]` |
| `2` | `3` (`22`) | `a[2] ↔ a[3]` | `[11, 12, 22, 25, 64]` |
| `3` | `3` (`25`) | none | `[11, 12, 22, 25, 64]` |

```cpp
void selectionSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;
        for (int j = i + 1; j < n; ++j)
            if (a[j] < a[minIdx]) minIdx = j;
        if (minIdx != i) swap(a[i], a[minIdx]); // at most n - 1 swaps
    }
}
```

**Code walkthrough:**
- **Guard `if (minIdx != i)`:** Skips self-swaps so total writes stay capped at **$n - 1$ swaps**.
- **Always scans suffix:** Non-adaptive — performs $\approx n^2/2$ comparisons even on sorted input.
- **Complexity:** $\Theta(n^2)$ all cases · $O(1)$ space · Unstable · In-place.
- **Pitfall:** Long-distance swaps across equal keys reorder duplicates, breaking stability.

### Insertion Sort

> **Tier:** `Core`

Insertion Sort grows a sorted prefix `[0, i)` one element at a time — **exactly how most people sort playing cards in their hand**: pick the next card, slide bigger cards right, and tuck it into the gap. Runtime is $O(n + I)$ for $I$ inversions, making it ideal for tiny or nearly-sorted data.

<div class="viz-widget" data-viz="sorting" data-mode="insertion"></div>

Trace on `[5, 2, 4, 6, 1]`:

| `i` | `key` | Shifts | Array After Insert |
| :---: | :---: | :---: | :--- |
| `1` | `2` | `5 → [1]` | `[2, 5, 4, 6, 1]` |
| `2` | `4` | `5 → [2]` | `[2, 4, 5, 6, 1]` |
| `3` | `6` | none | `[2, 4, 5, 6, 1]` |
| `4` | `1` | `2,4,5,6 → +1` | `[1, 2, 4, 5, 6]` |

```cpp
void insertionSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = 1; i < n; ++i) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            --j;
        }
        a[j + 1] = key;
    }
}
```

**Code walkthrough:**
- **Shift instead of swap:** Saves `key` once and shifts strictly larger items right by 1, doing half the writes of adjacent swaps.
- **Strict `a[j] > key`:** Preserves stability by stopping behind equal keys already in `[0..i)`.
- **Complexity:** $O(n)$ best · $O(n^2)$ avg/worst ($O(n + I)$ for $I$ inversions) · $O(1)$ space · Stable · In-place.
- **Pitfall:** Using `>=` pushes equal keys past earlier copies and breaks stability.

### Binary Insertion Sort

> **Tier:** `Intermediate`

Binary Insertion Sort replaces the linear scan in Insertion Sort with `upper_bound` on `[0, i)` — **like opening a dictionary straight to the middle instead of flipping every card** to locate the insertion slot in $O(\log i)$ comparisons. Using `upper_bound` preserves **stability**, though shifting elements right still costs $O(n^2)$.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="172" viewBox="0 0 760 172" class="diagram-svg" role="img" aria-label="Binary Insertion Sort using upper_bound to find insertion position then shifting right">
  <defs>
    <marker id="ch06-bins-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Binary Search O(log i) Comparisons + Linear Shift O(i)</text>
  <rect x="64" y="54" width="120" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="124" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">≤ key</text>
  <rect x="192" y="54" width="248" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="316" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">&gt; key  (shift right +1)</text>
  <rect x="468" y="54" width="96" height="44" rx="6" fill="var(--accent-color)"/>
  <text x="516" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">key=a[i]</text>
  <rect x="576" y="54" width="120" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.3"/>
  <text x="636" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">unseen</text>
  <line x1="188" y1="126" x2="188" y2="102" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch06-bins-arr)"/>
  <text x="188" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">pos = upper_bound</text>
  <path d="M 516 98 Q 352 152 194 102" fill="none" stroke="var(--text-secondary)" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="415" y="148" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">place key stably after equals</text>
</svg>
<figcaption>Total comparisons drop to O(n log n); total writes remain O(n²).</figcaption>
</figure>

Trace on `[3, 7, 4, 3, 2]`:

| `i` | `key` | `pos` (`upper_bound`) | Array After Shift & Insert |
| :---: | :---: | :---: | :--- |
| `1` | `7` | `1` | `[3, 7, 4, 3, 2]` |
| `2` | `4` | `1` | `[3, 4, 7, 3, 2]` |
| `3` | `3` | `1` (after existing `3`) | `[3, 3, 4, 7, 2]` |
| `4` | `2` | `0` | `[2, 3, 3, 4, 7]` |

```cpp
void binaryInsertionSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = 1; i < n; ++i) {
        int key = a[i];
        // upper_bound finds first > key, preserving stability
        int pos = static_cast<int>(upper_bound(a.begin(), a.begin() + i, key) - a.begin());
        for (int j = i; j > pos; --j) a[j] = a[j - 1];
        a[pos] = key;
    }
}
```

**Code walkthrough:**
- **Why `upper_bound` (not `lower_bound`):** Lands after the last equal key already in `[0..i)`, preserving **stability**.
- **Hybrid trade-off:** Comparisons drop to $O(n\log n)$, while element shifts remain $O(n^2)$.
- **Complexity:** $O(n\log n)$ comparisons · $O(n^2)$ moves · $O(1)$ space · Stable · In-place.
- **Pitfall:** Only worthwhile when comparisons are far costlier than copying/moving elements.

### Shell Sort

> **Tier:** `Intermediate`

Shell Sort generalizes Insertion Sort by running **$g$-sorted** insertion passes across a decreasing gap sequence (`n/2, n/4, ..., 1`) — **like rough-sorting long leaps first so the final tidy-up barely lifts a finger**. Early large gaps move far-out-of-place elements cheaply so the final `gap = 1` pass finishes in nearly $O(n)$.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="172" viewBox="0 0 760 172" class="diagram-svg" role="img" aria-label="Shell Sort interleaving sub-arrays at gap 3 before final gap 1 pass">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Shell Sort (gap = 3): Insertion-Sort 3 Interleaved Subsequences</text>
  <rect x="44" y="64" width="84" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="86" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[0] 9</text>
  <rect x="144" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="186" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[1] 8</text>
  <rect x="244" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="286" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[2] 3</text>
  <rect x="344" y="64" width="84" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="386" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[3] 7</text>
  <rect x="444" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="486" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[4] 5</text>
  <rect x="544" y="64" width="84" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="586" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[5] 6</text>
  <rect x="644" y="64" width="84" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="686" y="91" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[6] 4</text>
  <path d="M 86 64 Q 236 28 386 64 Q 536 28 686 64" fill="none" stroke="var(--accent-color)" stroke-width="1.8"/>
  <path d="M 186 108 Q 336 144 486 108" fill="none" stroke="var(--text-secondary)" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="380" y="156" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Chain 0: {9, 7, 4} → {4, 7, 9} · Chain 1: {8, 5} → {5, 8} · Chain 2: {3, 6} → {3, 6}</text>
</svg>
<figcaption>Better gap sequences (Knuth 1, 4, 13, 40... or Ciura) improve worst-case bounds beyond O(n²).</figcaption>
</figure>

Trace on `[9, 8, 3, 7, 5, 6, 4]` (`n = 7`):

| `gap` | Pass Description | Array After Pass |
| :---: | :--- | :--- |
| Init | unsorted | `[9, 8, 3, 7, 5, 6, 4]` |
| `3` | 3-sort indices `(0,3,6), (1,4), (2,5)` | `[4, 5, 3, 7, 8, 6, 9]` |
| `1` | standard insertion (nearly sorted!) | `[3, 4, 5, 6, 7, 8, 9]` |

```cpp
void shellSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int gap = n / 2; gap > 0; gap /= 2) {  // gap-sorted insertion passes
        for (int i = gap; i < n; ++i) {
            int key = a[i], j = i;
            while (j >= gap && a[j - gap] > key) {
                a[j] = a[j - gap];
                j -= gap;
            }
            a[j] = key;
        }
    }
}
```

**Code walkthrough:**
- **Gap-sorted invariant:** Each pass insertion-sorts elements spaced `gap` apart, shrinking `gap` down to `1`.
- **Why `gap = 1` is fast:** Earlier wide passes remove long-range inversions so the final pass runs in nearly $O(n)$.
- **Complexity:** $O(n\log n)$ best · $O(n^2)$ worst (`n/2` gaps; $O(n^{4/3})$ with Knuth/Sedgewick) · $O(1)$ space · Unstable.
- **Pitfall:** Even-only gap sequences before `1` keep odd/even subarrays isolated until the very last pass.

## Divide-and-Conquer & Heap Sorts

### Merge Sort — Top-Down

> **Tier:** `Core`

Top-Down Merge Sort splits `[l, r]` at `m = l + (r - l) / 2` down to single elements, then zips sorted halves back together — **like splitting a giant deck among friends and riffle-merging two neat stacks**. Picking `<=` from the left half on ties guarantees **stability** and $\Theta(n \log n)$ time in every case.

<div class="viz-widget" data-viz="sorting" data-mode="merge"></div>

Trace on `[38, 27, 43, 3]`:

| Depth / Action | Left Half | Right Half | Merged Range |
| :--- | :--- | :--- | :--- |
| Merge `[0..1]` | `[38]` | `[27]` | `[27, 38]` |
| Merge `[2..3]` | `[43]` | `[3]` | `[3, 43]` |
| Merge `[0..3]` | `[27, 38]` | `[3, 43]` | `[3, 27, 38, 43]` |

```cpp
void mergeRange(vector<int>& a, int l, int m, int r, vector<int>& buf) {
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r)
        buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++]; // <= keeps stability
    while (i <= m) buf[k++] = a[i++];
    while (j <= r) buf[k++] = a[j++];
    for (int t = l; t <= r; ++t) a[t] = buf[t];
}

void mergeSortTopDown(vector<int>& a, int l, int r, vector<int>& buf) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSortTopDown(a, l, m, buf);
    mergeSortTopDown(a, m + 1, r, buf);
    mergeRange(a, l, m, r, buf);
}
```

**Code walkthrough:**
- **Single shared `buf`:** Passing `buf` by reference avoids allocating $O(n)$ memory on every recursive call.
- **Stability `a[i] <= a[j]`:** Ties always draw from the left half first, preserving original order.
- **Complexity:** $\Theta(n\log n)$ all cases · $O(n)$ space · Stable · Not in-place.
- **Pitfall:** Computing `(l + r) / 2` can overflow large indices; always use `l + (r - l) / 2`.

### Merge Sort — Bottom-Up Iterative

> **Tier:** `Intermediate`

Bottom-Up Merge Sort removes recursion entirely by merging adjacent runs of width `1, 2, 4, 8, ...` across the array. It is the canonical algorithm for **linked lists** (`LC 148`), achieving $O(n \log n)$ time with $O(1)$ extra space when splicing node pointers.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="196" viewBox="0 0 760 196" class="diagram-svg" role="img" aria-label="Bottom-Up Merge Sort doubling run widths 1, 2, 4">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Iterative Run Doubling: width = 1 → 2 → 4 (Zero Recursion)</text>
  <text x="84" y="64" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">w=1</text>
  <rect x="104" y="42" width="128" height="32" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="168" y="63" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[38] [27]</text>
  <rect x="248" y="42" width="128" height="32" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="312" y="63" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[43] [3]</text>
  <rect x="392" y="42" width="128" height="32" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="456" y="63" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[9] [82]</text>
  <rect x="536" y="42" width="128" height="32" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="600" y="63" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[10] [1]</text>
  <text x="84" y="116" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">w=2</text>
  <rect x="104" y="94" width="272" height="32" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="240" y="115" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[27, 38]  +  [3, 43]</text>
  <rect x="392" y="94" width="272" height="32" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="528" y="115" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[9, 82]  +  [1, 10]</text>
  <text x="84" y="168" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">w=4</text>
  <rect x="104" y="146" width="560" height="34" rx="5" fill="var(--accent-color)"/>
  <text x="384" y="168" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[1, 3, 9, 10, 27, 38, 43, 82]</text>
</svg>
<figcaption>Each pass doubles run width; an odd tail run shorter than width stays intact until the next doubling.</figcaption>
</figure>

Trace on `[38, 27, 43, 3, 9]`:

| `width` | Merged Subarrays | Array After Pass |
| :---: | :--- | :--- |
| `1` | `[0..1]`, `[2..3]` (`[4]` untouched) | `[27, 38, 3, 43, 9]` |
| `2` | `[0..3]` (`[4]` untouched) | `[3, 27, 38, 43, 9]` |
| `4` | `[0..4]` | `[3, 9, 27, 38, 43]` |

```cpp
void mergeSortBottomUp(vector<int>& a) {
    int n = static_cast<int>(a.size());
    vector<int> buf(n);
    for (int width = 1; width < n; width *= 2) {
        for (int l = 0; l < n - width; l += 2 * width) {
            int m = l + width - 1;
            int r = min(l + 2 * width - 1, n - 1);
            int i = l, j = m + 1, k = l;
            while (i <= m && j <= r)
                buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
            while (i <= m) buf[k++] = a[i++];
            while (j <= r) buf[k++] = a[j++];
            for (int t = l; t <= r; ++t) a[t] = buf[t];
        }
    }
}
```

**Code walkthrough:**
- **Loop bound `l < n - width`:** Skips orphaned tail chunks that have no right sibling to merge with.
- **Clamp `r = min(l + 2 * width - 1, n - 1)`:** Handles non-power-of-two array lengths safely.
- **Complexity:** $\Theta(n\log n)$ all cases · $O(n)$ array space ($O(1)$ on linked lists) · Stable.
- **Pitfall:** On linked lists, rewire `next` pointers instead of copying into `buf` to keep $O(1)$ space.

### Quick Sort — Lomuto Partition

> **Tier:** `Core`

Lomuto Partition chooses a randomized pivot, parks it at `r`, and sweeps `j` from `l` to `r - 1` while `i` tracks the end of the `< pivot` prefix. Swapping `a[i]` and `a[r]` places the pivot at its **exact final index `i`**, so recursion excludes `p`.

<div class="viz-widget" data-viz="sorting" data-mode="quick"></div>

Trace of `partitionLomuto` on `[8, 3, 7, 4, 5]` with `pivot = 5` at index `4`:

| `j` | `a[j] < 5`? | Action | Array | `i` |
| :---: | :---: | :--- | :--- | :---: |
| `0` | `8 < 5` no | skip | `[8, 3, 7, 4, 5]` | `0` |
| `1` | `3 < 5` yes | swap `a[0], a[1]` | `[3, 8, 7, 4, 5]` | `1` |
| `2` | `7 < 5` no | skip | `[3, 8, 7, 4, 5]` | `1` |
| `3` | `4 < 5` yes | swap `a[1], a[3]` | `[3, 4, 7, 8, 5]` | `2` |
| End | — | swap `a[2], a[4]` | `[3, 4, 5, 8, 7]` | return `2` |

```cpp
int partitionLomuto(vector<int>& a, int l, int r) {
    int pIdx = l + rand() % (r - l + 1);
    swap(a[pIdx], a[r]);
    int pivot = a[r], i = l;
    for (int j = l; j < r; ++j)
        if (a[j] < pivot) swap(a[i++], a[j]);
    swap(a[i], a[r]);
    return i;
}

void quickSortLomuto(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int p = partitionLomuto(a, l, r);
    quickSortLomuto(a, l, p - 1);
    quickSortLomuto(a, p + 1, r);
}
```

**Code walkthrough:**
- **Invariant `[l..i)`:** Every element strictly before `i` is `< pivot`; `a[i..j)` holds `>= pivot`.
- **Randomized pivot:** Defeats $O(n^2)$ worst-case on sorted/reverse inputs.
- **Complexity:** $O(n\log n)$ avg · $O(n^2)$ worst · $O(\log n)$ stack · Unstable · In-place.
- **Pitfall:** Degrades to $O(n^2)$ when all elements are equal because `< pivot` never advances `i`.

### Quick Sort — Hoare Partition

> **Tier:** `Intermediate`

Hoare Partition walks two pointers inward from `l - 1` and `r + 1`, swapping inversions until they cross. It performs roughly **3× fewer swaps** than Lomuto and balances all-equal inputs evenly — but the pivot is **not** guaranteed to sit at `p`, so recurse on **`[l, p]` and `[p + 1, r]`**.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="176" viewBox="0 0 760 176" class="diagram-svg" role="img" aria-label="Comparing Lomuto, Hoare, and 3-Way Dutch National Flag Quick Sort partitions">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Quick Sort Partition Schemes Compared</text>
  <rect x="20" y="42" width="228" height="114" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="134" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Lomuto</text>
  <text x="134" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[ &lt;p | ≥p | p ]</text>
  <text x="134" y="122" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Pivot lands at p</text>
  <text x="134" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">[l..p-1], [p+1..r]</text>
  <rect x="266" y="42" width="228" height="114" rx="7" fill="var(--accent-color)" fill-opacity="0.12" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="380" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Hoare</text>
  <text x="380" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[ ≤p  |  ≥p ]</text>
  <text x="380" y="122" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">~3× fewer swaps</text>
  <text x="380" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">[l..p], [p+1..r]</text>
  <rect x="512" y="42" width="228" height="114" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="626" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">3-Way (DNF)</text>
  <text x="626" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[ &lt;p | ==p | &gt;p ]</text>
  <text x="626" y="122" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">O(n) on duplicates</text>
  <text x="626" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">[l..lt-1], [gt+1..r]</text>
</svg>
<figcaption>Notice the recursion bounds: Hoare includes p in the left half, Lomuto excludes p, and 3-Way excludes the entire ==p band.</figcaption>
</figure>

Trace of `partitionHoare` on `[5, 3, 8, 4, 2, 7]` with `pivot = 5`:

| Iteration | Stopped `i` | Stopped `j` | Action | Array |
| :---: | :---: | :---: | :--- | :--- |
| 1 | `0` (`5`) | `4` (`2`) | swap `a[0], a[4]` | `[2, 3, 8, 4, 5, 7]` |
| 2 | `2` (`8`) | `3` (`4`) | swap `a[2], a[3]` | `[2, 3, 4, 8, 5, 7]` |
| 3 | `3` (`8`) | `2` (`4`) | `i >= j` → return `2` | Recurse `[0..2]`, `[3..5]` |

```cpp
int partitionHoare(vector<int>& a, int l, int r) {
    int pivot = a[l + rand() % (r - l + 1)];
    int i = l - 1, j = r + 1;
    while (true) {
        do { ++i; } while (a[i] < pivot);
        do { --j; } while (a[j] > pivot);
        if (i >= j) return j;
        swap(a[i], a[j]);
    }
}

void quickSortHoare(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int p = partitionHoare(a, l, r);
    quickSortHoare(a, l, p);                    // NOTE: p stays in left half
    quickSortHoare(a, p + 1, r);
}
```

**Code walkthrough:**
- **Why `l - 1` and `r + 1`:** Pre-increment/decrement `do...while` loops ensure pointers always move after each swap.
- **Recursion bounds `[l, p]` and `[p + 1, r]`:** Unlike Lomuto, the pivot may sit anywhere inside either half.
- **Complexity:** $O(n\log n)$ avg · $O(n^2)$ worst · $O(\log n)$ stack · Unstable · In-place (~3× fewer swaps than Lomuto).
- **Pitfall:** Recursing on `[l, p - 1]` silently drops `a[p]` and produces wrong output.

### Quick Sort — 3-Way / Dutch National Flag

> **Tier:** `Intermediate`

3-Way Quick Sort splits `[l, r]` into `< pivot`, `== pivot`, and `> pivot` bands in a single pass using `(lt, i, gt)`. Every element equal to `pivot` lands in its final band and is skipped by both recursive calls, solving all-equal arrays in **$O(n)$**.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="168" viewBox="0 0 760 168" class="diagram-svg" role="img" aria-label="3-Way Quick Sort bands with lt, i, and gt pointers">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">3-Way Partition: Skip the Entire [lt..gt] Equal Band</text>
  <rect x="28" y="48" width="168" height="46" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="112" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[l .. lt-1] &lt; p</text>
  <rect x="208" y="48" width="176" height="46" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="296" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">[lt .. i-1] == p</text>
  <rect x="396" y="48" width="152" height="46" rx="6" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="472" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[i .. gt] ???</text>
  <rect x="560" y="48" width="172" height="46" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="646" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[gt+1 .. r] &gt; p</text>
  <text x="196" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">&lt;p: swap(lt++, i++)</text>
  <text x="396" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">==p: i++</text>
  <text x="580" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">&gt;p: swap(i, gt--) (stay)</text>
  <text x="380" y="152" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">When i &gt; gt, recurse only on [l, lt - 1] and [gt + 1, r].</text>
</svg>
<figcaption>All duplicate copies of the pivot are permanently resolved in one linear scan.</figcaption>
</figure>

Trace on `[4, 2, 4, 8, 4, 1]` with `pivot = 4`:

| `i` | `a[i]` | Action | Array | `(lt, i, gt)` |
| :---: | :---: | :--- | :--- | :---: |
| `0` | `4` | `== 4`: `++i` | `[4, 2, 4, 8, 4, 1]` | `(0, 1, 5)` |
| `1` | `2` | `< 4`: swap `(0, 1)` | `[2, 4, 4, 8, 4, 1]` | `(1, 2, 5)` |
| `2` | `4` | `== 4`: `++i` | `[2, 4, 4, 8, 4, 1]` | `(1, 3, 5)` |
| `3` | `8` | `> 4`: swap `(3, 5)` | `[2, 4, 4, 1, 4, 8]` | `(1, 3, 4)` |
| `3` | `1` | `< 4`: swap `(1, 3)` | `[2, 1, 4, 4, 4, 8]` | `(2, 4, 4)` |
| `4` | `4` | `== 4`: `++i` | `[2, 1, 4, 4, 4, 8]` | `(2, 5, 4)` stop |

```cpp
void quickSort3Way(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int pivot = a[l + rand() % (r - l + 1)];
    int lt = l, i = l, gt = r;
    while (i <= gt) {
        if (a[i] < pivot) swap(a[lt++], a[i++]);
        else if (a[i] > pivot) swap(a[i], a[gt--]); // keep i to inspect swapped item
        else ++i;
    }
    quickSort3Way(a, l, lt - 1);
    quickSort3Way(a, gt + 1, r);
}
```

**Code walkthrough:**
- **Three bands:** `[l..lt-1] < pivot`, `[lt..i-1] == pivot`, `[gt+1..r] > pivot`; `[i..gt]` is unknown.
- **Why `i` freezes on `>`:** The value pulled back from `gt` has never been inspected.
- **Complexity:** $O(n)$ best (all-equal) · $O(n\log n)$ avg · $O(n^2)$ worst · $O(\log n)$ stack · Unstable.
- **Pitfall:** Always exclude the entire `[lt..gt]` equal band from both recursive calls.

### Heap Sort

> **Tier:** `Core` · *See full heap mechanics in [Chapter 15: Heap Sort](chapter-15.md#4-heap-sort)*

Heap Sort treats the array as a **binary max-heap** (children `2*i+1`, `2*i+2`) — **like crowning the tournament champion at the root, placing them at the podium's back, and re-running just one branch**. Floyd's bottom-up build runs in $O(n)$, then repeated extract-max takes $O(\log n)$ each.

<div class="viz-widget" data-viz="sorting" data-mode="heap"></div>

Trace on `[4, 10, 3, 5, 1]`:

| Phase | Step | Array | Active Heap Size |
| :--- | :--- | :--- | :---: |
| Build | `siftDown(1)` | `[4, 10, 3, 5, 1]` | `5` |
| Build | `siftDown(0)` | `[10, 5, 3, 4, 1]` | `5` |
| Extract | swap `0↔4`, sift `0` | `[5, 4, 3, 1, 10]` | `4` |
| Extract | swap `0↔3`, sift `0` | `[4, 1, 3, 5, 10]` | `3` |
| Extract | swap `0↔2`, sift `0` | `[3, 1, 4, 5, 10]` | `2` |
| Extract | swap `0↔1` | `[1, 3, 4, 5, 10]` | `1` |

```cpp
void siftDown(vector<int>& a, int n, int i) {
    while (true) {
        int largest = i, L = 2 * i + 1, R = 2 * i + 2;
        if (L < n && a[L] > a[largest]) largest = L;
        if (R < n && a[R] > a[largest]) largest = R;
        if (largest == i) break;
        swap(a[i], a[largest]);
        i = largest;
    }
}

void heapSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = n / 2 - 1; i >= 0; --i) siftDown(a, n, i); // O(n) Floyd build
    for (int end = n - 1; end > 0; --end) {
        swap(a[0], a[end]);
        siftDown(a, end, 0);
    }
}
```

**Code walkthrough:**
- **Floyd build `n / 2 - 1` down to `0`:** Leaves (`n/2..n-1`) are valid 1-node heaps; bottom-up sift-down costs **$O(n)$** total.
- **Shrink active size `end`:** Each `swap(a[0], a[end])` locks the max outside the active heap before calling `siftDown(a, end, 0)`.
- **Complexity:** $\Theta(n\log n)$ all cases · $O(1)$ space · Unstable · In-place.
- **Pitfall:** Passing `n` instead of `end` to `siftDown` during extraction corrupts already-sorted tail items.

## Non-Comparison & Linear-Time Sorts

### Counting Sort — Stable

> **Tier:** `Core`

Counting Sort tallies frequencies into `cnt[x - lo]`, converts counts to prefix sums, and fills `out` **backward** to preserve stability — **like sorting exam scores from 0–100 by counting tally marks instead of comparing papers**. It breaks the $\Omega(n \log n)$ barrier whenever range $K = \max - \min + 1$ is small.

<div class="viz-widget" data-viz="counting-radix" data-mode="counting"></div>

Trace on `[4, 2, 2, 8, 3, 3, 1]` (`lo = 1, hi = 8, K = 8`):

| Stage | Content |
| :--- | :--- |
| Frequencies `cnt[0..7]` | `[1, 2, 2, 1, 0, 0, 0, 1]` |
| Prefix sums `cnt[0..7]` | `[1, 3, 5, 6, 6, 6, 6, 7]` |
| Reverse write (`i=6..0`) | `[1, 2, 2, 3, 3, 4, 8]` |

```cpp
void countingSortStable(vector<int>& a) {
    if (a.empty()) return;
    int lo = *min_element(a.begin(), a.end());
    int hi = *max_element(a.begin(), a.end());
    int K = hi - lo + 1, n = static_cast<int>(a.size());
    vector<int> cnt(K, 0), out(n);
    for (int x : a) ++cnt[x - lo];
    for (int v = 1; v < K; ++v) cnt[v] += cnt[v - 1];
    for (int i = n - 1; i >= 0; --i)           // reverse scan keeps stability
        out[--cnt[a[i] - lo]] = a[i];
    a.swap(out);
}
```

**Code walkthrough:**
- **Offset `x - lo`:** Supports negative integers without crashing on negative array indices.
- **Reverse fill `i = n - 1 .. 0`:** Decrementing `cnt[v]` from the back guarantees equal keys keep their original order.
- **Complexity:** $O(n + K)$ time and space · Stable · Not in-place.
- **Pitfall:** Explodes memory when `hi - lo` is huge (e.g., `[0, 10^9]`); switch to Radix or comparison sort.

### Radix Sort — LSD (Signed-Safe)

> **Tier:** `Intermediate`

LSD Radix Sort processes fixed-width integers from **least significant byte to most significant byte** — **like a mail sorter grouping letters by street number, then ZIP, then state**. Flipping the sign bit via `^ 0x80000000u` maps signed `int` order monotonically to unsigned order, then flips it back afterward.

<div class="viz-widget" data-viz="counting-radix" data-mode="radix"></div>

Trace in base `10` on `[170, 45, 75, 90, 802, 24, 2, 66]`:

| Pass | Digit | Array After Stable Pass |
| :---: | :---: | :--- |
| Init | — | `[170, 45, 75, 90, 802, 24, 2, 66]` |
| 1 | `1s` | `[170, 90, 802, 2, 24, 45, 75, 66]` |
| 2 | `10s` | `[802, 2, 24, 45, 66, 170, 75, 90]` |
| 3 | `100s` | `[2, 24, 45, 66, 75, 90, 170, 802]` |

```cpp
void radixSortLSD(vector<int>& a) {
    if (a.empty()) return;
    int n = static_cast<int>(a.size());
    vector<unsigned int> u(n), tmp(n);
    for (int i = 0; i < n; ++i)
        u[i] = static_cast<unsigned int>(a[i]) ^ 0x80000000u; // flip sign bit
    for (int shift = 0; shift < 32; shift += 8) {
        int cnt[256] = {};
        for (unsigned int x : u) ++cnt[(x >> shift) & 255u];
        for (int i = 1; i < 256; ++i) cnt[i] += cnt[i - 1];
        for (int i = n - 1; i >= 0; --i)
            tmp[--cnt[(u[i] >> shift) & 255u]] = u[i];
        u.swap(tmp);
    }
    for (int i = 0; i < n; ++i)
        a[i] = static_cast<int>(u[i] ^ 0x80000000u);
}
```

**Code walkthrough:**
- **Sign-bit flip `^ 0x80000000u`:** Maps `INT_MIN` to `0` and `INT_MAX` to `0xFFFFFFFF`, making signed order strictly monotonic.
- **Byte passes (`shift = 0, 8, 16, 24`):** Base `256` sorts any 32-bit `int` in exactly 4 cache-friendly counting passes.
- **Complexity:** $O(4(n + 256))$ time · $O(n + 256)$ space · Stable · Not in-place.
- **Pitfall:** Using an unstable inner pass destroys the ordering established by lower bytes.

### Radix Sort — MSD (Strings)

> **Tier:** `Advanced`

MSD Radix Sort partitions variable-length strings from the **most significant character** (`d = 0`) downward into `257` buckets (bucket `0` = string already ended). Distinct prefixes resolve immediately without padding shorter strings, giving natural lexicographical order.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="196" viewBox="0 0 760 196" class="diagram-svg" role="img" aria-label="MSD Radix Sort bucketing strings by character d then recursing per bucket">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">MSD Radix Sort: Bucket by charAt(d), Skip Ended Bucket 0</text>
  <rect x="256" y="42" width="248" height="34" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="380" y="64" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">["at","app","bat","a"]</text>
  <line x1="330" y1="76" x2="170" y2="110" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="430" y1="76" x2="590" y2="110" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <rect x="32" y="110" width="276" height="34" rx="6" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="170" y="132" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">d=0 'a': ["at","app","a"]</text>
  <rect x="464" y="110" width="252" height="34" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="590" y="132" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">d=0 'b': ["bat"] (done)</text>
  <text x="170" y="172" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">d=1 → end:"a" | 'p':"app" | 't':"at"</text>
  <text x="590" y="172" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Singleton bucket stops immediately</text>
</svg>
<figcaption>Bucket 0 captures shorter prefixes first so "a" always precedes "app" and "at".</figcaption>
</figure>

Trace on `["at", "app", "bat", "a"]`:

| Call `(lo, hi, d)` | Buckets Created | Order After Call |
| :--- | :--- | :--- |
| `(0, 3, 0)` | `'a'→[0..2]`, `'b'→[3..3]` | `["at", "app", "a", "bat"]` |
| `(0, 2, 1)` | `end→[0]`, `'p'→[1]`, `'t'→[2]` | `["a", "app", "at", "bat"]` |

```cpp
void msdRadixStrings(vector<string>& a, int lo, int hi, int d, vector<string>& aux) {
    if (lo >= hi) return;
    const int R = 256;
    vector<int> cnt(R + 2, 0);                  // bucket 0 = ended string
    auto charAt = [&](const string& s) {
        return d < static_cast<int>(s.size()) ? static_cast<unsigned char>(s[d]) + 1 : 0;
    };
    for (int i = lo; i <= hi; ++i) ++cnt[charAt(a[i]) + 1];
    for (int r = 0; r <= R; ++r) cnt[r + 1] += cnt[r];
    for (int i = lo; i <= hi; ++i) aux[cnt[charAt(a[i])]++] = move(a[i]);
    for (int i = lo; i <= hi; ++i) a[i] = move(aux[i - lo]);
    for (int r = 1; r <= R; ++r)                // skip r == 0 (strings that ended)
        msdRadixStrings(a, lo + cnt[r - 1], lo + cnt[r] - 1, d + 1, aux);
}
```

**Code walkthrough:**
- **Bucket `0` = end-of-string:** Shorter prefixes like `"a"` settle in bucket `0` before `'a'..'z'`, never recursing deeper.
- **Unsigned cast `unsigned char`:** Prevents negative array indexing on non-ASCII bytes (`>= 128`).
- **Complexity:** $O(n)$ best · $O(\text{total chars})$ typical · $O(n + d\cdot R)$ space · Stable.
- **Pitfall:** Re-using a single `cnt` inside recursion requires local vectors per call (or prefix-offset bookkeeping).

### Bucket Sort

> **Tier:** `Intermediate`

Bucket Sort scatters $n$ uniformly distributed values in `[0, 1)` into $n$ equal-width buckets (`idx = int(x * n)`) — **like tossing receipts into monthly folders, sorting each tiny folder, and stacking them Jan–Dec**.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="176" viewBox="0 0 760 176" class="diagram-svg" role="img" aria-label="Bucket Sort scattering floats in [0, 1) into equal-width buckets">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Scatter [0, 1) Into n Equal Buckets → Sort Each → Concatenate</text>
  <rect x="28" y="48" width="164" height="72" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="110" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">B0 [0.00, 0.25)</text>
  <text x="110" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">0.12, 0.21</text>
  <rect x="208" y="48" width="164" height="72" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="290" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">B1 [0.25, 0.50)</text>
  <text x="290" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">0.34</text>
  <rect x="388" y="48" width="164" height="72" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="470" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">B2 [0.50, 0.75)</text>
  <text x="470" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">(empty)</text>
  <rect x="568" y="48" width="164" height="72" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="650" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">B3 [0.75, 1.00)</text>
  <text x="650" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">0.78</text>
  <text x="380" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">Concat: [0.12, 0.21, 0.34, 0.78]</text>
</svg>
<figcaption>Expected bucket size is O(1) for uniform input; clustered input degrades to sorting one giant bucket.</figcaption>
</figure>

Trace on `[0.78, 0.21, 0.34, 0.12]` (`n = 4`):

| Value `x` | `int(x * 4)` | Bucket Contents |
| :---: | :---: | :--- |
| `0.78` | `3` | `B3: [0.78]` |
| `0.21` | `0` | `B0: [0.21]` |
| `0.34` | `1` | `B1: [0.34]` |
| `0.12` | `0` | `B0: [0.21, 0.12] → [0.12, 0.21]` |

```cpp
void bucketSortUnit(vector<double>& a) {
    int n = static_cast<int>(a.size());
    if (n <= 1) return;
    vector<vector<double>> buckets(n);
    for (double x : a) {
        int idx = min(n - 1, static_cast<int>(x * n));
        buckets[idx].push_back(x);
    }
    int k = 0;
    for (auto& b : buckets) {
        sort(b.begin(), b.end());               // Insertion Sort is great for tiny b
        for (double x : b) a[k++] = x;
    }
}
```

**Code walkthrough:**
- **Clamp `min(n - 1, int(x * n))`:** Guards floating-point rounding right at `1.0` from indexing past `buckets[n - 1]`.
- **Local sort:** Insertion Sort runs in $O(1)$ expected time per tiny bucket on uniform data.
- **Complexity:** $O(n + k)$ expected (uniform) · $O(n^2)$ worst (all clustered) · $O(n + k)$ space.
- **Pitfall:** Skewed inputs collapse all items into one bucket, reverting to the inner sort's runtime.

## Hybrid & Specialty Sorts

### Cycle Sort

> **Tier:** `Advanced`

Cycle Sort places every element directly at its exact final rank by rotating along permutation cycles — **like assigning musical chairs where everyone moves to their final seat at most once**. It achieves the **theoretical minimum number of memory writes** (gold for flash/EEPROM wear).

<figure class="diagram-figure diagram-wide">
<svg width="760" height="168" viewBox="0 0 760 168" class="diagram-svg" role="img" aria-label="Cycle Sort rotating elements along permutation cycle 3 to 1 to 2 to 3">
  <defs>
    <marker id="ch06-cycle-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Rotate Along Permutation Cycle: Write Each Item Once</text>
  <rect x="84" y="66" width="128" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="148" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[0] = 3</text>
  <rect x="316" y="66" width="128" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="380" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[1] = 1</text>
  <rect x="548" y="66" width="128" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="612" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[2] = 2</text>
  <path d="M 148 66 Q 380 20 612 66" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch06-cycle-arr)"/>
  <path d="M 612 110 Q 496 144 380 110" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch06-cycle-arr)"/>
  <path d="M 380 110 Q 264 144 148 110" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch06-cycle-arr)"/>
  <text x="380" y="156" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">3 → idx 2, displaced 2 → idx 1, displaced 1 → idx 0 (3 writes total)</text>
</svg>
<figcaption>Same cyclic-placement idea runs in O(n) when values are guaranteed to be in 1..n (LC 41, LC 448).</figcaption>
</figure>

Trace on `[3, 1, 2]`:

| Step | Held `item` | Target `pos` | Array After Write |
| :---: | :---: | :---: | :--- |
| 1 | `3` | `2` | `[3, 1, 3]` (displaced `item = 2`) |
| 2 | `2` | `1` | `[3, 2, 3]` (displaced `item = 1`) |
| 3 | `1` | `0` | `[1, 2, 3]` (cycle closed) |

```cpp
void cycleSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int start = 0; start < n - 1; ++start) {
        int item = a[start], pos = start;
        for (int i = start + 1; i < n; ++i)
            if (a[i] < item) ++pos;
        if (pos == start) continue;
        while (item == a[pos]) ++pos;           // skip duplicates
        swap(item, a[pos]);
        while (pos != start) {
            pos = start;
            for (int i = start + 1; i < n; ++i)
                if (a[i] < item) ++pos;
            while (item == a[pos]) ++pos;
            swap(item, a[pos]);
        }
    }
}
```

**Code walkthrough:**
- **Rank counting:** Counts strictly smaller elements in `[start+1..n)` to compute `item`'s exact target index `pos`.
- **Skip duplicates `while (item == a[pos]) ++pos`:** Prevents infinite self-swapping when equal values occupy the cycle.
- **Complexity:** $\Theta(n^2)$ time · $O(1)$ space · Unstable · Theoretical minimum writes.
- **Pitfall:** Forgetting `if (pos == start) continue;` writes an already-placed element needlessly.

### Timsort

> **Tier:** `Intermediate`

Timsort (Python `sort()` and Java `Arrays.sort(Object[])`) exploits real-world sorted **runs** — **like finding chapters already in order in a messy binder before merging them cleanly**. Production Timsort reverses descending runs, maintains stack invariants ($A > B + C$, $B > C$), and uses galloping search.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="176" viewBox="0 0 760 176" class="diagram-svg" role="img" aria-label="Timsort pipeline: split into min-runs, insertion sort each run, stably merge runs">
  <defs>
    <marker id="ch06-tim-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Timsort Pipeline: Insertion Sort on Runs + Balanced Stable Merge</text>
  <rect x="28" y="54" width="196" height="62" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="126" y="80" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">1. Slice Runs</text>
  <text x="126" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">minRun ≈ 32..64</text>
  <line x1="224" y1="85" x2="268" y2="85" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch06-tim-arr)"/>
  <rect x="276" y="54" width="208" height="62" rx="7" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="380" y="80" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">2. Insertion Sort</text>
  <text x="380" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">fast on tiny runs</text>
  <line x1="484" y1="85" x2="528" y2="85" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch06-tim-arr)"/>
  <rect x="536" y="54" width="196" height="62" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="634" y="80" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">3. Stable Merge</text>
  <text x="634" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">A&gt;B+C, B&gt;C</text>
  <text x="380" y="152" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Already-sorted input forms 1 run → finishes in O(n) with zero merges.</text>
</svg>
<figcaption>Real-world arrays contain natural ascending/descending runs, letting Timsort approach O(n) while staying stable.</figcaption>
</figure>

Trace with illustrative `RUN = 3` on `[5, 2, 8, 1, 9, 4]`:

| Stage | Window | Result |
| :--- | :--- | :--- |
| Insert Run 1 | `[0..2]` | `[2, 5, 8]` |
| Insert Run 2 | `[3..5]` | `[1, 4, 9]` |
| Merge `sz = 3` | `[0..2] + [3..5]` | `[1, 2, 4, 5, 8, 9]` |

```cpp
void timSort(vector<int>& a) {
    const int RUN = 32;
    int n = static_cast<int>(a.size());
    for (int l = 0; l < n; l += RUN) {
        int r = min(l + RUN - 1, n - 1);
        for (int i = l + 1; i <= r; ++i) {      // Insertion Sort each run
            int key = a[i], j = i - 1;
            while (j >= l && a[j] > key) { a[j + 1] = a[j]; --j; }
            a[j + 1] = key;
        }
    }
    vector<int> buf(n);
    for (int sz = RUN; sz < n; sz *= 2) {       // stable bottom-up run merge
        for (int l = 0; l < n - sz; l += 2 * sz) {
            int m = l + sz - 1, r = min(l + 2 * sz - 1, n - 1);
            int i = l, j = m + 1, k = l;
            while (i <= m && j <= r)
                buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
            while (i <= m) buf[k++] = a[i++];
            while (j <= r) buf[k++] = a[j++];
            for (int t = l; t <= r; ++t) a[t] = buf[t];
        }
    }
}
```

**Code walkthrough:**
- **Insertion on `RUN = 32`:** Tiny contiguous slices sort with minimal overhead and strong CPU cache locality.
- **Stable run merging:** Merges adjacent runs bottom-up using `<=` on ties so equal elements preserve relative order.
- **Complexity:** $O(n)$ best (production run detection) · $O(n\log n)$ avg/worst · $O(n)$ space · Stable.
- **Pitfall:** This educational version uses fixed `RUN = 32`; production Timsort adds descending-run reversal and galloping mode.

### Introsort

> **Tier:** `Intermediate`

Introsort (C++ `std::sort`) is a **safety-net hybrid**: race with **Quick Sort**, pull the **Heap Sort** parachute if depth hits `2 * floor(log2(n))` to prevent $O(n^2)$, and sweep tiny subarrays (`<= 16`) with **Insertion Sort**.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="196" viewBox="0 0 760 196" class="diagram-svg" role="img" aria-label="Introsort decision flow switching between Insertion Sort, Heap Sort, and Quick Sort">
  <defs>
    <marker id="ch06-intro-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Introsort Dispatch: Fast Average + Guaranteed O(n log n) Worst</text>
  <rect x="256" y="42" width="248" height="36" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="380" y="65" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">subarray [lo .. hi]</text>
  <line x1="296" y1="78" x2="132" y2="120" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch06-intro-arr)"/>
  <line x1="380" y1="78" x2="380" y2="120" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch06-intro-arr)"/>
  <line x1="464" y1="78" x2="628" y2="120" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch06-intro-arr)"/>
  <text x="172" y="100" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">size ≤ 16</text>
  <text x="380" y="104" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">depth == 0</text>
  <text x="588" y="100" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">otherwise</text>
  <rect x="28" y="124" width="208" height="50" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="132" y="154" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Insertion Sort</text>
  <rect x="276" y="124" width="208" height="50" rx="6" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="380" y="154" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Heap Sort [lo..hi]</text>
  <rect x="524" y="124" width="208" height="50" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="628" y="154" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Quick Sort (depth-1)</text>
</svg>
<figcaption>C++ std::sort uses this three-algorithm combination to guarantee O(n log n) worst-case with Quick Sort constants.</figcaption>
</figure>

Trace of decision thresholds for `n = 1000` (`depthLimit = 2 * 9 = 18`):

| Condition | Sub-range Size | Depth Left | Chosen Algorithm |
| :--- | :---: | :---: | :--- |
| Normal partition | `480` | `17` | Quick Sort (median-of-3) |
| Deep skewed split | `120` | `0` | Heap Sort (`make_heap` + `sort_heap`) |
| Tiny leaf partition | `12` | `11` | Insertion Sort |

```cpp
void introSortImpl(vector<int>& a, int lo, int hi, int depthLimit) {
    int size = hi - lo + 1;
    if (size <= 16) {                           // Insertion Sort small tail
        for (int i = lo + 1; i <= hi; ++i) {
            int key = a[i], j = i - 1;
            while (j >= lo && a[j] > key) { a[j + 1] = a[j]; --j; }
            a[j + 1] = key;
        }
        return;
    }
    if (depthLimit == 0) {                      // Heap Sort fallback on [lo, hi]
        make_heap(a.begin() + lo, a.begin() + hi + 1);
        sort_heap(a.begin() + lo, a.begin() + hi + 1);
        return;
    }
    int mid = lo + (hi - lo) / 2;               // median-of-three pivot
    if (a[mid] < a[lo]) swap(a[mid], a[lo]);
    if (a[hi] < a[lo]) swap(a[hi], a[lo]);
    if (a[mid] < a[hi]) swap(a[mid], a[hi]);
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; ++j)
        if (a[j] < pivot) swap(a[i++], a[j]);
    swap(a[i], a[hi]);
    introSortImpl(a, lo, i - 1, depthLimit - 1);
    introSortImpl(a, i + 1, hi, depthLimit - 1);
}

void introSort(vector<int>& a) {
    if (a.size() <= 1) return;
    int depthLimit = 2 * static_cast<int>(log2(a.size()));
    introSortImpl(a, 0, static_cast<int>(a.size()) - 1, depthLimit);
}
```

**Code walkthrough:**
- **Median-of-three pivot:** Avoids worst-case splits on sorted/nearly-sorted arrays without RNG overhead.
- **Depth guard `2 * floor(log2(n))`:** Falls back to Heap Sort on `[lo, hi]` strictly capping worst-case at $O(n\log n)$.
- **Insertion cutoff `size <= 16`:** Eliminates recursion overhead on tiny partitions.
- **Complexity:** $\Theta(n\log n)$ avg/worst · $O(\log n)$ stack · Unstable · In-place.

### Pigeonhole Sort

> **Tier:** `Advanced`

Pigeonhole Sort creates `K = max - min + 1` bucket lists — **literally dropping envelopes into numbered mail cubbies** (`holes[x - lo]`) and collecting them left to right. Unlike plain Counting Sort, storing actual elements keeps **satellite payloads** intact naturally.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="164" viewBox="0 0 760 164" class="diagram-svg" role="img" aria-label="Pigeonhole Sort placing elements directly into offset buckets by value minus min">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Pigeonhole Sort: Direct Slot holes[x - lo] Preserves Order &amp; Payloads</text>
  <rect x="36" y="52" width="124" height="62" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="98" y="75" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">key 2</text>
  <text x="98" y="101" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[2, 2]</text>
  <rect x="176" y="52" width="124" height="62" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="238" y="75" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">key 3</text>
  <text x="238" y="101" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">[3]</text>
  <rect x="316" y="52" width="124" height="62" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="378" y="75" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">key 4</text>
  <text x="378" y="101" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[]</text>
  <rect x="456" y="52" width="124" height="62" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="518" y="75" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">key 5</text>
  <text x="518" y="101" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[]</text>
  <rect x="596" y="52" width="124" height="62" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="658" y="75" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">key 6</text>
  <text x="658" y="101" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[6]</text>
  <text x="380" y="146" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">Flatten → [2, 2, 3, 6]</text>
</svg>
<figcaption>Works identically on structs/pairs keyed by an integer in a small range [lo, hi].</figcaption>
</figure>

Trace on `[6, 2, 3, 2]` (`lo = 2, hi = 6, K = 5`):

| Step | Action | State |
| :---: | :--- | :--- |
| Scatter | push into `holes[x - 2]` | `H0:[2,2], H1:[3], H2:[], H3:[], H4:[6]` |
| Collect | read `H0..H4` left to right | `[2, 2, 3, 6]` |

```cpp
void pigeonholeSort(vector<int>& a) {
    if (a.empty()) return;
    int lo = *min_element(a.begin(), a.end());
    int hi = *max_element(a.begin(), a.end());
    int K = hi - lo + 1;
    vector<vector<int>> holes(K);
    for (int x : a) holes[x - lo].push_back(x);
    int idx = 0;
    for (const auto& h : holes)
        for (int x : h) a[idx++] = x;
}
```

**Code walkthrough:**
- **Offset `x - lo`:** Maps arbitrary bounded integers (including negatives) into `0..K-1`.
- **Payload safety:** Pushing actual items (instead of only counts) preserves satellite fields and relative order.
- **Complexity:** $O(n + K)$ time and space · Stable · Not in-place.
- **Pitfall:** Only practical when $K = \max - \min + 1$ is comparable to $n$.

### Pancake Sort

> **Tier:** `Advanced`

Pancake Sort allows only one move: **sliding a spatula under index `k` and flipping the top stack** (`reverse(0..k)`). For each target end `i` from `n - 1` down to `1`, flip the largest pancake to the top, then flip `[0..i]` to drop it to the bottom (at most $2n$ flips).

<figure class="diagram-figure diagram-wide">
<svg width="760" height="172" viewBox="0 0 760 172" class="diagram-svg" role="img" aria-label="Pancake Sort two-flip step moving maximum element to index 0 then to the end">
  <defs>
    <marker id="ch06-pan-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Two Prefix Flips Move max(0..i) to Its Final Slot i</text>
  <rect x="28" y="54" width="208" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="132" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[3, 2, 4, 1]</text>
  <line x1="236" y1="76" x2="272" y2="76" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch06-pan-arr)"/>
  <text x="254" y="64" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">k=2</text>
  <rect x="280" y="54" width="200" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="380" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[4, 2, 3, 1]</text>
  <line x1="480" y1="76" x2="516" y2="76" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch06-pan-arr)"/>
  <text x="498" y="64" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">k=3</text>
  <rect x="524" y="54" width="208" height="44" rx="6" fill="var(--accent-color)"/>
  <text x="628" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[1, 3, 2, 4]</text>
  <text x="132" y="132" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">max=4 at idx 2</text>
  <text x="380" y="132" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">4 flipped to front</text>
  <text x="628" y="132" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">4 locked at end</text>
</svg>
<figcaption>Skip the first flip if max is already at index 0; skip both if max is already at index i.</figcaption>
</figure>

Trace on `[3, 2, 4, 1]`:

| `sz` | `maxIdx` | Flip(s) (1-based) | Array After |
| :---: | :---: | :--- | :--- |
| `4` | `2` (`4`) | `3`, then `4` | `[1, 3, 2, 4]` |
| `3` | `1` (`3`) | `2`, then `3` | `[2, 1, 3, 4]` |
| `2` | `0` (`2`) | `2` | `[1, 2, 3, 4]` |

```cpp
vector<int> pancakeSort(vector<int>& a) {
    vector<int> flips;
    for (int sz = static_cast<int>(a.size()); sz > 1; --sz) {
        int maxIdx = static_cast<int>(max_element(a.begin(), a.begin() + sz) - a.begin());
        if (maxIdx == sz - 1) continue;
        if (maxIdx > 0) {
            reverse(a.begin(), a.begin() + maxIdx + 1);
            flips.push_back(maxIdx + 1);
        }
        reverse(a.begin(), a.begin() + sz);
        flips.push_back(sz);
    }
    return flips;
}
```

**Code walkthrough:**
- **Two-flip move:** Reversing `[0..maxIdx]` puts the max at front; reversing `[0..sz-1]` drops it into its final slot `sz - 1`.
- **Skip trivial cases:** Avoids wasted flips if max is already at `sz - 1` or already at index `0`.
- **Complexity:** $O(n^2)$ time · $O(1)$ extra space · $\le 2n$ flips · Unstable.
- **Practice:** [969. Pancake Sorting](https://leetcode.com/problems/pancake-sorting/) *(external)*

## Selection & 3-Way Partitioning

### Quickselect

> **Tier:** `Intermediate`

Quickselect reuses Lomuto partition to place one pivot at index `p`, then discards the half that **cannot** hold target index `k` — **like finding the median salary without sorting the whole company**. Recursing on only one side turns the work into $n + n/2 + n/4 + \dots = 2n$.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="164" viewBox="0 0 760 164" class="diagram-svg" role="img" aria-label="Quickselect discarding the non-matching half after each partition">
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">One-Sided Recursion: Work = n + n/2 + n/4 + … = O(n) Avg</text>
  <rect x="44" y="52" width="288" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.3" stroke-dasharray="5 4"/>
  <text x="188" y="79" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">discarded [l .. p-1]</text>
  <rect x="344" y="52" width="72" height="44" rx="6" fill="var(--accent-color)"/>
  <text x="380" y="79" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">p</text>
  <rect x="428" y="52" width="288" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="572" y="79" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">keep [p+1 .. r] (p &lt; k)</text>
  <text x="380" y="132" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">p == k → return a[p] · p &lt; k → l = p + 1 · p &gt; k → r = p - 1</text>
</svg>
<figcaption>In C++ STL, std::nth_element uses Introselect (Quickselect + worst-case O(n) fallback).</figcaption>
</figure>

Trace finding `k = 2` (3rd smallest) in `[7, 10, 4, 3, 20, 15]`:

| Search `[l..r]` | Pivot | Final `p` | Array | Next Step |
| :---: | :---: | :---: | :--- | :--- |
| `[0..5]` | `10` | `3` | `[7, 4, 3, 10, 20, 15]` | `3 > 2` → `r = 2` |
| `[0..2]` | `4` | `1` | `[3, 4, 7, 10, 20, 15]` | `1 < 2` → `l = 2` |
| `[2..2]` | `7` | `2` | `[3, 4, 7, 10, 20, 15]` | `p == 2` → return `7` |

```cpp
int quickSelect(vector<int>& a, int k) {        // 0-indexed k-th smallest
    int l = 0, r = static_cast<int>(a.size()) - 1;
    while (l <= r) {
        int pIdx = l + rand() % (r - l + 1);
        swap(a[pIdx], a[r]);
        int pivot = a[r], p = l;
        for (int j = l; j < r; ++j)
            if (a[j] < pivot) swap(a[p++], a[j]);
        swap(a[p], a[r]);
        if (p == k) return a[p];
        if (p < k) l = p + 1;
        else r = p - 1;
    }
    return -1;
}
```

**Code walkthrough:**
- **Discard one half:** Only the side containing target index `k` stays active, turning $T(n) = T(n/2) + O(n)$ into **$O(n)$ average**.
- **Kth-largest mapping:** Query `k = n - K` for the `K`-th largest element (0-indexed).
- **Complexity:** $O(n)$ avg · $O(n^2)$ worst · $O(1)$ space (iterative).
- **Practice:** [215. Kth Largest Element in an Array](https://leetcode.com/problems/kth-largest-element-in-an-array/) *(external)*

### Dutch National Flag — 3-Way Partition

> **Tier:** `Core`

When an array holds only `0`, `1`, and `2`, **Dijkstra's Dutch National Flag** sorts in **one pass** and $O(1)$ space by maintaining four regions with `low`, `mid`, and `high`.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="220" viewBox="0 0 760 220" class="diagram-svg" role="img" aria-label="Dutch National Flag 3-way partition regions with low, mid, and high pointers">
  <defs>
    <marker id="ch06-dnf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Loop Invariant: Shrink Unknown Window [mid, high]</text>
  <text x="108" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[0, low)</text>
  <rect x="24" y="64" width="168" height="48" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="108" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">0  0  ...</text>
  <text x="292" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[low, mid)</text>
  <rect x="200" y="64" width="184" height="48" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="292" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">1  1  ...</text>
  <text x="476" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[mid, high]</text>
  <rect x="392" y="64" width="168" height="48" rx="6" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="476" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-secondary)">?  ?  ?</text>
  <text x="652" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">(high, n-1]</text>
  <rect x="568" y="64" width="168" height="48" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="652" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">2  2  ...</text>
  <line x1="200" y1="138" x2="200" y2="116" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch06-dnf-arrow)"/>
  <text x="200" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">low</text>
  <line x1="392" y1="138" x2="392" y2="116" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch06-dnf-arrow)"/>
  <text x="392" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">mid</text>
  <line x1="560" y1="138" x2="560" y2="116" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch06-dnf-arrow)"/>
  <text x="560" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">high</text>
  <rect x="24" y="170" width="712" height="40" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="132" y="195" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">0: swap(low++, mid++)</text>
  <line x1="252" y1="178" x2="252" y2="202" stroke="var(--border-color)" stroke-width="1"/>
  <text x="328" y="195" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">1: mid++</text>
  <line x1="406" y1="178" x2="406" y2="202" stroke="var(--border-color)" stroke-width="1"/>
  <text x="570" y="195" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">2: swap(mid, high--) (no mid++)</text>
</svg>
<figcaption>When nums[mid] == 2, the value pulled from high is unexamined, so mid must stay put.</figcaption>
</figure>

Trace on `[2, 0, 2, 1, 1, 0]`:

| Step | `nums[mid]` | Action | Array | `(low, mid, high)` |
| :---: | :---: | :--- | :--- | :---: |
| Init | `2` | swap `(0, 5)`, `--high` | `[0, 0, 2, 1, 1, 2]` | `(0, 0, 4)` |
| 1 | `0` | swap `(0, 0)`, `++low, ++mid` | `[0, 0, 2, 1, 1, 2]` | `(1, 1, 4)` |
| 2 | `0` | swap `(1, 1)`, `++low, ++mid` | `[0, 0, 2, 1, 1, 2]` | `(2, 2, 4)` |
| 3 | `2` | swap `(2, 4)`, `--high` | `[0, 0, 1, 1, 2, 2]` | `(2, 2, 3)` |
| 4 | `1` | `++mid` | `[0, 0, 1, 1, 2, 2]` | `(2, 3, 3)` |
| 5 | `1` | `++mid` | `[0, 0, 1, 1, 2, 2]` | `(2, 4, 3)` stop |

```cpp
void sortColors(vector<int>& nums) {
    int low = 0, mid = 0, high = static_cast<int>(nums.size()) - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 1) ++mid;
        else swap(nums[mid], nums[high--]); // do NOT advance mid
    }
}
```

**Code walkthrough:**
- **Unknown window `[mid, high]`:** Loop stops once `mid > high`, meaning every element is classified.
- **Why `mid` stays on `2`:** Swapping with `high` pulls an unexamined value into `mid`; advancing would skip checking it.
- **Complexity:** $O(n)$ single pass · $O(1)$ space · Unstable · In-place.
- **Practice:** [75. Sort Colors](../solutions/lc-0075.md)

## Interval Patterns

### Merge Intervals

> **Tier:** `Core`

After sorting by start time, a new interval `cur` can only overlap `res.back()`. Compare `cur[0] <= res.back()[1]` and extend with `max` end so nested intervals never shrink the merged block.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="228" viewBox="0 0 760 228" class="diagram-svg" role="img" aria-label="Merging overlapping intervals on a number line, including a nested interval inset">
  <text x="24" y="26" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Sorted by Start Time</text>
  <line x1="36" y1="126" x2="492" y2="126" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="36" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">0</text>
  <text x="132" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">4</text>
  <text x="228" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">8</text>
  <text x="324" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">12</text>
  <text x="420" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">16</text>
  <text x="480" y="148" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">18</text>
  <rect x="60" y="42" width="54" height="24" rx="4" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="87" y="59" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[1,3]</text>
  <rect x="84" y="72" width="96" height="24" rx="4" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="132" y="89" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[2,6]</text>
  <text x="132" y="114" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">overlap (2 ≤ 3)</text>
  <rect x="228" y="56" width="66" height="24" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="261" y="73" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[8,10]</text>
  <rect x="396" y="56" width="84" height="24" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="438" y="73" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[15,18]</text>
  <text x="24" y="176" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">Merged Output</text>
  <rect x="60" y="186" width="120" height="28" rx="5" fill="var(--accent-color)" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="120" y="206" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[1, 6]</text>
  <rect x="228" y="186" width="66" height="28" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="261" y="206" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[8,10]</text>
  <rect x="396" y="186" width="84" height="28" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="438" y="206" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[15,18]</text>
  <rect x="520" y="24" width="220" height="190" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="630" y="50" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Nested Case Trap</text>
  <rect x="544" y="68" width="172" height="26" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="630" y="87" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[1, 10]</text>
  <rect x="568" y="102" width="76" height="26" rx="4" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="606" y="121" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[2, 3]</text>
  <text x="630" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">end = max(10, 3)</text>
  <rect x="544" y="170" width="172" height="28" rx="5" fill="var(--accent-color)"/>
  <text x="630" y="190" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">stays [1, 10]</text>
</svg>
<figcaption>Take max(prevEnd, curEnd) so nested intervals like [2,3] never shrink [1,10].</figcaption>
</figure>

<div class="viz-widget" data-viz="merge-intervals"></div>

Trace on `[[1,3], [2,6], [8,10], [15,18]]`:

| `cur` | `res.back()[1] < cur[0]` | Action | `res` |
| :---: | :---: | :--- | :--- |
| `[1, 3]` | empty | push | `[[1,3]]` |
| `[2, 6]` | `3 < 2` false | extend end to `max(3,6)` | `[[1,6]]` |
| `[8, 10]` | `6 < 8` true | push | `[[1,6], [8,10]]` |
| `[15, 18]` | `10 < 15` true | push | `[[1,6], [8,10], [15,18]]` |

```cpp
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> res;
    for (const auto& cur : intervals) {
        if (res.empty() || res.back()[1] < cur[0]) res.push_back(cur);
        else res.back()[1] = max(res.back()[1], cur[1]);
    }
    return res;
}
```

**Code walkthrough:**
- **Default pair sort:** Sorting `vector<vector<int>>` compares start time first, breaking ties by end time.
- **`max` end guard:** Prevents a nested interval like `[2, 3]` from shrinking `[1, 10]` to `[1, 3]`.
- **Complexity:** $O(n\log n)$ time · $O(n)$ output space · Touching endpoints (`<=`) merge.
- **Practice:** [56. Merge Intervals](../solutions/lc-0056.md)

### Insert Interval

> **Tier:** `Core`

When `intervals` is already sorted and disjoint, insert `neu` in **$O(n)$** using three sequential phases: copy strictly-left intervals, absorb all overlapping intervals into `neu`, then copy strictly-right intervals.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="210" viewBox="0 0 780 210" class="diagram-svg" role="img" aria-label="Three-phase Insert Interval scan inserting [4,8] into sorted disjoint intervals">
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Insert [4, 8] into [1,2], [3,5], [6,7], [8,10], [12,16]</text>
  <rect x="20" y="42" width="128" height="106" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="84" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-tertiary)">Phase 1: Left</text>
  <rect x="160" y="42" width="436" height="106" rx="6" fill="var(--accent-color)" fill-opacity="0.1" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="378" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Phase 2: Absorb (cur.start ≤ 8)</text>
  <rect x="608" y="42" width="152" height="106" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="684" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-tertiary)">Phase 3: Right</text>
  <rect x="44" y="76" width="80" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="84" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[1, 2]</text>
  <rect x="180" y="76" width="108" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="234" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[3, 5]</text>
  <rect x="308" y="76" width="108" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="362" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[6, 7]</text>
  <rect x="436" y="76" width="132" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="502" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[8, 10]</text>
  <rect x="628" y="76" width="112" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="684" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[12, 16]</text>
  <rect x="236" y="114" width="268" height="24" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="370" y="132" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">newInterval = [4, 8]</text>
  <text x="20" y="186" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">Result:</text>
  <rect x="92" y="164" width="84" height="30" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="134" y="185" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[1, 2]</text>
  <rect x="196" y="164" width="368" height="30" rx="5" fill="var(--accent-color)"/>
  <text x="380" y="185" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[min(3,4), max(10,8)] = [3, 10]</text>
  <rect x="584" y="164" width="112" height="30" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="640" y="185" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[12, 16]</text>
</svg>
<figcaption>Each existing interval belongs to exactly one phase, guaranteeing O(n) single-pass execution.</figcaption>
</figure>

Trace inserting `[4, 8]` into `[[1,2], [3,5], [6,7], [8,10], [12,16]]`:

| Phase | Condition | Processed | `neu` / `res` |
| :---: | :--- | :--- | :--- |
| 1 | `end < 4` | `[1, 2]` | `res = [[1,2]]` |
| 2 | `start <= 8` | `[3,5], [6,7], [8,10]` | `neu` expands to `[3, 10]`, pushed |
| 3 | remainder | `[12, 16]` | `res = [[1,2], [3,10], [12,16]]` |

```cpp
vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& neu) {
    vector<vector<int>> res;
    int i = 0, n = static_cast<int>(intervals.size());
    while (i < n && intervals[i][1] < neu[0]) res.push_back(intervals[i++]);
    while (i < n && intervals[i][0] <= neu[1]) {
        neu[0] = min(neu[0], intervals[i][0]);
        neu[1] = max(neu[1], intervals[i][1]);
        ++i;
    }
    res.push_back(neu);
    while (i < n) res.push_back(intervals[i++]);
    return res;
}
```

**Code walkthrough:**
- **Three disjoint loops:** Phase 1 copies strictly-left (`end < neu[0]`); Phase 2 absorbs overlaps (`start <= neu[1]`); Phase 3 copies strictly-right.
- **Single push of `neu`:** Handles empty input, insert-at-front, insert-at-back, and multi-interval merge seamlessly.
- **Complexity:** $O(n)$ time · $O(n)$ output space (no re-sorting needed).
- **Practice:** [57. Insert Interval](../solutions/lc-0057.md)

### Non-Overlapping Intervals

> **Tier:** `Core`

Minimizing removed intervals equals maximizing kept non-overlapping intervals. Sort by **end time ascending** and greedily keep the earliest-finishing interval so the remaining timeline stays as wide as possible.

<figure class="diagram-figure diagram-wide">
<svg width="760" height="205" viewBox="0 0 760 205" class="diagram-svg" role="img" aria-label="Comparing sort by end time versus keeping a long early interval in Non-overlapping Intervals">
  <text x="190" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-secondary)">Bad Choice: Pick Long [1, 3]</text>
  <rect x="20" y="40" width="340" height="122" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="40" y="56" width="176" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.25" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="128" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">keep [1, 3]</text>
  <rect x="40" y="92" width="128" height="24" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="104" y="109" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[1,2] drop</text>
  <rect x="176" y="92" width="128" height="24" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="240" y="109" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[2,3] drop</text>
  <rect x="248" y="56" width="92" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="294" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">[3, 4]</text>
  <text x="190" y="188" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Kept 2 · Removed 2 (suboptimal)</text>
  <text x="570" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--accent-color)">Optimal: Sort by End Time</text>
  <rect x="400" y="40" width="340" height="122" rx="8" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.4"/>
  <rect x="420" y="56" width="92" height="28" rx="4" fill="var(--accent-color)"/>
  <text x="466" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[1, 2]</text>
  <rect x="524" y="56" width="92" height="28" rx="4" fill="var(--accent-color)"/>
  <text x="570" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[2, 3]</text>
  <rect x="628" y="56" width="92" height="28" rx="4" fill="var(--accent-color)"/>
  <text x="674" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--bg-primary)">[3, 4]</text>
  <rect x="420" y="102" width="240" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.2"/>
  <text x="540" y="121" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[1, 3] dropped (1 &lt; 2)</text>
  <text x="570" y="188" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Kept 3 · Removed 1 (optimal)</text>
</svg>
<figcaption>Finishing earliest frees the timeline sooner. Touching endpoints [1,2] and [2,3] do not overlap in LC 435.</figcaption>
</figure>

Trace on `[[1,2], [2,3], [1,3], [3,4]]` (sorted by end time):

| Step | Interval | `cur[0] < prevEnd`? | Action | `prevEnd` | `removed` |
| :---: | :---: | :---: | :--- | :---: | :---: |
| Init | `[1, 2]` | — | keep earliest end | `2` | `0` |
| 1 | `[2, 3]` | `2 < 2` false | keep (touching ok) | `3` | `0` |
| 2 | `[1, 3]` | `1 < 3` true | drop | `3` | `1` |
| 3 | `[3, 4]` | `3 < 3` false | keep | `4` | `1` |

```cpp
int eraseOverlapIntervals(vector<vector<int>>& intervals) {
    if (intervals.empty()) return 0;
    sort(intervals.begin(), intervals.end(),
         [](const auto& a, const auto& b) { return a[1] < b[1]; });
    int removed = 0, prevEnd = intervals[0][1];
    for (int i = 1; i < static_cast<int>(intervals.size()); ++i) {
        if (intervals[i][0] < prevEnd) ++removed;
        else prevEnd = intervals[i][1];
    }
    return removed;
}
```

**Code walkthrough:**
- **Sort by end time:** Strict `<` comparator (`a[1] < b[1]`) satisfies C++ strict weak ordering and greedily keeps the earliest-finishing interval.
- **Strict `<` overlap check:** `intervals[i][0] < prevEnd` lets touching endpoints (`[1,2]`, `[2,3]`) coexist.
- **Sweep Line variant:** For max concurrent rooms, sort `{start, +1}` / `{end, -1}` (tie-break `-1` before `+1`) and track peak running sum.
- **Practice:** [435. Non-overlapping Intervals](../solutions/lc-0435.md)

## C++ STL Sorting Functions

### C++ STL Sorting Functions Compared

Choose the narrowest STL algorithm for your task so you never pay for work you do not need (`std::sort` vs `std::stable_sort` vs `std::partial_sort` vs `std::nth_element`).

| Function | Algorithm | Avg | Worst | Space | Stable | Guarantee |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `std::sort` | Introsort | $O(n\log n)$ | $O(n\log n)$ | $O(\log n)$ | No | Full sorted order |
| `std::stable_sort` | Merge Sort | $O(n\log n)$ | $O(n\log n)$* | $O(n)$ | Yes | Full order, keeps ties |
| `std::partial_sort` | Heap Sort | $O(n\log k)$ | $O(n\log k)$ | $O(1)$ | No | First `k` sorted |
| `std::nth_element` | Introselect | $O(n)$ | $O(n)$ | $O(1)$ | No | `a[k]` placed; split |

*`std::stable_sort` falls back to $O(n\log^2 n)$ only if extra buffer allocation fails.*

Trace all four calls on `a = [9, 4, 7, 1, 5, 3]`:

| Call | Result | Guarantee |
| :--- | :--- | :--- |
| `sort(a.begin(), a.end())` | `[1, 3, 4, 5, 7, 9]` | Entire array ascending |
| `stable_sort(a.begin(), a.end())` | `[1, 3, 4, 5, 7, 9]` | Equal keys keep input order |
| `partial_sort(a.begin(), a.begin()+3, a.end())` | `[1, 3, 4, ...]` | Smallest 3 sorted in `[0..2]` |
| `nth_element(a.begin(), a.begin()+2, a.end())` | `[..., 4, ...]` | `a[2]==4`; left $\le 4 \le$ right |

```cpp
// Choose the narrowest STL call matching your requirement
void demoStlSorts(vector<int> a) {
    auto b = a, c = a, d = a;
    sort(a.begin(), a.end());                       // full sort (fastest)
    stable_sort(b.begin(), b.end());                // full sort, ties preserved
    partial_sort(c.begin(), c.begin() + 3, c.end());// smallest 3 sorted
    nth_element(d.begin(), d.begin() + 2, d.end()); // 0-indexed 2nd element
}
```

**Code walkthrough:**
- **Strict weak ordering:** Every custom comparator passed to STL sorts must return `false` for equal elements (use `<`, **never** `<=`).
- **Top-$k$ shortcut:** Prefer `partial_sort` over `sort` when $k \ll n$; prefer `nth_element` when the relative order of the top $k$ does not matter.
- **Complexity:** `nth_element` runs in $O(n)$ average/worst (Introselect); `partial_sort` runs in $O(n\log k)$.

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Incrementing `mid` after swapping with `high` in Dutch Flag | Value from `high` is unexamined | Leave `mid` fixed; only decrement `high` |
| Recursing `[l, p - 1]` with Hoare Partition | Hoare does not place pivot at `p` | Recurse on `[l, p]` and `[p + 1, r]` |
| Sorting by **start** time in `Non-overlapping Intervals` | Long early block `[1, 100]` drops many short ones | Always sort by **end** time (`a[1] < b[1]`) |
| Writing `res.back()[1] = cur[1]` when merging | Nested `[2, 3]` shrinks `[1, 10]` to `[1, 3]` | Use `max(res.back()[1], cur[1])` |
| Mixing touching endpoints (`[1,2]` and `[2,3]`) | Merge combines them; Non-overlapping keeps both | Merge uses `<=`; Non-overlapping uses `<` |
| Custom comparator using `<=` instead of `<` | Violates C++ strict weak ordering (UB / crash) | Always use `<` in `std::sort` lambdas |
| Allocating `buf` inside recursive `mergeSort` | $O(n \log n)$ heap allocations | Allocate one `buf(n)` upfront |
| Deterministic pivot in Quick Sort / Quickselect | Sorted or adversarial inputs degrade to $O(n^2)$ | Randomize pivot or use Introsort depth cap |

## Key Takeaways

1. **Match the sort to the constraint:** Merge/Timsort for stability, Quick/Introsort for in-place speed, Heap Sort for $O(1)$ worst-case space, Counting/Radix/Pigeonhole for bounded integer keys.
2. **Choose the interval key intentionally:** start time for merging/sweeping; end time for greedy non-overlapping selection.
3. **Mind partition invariants:** Hoare includes `p` in the left call; Dutch Flag never advances `mid` after swapping from `high`.

## Problems in This Pattern

- [912. Sort an Array](../solutions/lc-0912.md)
- [75. Sort Colors](../solutions/lc-0075.md)
- [179. Largest Number](../solutions/lc-0179.md) *(coming soon)*
- [56. Merge Intervals](../solutions/lc-0056.md) ⭐
- [57. Insert Interval](../solutions/lc-0057.md) ⭐
- [435. Non-overlapping Intervals](../solutions/lc-0435.md) ⭐
