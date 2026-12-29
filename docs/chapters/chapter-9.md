# Chapter 9: Binary Search

> **Pattern 9 · 10 Problems · 3 Easy · 7 Medium**

**Binary Search** halves the candidate space on every comparison, solving exact lookup, boundary queries, rotated arrays, local peaks, and abstract answer ranges in **$O(\log R)$** steps (~30 iterations even when $R = 10^9$).

## Core Intuition

Any yes/no predicate `ok(x)` producing a single transition (`F, F, ..., F, T, T, ..., T`) lets you discard half the interval on every test.

**Search-space monotonicity proof:** Whenever `ok(mid) == false` guarantees `ok(x) == false` for every `x <= mid` (and `true` stays `true` rightward), cutting at `mid` **never** discards the unique transition boundary — so loop termination with `lo == hi` proves `lo` is the exact first `true`.

## Binary Search Variant Comparison

| Variant | Pattern | Loop | Mid | On Match / True |
| :--- | :--- | :--- | :--- | :--- |
| **Exact Match** | Sorted array | `lo <= hi` | `lo+(hi-lo)/2` | `return mid` |
| **Lower Bound** | `F..F T..T` | `lo < hi` | `lo+(hi-lo)/2` | `hi = mid` |
| **Last True** | `T..T F..F` | `lo < hi` | `lo+(hi-lo+1)/2` | `lo = mid` |
| **Upper Bound** | First `> x` | `lo < hi` | `lo+(hi-lo)/2` | `hi = mid` (`> x`) |
| **Float** | Real `[lo, hi]` | `100` iters | `(lo+hi)/2.0` | `lo/hi = mid` |

## Concept Guides & Implementations

### 1. Exact Lookup & Overflow-Safe Midpoint

> **Tier:** `Core`

On a closed interval `[l, r]`, test `nums[mid] == target` and discard `mid` on both misses so the loop terminates cleanly at `l > r`. Always compute `mid = l + (r - l) / 2` — writing `(l + r) / 2` overflows signed 32-bit `int` when `l + r > INT_MAX`.

<div class="viz-widget" data-viz="binary-search"></div>

| Step | `l` | `r` | `mid` | `nums[mid]` vs `target = 9` | Action |
| :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | `0` | `5` | `2` | `3 < 9` | `l = 3` |
| 2 | `3` | `5` | `4` | **`9 == 9`** | Return `4` |

```cpp
// Closed range [l, r]: Time: O(log n) | Space: O(1)
int binarySearchExact(const vector<int>& nums, int target) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;                // overflow-safe midpoint
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) l = mid + 1;      // discard left half + mid
        else r = mid - 1;                         // discard right half + mid
    }
    return -1;
}
```

- **Code walkthrough:** Because `mid` is strictly removed on every miss, `[l, r]` shrinks by at least 1 each iteration even when `l == r`. Casting `nums.size()` to `int` prevents unsigned underflow on empty arrays.
- **Practice:** [704. Binary Search](../solutions/lc-0704.md)

### 2. Lower Bound (`First True`) & Upper Bound

> **Tier:** `Core`

Find the exact boundary where a monotonic predicate switches from `false` to `true` (`F, F, ..., T, T`). Pairing floor midpoint `lo + (hi - lo) / 2` with `hi = mid` and `lo = mid + 1` guarantees strict progress even when `hi == lo + 1` (`mid == lo`).

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 212" class="diagram-svg" role="img" aria-label="Binary search monotonic predicate F F F T T T T showing lo, mid, hi converging to first T">
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Monotonic Predicate ok(x): Find First True (Lower Bound)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="76" y="48" width="72" height="44" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="112" y="76" fill="var(--text-tertiary)">F</text>
    <rect x="162" y="48" width="72" height="44" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="198" y="76" fill="var(--text-tertiary)">F</text>
    <rect x="248" y="48" width="72" height="44" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
    <text x="284" y="76" fill="var(--text-tertiary)">F</text>
    <rect x="334" y="48" width="72" height="44" rx="5" fill="var(--accent-color)" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="370" y="76" font-weight="700" fill="var(--bg-primary)">T</text>
    <rect x="420" y="48" width="72" height="44" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.4"/>
    <text x="456" y="76" fill="var(--text-primary)">T</text>
    <rect x="506" y="48" width="72" height="44" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.4"/>
    <text x="542" y="76" fill="var(--text-primary)">T</text>
    <rect x="592" y="48" width="72" height="44" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.4"/>
    <text x="628" y="76" fill="var(--text-primary)">T</text>
    <text x="112" y="114" fill="var(--text-secondary)">lo</text>
    <text x="370" y="114" font-weight="600" fill="var(--accent-color)">mid (first T)</text>
    <text x="628" y="114" fill="var(--text-secondary)">hi</text>
  </g>
  <rect x="76" y="132" width="280" height="58" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="216" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">if ok(mid) == F:</text>
  <text x="216" y="178" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">lo = mid + 1 (discard)</text>
  <rect x="384" y="132" width="280" height="58" rx="6" fill="var(--bg-secondary)" stroke="var(--accent-color)"/>
  <text x="524" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">if ok(mid) == T:</text>
  <text x="524" y="178" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">hi = mid (keep)</text>
</svg>
<figcaption>For insert position, initialize hi = n so targets past the end return n. First/last range = [lowerBound(t), upperBound(t) - 1].</figcaption>
</figure>

| Step | `lo` | `hi` | `mid` | `ok(mid)` (`>= 8`) | Update |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `0` | `6` | `3` | `T` | `hi = 3` (keep `mid`) |
| 2 | `0` | `3` | `1` | `F` | `lo = 2` (discard `mid`) |
| 3 | `2` | `3` | `2` | `F` | `lo = 3` |
| Done | **`3`** | `3` | — | — | First `T` = `3` |

```cpp
// First true in [lo, hi] (F, ..., F, T, ..., T): Time: O(log R) | Space: O(1)
int firstTrue(int lo, int hi, auto ok) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;             // floor midpoint
        if (ok(mid)) hi = mid;                    // mid feasible: keep it
        else lo = mid + 1;                        // mid fails: move right
    }
    return lo;
}
```

- **Code walkthrough:** Replacing `ok(mid)` with `nums[mid] >= target` gives `lower_bound` (pass `hi = n`); replacing with `nums[mid] > target` gives `upper_bound` (`first = lower_bound(t)`, `last = upper_bound(t) - 1`).
- **Practice:** [35. Search Insert Position](../solutions/lc-0035.md), [34. First & Last Position](../solutions/lc-0034.md)

### 3. Last True Search (`Upper-Mid` Rounding)

> **Tier:** `Intermediate`

For `T, T, ..., F, F` predicates (such as integer square root `mid <= x / mid`), the true branch **keeps** `mid` via `lo = mid`. You **must** round the midpoint **up** (`lo + (hi - lo + 1) / 2`), otherwise `hi == lo + 1` picks `mid == lo` forever and hangs.

| Step | `lo` | `hi` | Upper `mid` | `mid <= 8 / mid` | Update |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `1` | `8` | `5` | `5 <= 1` (`F`) | `hi = 4` |
| 2 | `1` | `4` | `3` | `3 <= 2` (`F`) | `hi = 2` |
| 3 | `1` | `2` | `2` | `2 <= 4` (`T`) | `lo = 2` |
| Done | **`2`** | `2` | — | — | `floor(sqrt(8)) = 2` |

```cpp
// Last true in [lo, hi] (T, ..., T, F, ..., F): Time: O(log R) | Space: O(1)
int lastTrue(int lo, int hi, auto ok) {
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;         // upper-mid prevents loop!
        if (ok(mid)) lo = mid;                    // mid feasible: keep it
        else hi = mid - 1;                        // mid fails: move left
    }
    return lo;
}
```

- **Code walkthrough:** For integer `sqrt(x)`, handle `if (x < 2) return x;` upfront, then call `lastTrue(1, x, [&](int m) { return m <= x / m; })` — division completely prevents `m * m` 32-bit overflow.
- **Practice:** [69. Sqrt(x)](../solutions/lc-0069.md)

### 4. Virtual 1D Index Mapping on Globally Sorted Matrices

> **Tier:** `Core`

When every row is sorted and `row[i][0] > row[i-1][last]`, reading row by row forms a virtual sorted array `[0, m * n - 1]`. Map `mid` back to `(row, col)` in **$O(1)$** without copying.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 185" class="diagram-svg" role="img" aria-label="Flattening a 3 by 4 sorted 2D matrix into virtual 1D indices using mid div cols and mid mod cols">
  <defs>
    <marker id="ch09-2d-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="148" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">2D Matrix (m=3, n=4)</text>
  <rect x="28" y="40" width="240" height="114" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="148" y="78" width="60" height="38" fill="var(--accent-color)" fill-opacity="0.25" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="88" y1="40" x2="88" y2="154" stroke="var(--border-color)"/>
  <line x1="148" y1="40" x2="148" y2="154" stroke="var(--border-color)"/>
  <line x1="208" y1="40" x2="208" y2="154" stroke="var(--border-color)"/>
  <line x1="28" y1="78" x2="268" y2="78" stroke="var(--border-color)"/>
  <line x1="28" y1="116" x2="268" y2="116" stroke="var(--border-color)"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="58" y="65" fill="var(--text-primary)">1</text><text x="118" y="65" fill="var(--text-primary)">3</text><text x="178" y="65" fill="var(--text-primary)">5</text><text x="238" y="65" fill="var(--text-primary)">7</text>
    <text x="58" y="103" fill="var(--text-primary)">10</text><text x="118" y="103" fill="var(--text-primary)">11</text><text x="178" y="103" font-weight="700" fill="var(--accent-color)">16</text><text x="238" y="103" fill="var(--text-primary)">20</text>
    <text x="58" y="141" fill="var(--text-primary)">23</text><text x="118" y="141" fill="var(--text-primary)">30</text><text x="178" y="141" fill="var(--text-primary)">34</text><text x="238" y="141" fill="var(--text-primary)">60</text>
  </g>
  <line x1="280" y1="97" x2="336" y2="97" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch09-2d-arr)"/>
  <rect x="348" y="38" width="388" height="118" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="542" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Virtual 1D Range: [0 .. m*n - 1] = [0 .. 11]</text>
  <text x="542" y="98" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">mid = 6 → r = 6 / 4 = 1, c = 6 % 4 = 2</text>
  <text x="542" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">matrix[1][2] = 16 (O(log(m·n)))</text>
</svg>
<figcaption>Always divide and modulo by column count n, never row count m.</figcaption>
</figure>

| Step | `l` | `r` | `mid` | `(mid / 4, mid % 4)` | Value vs `target = 16` |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `0` | `11` | `5` | `(1, 1)` | `11 < 16` $\rightarrow$ `l = 6` |
| 2 | `6` | `11` | `8` | `(2, 0)` | `23 > 16` $\rightarrow$ `r = 7` |
| 3 | `6` | `7` | `6` | `(1, 2)` | **`16 == 16`** $\rightarrow$ `true` |

```cpp
// Time: O(log(m * n)) | Space: O(1)
bool searchGlobalSortedMatrix(const vector<vector<int>>& mat, int target) {
    int m = static_cast<int>(mat.size()), n = static_cast<int>(mat[0].size());
    int l = 0, r = m * n - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        int val = mat[mid / n][mid % n];          // row = mid / cols, col = mid % cols
        if (val == target) return true;
        if (val < target) l = mid + 1;
        else r = mid - 1;
    }
    return false;
}
```

- **Code walkthrough:** Runs a textbook exact binary search over `[0, m*n - 1]`. If rows and columns are only *independently* sorted, use the $O(m + n)$ staircase walk in [Chapter 7](chapter-7.md) instead.
- **Practice:** [74. Search a 2D Matrix](../solutions/lc-0074.md)

### 5. Local Slope-Following on Unsorted Arrays

> **Tier:** `Core`

Even without global sorting, comparing `nums[mid]` with `nums[mid + 1]` guarantees a local peak on whichever side rises: uphill right (`<`) means a peak exists in `[mid + 1, r]`; downhill (`>=`) means a peak exists in `[l, mid]`.

| Step | `l` | `r` | `mid` | `nums[mid]` vs `nums[mid+1]` (`[1,2,1,3,5,6,4]`) | Update |
| :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | `0` | `6` | `3` | `3 < 5` (rising) | `l = 4` |
| 2 | `4` | `6` | `5` | `6 >= 4` (falling) | `r = 5` |
| 3 | `4` | `5` | `4` | `5 < 6` (rising) | `l = 5` |
| Done | **`5`** | `5` | — | — | Peak = idx `5` (`6`) |

```cpp
// Time: O(log n) | Space: O(1)
int findPeakIndex(const vector<int>& nums) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] < nums[mid + 1]) l = mid + 1; // peak lies strictly right
        else r = mid;                               // peak lies at mid or left
    }
    return l;
}
```

- **Code walkthrough:** Because `l < r`, `mid + 1 <= r` is always in bounds. Out-of-bounds boundaries act as $-\infty$, so any uphill step must eventually peak.
- **Practice:** [162. Find Peak Element](../solutions/lc-0162.md)

### 6. Rotated Array Pivot & Sorted-Half Search

> **Tier:** `Core` (Duplicates `LC 81`: `Intermediate`)

Rotating a sorted array creates **two ascending ramps** split by one cliff drop. At any `mid`, at least one half is guaranteed sorted — compare `nums[mid]` with `nums[r]` to locate the cliff (minimum), or test whether `target` sits inside the sorted half.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 205" class="diagram-svg" role="img" aria-label="Rotated sorted array [4, 5, 6, 7, 0, 1, 2] plotted as two ascending ramps with a drop-off cliff">
  <line x1="44" y1="146" x2="432" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="44" y1="30" x2="44" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <polyline points="72,82 128,68 184,54 240,40" fill="none" stroke="var(--accent-color)" stroke-width="2.4"/>
  <line x1="240" y1="40" x2="296" y2="128" stroke="var(--text-tertiary)" stroke-width="1.4"/>
  <polyline points="296,128 352,114 408,100" fill="none" stroke="var(--text-secondary)" stroke-width="2.4"/>
  <circle cx="72" cy="82" r="5" fill="var(--accent-color)"/>
  <circle cx="128" cy="68" r="4.5" fill="var(--accent-color)"/>
  <circle cx="184" cy="54" r="4.5" fill="var(--accent-color)"/>
  <circle cx="240" cy="40" r="5.5" fill="var(--accent-color)"/>
  <circle cx="296" cy="128" r="6" fill="var(--accent-color)" stroke="var(--bg-primary)" stroke-width="1.5"/>
  <circle cx="352" cy="114" r="4.5" fill="var(--text-secondary)"/>
  <circle cx="408" cy="100" r="4.5" fill="var(--text-secondary)"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="72" y="174" fill="var(--text-primary)">4(l)</text>
    <text x="128" y="174" fill="var(--text-tertiary)">5</text>
    <text x="184" y="174" fill="var(--text-tertiary)">6</text>
    <text x="240" y="174" font-weight="600" fill="var(--accent-color)">7(m)</text>
    <text x="296" y="174" font-weight="600" fill="var(--accent-color)">0</text>
    <text x="352" y="174" fill="var(--text-tertiary)">1</text>
    <text x="408" y="174" fill="var(--text-primary)">2(r)</text>
  </g>
  <text x="156" y="26" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">left half sorted</text>
  <rect x="456" y="34" width="264" height="132" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="588" y="60" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Key Checks</text>
  <text x="588" y="86" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">Find Pivot (min):</text>
  <text x="588" y="108" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">mid &gt; r → l = mid + 1</text>
  <text x="588" y="134" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">Find Target:</text>
  <text x="588" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">nums[l] &lt;= nums[mid]</text>
</svg>
<figcaption>When duplicates make nums[l] == nums[mid] == nums[r], shrink both ends (++l; --r;) — worst-case becomes O(n).</figcaption>
</figure>

| Step | `l` | `r` | `mid` | `nums[mid]` vs `nums[r]` (`[4,5,6,7,0,1,2]`) | Update |
| :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | `0` | `6` | `3` | `7 > 2` (cliff is right) | `l = 4` |
| 2 | `4` | `6` | `5` | `1 <= 2` (min at or left) | `r = 5` |
| 3 | `4` | `5` | `4` | `0 <= 1` (min at or left) | `r = 4` |
| Done | **`4`** | `4` | — | — | Min = `nums[4] = 0` |

```cpp
// Rotated array pivot (minimum): Time: O(log n) | Space: O(1)
int findRotatedMin(const vector<int>& nums) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] > nums[r]) l = mid + 1;     // cliff sits strictly right
        else r = mid;                             // min sits at mid or left
    }
    return nums[l];
}
```

- **Code walkthrough:** Comparing against `nums[r]` (never `nums[l]`) works uniformly on both rotated and already-sorted arrays.

```cpp
// Rotated array target search: Time: O(log n) | Space: O(1)
int searchRotated(const vector<int>& nums, int target) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) {               // <= handles 2-element slice
            if (nums[l] <= target && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}
```

- **Code walkthrough:** Using `nums[l] <= nums[mid]` (not `<`) handles the 2-element slice where `l == mid` cleanly by identifying the left side as sorted.
- **Practice:** [153. Find Minimum in Rotated Sorted Array](../solutions/lc-0153.md), [33. Search in Rotated Sorted Array](../solutions/lc-0033.md), LC 81

### 7. Monotonic Answer-Space Search & Floating-Point Precision

> **Tier:** `Core` (Floating-Point / Infinite Array: `Intermediate`)

When asked for the minimum feasible speed, capacity, or threshold `x` satisfying a budget `H`, binary search the **answer range `[lo, hi]`** directly using an $O(n)$ feasibility check `ok(mid)`.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 205" class="diagram-svg" role="img" aria-label="Answer space curve showing hours decreasing as speed k increases with feasible region k >= 4">
  <line x1="76" y1="146" x2="616" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="76" y1="28" x2="76" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="346" y="192" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Candidate Speed k (range [1, 11])</text>
  <text x="26" y="88" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)" transform="rotate(-90 26 88)">Hours</text>
  <rect x="242" y="32" width="370" height="114" fill="var(--accent-color)" fill-opacity="0.09"/>
  <text x="427" y="52" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Feasible: ok(k) = True (hours ≤ 8)</text>
  <line x1="76" y1="90" x2="616" y2="90" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="628" y="95" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">h = 8</text>
  <polyline points="118,34 164,42 210,74 256,90 302,90 348,104 394,112 440,112 486,112 532,112 578,120" fill="none" stroke="var(--text-primary)" stroke-width="2.2"/>
  <circle cx="210" cy="74" r="4.5" fill="var(--text-tertiary)"/>
  <circle cx="256" cy="90" r="6.5" fill="var(--accent-color)" stroke="var(--bg-primary)" stroke-width="1.6"/>
  <line x1="256" y1="97" x2="256" y2="122" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="256" y="138" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">k=4</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle" fill="var(--text-tertiary)">
    <text x="118" y="168">1</text>
    <text x="210" y="168">3</text>
    <text x="256" y="168" font-weight="600" fill="var(--accent-color)">4</text>
    <text x="348" y="168">6</text>
    <text x="486" y="168">9</text>
    <text x="578" y="168">11</text>
  </g>
</svg>
<figcaption>As candidate speed k increases, total hours stay flat or drop — guaranteeing monotonicity.</figcaption>
</figure>

| Step | `lo` | `hi` | `mid` | Hours (`[3,6,7,11]`) | `hours <= 8`? | Update |
| :---: | :---: | :---: | :---: | :--- | :---: | :--- |
| 1 | `1` | `11` | `6` | `1 + 1 + 2 + 2 = 6` | True | `hi = 6` |
| 2 | `1` | `6` | `3` | `1 + 2 + 3 + 4 = 10` | False | `lo = 4` |
| 3 | `4` | `6` | `5` | `1 + 2 + 2 + 3 = 8` | True | `hi = 5` |
| 4 | `4` | `5` | `4` | `1 + 2 + 2 + 3 = 8` | True | `hi = 4` |
| Done | **`4`** | `4` | — | — | — | Return `4` |

```cpp
// Real-valued binary search precision tip (never loop while (hi - lo > eps)!)
double sqrtFloat(double x) {
    double lo = 0.0, hi = max(1.0, x);
    for (int iter = 0; iter < 100; ++iter) {      // shrinks interval by 2^-100
        double mid = lo + (hi - lo) / 2.0;
        if (mid * mid <= x) lo = mid;
        else hi = mid;
    }
    return lo;
}
```

- **Code walkthrough:** A fixed 100 iterations shrinks the range by $2^{-100} \approx 10^{-30}$ — tighter than IEEE-754 `double` precision (~15–17 decimal digits) with zero risk of stalling in an infinite loop at large magnitudes.
- **Practice:** [875. Koko Eating Bananas](../solutions/lc-0875.md), [1011. Capacity To Ship Packages](../solutions/lc-1011.md)

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| `(l + r) / 2` overflow | `l + r` exceeds `INT_MAX` | Always write `l + (r - l) / 2` |
| `lo = mid` with floor midpoint | Infinite loop when `hi == lo + 1` | Use upper-mid `lo + (hi - lo + 1) / 2` |
| `mid * mid <= x` in integer root | Overflows 32-bit `int` | Use `mid <= x / mid` |
| Accumulating hours in `int` | Large piles at speed `1` overflow `int` | Use `long long hours = 0;` |
| `nums[l] < nums[mid]` in rotated search | Wrong branch when `l == mid` (2 elements) | Use `nums[l] <= nums[mid]` |
| `while (hi - lo > 1e-9)` on floats | Double precision stalls and loops forever | Fixed loop `for (int i = 0; i < 100; ++i)` |

## Key Takeaways

1. **Match loop & midpoint to branch updates:** floor mid pairs with `hi = mid`; upper mid pairs with `lo = mid`.
2. **Prove monotonicity first:** any `F..F T..T` predicate drops an $O(R)$ search to $O(\log R)$.
3. **Guard every boundary:** `long long` sums, `mid <= x / mid`, and fixed-count loops for floats.

## Problems in This Pattern

- [704. Binary Search](../solutions/lc-0704.md)
- [35. Search Insert Position](../solutions/lc-0035.md)
- [69. Sqrt(x)](../solutions/lc-0069.md)
- [34. Find First and Last Position of Element in Sorted Array](../solutions/lc-0034.md)
- [74. Search a 2D Matrix](../solutions/lc-0074.md)
- [162. Find Peak Element](../solutions/lc-0162.md)
- [153. Find Minimum in Rotated Sorted Array](../solutions/lc-0153.md)
- [33. Search in Rotated Sorted Array](../solutions/lc-0033.md)
- [875. Koko Eating Bananas](../solutions/lc-0875.md)
- [1011. Capacity To Ship Packages Within D Days](../solutions/lc-1011.md)
