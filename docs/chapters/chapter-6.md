# Chapter 6: Sorting & Intervals

> **Pattern 6 · 5 Problems · 5 Medium**

Imposing order turns global pairwise comparisons into local neighborhood checks. Once numbers or ranges are sorted, duplicates sit side by side, overlapping intervals collide directly with the previous merged block, and greedy choices simplify to a single sweep.

## Core Intuition

Suppose you have 50 unsorted meeting intervals and want to merge overlaps. Comparing every meeting against every other costs $O(n^2)$. The moment you **sort by start time**, each new meeting can only overlap the very last merged block, never an earlier one. One $O(n \log n)$ sort plus one $O(n)$ sweep solves the problem cleanly.

> [!TIP]
> Most interval questions use one of two sorting keys:
> - **Sort by start time** to **merge** or **sweep left-to-right** (LC 56, LC 57).
> - **Sort by end time** to **keep the maximum number of non-overlapping intervals** (LC 435).

---

## When to Use This Pattern

| Cue in the Problem | Approach | Why / When NOT to Use |
| :--- | :--- | :--- |
| Sort arbitrary integers in $O(n \log n)$ worst-case | **Merge Sort** or **Heap Sort** | Use Counting/Radix Sort if keys are small bounded integers |
| Fast in-memory sort or $k$-th order statistic | **Randomized Quick Sort** / **Quickselect** | Worst-case $O(n^2)$ if pivot is not randomized |
| Exactly **3 distinct categories** (`0, 1, 2`) in 1 pass, $O(1)$ space | **Dutch National Flag** (3-way partition) | Does not generalize cheaply to $k$ arbitrary keys |
| Combine overlapping `[start, end]` ranges | Sort by **start**, linear merge | Do not re-sort if input is already sorted and disjoint |
| Sorted disjoint intervals + **one new interval** | **3-phase linear scan** ($O(n)$) | Do not pay $O(n \log n)$ to re-sort an already-sorted list |
| Remove **minimum** intervals to eliminate overlaps | Greedy: sort by **end time** | Sorting by start time or length fails on long early intervals |

---

## Deep Concepts

### 1. All Sorting Algorithms from A to Z (`LC 912`)

Every sorting algorithm trades off time complexity, extra memory, stability, and sensitivity to input order. Here is the complete reference across all three tiers:

| Algorithm | Best | Average | Worst | Space | Stable? | In-Place? | When to Use |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Bubble Sort** | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Yes | Yes | Teaching / tiny nearly-sorted checks |
| **Selection Sort** | $O(n^2)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | No | Yes | Minimizing writes (at most $n - 1$ swaps) |
| **Insertion Sort** | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Yes | Yes | Tiny ($n \le 32$) or nearly-sorted arrays |
| **Merge Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Yes | No | Guaranteed $O(n \log n)$, stability, linked lists |
| **Quick Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n^2)$ | $O(\log n)$ | No | Yes | Fast general in-memory sorting |
| **Heap Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(1)$ | No | Yes | Worst-case $O(n \log n)$ with $O(1)$ extra space |
| **Counting Sort** | $O(n + K)$ | $O(n + K)$ | $O(n + K)$ | $O(n + K)$ | Yes | No | Integers in small range $K = \max - \min + 1$ |
| **Radix Sort** | $O(d(n + b))$ | $O(d(n + b))$ | $O(d(n + b))$ | $O(n + b)$ | Yes | No | Fixed-width integers or equal-length strings |
| **Quickselect** | $O(n)$ | $O(n)$ | $O(n^2)$ | $O(1)$ | No | Yes | $k$-th smallest / largest without full sort |

- **Stability:** Equal elements preserve their original relative order (essential when sorting by a secondary key, then a primary key).
- **In-Place:** Uses only $O(1)$ auxiliary memory (or $O(\log n)$ recursion stack for Quick Sort) instead of allocating an $O(n)$ buffer.

Step through each comparison sort interactively. Use the mode buttons to switch across **Bubble · Select · Insert · Merge · Quick · Heap**, and use the bottom-right chevrons to advance pass by pass:

<div class="viz-widget" data-viz="sorting" data-mode="bubble"></div>

#### Quadratic Sorts (Bubble, Selection, Insertion)

- **Bubble Sort:** Repeatedly compares adjacent pairs `a[j]` and `a[j + 1]` and swaps them if out of order. After pass `i`, the `i + 1` largest elements have settled at the right end. Track a `swapped` flag to exit early in **$O(n)$** if the array is already sorted.
- **Selection Sort:** Splits the array into a sorted prefix `[0, i)` and an unsorted suffix `[i, n)`. Each pass scans the suffix for `minIdx` and performs **at most one swap** into index `i`. It always does $\approx n^2 / 2$ comparisons (never adapts to sorted input), and swapping across intervening equal elements breaks stability.
- **Insertion Sort:** Treats `[0, i)` as sorted, grabs `key = a[i]`, shifts every element larger than `key` one slot right, and drops `key` into the gap. Adaptive and cache-friendly: if the input is already sorted, the inner `while` loop never runs ($O(n)$). Real-world hybrids (Timsort, Introsort) switch to Insertion Sort for small subarrays.

#### Divide-and-Conquer: Merge Sort & Quick Sort

- **Merge Sort:** Recursively splits `[l, r]` at `m = l + (r - l) / 2` until subarrays reach size `1`, then merges the two sorted halves using a single reusable buffer `buf`. Using `<=` when comparing `nums[i]` and `nums[j]` picks from the left half on ties, guaranteeing **stability**. Its recurrence $T(n) = 2T(n/2) + O(n)$ solves to $\Theta(n \log n)$ in **best, average, and worst** cases. (You can also run it bottom-up iteratively for linked lists in $O(1)$ extra space.)
- **Quick Sort:** Picks a **pivot**, partitions the array into elements smaller than pivot and larger than pivot, then recurses on both sides.
  - **Lomuto Partition:** Uses one slow pointer `i` marking the end of the `< pivot` region and scans `j = l..r-1`. Simple to write and remember; places the pivot at its final index `i`.
  - **Hoare Partition:** Two pointers walk inward from both ends swapping inversions. Performs fewer swaps on average and handles duplicates better than Lomuto (note: pivot is not guaranteed to end at the returned boundary, so recurse on `[l, p]` and `[p + 1, r]`).
  - **Randomized Pivot & Worst Case:** Always picking the first or last element degrades to **$O(n^2)$** on already-sorted or reverse-sorted arrays (unbalanced splits of size `0` and `n - 1`). Picking `pIdx = l + rand() % (r - l + 1)` gives expected **$O(n \log n)$** on any input. For arrays full of duplicates, pair with **3-way partitioning** (Dutch National Flag below). Production `std::sort` uses **Introsort** (Quick Sort + Heap Sort fallback when recursion depth exceeds $2 \log_2 n$ + Insertion Sort for tiny ranges).

#### Heap Sort: Build-Heap O(n) + Extract-Max Sift-Down

A **binary max-heap** lives inside a plain array with zero pointers: for node at index `i`, its left child is `2 * i + 1`, its right child is `2 * i + 2`, and its parent is `(i - 1) / 2`. Heap Sort runs in two clean phases:

1. **Phase 1: Build Max-Heap in $O(n)$ (Floyd's heapify):** Leaves (`n / 2 .. n - 1`) already satisfy the max-heap property trivially. Loop `i` backward from **`n / 2 - 1` down to `0`** and call `siftDown(a, n, i)` (compare node with both children, swap with the larger child if needed, and continue down). Most nodes live near the bottom and sift down only 0, 1, or 2 levels; summing $\sum_{h=0}^{\log n} \frac{n}{2^{h+1}} \cdot O(h) = O(n)$ gives linear build time.
2. **Phase 2: Repeated Extract-Max in $O(n \log n)$:** The global maximum is always at `a[0]`. For `end = n - 1` down to `1`:
   - Swap `a[0]` with `a[end]`, locking the largest remaining element into its final sorted position at the back.
   - Shrink the active heap size to `end` and call `siftDown(a, end, 0)` to restore the max-heap invariant in $O(\log n)$.

Total time is **$O(n \log n)$ worst-case**, and extra space is strictly **$O(1)$**. Heap Sort is **not stable** because long-distance swaps between root and tail reorder equal values.

Step through Heap Sort's build-heap and extract-max phases interactively right here:

<div class="viz-widget" data-viz="sorting" data-mode="heap"></div>

#### Non-Comparison Linear Sorts: Counting Sort & Radix Sort

Any **comparison-based** sort must distinguish between $n!$ permutations via yes/no decisions, imposing a hard lower bound of $\Omega(n \log n)$ comparisons in the worst case. **Counting Sort** and **Radix Sort** bypass comparisons by using key values (or digits) directly as bucket indices:

- **Counting Sort:** When integer keys fall in `[lo, hi]` with range $K = \text{hi} - \text{lo} + 1$:
  1. Count frequencies into `cnt[x - lo]`.
  2. For a **stable** sort (required for objects or Radix Sort), compute **prefix sums** `cnt[v] += cnt[v - 1]` so `cnt[v]` stores the ending output position of value `v + lo`.
  3. Walk the input **backward (`i = n - 1 .. 0`)**, writing `out[--cnt[a[i] - lo]] = a[i]` to preserve the original relative order of equal keys.
  Time and space are **$O(n + K)$** (fast when $K = O(n)$, impractical when $K \gg n$).
- **Radix Sort (LSD):** Sorts multi-digit numbers from **Least Significant Digit to Most Significant Digit** using a stable Counting Sort pass at each digit place in base $b$ (e.g., base 10 for decimals or base 256 per byte for 32-bit ints). Because each pass is stable, ties on a higher digit remain ordered by the lower digits already sorted. Runs in **$O(d(n + b))$** time, where $d$ is the number of digits. For signed 32-bit integers, XOR with `0x80000000u` to flip the sign bit so negative values sort cleanly before non-negative ones, then XOR back afterward.

Explore Counting Sort and Radix Sort digit-by-digit interactively:

<div class="viz-widget" data-viz="counting-radix" data-mode="counting"></div>

#### Quickselect: k-th Order Statistic in O(n) Average

Quickselect reuses the exact same randomized partition as Quick Sort to find the 0-indexed `k`-th smallest element without sorting the whole array. After partitioning places the pivot at its final index `p`:
- If `p == k`, return `a[p]`.
- If `p < k`, discard the left half and continue on `[p + 1, r]`.
- If `p > k`, discard the right half and continue on `[l, p - 1]`.

Recursing on only **one** side turns the work into the geometric series $n + n/2 + n/4 + \dots = 2n$, giving **$O(n)$ average time** and **$O(1)$ extra space** (when written iteratively), though worst-case remains $O(n^2)$ if pivots are consistently unlucky.

### 2. Dutch National Flag: 3-Way Partition (`LC 75`)

When an array holds only `0`s, `1`s, and `2`s, **Dijkstra's Dutch National Flag** sorts in **one pass** and $O(1)$ space using three pointers (`low`, `mid`, `high`) across four regions:

- `[0, low)`: confirmed `0`s
- `[low, mid)`: confirmed `1`s
- `[mid, high]`: **unknown** (unexamined)
- `(high, n - 1]`: confirmed `2`s

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 220" class="diagram-svg" role="img" aria-label="Dutch National Flag 3-way partition regions with low, mid, and high pointers">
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
<figcaption>When nums[mid] == 2, the value pulled back from high came from the unknown region, so mid must stay put to inspect it.</figcaption>
</figure>

### 3. Interval Representation & Merge Intervals (`LC 56`)

Two intervals `[a, b]` and `[c, d]` overlap iff $a \le d$ and $c \le b$. Once sorted by start time (`a <= c`), $a \le d$ holds automatically, so overlap reduces to `cur[0] <= merged.back()[1]`.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 228" class="diagram-svg" role="img" aria-label="Merging overlapping intervals on a number line, including a nested interval inset">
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
<figcaption>After sorting by start time, only the last merged interval can overlap the current one. Take max(prevEnd, curEnd) so nested intervals like [2,3] never shrink [1,10].</figcaption>
</figure>

Step through each sorted interval comparison and merge decision:

<div class="viz-widget" data-viz="merge-intervals"></div>

### 4. Insert Interval: 3-Phase Linear Scan (`LC 57`)

When `intervals` is already sorted and disjoint, inserting `newInterval` takes **$O(n)$** in three phases:
1. **Strictly before:** While `intervals[i][1] < newInterval[0]`, push `intervals[i]`.
2. **Overlapping zone:** While `intervals[i][0] <= newInterval[1]`, expand `newInterval` using `min` start and `max` end, then push `newInterval`.
3. **Strictly after:** Push remaining intervals.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 210" class="diagram-svg" role="img" aria-label="Three-phase Insert Interval scan inserting [4,8] into sorted disjoint intervals">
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
<figcaption>Each existing interval falls into one of three sequential phases, giving guaranteed O(n) time.</figcaption>
</figure>

### 5. Non-Overlapping Intervals: Greedy Sort-by-End (`LC 435`)

Minimizing removed intervals equals maximizing kept non-overlapping intervals ($n - \text{kept}$). Always pick the remaining interval that **finishes earliest** (`min end`). By an exchange argument, replacing any optimal first interval with an earlier-finishing one never creates new conflicts with later intervals.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 205" class="diagram-svg" role="img" aria-label="Comparing sort by end time versus keeping a long early interval in Non-overlapping Intervals">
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

---

## Templates (C++)

### Quadratic Sorts (Bubble, Selection, Insertion)

*Time: $O(n^2)$ · Space: $O(1)$*

```cpp
void bubbleSort(vector<int>& a) {
    int n = a.size();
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

void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;
        for (int j = i + 1; j < n; ++j)
            if (a[j] < a[minIdx]) minIdx = j;
        swap(a[i], a[minIdx]);
    }
}

void insertionSort(vector<int>& a) {
    int n = a.size();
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

### Merge Sort, Randomized Quick Sort & Heap Sort

*Time: $O(n \log n)$ (Quick Sort avg; Merge/Heap worst-case)*

```cpp
void mergeSort(vector<int>& nums, int l, int r, vector<int>& buf) {
    if (l >= r) return;
    int m = l + (r - l) / 2;
    mergeSort(nums, l, m, buf);
    mergeSort(nums, m + 1, r, buf);
    int i = l, j = m + 1, k = l;
    while (i <= m && j <= r)
        buf[k++] = (nums[i] <= nums[j]) ? nums[i++] : nums[j++]; // <= keeps stability
    while (i <= m) buf[k++] = nums[i++];
    while (j <= r) buf[k++] = nums[j++];
    for (int t = l; t <= r; ++t) nums[t] = buf[t];
}

int partitionRand(vector<int>& a, int l, int r) {
    int pIdx = l + rand() % (r - l + 1);
    swap(a[pIdx], a[r]);
    int pivot = a[r], i = l;
    for (int j = l; j < r; ++j) {
        if (a[j] < pivot) swap(a[i++], a[j]);
    }
    swap(a[i], a[r]);
    return i;
}

void quickSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int p = partitionRand(a, l, r);
    quickSort(a, l, p - 1);
    quickSort(a, p + 1, r);
}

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
    int n = a.size();
    for (int i = n / 2 - 1; i >= 0; --i) siftDown(a, n, i); // O(n) build
    for (int end = n - 1; end > 0; --end) {
        swap(a[0], a[end]);
        siftDown(a, end, 0);
    }
}
```

### Counting Sort, Radix Sort & Quickselect (k-th Smallest)

```cpp
// Counting Sort: Time: O(n + K) | Space: O(n + K)
void countingSort(vector<int>& a) {
    if (a.empty()) return;
    int lo = *min_element(a.begin(), a.end());
    int hi = *max_element(a.begin(), a.end());
    vector<int> cnt(hi - lo + 1, 0);
    for (int x : a) ++cnt[x - lo];
    int idx = 0;
    for (int v = 0; v < (int)cnt.size(); ++v)
        while (cnt[v]--) a[idx++] = v + lo;
}

// Radix Sort (handles negatives via INT_MIN offset): Time: O(d * (n + 256))
void radixSort(vector<int>& a) {
    if (a.empty()) return;
    int n = a.size();
    vector<unsigned int> u(n), tmp(n);
    for (int i = 0; i < n; ++i)
        u[i] = static_cast<unsigned int>(a[i]) ^ 0x80000000u; // flip sign bit
    for (int shift = 0; shift < 32; shift += 8) {
        int cnt[256] = {};
        for (unsigned int x : u) ++cnt[(x >> shift) & 255u];
        for (int i = 1; i < 256; ++i) cnt[i] += cnt[i - 1];
        for (int i = n - 1; i >= 0; --i)
            tmp[--cnt[(u[i] >> shift) & 255u]] = u[i]; // reverse preserves stability
        u.swap(tmp);
    }
    for (int i = 0; i < n; ++i)
        a[i] = static_cast<int>(u[i] ^ 0x80000000u);
}

// Quickselect (0-indexed k-th smallest): Time: O(n) avg | Space: O(1)
int quickSelect(vector<int>& a, int k) {
    int l = 0, r = static_cast<int>(a.size()) - 1;
    while (l <= r) {
        int p = partitionRand(a, l, r);
        if (p == k) return a[p];
        if (p < k) l = p + 1;
        else r = p - 1;
    }
    return -1;
}
```

### Dutch National Flag & Interval Templates (`LC 75, 56, 57, 435`)

```cpp
// LC 75: Sort Colors: Time: O(n) | Space: O(1)
void sortColors(vector<int>& nums) {
    int low = 0, mid = 0, high = static_cast<int>(nums.size()) - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 1) ++mid;
        else swap(nums[mid], nums[high--]); // do NOT advance mid
    }
}

// LC 56: Merge Intervals: Time: O(n log n) | Space: O(n)
vector<vector<int>> merge(vector<vector<int>>& intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> res;
    for (const auto& cur : intervals) {
        if (res.empty() || res.back()[1] < cur[0]) res.push_back(cur);
        else res.back()[1] = max(res.back()[1], cur[1]);
    }
    return res;
}

// LC 57: Insert Interval: Time: O(n) | Space: O(n)
vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& neu) {
    vector<vector<int>> res;
    int i = 0, n = intervals.size();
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

// LC 435: Non-overlapping Intervals: Time: O(n log n) | Space: O(1)
int eraseOverlapIntervals(vector<vector<int>>& intervals) {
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

---

## Worked Walkthrough

Trace `eraseOverlapIntervals([[1,2], [2,3], [3,4], [1,3]])` after sorting by end time (`[1,2], [2,3], [1,3], [3,4]`):

| Step | Interval | Check `cur[0] < prevEnd` | Action | `prevEnd` | `removed` |
| :--- | :--- | :--- | :--- | :---: | :---: |
| Init | `[1, 2]` | | Keep earliest-finishing interval | `2` | `0` |
| 1 | `[2, 3]` | `2 < 2` is false | Touching allowed $\rightarrow$ keep | `3` | `0` |
| 2 | `[1, 3]` | `1 < 3` is true | Overlaps $\rightarrow$ drop `[1, 3]` | `3` | `1` |
| 3 | `[3, 4]` | `3 < 3` is false | Touching allowed $\rightarrow$ keep | `4` | `1` |

**Result:** `1` interval removed.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Incrementing `mid` after swapping with `high` in Dutch Flag | Value from `high` is unexamined | Leave `mid` fixed; only decrement `high` |
| Sorting by **start** time in `Non-overlapping Intervals` | Long early interval `[1, 100]` blocks many short ones | Always sort by **end** time (`a[1] < b[1]`) |
| Writing `res.back()[1] = cur[1]` when merging | Nested interval `[2, 3]` shrinks `[1, 10]` to `[1, 3]` | Use `max(res.back()[1], cur[1])` |
| Mixing up touching endpoints (`[1,2]` and `[2,3]`) | Merge Intervals combines them; Non-overlapping allows both | Merge: `<=`; Non-overlapping overlap: `<` |
| Custom comparator using `<=` instead of `<` | Violates C++ strict weak ordering (crash/UB) | Always use `<` in `std::sort` lambdas |
| Re-allocating buffer inside recursive `mergeSort` | Causes $O(n \log n)$ heap allocations | Allocate one `buf(n)` upfront and pass by reference |
| Deterministic pivot in Quick Sort / Quickselect | Sorted or duplicate inputs degrade to $O(n^2)$ | Pick a randomized pivot (`l + rand() % (r - l + 1)`) |

---

## Key Takeaways

1. **Pick the sort that fits constraints:** Merge Sort for worst-case stability, Randomized Quick Sort/Quickselect for cache-friendly in-place speed, Heap Sort for $O(1)$ worst-case space, Counting/Radix Sort for bounded integer keys.
2. **Choose the interval sort key intentionally:** start time for merging/sweeping; end time for greedy non-overlapping selection.
3. **Preserve the unknown boundary:** in Dutch Flag, never advance `mid` past an unexamined element swapped from `high`.

---

## Problems in This Pattern

- [912. Sort an Array](../solutions/lc-0912.md)
- [75. Sort Colors](../solutions/lc-0075.md)
- [56. Merge Intervals](../solutions/lc-0056.md)
- [57. Insert Interval](../solutions/lc-0057.md)
- [435. Non-overlapping Intervals](../solutions/lc-0435.md)
