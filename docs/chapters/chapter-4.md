# Chapter 4: Prefix Sum & Kadane

> **Pattern 4 · 5 Problems · 2 Easy · 3 Medium**

Every contiguous subarray sum is the difference of two prefixes. Combining prefix sums with a hash map removes repeated range loops, even when negative numbers are present, while **Kadane's algorithm** tracks the best subarray ending at the current index in $O(1)$ space.

## Core Intuition

Think of a road trip odometer. If your odometer reads `120` miles at Town A and `310` miles at Town B, the distance between them is `310 - 120 = 190`. A **prefix sum array** is that odometer.

**Why brute force falls short:** Summing every subarray `[l..r]` takes $O(n^3)$ naively or $O(n^2)$ with running accumulation. With prefix sums, any static range sum becomes a single subtraction in **$O(1)$**. Pairing that with a hash map of earlier prefix sums counts subarrays summing to `k` in $O(n)$, even with negative values.

---

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Many static range sum queries `sum(l..r)` | 1-indexed prefix sum (`pref[r + 1] - pref[l]`) | Frequent element updates ($\rightarrow$ Fenwick / Segment Tree) |
| Find index where `leftSum == rightSum` | Compute `total`, track running `leftSum` | When no valid inverse operation exists |
| Max single buy-then-sell profit (`j > i`) | Track `minPrice` so far, update `price - minPrice` | Multiple transactions or cooldowns ($\rightarrow$ DP, Ch 19) |
| Maximum sum contiguous subarray (with negatives) | **Kadane's Algorithm** (`curr = max(x, curr + x)`) | Products where signs flip ($\rightarrow$ track min and max, LC 152) |
| Count subarrays summing to **exact `k`** (negatives allowed) | Prefix sum + hash map (`seen[sum - k]`) | Positive numbers with length target ($\rightarrow$ Sliding Window, $O(1)$ space) |
| Product of everything **except index `i`** (no division) | Forward prefix pass + backward suffix pass | Single mutable query |

---

## Deep Concepts

### 1. The 1-Indexed Prefix Sum Sentinel & Pivot Index (`724`)

Special-casing `l == 0` causes off-by-one bugs. Eliminate it with a **1-indexed sentinel**: allocate `pref` of size `n + 1` with `pref[0] = 0`:

$$\text{pref}[i + 1] = \text{pref}[i] + \text{nums}[i] \quad\Longrightarrow\quad \sum_{t=l}^{r} \text{nums}[t] = \text{pref}[r + 1] - \text{pref}[l]$$

Even when `l = 0`, `pref[r + 1] - pref[0]` works with zero branches.

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 218" class="diagram-svg" role="img" aria-label="1-indexed prefix sum array with zero sentinel showing O(1) range sum query">
  <defs>
    <marker id="ch04-pref-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">1-Indexed Sentinel: sum(1..3) = pref[4] - pref[1] = 10 - 2 = 8</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <text x="20" y="72" fill="var(--text-tertiary)">nums</text>
    <rect x="184" y="48" width="84" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="276" y="48" width="84" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="368" y="48" width="84" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="460" y="48" width="84" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="552" y="48" width="84" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="226" y="72" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="318" y="72" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="410" y="72" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="502" y="72" text-anchor="middle" fill="var(--text-primary)">4</text>
    <text x="594" y="72" text-anchor="middle" fill="var(--text-primary)">5</text>
    <text x="20" y="126" fill="var(--text-secondary)">pref</text>
    <rect x="92" y="102" width="84" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="184" y="102" width="84" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="276" y="102" width="84" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="368" y="102" width="84" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="460" y="102" width="84" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.24" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="552" y="102" width="84" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="134" y="126" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="226" y="126" text-anchor="middle" font-weight="700" fill="var(--accent-color)">2</text>
    <text x="318" y="126" text-anchor="middle" fill="var(--text-secondary)">5</text>
    <text x="410" y="126" text-anchor="middle" fill="var(--text-secondary)">6</text>
    <text x="502" y="126" text-anchor="middle" font-weight="700" fill="var(--accent-color)">10</text>
    <text x="594" y="126" text-anchor="middle" fill="var(--text-secondary)">15</text>
    <text x="134" y="160" text-anchor="middle" fill="var(--text-tertiary)">[0] sent.</text>
    <text x="226" y="160" text-anchor="middle" fill="var(--accent-color)">pref[1]</text>
    <text x="502" y="160" text-anchor="middle" fill="var(--accent-color)">pref[4]</text>
    <text x="594" y="160" text-anchor="middle" fill="var(--text-tertiary)">pref[5]</text>
  </g>
  <path d="M 226 168 C 226 196, 502 196, 502 168" fill="none" stroke="var(--accent-color)" stroke-width="1.6" marker-start="url(#ch04-pref-arr)" marker-end="url(#ch04-pref-arr)"/>
  <text x="364" y="208" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">3 + 1 + 4 = 8 (computed in O(1))</text>
</svg>
<figcaption>Adding a leading 0 sentinel removes the l == 0 special case for every range sum query.</figcaption>
</figure>

**Find Pivot Index (`724`)** avoids allocating `pref` altogether: compute `total = sum(nums)` once, then walk with `leftSum = 0`. At index `i`, the strict right sum is `total - leftSum - nums[i]`. Check equality **before** adding `nums[i]` to `leftSum` so the pivot itself is excluded from both sides.

Step through prefix-sum construction and $O(1)$ range queries interactively:

<div class="viz-widget" data-viz="prefix-sum"></div>

### 2. Prefix Sum + Hash Map (`560`) & Why Sliding Window Fails

We want to count all contiguous subarrays ending at index `j` whose sum equals `k`:

$$\text{prefix}[j] - \text{prefix}[i] = k \quad\Longleftrightarrow\quad \text{prefix}[i] = \text{prefix}[j] - k$$

As we accumulate `sum`, we ask a hash map how many times we have already seen `sum - k`:

1. **Seed `seen[0] = 1` before the loop.** This represents the empty prefix before index `0`, so subarrays starting at index `0` match when `sum == k`.
2. **Query `sum - k` before incrementing `seen[sum]`.** Otherwise, when `k == 0`, the current prefix matches itself and counts empty subarrays.

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 178" class="diagram-svg" role="img" aria-label="Prefix sum diagram splitting total sum into earlier prefix sum minus k and target subarray k">
  <defs>
    <marker id="ch04-subk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-color-hover)"/>
    </marker>
  </defs>
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Subarray Ending at j Sums to k ⇔ Earlier Prefix Equals sum - k</text>
  <line x1="60" y1="54" x2="640" y2="54" stroke="var(--border-color-hover)" stroke-width="1.5" marker-start="url(#ch04-subk-arr)" marker-end="url(#ch04-subk-arr)"/>
  <text x="350" y="46" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">prefix[j] = sum</text>
  <rect x="60" y="68" width="336" height="44" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="228" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">sum - k</text>
  <rect x="400" y="68" width="240" height="44" rx="5" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="520" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">target = k</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">
    <text x="60" y="134" text-anchor="middle">0</text>
    <text x="398" y="134" text-anchor="middle" fill="var(--text-primary)">i</text>
    <text x="640" y="134" text-anchor="middle" fill="var(--text-primary)">j</text>
  </g>
  <text x="350" y="164" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">count += seen[sum - k] (each prior i with prefix[i] == sum - k forms (i..j])</text>
</svg>
<figcaption>Matching the running sum against seen[sum - k] catches multiple overlapping subarrays ending at j in O(1) time.</figcaption>
</figure>

> [!IMPORTANT]
> **Why Sliding Window fails with negative numbers:** Sliding window requires monotonicity (expanding increases sum; shrinking decreases it). On `nums = [1, -1, 1, 1, 1], k = 2`, shrinking when `sum > 2` can discard elements right before a negative number drops the sum back to `2`. Prefix sum + hash map requires no monotonicity.

### 3. Running Minimum (`121`) & Kadane's Algorithm (`53`)

Both problems fix the ending day/index `i` and ask for the best answer ending right at `i`:

- **Best Time to Buy and Sell Stock (`121`):** Selling on day `i`, the optimal buy day is the lowest price seen strictly before day `i`. Track `minPrice = min(minPrice, price)` and `best = max(best, price - minPrice)`.
- **Kadane's Algorithm (`53. Maximum Subarray`):** At each element `x`, either **extend** the previous subarray (`curr + x`) or **start fresh** (`x`): `curr = max(x, curr + x)`, then `best = max(best, curr)`. If `curr` from `i - 1` is negative, attaching it shrinks `x`, so restarting is always better. Initialize **`curr = best = nums[0]`**, not `0`, so all-negative inputs like `[-5, -2, -9]` return `-2` instead of `0`. *(Divide and conquer also solves `53` in $O(n \log n)$.)*

Step through Kadane's extend-versus-restart decision at each index:

<div class="viz-widget" data-viz="kadane"></div>

### 4. Prefix & Suffix Products Without Division (`238`)

Dividing `totalProduct / nums[i]` fails on zeros and violates the no-division constraint. Split "everything except `i`" into two halves:

$$\text{ans}[i] = \text{prefix}[i] \times \text{suffix}[i]$$

Write strict left products into `ans[i]` in a forward pass, then sweep backward with a scalar `right = 1`, multiplying `ans[i] *= right` before `right *= nums[i]`. This uses **$O(1)$ extra space** excluding the output vector.

<figure class="diagram-figure diagram-wide">
<svg width="720" viewBox="0 0 720 245" class="diagram-svg" role="img" aria-label="Prefix and suffix product diagram for array 1, 2, 3, 4 producing 24, 12, 8, 6">
  <text x="360" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Product Except Self: ans[i] = leftProduct[i] × rightProduct[i]</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <text x="20" y="88" fill="var(--text-tertiary)">nums</text>
    <text x="20" y="132" fill="var(--text-secondary)">left →</text>
    <text x="20" y="176" fill="var(--text-secondary)">← right</text>
    <text x="20" y="226" font-weight="700" fill="var(--accent-color)">ans</text>
    <text x="182" y="54" text-anchor="middle" fill="var(--text-tertiary)">i=0</text>
    <text x="284" y="54" text-anchor="middle" fill="var(--text-tertiary)">i=1</text>
    <text x="386" y="54" text-anchor="middle" font-weight="700" fill="var(--accent-color)">i=2</text>
    <text x="488" y="54" text-anchor="middle" fill="var(--text-tertiary)">i=3</text>
    <rect x="136" y="64" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="238" y="64" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="64" width="92" height="34" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="442" y="64" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="182" y="87" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="284" y="87" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="386" y="87" text-anchor="middle" fill="var(--text-tertiary)">3</text>
    <text x="488" y="87" text-anchor="middle" fill="var(--text-primary)">4</text>
    <rect x="136" y="108" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="238" y="108" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="108" width="92" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="442" y="108" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="182" y="131" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="284" y="131" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="386" y="131" text-anchor="middle" fill="var(--accent-color)">2</text>
    <text x="488" y="131" text-anchor="middle" fill="var(--text-primary)">6</text>
    <rect x="136" y="152" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="238" y="152" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="152" width="92" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="442" y="152" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="182" y="175" text-anchor="middle" fill="var(--text-primary)">24</text>
    <text x="284" y="175" text-anchor="middle" fill="var(--text-primary)">12</text>
    <text x="386" y="175" text-anchor="middle" fill="var(--accent-color)">4</text>
    <text x="488" y="175" text-anchor="middle" fill="var(--text-primary)">1</text>
    <line x1="132" y1="194" x2="538" y2="194" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="136" y="202" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="238" y="202" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="340" y="202" width="92" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.26" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="442" y="202" width="92" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="182" y="225" text-anchor="middle" fill="var(--text-primary)">24</text>
    <text x="284" y="225" text-anchor="middle" fill="var(--text-primary)">12</text>
    <text x="386" y="225" text-anchor="middle" font-weight="700" fill="var(--accent-color)">8</text>
    <text x="488" y="225" text-anchor="middle" fill="var(--text-primary)">6</text>
    <text x="625" y="224" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">2 × 4 = 8</text>
  </g>
</svg>
<figcaption>At i = 2, nums[2] = 3 is excluded: left product (1×2 = 2) times right product (4) equals 8 with no division.</figcaption>
</figure>

---

## Templates (C++)

### Subarray Sum Equals K (Prefix + Hash Map)

*Time: $O(n)$ · Space: $O(n)$*

```cpp
int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> seen;
    seen[0] = 1;                            // empty prefix before index 0
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        if (auto it = seen.find(sum - k); it != seen.end()) {
            count += it->second;            // query BEFORE incrementing seen[sum]
        }
        ++seen[sum];
    }
    return count;
}
```

### Kadane's Maximum Subarray

*Time: $O(n)$ · Space: $O(1)$*

```cpp
int maxSubArray(vector<int>& nums) {
    int curr = nums[0], best = nums[0];     // handles all-negative arrays
    for (size_t i = 1; i < nums.size(); ++i) {
        curr = max(nums[i], curr + nums[i]);// restart vs extend
        best = max(best, curr);
    }
    return best;
}
```

### Product of Array Except Self

*Time: $O(n)$ · Space: $O(1)$ extra (excluding output)*

```cpp
vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> ans(n, 1);
    int left = 1;
    for (int i = 0; i < n; ++i) {
        ans[i] = left;                      // strictly left of i
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; --i) {
        ans[i] *= right;                    // multiply strictly right of i
        right *= nums[i];
    }
    return ans;
}
```

---

## Worked Walkthrough

Trace `subarraySum([1, 2, 1, -1, 1], k = 2)`:

| Step | `x` | `sum` | `need = sum - k` | `seen[need]` | `count` | `seen` After Update | Subarrays Ending Here |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| Init | | `0` | | | `0` | `{0:1}` | |
| 1 | `1` | `1` | `-1` | `0` | `0` | `{0:1, 1:1}` | |
| 2 | `2` | `3` | `1` | `1` | `1` | `{0:1, 1:1, 3:1}` | `[2]` |
| 3 | `1` | `4` | `2` | `0` | `1` | `{0:1, 1:1, 3:1, 4:1}` | |
| 4 | `-1` | `3` | `1` | `1` | `2` | `{0:1, 1:1, 3:2, 4:1}` | `[2, 1, -1]` |
| 5 | `1` | `4` | `2` | `0` | `2` | `{0:1, 1:1, 3:2, 4:2}` | |

**Result:** `2` (`[2]` and `[2, 1, -1]`). Because of `-1`, the running sum dropped back to `3` and matched prefix `1` again.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Forgetting `seen[0] = 1` in Prefix + Hash | Misses valid subarrays starting at index `0` | Always initialize `seen[0] = 1` |
| Incrementing `seen[sum]` before querying `sum - k` | When `k == 0`, matches the empty subarray with itself | Query `sum - k` **first**, then `++seen[sum]` |
| Initializing Kadane's `best = 0` | All-negative input like `[-3, -1]` wrongly returns `0` | Initialize `curr = best = nums[0]` |
| Using sliding window for exact sum with negatives | Negative values break monotonicity | Use prefix sum + hash map |
| Using division in `Product Except Self` | Fails on zeros and violates problem rules | Use forward prefix + backward suffix passes |
| Adding `nums[i]` to `leftSum` before pivot check | Includes pivot element inside `leftSum` | Check `leftSum == total - leftSum - nums[i]` **first** |

---

## Key Takeaways

1. **Ranges are prefix differences:** `pref[r + 1] - pref[l]` with a `0` sentinel removes the `l == 0` branch.
2. **Negatives break windows, not prefixes:** Whenever negative numbers appear alongside exact subarray sums, reach for `seen[sum - k]`.
3. **Drop negative history:** Kadane's `max(x, curr + x)` restarts whenever extending hurts.
4. **Split around `i`:** Prefix $\times$ Suffix computes "everything except self" without division.

---

## Problems in This Pattern

- [724. Find Pivot Index](../solutions/lc-0724.md)
- [121. Best Time to Buy and Sell Stock](../solutions/lc-0121.md)
- [53. Maximum Subarray](../solutions/lc-0053.md)
- [560. Subarray Sum Equals K](../solutions/lc-0560.md)
- [238. Product of Array Except Self](../solutions/lc-0238.md)
