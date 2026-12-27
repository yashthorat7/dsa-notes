# Chapter 5: Two Pointers

> **Pattern 5 · 5 Problems · 2 Easy · 3 Medium**

**Two pointers** eliminate nested $O(n^2)$ loops by coordinating two indices under a strict **invariant** so every pointer step is mathematically guaranteed not to discard a valid answer.

## Core Intuition

Suppose you want two numbers in a sorted array that sum to `target`. Put one pointer on the **smallest** item (`l = 0`) and one on the **largest** (`r = n - 1`). If `nums[l] + nums[r] < target`, moving `r` left can only make the sum smaller, so `l++` is the only valid move. Each single step eliminates an entire row or column of pairs in $O(1)$.

**Three flavors:**
1. **Same-direction (`write`, `read`):** compact or partition an array in place while preserving order.
2. **Backward merge (`i`, `j`, `k`):** merge two sorted arrays into a trailing buffer without overwriting unread values.
3. **Opposite-end (`l`, `r`):** converge inward on sorted sums or geometric container walls.

---

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Move/filter elements in place preserving order | Same-direction `write` + `read` swap | When extra space is fine and clarity matters more |
| Merge two sorted arrays where `nums1` has trailing buffer | Backward merge from `k = m + n - 1` | Linked lists (relink forward pointers instead, Ch 10) |
| Pair sum on a **sorted** array ($O(1)$ space) | Opposite-end `l = 0, r = n - 1` | Unsorted array needing original indices ($\rightarrow$ Hashing, Ch 3) |
| Triplets summing to target (`3Sum`) | Sort + fix anchor `i` + `(l, r)` + skip duplicates | When original index order must be preserved |
| Maximize area between two vertical walls `(l, r)` | Greedy squeeze: always move the **shorter** wall | Trapping rain water sums across bars ($\rightarrow$ Ch 20) |

---

## Deep Concepts

### 1. Same-Direction Partition (`283. Move Zeroes`)

Maintain a **three-region loop invariant**:
- `[0 .. write)` holds all non-zero values seen so far in original order.
- `[write .. read)` holds only zeroes.
- `[read .. n)` is unexplored.

Whenever `nums[read] != 0`, `swap(nums[write++], nums[read])` slides the zero at `write` into the zero zone and appends the non-zero element at `write`.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 205" class="diagram-svg" role="img" aria-label="Same-direction read and write pointer partition invariant on 0, 1, 0, 3, 12">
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

### 2. Backward Merge Into Trailing Buffer (`88. Merge Sorted Array`)

`nums1` holds `m` values followed by `n` empty slots, and `nums2` holds `n` values. Merging from the front overwrites unread items in `nums1`. Merge from the **back** instead: `i = m - 1`, `j = n - 1`, `k = m + n - 1`, placing the larger of `nums1[i]` and `nums2[j]` at `nums1[k--]`.

- **Why `k` never overwrites `i`:** `k - i = j + 1 >= 1` while `j >= 0`.
- **Why loop condition is `while (j >= 0)`:** Once `nums2` finishes, remaining items in `nums1[0..i]` are already in their final sorted positions.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 180" class="diagram-svg" role="img" aria-label="Backward merge pointers i, k on nums1 and j on nums2">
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

### 3. Opposite-End Sorted Pair Sum (`167. Two Sum II`)

Place `l = 0` and `r = n - 1` on a sorted array and compute `s = nums[l] + nums[r]`:

- **If `s < target`:** `++l`. Since the array is sorted, `nums[l] + nums[t] <= nums[l] + nums[r] < target` for every $t < r$, so `nums[l]` cannot pair with anything left in `[l+1..r]`.
- **If `s > target`:** `--r`. Symmetrically, `nums[r]` exceeds `target` even with the smallest remaining value `nums[l]`.
- **If `s == target`:** return `{l + 1, r + 1}` (LC 167 uses 1-based indices).

Use `while (l < r)`, never `<=`, so an element never pairs with itself.

### 4. Fix One Anchor + Sort + Duplicate Skip (`15. 3Sum`)

Sort first, then run Two Sum II for each anchor `i` in **$O(n^2)$ time and $O(1)$ extra space**:

1. **Early break:** If `nums[i] > 0`, no three numbers from `i` onward can sum to `0`.
2. **Skip duplicate anchors:** If `i > 0 && nums[i] == nums[i - 1]`, `continue`. Comparing backward allows `[-1, -1, 2]` when `i = 0` while skipping the duplicate anchor at `i = 1`.
3. **Skip duplicate endpoints:** After recording `{nums[i], nums[l], nums[r]}`, advance `l` past `nums[l + 1]` and retreat `r` past `nums[r - 1]`, then step `++l; --r;`.

### 5. Greedy Bottleneck Rule (`11. Container With Most Water`)

Water between bars `l` and `r` is $\min(h[l], h[r]) \times (r - l)$. Start at `l = 0, r = n - 1` and **always move the shorter wall inward**. If $h[l] \le h[r]$ and you moved the taller wall `r` inward instead, the width shrinks while the height stays capped at $h[l]$, so area can only decrease. Only moving the bottleneck wall can possibly find a taller bar to offset the narrower width.

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 225" class="diagram-svg" role="img" aria-label="Container With Most Water bar chart for heights 1,8,6,2,5,4,8,3,7 showing max area 49 between l=1 and r=8">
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

Step through the shrinking-wall Container With Most Water trace interactively:

<div class="viz-widget" data-viz="two-pointers"></div>

---

## Templates (C++)

### 3Sum (Sort + Two Pointers + Duplicate Skip)

*Time: $O(n^2)$ · Space: $O(1)$ extra (excluding output)*

```cpp
vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    int n = nums.size();

    for (int i = 0; i < n - 2; ++i) {
        if (nums[i] > 0) break;                         // sorted: sum cannot hit 0
        if (i > 0 && nums[i] == nums[i - 1]) continue;  // skip duplicate anchor

        int l = i + 1, r = n - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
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

### Backward In-Place Merge

*Time: $O(m + n)$ · Space: $O(1)$*

```cpp
void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    int i = m - 1, j = n - 1, k = m + n - 1;
    while (j >= 0) {                        // nums1 leftovers are already in place
        if (i >= 0 && nums1[i] > nums2[j]) {
            nums1[k--] = nums1[i--];
        } else {
            nums1[k--] = nums2[j--];
        }
    }
}
```

### Container With Most Water

*Time: $O(n)$ · Space: $O(1)$*

```cpp
int maxArea(vector<int>& height) {
    int l = 0, r = static_cast<int>(height.size()) - 1;
    int best = 0;
    while (l < r) {
        int h = min(height[l], height[r]);
        best = max(best, h * (r - l));
        if (height[l] < height[r]) ++l;     // discard the bottleneck wall
        else --r;
    }
    return best;
}
```

---

## Worked Walkthrough

Trace `threeSum([-1, 0, 1, 2, -1, -4])` after sorting to `[-4, -1, -1, 0, 1, 2]`:

| `i` | Anchor `nums[i]` | `l`, `r` (values) | `sum` | Action |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `-4` | `1 (-1)`, `5 (2)` | `< 0` | `l` advances until `l == r`; no hit |
| `1` | `-1` | `2 (-1)`, `5 (2)` | `0` | **Emit `[-1, -1, 2]`**, skip dupes, `l=3, r=4` |
| `1` | `-1` | `3 (0)`, `4 (1)` | `0` | **Emit `[-1, 0, 1]`**, `l=4, r=3` (stop) |
| `2` | `-1` | | | `nums[2] == nums[1]` $\rightarrow$ **skip duplicate anchor** |
| `3` | `0` | `4 (1)`, `5 (2)` | `3 > 0` | `--r` $\rightarrow$ `l == r` (stop) |

**Output:** `[[-1, -1, 2], [-1, 0, 1]]`. Comparing `nums[i] == nums[i - 1]` allowed `[-1, -1, 2]` at `i = 1` and skipped the duplicate pass at `i = 2`.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Duplicate skip using `nums[i] == nums[i + 1]` in `3Sum` | Skips valid triplets like `[-1, -1, 2]` | Compare **backward**: `i > 0 && nums[i] == nums[i - 1]` |
| Moving the taller wall in `Container With Most Water` | Width shrinks and bottleneck height cannot rise | Always move the **shorter** wall inward |
| Merging `nums1` and `nums2` from index `0` | Overwrites unread values of `nums1` | Merge backward from `k = m + n - 1` |
| Missing `i >= 0` in backward merge | Out-of-bounds read when `nums1` runs out first | Check `if (i >= 0 && nums1[i] > nums2[j])` |
| Using `while (l <= r)` in pair search | Pairs an element with itself | Always use `while (l < r)` |
| Returning 0-based indices in `Two Sum II` | LC 167 specifies **1-based** indices | Return `{l + 1, r + 1}` |

---

## Key Takeaways

1. **Every pointer move needs a proof:** Advance a pointer only when you know it cannot participate in a better pair.
2. **Merge backward into trailing buffers:** The invariant `k - i = j + 1` keeps unread data safe in $O(1)$ space.
3. **Deduplicate after sorting:** Compare anchors backward (`i - 1`) and advance `l`/`r` past duplicates after recording a match.

---

## Problems in This Pattern

- [283. Move Zeroes](../solutions/lc-0283.md)
- [88. Merge Sorted Array](../solutions/lc-0088.md)
- [167. Two Sum II - Input Array Is Sorted](../solutions/lc-0167.md)
- [15. 3Sum](../solutions/lc-0015.md)
- [11. Container With Most Water](../solutions/lc-0011.md)
