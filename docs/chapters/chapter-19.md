# Chapter 19: Dynamic Programming

> **Pattern 19 · 16 Problems · 1 Easy · 15 Medium**

**Dynamic Programming (DP)** applies when a problem exhibits both **Overlapping Subproblems** and **Optimal Substructure**. Caching solved subproblems turns exponential recursion into clean polynomial loops.

## Core Intuition

Check two conditions before applying DP:
1. **Overlapping Subproblems:** the same smaller state recurs along multiple branches (e.g., `fib(5)` recomputes `fib(2)` three times).
2. **Optimal Substructure:** the best answer for a state builds directly from the best answers to strictly smaller states.

### State-Transition Design Checklist

1. **State:** write one exact sentence defining `dp[i]` (or `dp[i][j]`).
2. **Transition:** ask *"What was the final decision that reached this state?"*
3. **Base Case:** initialize trivial boundaries (`amount = 0`, empty prefix `""`, row/col `0`).
4. **Order & Space Compression:** compute dependencies before readers; when a row reads only the previous row/2 states, collapse space with **rolling variables or a 1D rolling row**.

### Memoization (Top-Down) vs. Tabulation (Bottom-Up)

| Dimension | Top-Down (Memoization) | Bottom-Up (Tabulation) |
| :--- | :--- | :--- |
| **Style** | Recursion + `memo[]` cache | Iterative loops over `dp[]` |
| **States visited** | Only reachable states | All states in table |
| **Overhead** | $O(\text{depth})$ call stack | **Zero recursion stack** |
| **Space compression** | Harder | **Easy (rolling row/vars)** |

## Concept Guides & Implementations

### 1. Linear 1D DP & Rolling Variables

> **Level: Core**

When `dp[i]` depends only on `dp[i - 1]` and `dp[i - 2]`, two rolling integers (`prev2`, `prev1`) cut space from $O(n)$ down to **$O(1)$**. For **circular** adjacency where index `0` and `n - 1` cannot both be picked, split into two linear passes: `[0 .. n - 2]` and `[1 .. n - 1]`.

| `i` | `nums[i]` (`[2, 7, 9, 3, 1]`) | `prev2` | `prev1` | `cur = max(prev1, prev2+x)` |
| :---: | :---: | :---: | :---: | :---: |
| 0 | `2` | `0` | `0` | `2` |
| 1 | `7` | `0` | `2` | `7` |
| 2 | `9` | `2` | `7` | `11` |
| 3 | `3` | `7` | `11` | `11` |
| 4 | `1` | `11` | `11` | **`12`** |

```cpp
// Non-adjacent max sum on [lo..hi]: Time: O(n) | Space: O(1)
int robLinear(const vector<int>& nums, int lo, int hi) {
    int prev2 = 0, prev1 = 0;                     // dp[i-2], dp[i-1]
    for (int i = lo; i <= hi; ++i) {
        int cur = max(prev1, prev2 + nums[i]);    // skip vs take
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```

- **Code walkthrough:** Handle `if (n == 1) return nums[0];` before calling `max(robLinear(0, n-2), robLinear(1, n-1))` on circular inputs so neither range is empty.
- **Practice:** [70. Climbing Stairs](../solutions/lc-0070.md), [198. House Robber](../solutions/lc-0198.md), [213. House Robber II](../solutions/lc-0213.md), [91. Decode Ways](../solutions/lc-0091.md)

### 2. Dual-State Sign-Flip Tracking

> **Level: Core**

Multiplying a negative product by another negative turns the smallest product into the **largest**. Track both `curMax` and `curMin` ending at `i`, swapping them before updating whenever `x < 0`.

| `x` (`[2, 3, -2, 4]`) | Swap? | `curMax` | `curMin` | `best` |
| :---: | :---: | :---: | :---: | :---: |
| `2` | No | `2` | `2` | `2` |
| `3` | No | `6` | `3` | **`6`** |
| `-2` | **Yes** | `-2` | `-12` | `6` |
| `4` | No | `4` | `-48` | `6` |

```cpp
// Max subarray product: Time: O(n) | Space: O(1)
int maxProductSubarray(const vector<int>& nums) {
    int curMax = nums[0], curMin = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); ++i) {
        int x = nums[i];
        if (x < 0) swap(curMax, curMin);          // sign flip reverses order
        curMax = max(x, curMax * x);
        curMin = min(x, curMin * x);
        best = max(best, curMax);
    }
    return best;
}
```

- **Code walkthrough:** Zero naturally resets both `curMax` and `curMin` on the next element via `max(x, 0 * x)`.
- **Practice:** [152. Maximum Product Subarray](../solutions/lc-0152.md)

### 3. Knapsack Family: Loop Direction & Reuse Rule

> **Level: Core / Intermediate**

In 1D knapsack DP, **inner-loop direction** controls whether an item can be reused, and **loop nesting** controls combinations vs. permutations.

<figure class="diagram-figure">
<svg width="720" viewBox="0 0 720 228" class="diagram-svg" role="img" aria-label="Comparison of 0/1 Knapsack backward loop versus Unbounded Knapsack forward loop">
  <defs>
    <marker id="ch19-kn-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <rect x="20" y="18" width="328" height="190" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="184" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">0/1 Knapsack (at most once)</text>
  <text x="184" y="66" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Read untouched previous row</text>
  <line x1="306" y1="84" x2="108" y2="84" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch19-kn-acc)"/>
  <rect x="38" y="96" width="44" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="88" y="96" width="44" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="138" y="96" width="52" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="196" y="96" width="40" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="242" y="96" width="40" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="288" y="96" width="42" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="164" y="119" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">s-w</text>
  <text x="309" y="119" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">s</text>
  <text x="184" y="162" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">for s = target down to w</text>
  <text x="184" y="188" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">dp[s-w] is from previous item</text>
  <rect x="372" y="18" width="328" height="190" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="536" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Unbounded (unlimited reuse)</text>
  <text x="536" y="66" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Read updated current row</text>
  <line x1="446" y1="84" x2="646" y2="84" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch19-kn-acc)"/>
  <rect x="390" y="96" width="40" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="436" y="96" width="52" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <rect x="494" y="96" width="40" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="540" y="96" width="42" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="588" y="96" width="44" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="638" y="96" width="44" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="462" y="119" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">a-c</text>
  <text x="561" y="119" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">a</text>
  <text x="536" y="162" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">for a = c up to amount</text>
  <text x="536" y="188" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">dp[a-c] already allows coin c</text>
</svg>
<figcaption>Backward loops preserve the prior item row (0/1); forward loops allow stacking the current item (unbounded).</figcaption>
</figure>

| Variant | Max Uses | Inner Loop | Time |
| :--- | :---: | :--- | :--- |
| **0/1 Knapsack** | `1` | **Backward** (`W` down to `w`) | $O(n W)$ |
| **Unbounded** | $\infty$ | **Forward** (`w` up to `W`) | $O(n W)$ |
| **Bounded** *(Int.)* | `cnt[i]` | Binary-split `cnt` → **0/1 Knapsack** | $O(W \sum \log \text{cnt}_i)$ |

<div class="viz-widget" data-viz="dp-table"></div>

```cpp
// 0/1 Knapsack max value: Time: O(n * cap) | Space: O(cap)
int knapsack01(const vector<int>& wt, const vector<int>& val, int cap) {
    vector<int> dp(cap + 1, 0);
    for (int i = 0; i < (int)wt.size(); ++i)
        for (int w = cap; w >= wt[i]; --w)        // backward: at most once
            dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[cap];
}
```

- **Code walkthrough:** Reading `dp[w - wt[i]]` from right to left guarantees item `i` has not yet been applied to index `w - wt[i]`.

| Coin `c` (`[1,3,4], amt=6`) | `dp[0..6]` | Key Update |
| :---: | :--- | :--- |
| Init | `[0,7,7,7,7,7,7]` | Sentinel `amount + 1 = 7` |
| `1` | `[0,1,2,3,4,5,6]` | Base fill |
| `3` | `[0,1,2,1,2,3,2]` | `dp[6] = dp[3]+1 = 2` (`3+3`) |
| `4` | `[0,1,2,1,1,2,2]` | Keeps optimal **`2`** |

```cpp
// Unbounded min coins: Time: O(n * amount) | Space: O(amount)
int minCoinsUnbounded(const vector<int>& coins, int amount) {
    const int INF = amount + 1;                   // avoids INT_MAX + 1 overflow
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int c : coins)
        for (int a = c; a <= amount; ++a)         // forward: unlimited reuse
            dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}
```

- **Code walkthrough:** Using `amount + 1` avoids signed overflow in `dp[a - c] + 1`. To count **combinations** instead of min coins, keep `coins` OUTER and `amount` INNER with `unsigned long long dp[a] += dp[a - c]` (swapping loops counts *permutations*).
- **Practice:** [416. Partition Equal Subset Sum](../solutions/lc-0416.md), [322. Coin Change](../solutions/lc-0322.md), [518. Coin Change II](../solutions/lc-0518.md)

### 4. Subsequence Patience Sorting (`O(n log n)` LIS)

> **Level: Intermediate**

Maintain `tails[len]` = the **smallest ending value** of any strictly increasing subsequence of length `len + 1`. Using `lower_bound` keeps `tails` sorted and guarantees `tails.size()` equals the exact LIS length. *(Note: `tails` itself is not guaranteed to be a valid subsequence after overwrites — store `tailIdx[]` + `parent[]` to reconstruct elements.)*

| `x` (`[10,9,2,5,3,7,101,18]`) | `lower_bound` Slot | `tails` After |
| :---: | :--- | :--- |
| `10, 9, 2` | replace `[0]` | `[2]` |
| `5` | append `[1]` | `[2, 5]` |
| `3` | replace `[1]` | `[2, 3]` |
| `7` | append `[2]` | `[2, 3, 7]` |
| `101, 18` | append `[3]`, replace `[3]` | `[2, 3, 7, 18]` (len **`4`**) |

```cpp
// Strictly increasing LIS: Time: O(n log n) | Space: O(n)
int lengthOfLIS(const vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x); // >= x (strict)
        if (it == tails.end()) tails.push_back(x);
        else *it = x;                             // smaller tail eases extensions
    }
    return (int)tails.size();
}
```

- **Code walkthrough:** Use `lower_bound` for *strictly* increasing; switch to `upper_bound` for *non-decreasing* subsequences.
- **Practice:** [300. Longest Increasing Subsequence](../solutions/lc-0300.md), [139. Word Break](../solutions/lc-0139.md)

### 5. 2D String & Grid DP with Rolling-Row Trick

> **Level: Core**

Allocate `(m + 1) × (n + 1)` so row `0` and column `0` represent the empty prefix `""`. Every cell depends only on its **top-left diagonal**, **top**, and **left** neighbors — so keeping just two rows (or 1 row with a saved diagonal) compresses space to **$O(\min(m, n))$**.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 206" class="diagram-svg" role="img" aria-label="2D string DP neighbor dependencies for LCS and Edit Distance">
  <defs>
    <marker id="ch19-2d-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch19-2d-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <rect x="148" y="22" width="154" height="56" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="225" y="55" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">dp[i-1][j-1]</text>
  <rect x="366" y="22" width="154" height="56" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="443" y="55" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">dp[i-1][j]</text>
  <rect x="148" y="122" width="154" height="56" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="225" y="155" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">dp[i][j-1]</text>
  <rect x="366" y="122" width="154" height="56" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="443" y="155" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">dp[i][j]</text>
  <line x1="302" y1="78" x2="362" y2="119" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch19-2d-acc)"/>
  <line x1="443" y1="78" x2="443" y2="117" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch19-2d-arr)"/>
  <line x1="302" y1="150" x2="361" y2="150" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch19-2d-arr)"/>
  <text x="334" y="42" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">match</text>
  <text x="334" y="62" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15">replace</text>
  <text x="536" y="102" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">delete a[i-1]</text>
  <text x="134" y="155" text-anchor="end" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">insert b[j-1]</text>
  <text x="536" y="144" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">prefixes:</text>
  <text x="536" y="166" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">a[0..i), b[0..j)</text>
</svg>
<figcaption>Only 3 neighbors feed dp[i][j], enabling O(min(m, n)) rolling-row compression.</figcaption>
</figure>

<div class="viz-widget" data-viz="dp-2d-lcs"></div>

| `i` (`a[i-1]`) | `cur[0..3]` for `b = "ace"` (`a = "abcde"`) | Transition Hit |
| :---: | :--- | :--- |
| 1 (`'a'`) | `[0, 1, 1, 1]` | Match at `j=1`: `1 + prev[0]` |
| 2 (`'b'`) | `[0, 1, 1, 1]` | Mismatch: `max(prev[j], cur[j-1])` |
| 3 (`'c'`) | `[0, 1, 2, 2]` | Match at `j=2`: `1 + prev[1]` |
| 5 (`'e'`) | `[0, 1, 2, 3]` | Match at `j=3`: `1 + prev[2]` |

```cpp
// Longest Common Subsequence: Time: O(m * n) | Space: O(min(m, n)) rolling row
int longestCommonSubsequence(const string& a, const string& b) {
    if (a.size() < b.size()) return longestCommonSubsequence(b, a);
    int m = a.size(), n = b.size();
    vector<int> prev(n + 1, 0), cur(n + 1, 0);
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            if (a[i - 1] == b[j - 1]) cur[j] = 1 + prev[j - 1];
            else cur[j] = max(prev[j], cur[j - 1]);
        }
        prev.swap(cur);                           // roll row in O(1)
    }
    return prev[n];
}
```

- **Code walkthrough:** Swapping `a` and `b` ensures the shorter string sizes the `prev`/`cur` arrays. `prev.swap(cur)` swaps pointers in $O(1)$ without copying elements.
- **Practice:** [1143. Longest Common Subsequence](../solutions/lc-1143.md), [72. Edit Distance](../solutions/lc-0072.md), [62. Unique Paths](../solutions/lc-0062.md)

### 6. Center-Expansion Palindromes

> **Level: Core**

A length-$n$ string has `2n - 1` palindrome centers: `n` odd centers `(i, i)` and `n - 1` even centers `(i, i + 1)`. Expand outward while `l >= 0 && r < n && s[l] == s[r]` for $O(n^2)$ time and **$O(1)$ space**.
- **Practice:** [5. Longest Palindromic Substring](../solutions/lc-0005.md), [647. Palindromic Substrings](../solutions/lc-0647.md)

### 7. Advanced DP Families (Interval, Tree, Bitmask, Digit)

> **Level: Advanced**

| Family | State | Evaluation Order | Cost |
| :--- | :--- | :--- | :--- |
| **Interval DP** | `dp[l][r]` | `len = 2..n`, split `k` | $O(n^3)$ |
| **Tree DP** | `dp[u][state]` | Post-order DFS | $O(n)$ |
| **Bitmask DP** | `dp[mask][last]` | `mask = 0..(1<<n)-1` | $O(n^2 2^n)$ |
| **Digit DP** | `dfs(pos, tight, ...)` | `[0..R] - [0..L-1]` | $O(D \cdot S)$ |

```cpp
// Interval DP (Matrix Chain Multiplication): Time: O(n^3) | Space: O(n^2)
int matrixChainMinCost(const vector<int>& dims) {
    int n = (int)dims.size() - 1;
    vector<vector<int>> dp(n, vector<int>(n, 0));
    for (int len = 2; len <= n; ++len) {
        for (int l = 0; l + len - 1 < n; ++l) {
            int r = l + len - 1; dp[l][r] = INT_MAX;
            for (int k = l; k < r; ++k)
                dp[l][r] = min(dp[l][r], dp[l][k] + dp[k+1][r] + dims[l]*dims[k+1]*dims[r+1]);
        }
    }
    return dp[0][n - 1];
}
```

- **Code walkthrough:** Looping strictly by increasing `len` guarantees both sub-intervals `[l..k]` and `[k+1..r]` are already computed before reading them. On `dims = [10, 30, 5, 60]`, returns `4500`.

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Using `INT_MAX` sentinel in min-coins DP | `dp[a - c] + 1` overflows signed `int` | Use `amount + 1` |
| Forward loop in 0/1 Knapsack | Reuses the same item multiple times | Loop capacity **backward** |
| Swapped loops in combinations count | Counts `1+2` and `2+1` separately | Keep **coins outer, amount inner** |
| `upper_bound` for strictly increasing LIS | Permits duplicate equal elements | Use `lower_bound` |
| Missing `n == 1` guard in circular DP | Both ranges `[0..n-2]` & `[1..n-1]` empty | Return `nums[0]` early |

## Key Takeaways

1. **Follow the 4-step checklist:** state → transition → base case → order & space compression.
2. **Loop direction = reuse; nesting = order:** backward prevents reuse, items-outer counts combinations.
3. **Compress when dependencies are local:** rolling vars give $O(1)$ 1D DP; rolling rows give $O(\min(m, n))$ 2D DP.

## Problems in This Pattern

- [70. Climbing Stairs](../solutions/lc-0070.md) ⭐
- [152. Maximum Product Subarray](../solutions/lc-0152.md) ⭐
- [198. House Robber](../solutions/lc-0198.md) ⭐
- [213. House Robber II](../solutions/lc-0213.md) ⭐
- [322. Coin Change](../solutions/lc-0322.md) ⭐
- [300. Longest Increasing Subsequence](../solutions/lc-0300.md) ⭐
- [139. Word Break](../solutions/lc-0139.md) ⭐
- [5. Longest Palindromic Substring](../solutions/lc-0005.md) ⭐
- [647. Palindromic Substrings](../solutions/lc-0647.md) ⭐
- [1143. Longest Common Subsequence](../solutions/lc-1143.md) ⭐
- [72. Edit Distance](../solutions/lc-0072.md)
- [62. Unique Paths](../solutions/lc-0062.md) ⭐
- [64. Minimum Path Sum](../solutions/lc-0064.md) *(coming soon)*
- [91. Decode Ways](../solutions/lc-0091.md) ⭐
- [416. Partition Equal Subset Sum](../solutions/lc-0416.md)
- [518. Coin Change II](../solutions/lc-0518.md)
