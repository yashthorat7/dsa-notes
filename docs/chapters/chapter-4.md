# Chapter 4: Prefix Sum & Kadane

> **Pattern 4 · Static Ranges · Running Extremes · Difference Arrays**

Every contiguous subarray sum is the difference of two prefixes. Combining prefix sums with a hash map eliminates nested range loops even with negative numbers, while **Kadane's algorithm** tracks the best subarray ending at each index in $O(1)$ space.

## Core Intuition

Think of a road trip odometer reading `120` at Town A and `310` at Town B: the distance between them is `310 - 120 = 190`. A **prefix sum array** is that odometer, turning every static range sum into a single $O(1)$ subtraction.

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Many static range sum queries `sum(l..r)` | 1-indexed prefix sum (`pref[r + 1] - pref[l]`) | Frequent point updates (use Fenwick / Segment Tree) |
| Find index where left sum equals right sum | Track running `leftSum` vs `total - leftSum - a[i]` | When no inverse operation exists |
| Best single earlier-to-later gain (`j > i`) | Running prefix minimum (`minPrice` so far) | Multiple trades or cooldowns (use DP, Ch 19) |
| Maximum contiguous subarray sum (negatives OK) | **Kadane's Algorithm** (`max(x, curr + x)`) | Products where signs flip (track min + max too) |
| Count subarrays summing to exact `k` (negatives OK) | Prefix sum + hash map (`seen[sum - k]`) | Positive-only length target (use Sliding Window) |
| Product of everything except index `i` (no division) | Forward prefix pass + backward suffix pass | Single mutable point query |
| Many offline `[l, r] += delta` range updates | **Difference Array** (`diff[l] += d; diff[r+1] -= d`) | Interleaved online updates and queries |

## Query Model: Offline vs Online Range Queries

Choose your prefix structure based on whether the array is static, updated in a batch before reading, or mutated between queries.

| Model | Updates & Queries | Build | Update | Query | Space | Structure |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Static Prefix Sum** | Read-only after build | $O(n)$ | — | $O(1)$ | $O(n)$ | 1D / 2D Prefix Array |
| **Offline Batch Updates** | All updates first, read once | $O(n)$ | $O(1)$ | $O(1)$ after scan | $O(n)$ | Difference Array |
| **Online Dynamic** | Updates & queries interleaved | $O(n)$ | $O(\log n)$ | $O(\log n)$ | $O(n)$ | Fenwick / Segment Tree |

> [!TIP]
> Whenever all range updates are known **before** any query is asked, a Difference Array beats Fenwick/Segment Trees in both speed ($O(1)$ update) and code simplicity.

## Prefix Sum Concepts & Implementations

### 1D Prefix Sum & Zero-Sentinel Indexing

Special-casing `l == 0` is a classic off-by-one bug source. Allocating `pref` with size **`n + 1`** and sentinel `pref[0] = 0` maps `nums[0..i-1]` into `pref[i]`, so every inclusive query `[l, r]` uses one branch-free formula: `pref[r + 1] - pref[l]`.

<figure class="diagram-figure diagram-wide">
<svg width="700" height="218" viewBox="0 0 700 218" class="diagram-svg" role="img" aria-label="1-indexed prefix sum array with zero sentinel showing O(1) range sum query">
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

<div class="viz-widget" data-viz="prefix-sum"></div>

Trace building `pref` for `nums = [2, 3, 1, 4, 5]`:

| `i` | `nums[i]` | Formula | `pref` Snapshot | Meaning |
| :---: | :---: | :--- | :--- | :--- |
| Init | — | sentinel | `[0]` | empty prefix sum |
| `0` | `2` | `pref[0] + 2` | `[0, 2]` | sum of `[0..0]` |
| `1` | `3` | `pref[1] + 3` | `[0, 2, 5]` | sum of `[0..1]` |
| `2` | `1` | `pref[2] + 1` | `[0, 2, 5, 6]` | sum of `[0..2]` |
| `3` | `4` | `pref[3] + 4` | `[0, 2, 5, 6, 10]` | sum of `[0..3]` |
| `4` | `5` | `pref[4] + 5` | `[0, 2, 5, 6, 10, 15]` | sum of `[0..4]` |

```cpp
vector<long long> buildPrefix1D(const vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    vector<long long> pref(n + 1, 0);           // pref[0] = 0 sentinel
    for (int i = 0; i < n; ++i)
        pref[i + 1] = pref[i] + nums[i];        // shifted +1 to skip l==0 branch
    return pref;
}

long long rangeSum1D(const vector<long long>& pref, int l, int r) {
    return pref[r + 1] - pref[l];               // inclusive [l, r] in O(1)
}
```

**Code walkthrough:**
- **Index mapping:** `pref[k]` holds the sum of the first `k` elements (`nums[0..k-1]`), so `pref[r + 1]` ends at `nums[r]` and `pref[l]` ends right before `nums[l]`.
- **Overflow guard:** Storing `long long` prevents 32-bit signed overflow when summing up to $10^5$ integers near $\pm 10^9$.
- **Complexity:** $O(n)$ build · $O(1)$ per query · $O(n)$ space.
- **Pitfall:** Subtracting `pref[r] - pref[l]` omits `nums[r]`; always add `+ 1` to the right endpoint.

### Equilibrium / Pivot Index (Constant Space)

When you only need the index where the strict left sum equals the strict right sum, you do not need to allocate `pref` at all. Compute `total` once, walk forward with `leftSum`, and compare `leftSum` against `total - leftSum - nums[i]` **before** updating `leftSum`.

| `i` | `nums[i]` | `leftSum` | `rightSum = total - leftSum - nums[i]` | Match? | Updated `leftSum` |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `1` | `0` | `28 - 0 - 1 = 27` | no | `1` |
| `1` | `7` | `1` | `28 - 1 - 7 = 20` | no | `8` |
| `2` | `3` | `8` | `28 - 8 - 3 = 17` | no | `11` |
| `3` | `6` | `11` | `28 - 11 - 6 = 11` | **yes → return `3`** | — |

```cpp
int pivotIndex(const vector<int>& nums) {
    long long total = 0, leftSum = 0;
    for (int x : nums) total += x;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        if (leftSum == total - leftSum - nums[i]) return i; // exclude nums[i]
        leftSum += nums[i];
    }
    return -1;
}
```

**Code walkthrough:**
- **Check-before-add invariant:** Checking equality before `leftSum += nums[i]` keeps the pivot element excluded from both halves.
- **Complexity:** $O(n)$ time · $O(1)$ extra space.
- **Pitfall:** Do not stop after finding a candidate with `leftSum > total / 2` — negative values can reduce `leftSum` later.

*Practice:* [724. Find Pivot Index](../solutions/lc-0724.md)

### Prefix Sum + Hash Map (Target Subarray Count)

A subarray `(i..j]` sums to `k` if and only if `prefix[j] - prefix[i] = k`, i.e., an earlier prefix equaled `sum - k`. Unlike Sliding Window, this handles **negative numbers and zeroes** effortlessly because it needs zero monotonicity.

<figure class="diagram-figure diagram-wide">
<svg width="700" height="178" viewBox="0 0 700 178" class="diagram-svg" role="img" aria-label="Prefix sum diagram splitting total sum into earlier prefix sum minus k and target subarray k">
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

Trace on `nums = [1, 2, 1, -1, 1], k = 2`:

| Step | `x` | `sum` | `need = sum - k` | `seen[need]` | `count` | `seen` After Update | Subarray Found |
| :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| Init | — | `0` | — | — | `0` | `{0:1}` | — |
| 1 | `1` | `1` | `-1` | `0` | `0` | `{0:1, 1:1}` | — |
| 2 | `2` | `3` | `1` | `1` | `1` | `{0:1, 1:1, 3:1}` | `[2]` |
| 3 | `1` | `4` | `2` | `0` | `1` | `{0:1, 1:1, 3:1, 4:1}` | — |
| 4 | `-1` | `3` | `1` | `1` | `2` | `{0:1, 1:1, 3:2, 4:1}` | `[2, 1, -1]` |
| 5 | `1` | `4` | `2` | `0` | `2` | `{0:1, 1:1, 3:2, 4:2}` | — |

```cpp
int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> seen;
    seen[0] = 1;                                // empty prefix before index 0
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        if (auto it = seen.find(sum - k); it != seen.end())
            count += it->second;                // query BEFORE inserting sum
        ++seen[sum];
    }
    return count;
}
```

**Code walkthrough:**
- **Seed `seen[0] = 1`:** Represents the empty prefix before index `0` so subarrays starting at index `0` count whenever `sum == k`.
- **Query before insert:** Checking `seen.find(sum - k)` before `++seen[sum]` avoids matching the current prefix with itself when `k == 0`.
- **Why Sliding Window fails:** On `[1, -1, 1, 1, 1], k = 2`, shrinking past `sum > 2` discards elements right before `-1` lowers the sum back into range.
- **Complexity:** $O(n)$ average time · $O(n)$ space.

*Practice:* [560. Subarray Sum Equals K](../solutions/lc-0560.md)

### Running Prefix Minimum (Best Forward Gain)

When choosing an earlier index `i` and a later index `j > i` to maximize `a[j] - a[i]`, fixing `j` makes the optimal `i` simply the smallest value seen strictly before `j`.

| Day `i` | `price` | `price - minPrice` | `minPrice` After | `best` After |
| :---: | :---: | :---: | :---: | :---: |
| Init | — | — | `∞` | `0` |
| `0` | `7` | `7 - ∞` (skip) | `7` | `0` |
| `1` | `1` | `1 - 7 = -6` | `1` | `0` |
| `2` | `5` | `5 - 1 = 4` | `1` | `4` |
| `3` | `3` | `3 - 1 = 2` | `1` | `4` |
| `4` | `6` | `6 - 1 = 5` | `1` | **`5`** |

```cpp
int maxForwardGain(const vector<int>& prices) {
    int minPrice = INT_MAX, best = 0;
    for (int p : prices) {
        minPrice = min(minPrice, p);            // best buy day so far
        best = max(best, p - minPrice);         // sell today (0 if p == minPrice)
    }
    return best;
}
```

**Code walkthrough:**
- **Causal invariant:** Because `minPrice` only tracks elements up to index `i`, `p - minPrice` can never sell before buying.
- **Zero floor:** If prices strictly decrease, `p == minPrice` every step so `best` stays `0` (no transaction).
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [121. Best Time to Buy and Sell Stock](../solutions/lc-0121.md)

### Kadane's Algorithm & All-Negative Handling

At each index `i`, the best contiguous subarray ending at `i` either **extends** the previous best (`curr + nums[i]`) or **restarts** at `nums[i]`. Any negative `curr` shrinks the next element, so restarting immediately is always optimal.

<div class="viz-widget" data-viz="kadane"></div>

Trace on an **all-negative** array `[-5, -2, -9, -4]`:

| `i` | `nums[i]` | `curr + nums[i]` | Decision (`max(x, curr+x)`) | `curr` | `best` |
| :---: | :---: | :---: | :--- | :---: | :---: |
| Init | `-5` | — | seed with `nums[0]` (NOT `0`) | `-5` | `-5` |
| `1` | `-2` | `-7` | restart at `-2` | `-2` | **`-2`** |
| `2` | `-9` | `-11` | restart at `-9` | `-9` | `-2` |
| `3` | `-4` | `-13` | restart at `-4` | `-4` | `-2` |

```cpp
int maxSubArray(const vector<int>& nums) {
    int curr = nums[0], best = nums[0];         // safe for all-negative arrays
    for (size_t i = 1; i < nums.size(); ++i) {
        curr = max(nums[i], curr + nums[i]);    // restart vs extend
        best = max(best, curr);
    }
    return best;
}
```

**Code walkthrough:**
- **All-negative safety:** Initializing `curr = best = nums[0]` (never `0`) ensures `[-5, -2, -9, -4]` returns `-2` instead of an illegal empty subarray sum `0`.
- **Two classic extensions:**
  - *Circular array:* Run Kadane for both `maxSub` and `minSub`; answer is `max(maxSub, total - minSub)` (return `maxSub` directly if `maxSub < 0`, since `total - minSub == 0` would represent an empty subarray).
  - *Maximum product:* Track both `curMax` and `curMin`, swapping them whenever `nums[i] < 0` because a negative flips signs.
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [53. Maximum Subarray](../solutions/lc-0053.md)

### Prefix & Suffix Products Without Division

Dividing `total / nums[i]` fails on zeroes and violates no-division rules. Instead, split "everything except `i`" into `leftProduct[i] × rightProduct[i]`: store strict left products in `ans`, then sweep backward with a single scalar `right`.

<figure class="diagram-figure diagram-wide">
<svg width="720" height="245" viewBox="0 0 720 245" class="diagram-svg" role="img" aria-label="Prefix and suffix product diagram for array 1, 2, 3, 4 producing 24, 12, 8, 6">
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

Trace on `nums = [1, 2, 3, 4]`:

| Pass | `i` | `left` / `right` Before | `ans[i]` Written | `left` / `right` After |
| :---: | :---: | :---: | :---: | :---: |
| Forward | `0..3` | `1, 1, 2, 6` | `[1, 1, 2, 6]` | `24` |
| Backward | `3` | `right = 1` | `6 * 1 = 6` | `right = 4` |
| Backward | `2` | `right = 4` | `2 * 4 = 8` | `right = 12` |
| Backward | `1` | `right = 12` | `1 * 12 = 12` | `right = 24` |
| Backward | `0` | `right = 24` | `1 * 24 = 24` | `right = 24` |

```cpp
vector<int> productExceptSelf(const vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    vector<int> ans(n, 1);
    int left = 1;
    for (int i = 0; i < n; ++i) {
        ans[i] = left;                          // strictly left of i
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; --i) {
        ans[i] *= right;                        // multiply strictly right of i
        right *= nums[i];
    }
    return ans;
}
```

**Code walkthrough:**
- **Write-before-multiply:** Writing `ans[i]` before updating `left`/`right` strictly excludes `nums[i]` from its own result.
- **Zero handling:** Works cleanly with zero, one, or multiple zeroes without special branches.
- **Complexity:** $O(n)$ time · $O(1)$ extra space (excluding output).

*Practice:* [238. Product of Array Except Self](../solutions/lc-0238.md)

### 2D Prefix Sum & Index Mapping

Pad row `0` and column `0` with zeroes inside an `(m + 1) × (n + 1)` matrix `P`. Cell `P[r + 1][c + 1]` holds the sum of rectangle `(0, 0)..(r, c)`. Querying any inclusive submatrix `(r1, c1)..(r2, c2)` uses inclusion-exclusion to finish in **$O(1)$**.

<figure class="diagram-figure diagram-wide">
<svg width="720" height="198" viewBox="0 0 720 198" class="diagram-svg" role="img" aria-label="2D Prefix Sum inclusion-exclusion diagram showing total rectangle minus top strip minus left strip plus overlapping top-left corner">
  <text x="360" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">2D Submatrix Sum via Inclusion-Exclusion: +Big − Top − Left + Corner</text>
  <rect x="64" y="42" width="180" height="120" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <rect x="64" y="42" width="76" height="52" fill="var(--accent-color)" fill-opacity="0.32" stroke="var(--accent-color)" stroke-width="1.3"/>
  <rect x="140" y="42" width="104" height="52" fill="var(--text-tertiary)" fill-opacity="0.18" stroke="var(--border-color)"/>
  <rect x="64" y="94" width="76" height="68" fill="var(--text-tertiary)" fill-opacity="0.18" stroke="var(--border-color)"/>
  <rect x="140" y="94" width="104" height="68" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="102" y="73" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">+C</text>
  <text x="192" y="73" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">−Top</text>
  <text x="102" y="133" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">−Left</text>
  <text x="192" y="133" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--text-primary)">Query</text>
  <rect x="282" y="54" width="386" height="96" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="475" y="84" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">P[r2+1][c2+1] - P[r1][c2+1]</text>
  <text x="475" y="110" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">- P[r2+1][c1] + P[r1][c1]</text>
  <text x="475" y="136" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">Add corner +C back (subtracted twice)</text>
  <text x="154" y="184" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">(0,0) → (r2,c2)</text>
</svg>
<figcaption>1-indexed padding eliminates boundary checks when r1 == 0 or c1 == 0; every query finishes in O(1).</figcaption>
</figure>

Trace building `P` on `mat = [[1, 2], [3, 4]]`:

| Cell `(r, c)` | Formula | Value Written |
| :---: | :--- | :---: |
| `(0, 0)` | `1 + P[0][1] + P[1][0] - P[0][0]` | `P[1][1] = 1` |
| `(0, 1)` | `2 + P[0][2] + P[1][1] - P[0][1]` | `P[1][2] = 3` |
| `(1, 0)` | `3 + P[1][1] + P[2][0] - P[1][0]` | `P[2][1] = 4` |
| `(1, 1)` | `4 + P[1][2] + P[2][1] - P[1][1]` | `P[2][2] = 10` |

```cpp
vector<vector<int>> buildPrefix2D(const vector<vector<int>>& mat) {
    int m = static_cast<int>(mat.size()), n = static_cast<int>(mat[0].size());
    vector<vector<int>> P(m + 1, vector<int>(n + 1, 0));
    for (int r = 0; r < m; ++r)
        for (int c = 0; c < n; ++c)
            P[r + 1][c + 1] = mat[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
    return P;
}

int queryRect(const vector<vector<int>>& P, int r1, int c1, int r2, int c2) {
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
}
```

**Code walkthrough:**
- **Index mapping:** Original cell `(r, c)` writes into `P[r + 1][c + 1]`. Both query bottom-right corners shift by `+1`; top-left `(r1, c1)` stays unshifted because row `r1` and column `c1` sit just outside the inclusive box.
- **Double-subtraction fix:** Subtracting top and left strips removes the top-left overlap `P[r1][c1]` twice, so adding it back restores the exact sum.
- **Complexity:** $O(mn)$ build · $O(1)$ query · $O(mn)$ space.

### 1D Difference Array & Point Reconstruction

A **Difference Array** is the inverse of a prefix sum: adding `delta` to every index in `[l, r]` only marks `+delta` at `l` and `-delta` at `r + 1`. A single prefix-sum pass afterward reconstructs the final value at every index.

| Step | Action | `diff` (`n = 5`, size `6`) | Reconstructed Values |
| :---: | :--- | :--- | :--- |
| Init | zeroes | `[0, 0, 0, 0, 0, 0]` | `[0, 0, 0, 0, 0]` |
| Update 1 | `[1, 3] += 2` | `[0, +2, 0, 0, -2, 0]` | — |
| Update 2 | `[2, 4] += 3` | `[0, +2, +3, 0, -2, -3]` | — |
| Prefix scan | running sum | `i = 0..4` | **`[0, 2, 5, 5, 3]`** |

```cpp
vector<int> applyRangeAdds(int n, const vector<array<int, 3>>& updates) {
    vector<int> diff(n + 1, 0);                 // size n+1 keeps diff[r+1] safe
    for (const auto& [l, r, d] : updates) {
        diff[l] += d;
        diff[r + 1] -= d;                       // stop adding after index r
    }
    vector<int> res(n);
    int running = 0;
    for (int i = 0; i < n; ++i) {
        running += diff[i];                     // reconstruct point value i
        res[i] = running;
    }
    return res;
}
```

**Code walkthrough:**
- **Sentinel size `n + 1`:** Lets `r == n - 1` write `diff[n] -= d` cleanly without an `if (r + 1 < n)` guard.
- **Huge coordinates:** When indices span up to $10^9$, store `(l, +d)` and `(r + 1, -d)` pairs sorted by position (Sweep Line).
- **Complexity:** $O(n + q)$ total · $O(n)$ space (beats $O(n \cdot q)$ brute force).

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Forgetting `seen[0] = 1` in Prefix + Hash | Misses valid subarrays starting at index `0` | Always seed `seen[0] = 1` |
| Inserting `seen[sum]` before querying `sum - k` | When `k == 0`, matches the empty subarray | Query `sum - k` **first**, then `++seen[sum]` |
| Initializing Kadane's `best = 0` | All-negative input returns `0` instead of max element | Initialize `curr = best = nums[0]` |
| Using sliding window for exact sum with negatives | Negatives break monotonicity | Use prefix sum + hash map |
| Dividing by `nums[i]` for product except self | Crashes on zeroes; violates rules | Use forward prefix × backward suffix |
| Forgetting `+1` padding in 2D prefix / diff array | Out-of-bounds or extra `if` branches at `0` / `n - 1` | Allocate `(m + 1) × (n + 1)` / `n + 1` |

## Key Takeaways

1. **Ranges are prefix differences:** `pref[r + 1] - pref[l]` with a leading `0` removes `l == 0` branches.
2. **Negatives break windows, not prefixes:** Pair running sums with `seen[sum - k]` whenever negatives appear.
3. **Seed Kadane with `nums[0]`:** Drop negative history with `max(x, curr + x)` without assuming non-negative inputs.
4. **Pick the right query model:** Static Prefix ($O(1)$ query), Difference Array ($O(1)$ offline range add), Fenwick/Segment Tree ($O(\log n)$ online).

## Problems in This Pattern

- [724. Find Pivot Index](../solutions/lc-0724.md)
- [121. Best Time to Buy and Sell Stock](../solutions/lc-0121.md) ⭐
- [53. Maximum Subarray](../solutions/lc-0053.md) ⭐
- [560. Subarray Sum Equals K](../solutions/lc-0560.md)
- [238. Product of Array Except Self](../solutions/lc-0238.md) ⭐
