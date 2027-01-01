# Chapter 5: Two Pointers

> **Pattern 5 · In-Place Partition · Backward Merge · Converging Bounds**

**Two pointers** eliminate nested $O(n^2)$ loops by coordinating two indices under a strict **loop invariant** so every step safely rules out a whole row or column of pairs in $O(1)$.

## Core Intuition

On a sorted array, start at the smallest (`l = 0`) and largest (`r = n - 1`) values. If `nums[l] + nums[r] < target`, moving `r` left only shrinks the sum further, so `l++` is the only valid move.

## Pointer Flavor Comparison

| Flavor | Pointer Motion | Core Invariant | Typical Problem |
| :--- | :--- | :--- | :--- |
| **Same-Direction Partition** | `read` scans ahead, `write` lags | `[0..write)` valid · `[write..read)` skipped | Remove/move elements in place |
| **Fast / Slow Cycle** | `slow` +1, `fast` +2 | Relative gap grows by 1 per step | Linked list midpoint & cycle (Ch 10) |
| **Backward Merge** | `i, j, k` move right-to-left | `k - i = j + 1 >= 1` protects unread data | Merge into trailing buffer |
| **Opposite-End Converge** | `l++` or `r--` inward | Discarded index cannot form a better pair | Sorted pair sum, container area |

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Move/filter elements in place keeping order | Same-direction `write` + `read` | Extra array is allowed and simpler |
| Merge two sorted arrays into trailing buffer | Backward merge from `k = m + n - 1` | Linked lists (relink pointers, Ch 10) |
| Pair sum on a **sorted** array ($O(1)$ space) | Opposite-end `l = 0, r = n - 1` | Unsorted needing original indices (Ch 3) |
| Unique triplets/k-tuples summing to target | Sort + anchor + `(l, r)` + backward dupe skip | Original index order must stay intact |
| Maximize area between two vertical walls | Greedy squeeze: always move **shorter** wall | Rainwater sum across bars (Ch 20) |

## Two-Pointer Patterns & Implementations

### Same-Direction Partition (In-Place Compaction)

Keep three contiguous regions across the array: `[0..write)` holds kept elements in original order, `[write..read)` holds rejected/zero elements, and `[read..n)` is unexamined. Whenever `nums[read]` qualifies, swap it into `write++`.

<figure class="diagram-figure diagram-wide">
<svg width="740" height="205" viewBox="0 0 740 205" class="diagram-svg" role="img" aria-label="Same-direction read and write pointer partition invariant on 0, 1, 0, 3, 12">
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Partition Invariant: [0..w) non-zero | [w..r) zeroes | [r..n) unvisited</text>
  <rect x="44" y="42" width="220" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.4"/>
  <rect x="268" y="42" width="200" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="472" y="42" width="220" height="34" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="154" y="65" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">non-zero (ordered)</text>
  <text x="368" y="65" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">zeroes</text>
  <text x="582" y="65" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">unexplored</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <text x="20" y="118" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">r=1 swap</text>
    <text x="20" y="168" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">r=4 swap</text>
    <rect x="118" y="94" width="60" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)"/>
    <rect x="184" y="94" width="60" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="250" y="94" width="60" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="316" y="94" width="60" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="382" y="94" width="60" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="148" y="117" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="214" y="117" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="280" y="117" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="346" y="117" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="412" y="117" text-anchor="middle" fill="var(--text-primary)">12</text>
    <text x="462" y="117" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">from [0, 1, 0, 3, 12] (w=1, r=1)</text>
    <rect x="118" y="144" width="60" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="184" y="144" width="60" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="250" y="144" width="60" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="316" y="144" width="60" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="382" y="144" width="60" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="148" y="167" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="214" y="167" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="280" y="167" text-anchor="middle" fill="var(--text-primary)">12</text>
    <text x="346" y="167" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="412" y="167" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="462" y="167" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">done (w=3, r=5)</text>
  </g>
</svg>
<figcaption>Swapping non-zero elements into nums[write++] preserves non-zero order while pushing zeroes to the back in O(1) space.</figcaption>
</figure>

Trace on `[0, 1, 0, 3, 12]`:

| `read` | `nums[read]` | Action | Array Snapshot | `write` After |
| :---: | :---: | :--- | :--- | :---: |
| `0` | `0` | skip | `[0, 1, 0, 3, 12]` | `0` |
| `1` | `1` | swap `(0, 1)` | `[1, 0, 0, 3, 12]` | `1` |
| `2` | `0` | skip | `[1, 0, 0, 3, 12]` | `1` |
| `3` | `3` | swap `(1, 3)` | `[1, 3, 0, 0, 12]` | `2` |
| `4` | `12` | swap `(2, 4)` | `[1, 3, 12, 0, 0]` | `3` |

```cpp
void moveZeroes(vector<int>& nums) {
    int write = 0;                              // next slot for a non-zero item
    for (int read = 0; read < static_cast<int>(nums.size()); ++read) {
        if (nums[read] != 0)
            swap(nums[write++], nums[read]);    // swap zero right, keep order
    }
}
```

**Code walkthrough:**
- **Relative order:** Every non-zero element moves strictly into the first open zero slot, preserving relative order.
- **No overwrite loss:** Swapping instead of copying moves displaced zeroes into `[write..read)` automatically.
- **Related variants:** 3-way partition in [Chapter 6](chapter-6.md#dutch-national-flag-3-way-partition); deduplicating sorted arrays compares `nums[read]` against `nums[write - k]`.
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [283. Move Zeroes](../solutions/lc-0283.md)

### Backward Merge Into Trailing Buffer

When `nums1` has `m` sorted values followed by `n` empty trailing slots, forward merging overwrites unread entries. Merging **backward** from `k = m + n - 1` keeps the safety gap `k - i = j + 1 >= 1` intact while `j >= 0`.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="180" viewBox="0 0 780 180" class="diagram-svg" role="img" aria-label="Backward merge pointers i, k on nums1 and j on nums2">
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Backward Merge: Place Larger Tail Element at k</text>
  <text x="16" y="76" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">nums1</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="84" y="52" width="54" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="144" y="52" width="54" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="204" y="52" width="54" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="264" y="52" width="54" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="324" y="52" width="54" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="384" y="52" width="54" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.26" stroke="var(--accent-color)" stroke-width="1.8"/>
    <text x="111" y="76" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="171" y="76" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="231" y="76" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="291" y="76" text-anchor="middle" fill="var(--text-tertiary)">_</text>
    <text x="351" y="76" text-anchor="middle" fill="var(--text-tertiary)">_</text>
    <text x="411" y="76" text-anchor="middle" fill="var(--accent-color)">6</text>
    <text x="231" y="112" text-anchor="middle" fill="var(--accent-color)">i=2</text>
    <text x="411" y="112" text-anchor="middle" fill="var(--accent-color)">k=5</text>
  </g>
  <text x="464" y="76" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">nums2</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="530" y="52" width="54" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="590" y="52" width="54" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="650" y="52" width="54" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="557" y="76" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="617" y="76" text-anchor="middle" fill="var(--text-primary)">5</text>
    <text x="677" y="76" text-anchor="middle" fill="var(--text-primary)">6</text>
    <text x="677" y="112" text-anchor="middle" fill="var(--accent-color)">j=2</text>
  </g>
  <text x="390" y="156" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Compare 3 vs 6 → write 6 at nums1[k], decrement j and k. Gap k - i = j + 1 protects unread data.</text>
</svg>
<figcaption>Merging from the back fills the trailing buffer first, giving O(m + n) time and O(1) extra space.</figcaption>
</figure>

Trace merging `nums1 = [1, 2, 3, _, _, _]` (`m = 3`) and `nums2 = [2, 5, 6]` (`n = 3`):

| Step | `(i, j, k)` | Compare | Write | `nums1` Snapshot |
| :---: | :---: | :---: | :--- | :--- |
| 1 | `(2, 2, 5)` | `3 vs 6` | `nums1[5] = 6` | `[1, 2, 3, _, _, 6]` |
| 2 | `(2, 1, 4)` | `3 vs 5` | `nums1[4] = 5` | `[1, 2, 3, _, 5, 6]` |
| 3 | `(2, 0, 3)` | `3 vs 2` | `nums1[3] = 3` | `[1, 2, 3, 3, 5, 6]` |
| 4 | `(1, 0, 2)` | `2 vs 2` | `nums1[2] = 2` | `[1, 2, 2, 3, 5, 6]` |

```cpp
void mergeSortedBackward(vector<int>& nums1, int m, const vector<int>& nums2, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) {                            // stop once nums2 is placed
        if (i >= 0 && nums1[i] > nums2[j])
            nums1[k--] = nums1[i--];
        else
            nums1[k--] = nums2[j--];
    }
}
```

**Code walkthrough:**
- **Loop guard `j >= 0`:** Once `nums2` is exhausted, any remaining `nums1[0..i]` elements already sit in their final sorted slots.
- **Bounds check `i >= 0`:** Prevents reading `nums1[-1]` when `nums1` runs out before `nums2`.
- **Complexity:** $O(m + n)$ time · $O(1)$ extra space.

*Practice:* [88. Merge Sorted Array](../solutions/lc-0088.md)

### Opposite-End Sorted Pair Sum

On a sorted array, `l = 0` and `r = n - 1` start at the minimum and maximum values. Each comparison discards an entire endpoint safely because moving inward only moves the sum monotonically.

| Step | `(l, r)` | Values | `sum` vs `target = 9` | Move & Why |
| :---: | :---: | :---: | :---: | :--- |
| 1 | `(0, 3)` | `(2, 15)` | `17 > 9` | `--r` (`15` is too large even with min `2`) |
| 2 | `(0, 2)` | `(2, 11)` | `13 > 9` | `--r` (`11` is too large even with min `2`) |
| 3 | `(0, 1)` | `(2, 7)` | `9 == 9` | **found `{0, 1}`** |

```cpp
pair<int, int> twoSumSorted(const vector<int>& nums, int target) {
    int l = 0, r = static_cast<int>(nums.size()) - 1;
    while (l < r) {                             // strict '<': never pair index with itself
        long long sum = static_cast<long long>(nums[l]) + nums[r];
        if (sum < target) ++l;
        else if (sum > target) --r;
        else return {l, r};
    }
    return {-1, -1};
}
```

**Code walkthrough:**
- **Strict `l < r`:** Guarantees two distinct elements; `<=` would let an element double-count itself.
- **Overflow safety:** Casting to `long long` protects sums near `INT_MAX` / `INT_MIN`.
- **Complexity:** $O(n)$ time · $O(1)$ space (assuming input is already sorted).

*Practice:* [167. Two Sum II - Input Array Is Sorted](../solutions/lc-0167.md)

### Sorted Anchor + Duplicate-Skipping Invariant

Sorting turns unique $3$-tuple (or $k$-tuple) sum search into fixing an anchor `i` and running opposite-end pair search on `[i + 1..n - 1]`. Deduplication relies on **backward comparison** (`nums[i] == nums[i - 1]`) so repeated values inside the *same* tuple remain allowed while duplicate tuples are skipped.

Trace on `[-1, 0, 1, 2, -1, -4]` sorted to `[-4, -1, -1, 0, 1, 2]`:

| `i` | Anchor | `(l, r)` Values | `sum` | Action |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `-4` | `(-1, 2)` | `< 0` | `l` sweeps until `l == r` (no hit) |
| `1` | `-1` | `(-1, 2)` | `0` | **emit `[-1, -1, 2]`**, skip dupes → `l=3, r=4` |
| `1` | `-1` | `(0, 1)` | `0` | **emit `[-1, 0, 1]`**, → `l=4, r=3` |
| `2` | `-1` | — | — | `nums[2] == nums[1]` → **skip duplicate anchor** |
| `3` | `0` | `(1, 2)` | `3 > 0` | `--r` → stop |

```cpp
vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    int n = static_cast<int>(nums.size());
    for (int i = 0; i < n - 2; ++i) {
        if (nums[i] > 0) break;                         // sorted: sum cannot hit 0
        if (i > 0 && nums[i] == nums[i - 1]) continue;  // backward dupe skip
        int l = i + 1, r = n - 1;
        while (l < r) {
            long long sum = static_cast<long long>(nums[i]) + nums[l] + nums[r];
            if (sum < 0) ++l;
            else if (sum > 0) --r;
            else {
                res.push_back({nums[i], nums[l], nums[r]});
                while (l < r && nums[l] == nums[l + 1]) ++l;
                while (l < r && nums[r] == nums[r - 1]) --r;
                ++l;
                --r;
            }
        }
    }
    return res;
}
```

**Code walkthrough:**
- **Why backward compare (`i - 1`), not forward (`i + 1`):** Comparing forward skips valid triplets like `[-1, -1, 2]` when `i = 1`; comparing backward lets the *first* `-1` run and skips the *second*.
- **Inner dupe skip:** After emitting a match, advance `l` and retreat `r` past identical neighbors, then step both once more onto fresh values.
- **k-Sum extension:** Peel one anchor per recursion level with the same backward skip down to `k == 2` ($O(n^{k-1})$).
- **Complexity:** $O(n^2)$ time · $O(1)$ extra space (excluding sort stack/output).

*Practice:* [15. 3Sum](../solutions/lc-0015.md)

### Greedy Bottleneck Squeeze (Why Shrinking the Taller Wall Fails)

Container area between bars `l` and `r` is $\min(h[l], h[r]) \times (r - l)$. Moving the **taller** wall inward strictly decreases width while keeping height capped at the **shorter** wall — so area can **never** increase. Moving the shorter wall is the only move that can uncover a taller bottleneck.

<figure class="diagram-figure diagram-wide">
<svg width="700" height="225" viewBox="0 0 700 225" class="diagram-svg" role="img" aria-label="Container With Most Water bar chart for heights 1,8,6,2,5,4,8,3,7 showing max area 49 between l=1 and r=8">
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Optimal Container: min(8, 7) × (8 - 1) = 49</text>
  <rect x="150" y="78" width="455" height="98" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="377" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">area = 7 × 7 = 49</text>
  <line x1="56" y1="176" x2="646" y2="176" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <rect x="75" y="162" width="20" height="14" rx="2" fill="var(--text-tertiary)" fill-opacity="0.45"/>
  <rect x="140" y="64" width="20" height="112" rx="2" fill="var(--accent-color)"/>
  <rect x="205" y="92" width="20" height="84" rx="2" fill="var(--text-secondary)" fill-opacity="0.4"/>
  <rect x="270" y="148" width="20" height="28" rx="2" fill="var(--text-secondary)" fill-opacity="0.4"/>
  <rect x="335" y="106" width="20" height="70" rx="2" fill="var(--text-secondary)" fill-opacity="0.4"/>
  <rect x="400" y="120" width="20" height="56" rx="2" fill="var(--text-secondary)" fill-opacity="0.4"/>
  <rect x="465" y="64" width="20" height="112" rx="2" fill="var(--text-secondary)" fill-opacity="0.4"/>
  <rect x="530" y="134" width="20" height="42" rx="2" fill="var(--text-secondary)" fill-opacity="0.4"/>
  <rect x="595" y="78" width="20" height="98" rx="2" fill="var(--accent-color)"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">
    <text x="85" y="154" text-anchor="middle">1</text>
    <text x="150" y="56" text-anchor="middle" font-weight="700" fill="var(--accent-color)">8</text>
    <text x="215" y="84" text-anchor="middle">6</text>
    <text x="280" y="140" text-anchor="middle">2</text>
    <text x="345" y="98" text-anchor="middle">5</text>
    <text x="410" y="112" text-anchor="middle">4</text>
    <text x="475" y="56" text-anchor="middle">8</text>
    <text x="540" y="126" text-anchor="middle">3</text>
    <text x="605" y="70" text-anchor="middle" font-weight="700" fill="var(--accent-color)">7</text>
  </g>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">
    <text x="85" y="202" text-anchor="middle">0</text>
    <text x="150" y="202" text-anchor="middle" font-weight="700" fill="var(--accent-color)">l=1</text>
    <text x="377" y="202" text-anchor="middle">width = 7</text>
    <text x="605" y="202" text-anchor="middle" font-weight="700" fill="var(--accent-color)">r=8</text>
  </g>
</svg>
<figcaption>At l=0 (h=1) vs r=8 (h=7), advancing the shorter wall l skips all narrower pairs anchored at bar 0.</figcaption>
</figure>

<div class="viz-widget" data-viz="two-pointers"></div>

Trace key steps on `[1, 8, 6, 2, 5, 4, 8, 3, 7]`:

| Step | `(l, r)` | `(h[l], h[r])` | Area | `best` | Move |
| :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `(0, 8)` | `(1, 7)` | `1 × 8 = 8` | `8` | `++l` (shorter `1`) |
| 2 | `(1, 8)` | `(8, 7)` | `7 × 7 = 49` | **`49`** | `--r` (shorter `7`) |
| 3 | `(1, 7)` | `(8, 3)` | `3 × 6 = 18` | `49` | `--r` (shorter `3`) |
| 4 | `(1, 6)` | `(8, 8)` | `8 × 5 = 40` | `49` | either (`--r`) |

```cpp
int maxArea(const vector<int>& height) {
    int l = 0, r = static_cast<int>(height.size()) - 1, best = 0;
    while (l < r) {
        int h = min(height[l], height[r]);
        best = max(best, h * (r - l));
        if (height[l] < height[r]) ++l;         // drop shorter bottleneck
        else --r;
    }
    return best;
}
```

**Code walkthrough:**
- **Elimination proof:** When `h[l] < h[r]`, every pair `(l, t)` with `l < t < r` has width `< r - l` and height `<= h[l]`, so its area is strictly worse than `(l, r)`.
- **Equal heights:** Moving either side is safe because neither wall can form a wider box with an interior bar taller than the other equal wall.
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [11. Container With Most Water](../solutions/lc-0011.md)

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Forward duplicate check `nums[i] == nums[i + 1]` | Skips valid triplets like `[-1, -1, 2]` | Compare **backward**: `i > 0 && nums[i] == nums[i - 1]` |
| Moving the taller wall in container area | Width drops and bottleneck stays capped | Always advance the **shorter** wall |
| Forward merge into trailing buffer | Overwrites unread values in `nums1` | Merge backward from `k = m + n - 1` |
| Missing `i >= 0` in backward merge | Out-of-bounds read when `nums1` empties first | Guard with `i >= 0 && nums1[i] > nums2[j]` |
| Using `while (l <= r)` in pair search | Pairs an element with itself | Always use `while (l < r)` |

## Key Takeaways

1. **Every move needs an elimination proof:** Only advance a pointer when no discarded pair can beat the current best.
2. **Merge backward into trailing buffers:** `k - i = j + 1` keeps unread data untouched in $O(1)$ space.
3. **Deduplicate backward after sorting:** Comparing against `i - 1` keeps valid repeated elements inside a single tuple.

## Problems in This Pattern

- [283. Move Zeroes](../solutions/lc-0283.md)
- [88. Merge Sorted Array](../solutions/lc-0088.md)
- [167. Two Sum II - Input Array Is Sorted](../solutions/lc-0167.md)
- [15. 3Sum](../solutions/lc-0015.md) ⭐
- [11. Container With Most Water](../solutions/lc-0011.md) ⭐
