# Chapter 9: Binary Search

> **Pattern 9 · 10 Problems · 3 Easy · 7 Medium**

Binary search discards half the search space on every comparison. Beyond sorted arrays, it solves any problem built on a **monotonic predicate** `ok(x)`, rotated arrays, local peak slopes, and abstract answer ranges.

## Core Intuition

Any yes/no predicate `ok(x)` whose outputs look like `F, F, ..., F, T, T, ..., T` has a single boundary between false and true. Halving the search range `[lo, hi]` finds the exact **first `T`** (or last `F`) in $O(\log R)$ steps, even when $R = 10^9$ (only ~30 steps).

---

## When to Use This Pattern

| Cue in the Problem | Approach | When NOT to Use |
| :--- | :--- | :--- |
| Sorted 1D array: find exact `target` | Classic `[lo, hi]` with `while (lo <= hi)` | Unsorted data without sorting first |
| Sorted array: insert position, first/last occurrence | **Lower / Upper bound** (`while (lo < hi)`) | Linear scans when $n$ is tiny |
| Matrix with sorted rows and `row[i][0] > row[i-1][last]` | Virtual 1D index: `mid / cols`, `mid % cols` | Independently sorted rows/cols ($\rightarrow$ top-right staircase walk) |
| Integer `sqrt(x)` without floats | Search `[0, x]` with `mid <= x / mid` | Never write `mid * mid <= x` in 32-bit `int` (overflows) |
| Unsorted array asking for **any local peak** | Slope-following: compare `nums[mid]` vs `nums[mid + 1]` | When global maximum is required |
| **Rotated sorted** array (min or target) | Compare `mid` with `r` (min) or sorted half (target) | Duplicates require shrinking `l++, r--` on ties |
| *"Minimum speed / capacity / days so task succeeds"* | **Binary search on answer** (`ok(mid)` monotonic) | Verify monotonicity first (`ok(x)` $\Rightarrow$ `ok(x+1)`) |

---

## Deep Concepts

### 1. Loop Invariants, Midpoint Overflow & Lower/Upper Bound (`LC 704, 35, 34`)

Two conventions cover every binary search problem:

1. **Exact Search (`[lo, hi]`, `while (lo <= hi)`):** Test `nums[mid] == target`, then discard `mid` (`lo = mid + 1` or `hi = mid - 1`). Stops when `lo > hi`.
2. **Lower Bound / First True (`while (lo < hi)`):** For `F, F, ..., T, T`:
   - If `ok(mid)` is `T`, keep candidate `mid`: `hi = mid`.
   - If `ok(mid)` is `F`, discard `mid`: `lo = mid + 1`.
   - Because `mid = lo + (hi - lo) / 2` rounds down, when `hi == lo + 1`, `mid == lo`, so both branches strictly shrink the interval with zero infinite loops.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 212" class="diagram-svg" role="img" aria-label="Binary search monotonic predicate F F F T T T T showing lo, mid, hi and converging lower bound">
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
<figcaption>Compute mid = lo + (hi - lo) / 2 to avoid overflow. For Search Insert Position (LC 35), initialize hi = n so inserting past the end returns n.</figcaption>
</figure>

**First and Last Position (`LC 34`):**
- First position = `lowerBound(target)` (first `>= target`).
- Last position = `upperBound(target) - 1` (first `> target`, minus 1).
- If `first == n || nums[first] != target`, return `{-1, -1}`.

Step through halving the search interval `[l, r]` interactively:

<div class="viz-widget" data-viz="binary-search"></div>

### 2. Integer `Sqrt(x)` & Overflow Guard (`LC 69`)

Avoid `mid * mid <= x` because `mid * mid` overflows 32-bit `int` when $x = 2147483647$. Handle `x < 2` up front, then compare **`mid <= x / mid`** with `lo = 1`.

### 3. Binary Search on a Globally Sorted 2D Matrix (`LC 74`)

Reading a globally sorted $m \times n$ matrix row by row forms a virtual 1D sorted array `[0, m * n - 1]`. Map `mid` back to 2D in $O(1)$ without copying:

$$\text{row} = \lfloor \text{mid} / n \rfloor, \qquad \text{col} = \text{mid} \bmod n$$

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
<figcaption>Divide by the number of columns (n), never by rows (m), to map a virtual 1D index to (row, col).</figcaption>
</figure>

### 4. Find Peak Element: Slope-Following (`LC 162`)

Compare `nums[mid]` with `nums[mid + 1]`:
- If `nums[mid] < nums[mid + 1]`, we are on an uphill slope, so a peak exists strictly right (`lo = mid + 1`).
- Otherwise, a peak exists in `[lo, mid]` (`hi = mid`).

### 5. Rotated Sorted Array (`LC 153, 33`)

Rotating a sorted array produces two ascending ramps separated by a cliff drop.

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
  <text x="588" y="86" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">LC 153 (find min):</text>
  <text x="588" y="108" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">mid &gt; r → l = mid + 1</text>
  <text x="588" y="134" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">LC 33 (find target):</text>
  <text x="588" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">nums[l] &lt;= nums[mid]</text>
</svg>
<figcaption>At least one half is always sorted; check if target lies in that sorted half to discard the other half.</figcaption>
</figure>

### 6. Binary Search on the Answer Space (`LC 875, 1011`)

When asked for the minimum feasible speed/capacity `x` within `D` hours/days:
1. Bound `[lo, hi]`: Koko (`lo = 1, hi = max(piles)`); Ship Packages (`lo = max(weights), hi = sum(weights)`).
2. Write an $O(n)$ feasibility check `ok(mid)`.
3. Plug `ok` into the `firstTrue` lower-bound template.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 205" class="diagram-svg" role="img" aria-label="Koko Eating Bananas answer space curve showing hours decreasing with eating speed k and feasible region k >= 4">
  <line x1="76" y1="146" x2="616" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="76" y1="28" x2="76" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="346" y="192" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Eating Speed k (range [1, 11])</text>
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
<figcaption>As speed k increases, total hours stay flat or decrease. Binary search pinpoints k = 4 in O(n log(maxPile)).</figcaption>
</figure>

---

## Templates (C++)

### Exact Match (`LC 704`) & First True (`LC 35, 34, 875, 1011`)

```cpp
// LC 704: Time: O(log n) | Space: O(1)
int search(vector<int>& nums, int target) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}

// First True in [lo, hi]: Time: O(log R) | Space: O(1)
int firstTrue(int lo, int hi, auto ok) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;                  // mid feasible: keep candidate
        else lo = mid + 1;                      // mid fails: move right
    }
    return lo;
}
```

### Peak (`LC 162`), Rotated Min (`LC 153`) & Rotated Target (`LC 33`)

```cpp
// LC 162: Time: O(log n) | Space: O(1)
int findPeakElement(vector<int>& nums) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] < nums[mid + 1]) l = mid + 1;
        else r = mid;
    }
    return l;
}

// LC 153: Time: O(log n) | Space: O(1)
int findMin(vector<int>& nums) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l < r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] > nums[r]) l = mid + 1;
        else r = mid;
    }
    return nums[l];
}

// LC 33: Time: O(log n) | Space: O(1)
int searchRotated(vector<int>& nums, int target) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) {             // <= handles 2-element subarray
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

---

## Worked Walkthrough

Trace `minEatingSpeed(piles = [3, 6, 7, 11], h = 8)` using integer ceiling `(p + mid - 1) / mid`:

| Step | `lo` | `hi` | `mid` | Hours $\sum \lceil p / \text{mid} \rceil$ | `hours <= 8`? | Update |
| :--- | :---: | :---: | :---: | :--- | :---: | :--- |
| 1 | `1` | `11` | `6` | `1 + 1 + 2 + 2 = 6` | True | `hi = 6` |
| 2 | `1` | `6` | `3` | `1 + 2 + 3 + 4 = 10` | False | `lo = 4` |
| 3 | `4` | `6` | `5` | `1 + 2 + 2 + 3 = 8` | True | `hi = 5` |
| 4 | `4` | `5` | `4` | `1 + 2 + 2 + 3 = 8` | True | `hi = 4` |
| Done | `4` | `4` | | Loop exits (`lo == hi`) | | **Return `4`** |

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| `(l + r) / 2` overflow | `l + r` exceeds `INT_MAX` | Always write `l + (r - l) / 2` |
| Infinite loop with `l = mid` and floor midpoint | When `r == l + 1`, `mid == l` | Pair `r = mid` with `l = mid + 1` |
| Starting `lo = 1` in `Ship Packages` | Capacity `< max(weights)` cannot carry heaviest package | Start at `lo = *max_element(weights)` |
| `mid * mid` overflow in `Sqrt(x)` | `10^9 * 10^9` overflows 32-bit `int` | Use `mid <= x / mid` or `long long` |
| `hours` overflow in `Koko` | Large piles at speed `1` exceed `INT_MAX` | Accumulate `long long hours = 0;` |
| `nums[l] < nums[mid]` in `LC 33` | Fails on 2-element subarray when `l == mid` | Use `nums[l] <= nums[mid]` |
| `hi = n - 1` in `Search Insert Position` | Cannot return `n` when `target` exceeds all elements | Use half-open `lo = 0, hi = n` with `lo < hi` |

---

## Key Takeaways

1. **Match loop condition to updates:** `lo <= hi` discards `mid` on both sides; `lo < hi` keeps candidate `mid` in `hi = mid`.
2. **Binary search the answer:** any monotonic feasibility test turns optimization into a $O(n \log R)$ loop.
3. **Guard arithmetic:** use `lo + (hi - lo) / 2`, `mid <= x / mid`, and `long long` accumulators.

---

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
