# Chapter 19: Dynamic Programming

> **Pattern 19 · 15 Problems · 1 Easy · 14 Medium**

Backtracking (Chapter 13) explores every decision branch, while Greedy (Chapter 16) commits to one local rule and never looks back. **Dynamic Programming (DP)** bridges the gap: when greedy fails (such as Coin Change `[1, 3, 4]` for `6`), yet pure recursion recomputes the same states exponentially often, **storing subproblem results** turns exponential search into polynomial $O(n)$, $O(n \cdot A)$, or $O(m \cdot n)$ loops.

## Core Intuition

Trace `fib(5)` recursively: `fib(3)` runs twice, `fib(2)` runs three times, and `fib(1)` runs five times. For `fib(40)`, brute-force recursion makes over a billion calls just to produce 41 unique numbers.

DP applies whenever two properties hold:
1. **Overlapping Subproblems:** Identical smaller states recur along different branches.
2. **Optimal Substructure:** The optimal answer for a state depends only on optimal answers to strictly smaller states.

### The 4-Step DP Framework

1. **State:** Write one precise sentence defining `dp[i]` (or `dp[i][j]`).
2. **Transition:** Relate `dp[state]` to smaller states by asking *"What was the final decision reaching this state?"*
3. **Base Case:** Initialize trivial boundary states (`amount = 0`, empty string `""`, row/col `0`).
4. **Evaluation Order & Space Compression:** Compute dependencies before readers. Whenever `dp[i]` reads only the previous 1 or 2 states/rows, collapse space to $O(1)$ or 1D.

### Top-Down Memoization vs Bottom-Up Tabulation

| Approach | Style | Pros | Cons |
|---|---|---|---|
| **Top-Down (Memoization)** | Recursion + cache (`memo[state]`) | Direct translation of recurrence; visits only reachable states | Call-stack overhead ($O(n)$ depth) |
| **Bottom-Up (Tabulation)** | Iterative loops over `dp[]` | Zero recursion overhead; straightforward space compression | Must enforce topological dependency order |

---

## When to Use This Pattern

| Archetype | Cue in Prompt | State Definition | Key Transition / Loop Rule | Problems |
|---|---|---|---|---|
| **1D Linear DP** | "ways to reach end", "non-adjacent max", "decode digits" | `dp[i]` = best/ways up to index `i` | Reads `dp[i-1]` and `dp[i-2]` (compress to 2 vars) | LC 70, 198, 213, 91 |
| **Dual-State 1D** | Sign flips turn min product into max product | `(curMax, curMin)` ending at `i` | Swap `curMax` and `curMin` when `x < 0` | LC 152 |
| **0/1 Knapsack** | "pick each item **at most once**" for sum | `dp[s]` = reachable / best at sum `s` | Items outer, **`s` backward** (`target` down to `w`) | LC 416 |
| **Unbounded Knapsack** | "reuse coins **unlimited** times" | `dp[a]` = min coins / ways for `a` | Coins outer, **`a` forward** (`c` up to `amount`) | LC 322, 518 |
| **Subsequence / Prefix** | Longest chain, dictionary segmentation | `dp[i]` = answer for prefix ending at `i` | Scan `j < i` (or patience `tails` binary search) | LC 300, 139 |
| **2D Grid DP** | Count or min cost moving right/down | `dp[r][c]` = answer at cell `(r, c)` | `dp[r-1][c] + dp[r][c-1]` (compress to 1 row) | LC 62 |
| **2-String DP** | Align or edit two strings `a` and `b` | `dp[i][j]` on prefixes `a[0..i)`, `b[0..j)` | Match $\rightarrow$ diagonal; mismatch $\rightarrow$ 3 neighbors | LC 1143, 72 |
| **Palindromes** | Longest or count palindromic substrings | Expand from `2n - 1` centers `(i, i)` & `(i, i+1)` | Outward expansion in $O(1)$ space | LC 5, 647 |

---

## Deep Concepts

### 1. 1D Linear DP & Circular Splits (LC 70, 198, 213, 91)

- **LC 70 (Climbing Stairs):** The final step onto `i` came from `i - 1` or `i - 2`, giving `dp[i] = dp[i-1] + dp[i-2]` (Fibonacci, compressed to `prev2, prev1`).
- **LC 198 (House Robber):** Either skip house `i` (`dp[i-1]`) or rob it (`nums[i] + dp[i-2]`), so `dp[i] = max(dp[i-1], dp[i-2] + nums[i])`.
- **LC 213 (House Robber II):** Houses `0` and `n - 1` are adjacent in a circle, so they cannot both be robbed. Take `max(robRange(0, n - 2), robRange(1, n - 1))`, handling `n == 1` early by returning `nums[0]`.
- **LC 91 (Decode Ways):** Conditional Fibonacci: add `dp[i]` when `s[i] != '0'` (valid 1-digit letter), and add `dp[i-1]` when `10 <= val(s[i-1..i]) <= 26` (valid 2-digit letter).

### 2. Dual-State Tracking on Sign Flips (LC 152: Maximum Product Subarray)

Unlike sums (Kadane's, Chapter 4), multiplying a large negative product by another negative element turns it into a **large positive**. Track both the largest (`curMax`) and smallest (`curMin`) product ending at index `i`:
- If `nums[i] < 0`, **swap `curMax` and `curMin` first**.
- Update `curMax = max(x, curMax * x)` and `curMin = min(x, curMin * x)`.
- Track `ans = max(ans, curMax)`. Zero naturally resets both running products.

### 3. Knapsack Loop Direction (LC 322, 518, 416)

In 1D knapsack DP, **loop direction** and **loop nesting** control item reuse and ordering:

<figure class="diagram-figure">
<svg width="720" viewBox="0 0 720 228" class="diagram-svg" role="img" aria-label="Comparison of 0/1 Knapsack backward loop versus Unbounded Knapsack forward loop">
  <defs>
    <marker id="ch19-kn-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <rect x="20" y="18" width="328" height="190" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="184" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">0/1 Knapsack (LC 416)</text>
  <text x="184" y="66" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Use each item at most once</text>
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
  <text x="536" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Unbounded (LC 322, 518)</text>
  <text x="536" y="66" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Reuse coins unlimited times</text>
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
<figcaption>In 1D knapsack DP, looping backward prevents reusing the current item; looping forward intentionally lets the current coin stack multiple times.</figcaption>
</figure>

**Loop nesting in LC 518 (Coin Change II):**
- **Coins OUTER, Amount INNER** counts **combinations** (`1 + 2` and `2 + 1` counted once).
- **Amount OUTER, Coins INNER** counts **permutations** (`1 + 2` and `2 + 1` counted separately).

Step through filling the 1D Coin Change table forward:

<div class="viz-widget" data-viz="dp-table"></div>

In **LC 416 (Partition Equal Subset Sum)**, odd total sum returns `false` immediately; otherwise solve 0/1 Knapsack reachability for `target = totalSum / 2` with `s` looping backward.

### 4. Subsequence & Prefix DP (LC 300: LIS, LC 139: Word Break)

- **LC 300 (Longest Increasing Subsequence):**
  - **$O(n^2)$ DP:** `dp[i]` is the longest strictly increasing subsequence ending at `i`, checking all `j < i` where `nums[j] < nums[i]`.
  - **$O(n \log n)$ Patience Sorting:** Maintain `tails`, where `tails[len]` holds the **smallest ending value** of any strictly increasing subsequence of length `len + 1`. For each `x`, find the first element $\ge x$ with `lower_bound` and overwrite it (or `push_back(x)`). `tails.size()` equals the LIS length.
- **LC 139 (Word Break):** Let `dp[i]` mean `s[0..i)` can be segmented using the dictionary (`dp[0] = true`). For `i = 1..n`, check splits `j < i`: if `dp[j]` is true and `s.substr(j, i - j)` is in the set, mark `dp[i] = true` and `break`.

### 5. 2D Grid DP & 2-String DP (LC 62, LC 1143, LC 72)

- **LC 62 (Unique Paths):** `dp[r][c] = dp[r-1][c] + dp[r][c-1]`, compressed to a single row `vector<int> dp(n, 1); dp[c] += dp[c - 1];`.
- **LC 1143 (LCS) & LC 72 (Edit Distance):** Allocate `(m + 1) x (n + 1)` so row `0` and column `0` represent the empty prefix `""`.
  - **LCS:** match `a[i-1] == b[j-1]` gives `1 + dp[i-1][j-1]`; mismatch gives `max(dp[i-1][j], dp[i][j-1])`.
  - **Edit Distance:** base cases `dp[i][0] = i`, `dp[0][j] = j`; match gives `dp[i-1][j-1]`; mismatch gives `1 + min({dp[i-1][j-1], dp[i-1][j], dp[i][j-1]})` (replace, delete, insert).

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
<figcaption>Every cell dp[i][j] in 2-string DP depends only on its diagonal, top, and left neighbors, enabling O(min(m, n)) row compression.</figcaption>
</figure>

Step through filling the 2D LCS table cell by cell:

<div class="viz-widget" data-viz="dp-2d-lcs"></div>

### 6. Palindromes: Expand Around Center (LC 5, LC 647)

A string of length $n$ has $2n - 1$ palindrome centers: $n$ single-character centers `(i, i)` and $n - 1$ between-character centers `(i, i + 1)`. Expand outward while `l >= 0 && r < n && s[l] == s[r]` to compute longest length (LC 5) or total palindrome count (LC 647) in $O(n^2)$ time and **$O(1)$ space**.

---

## Templates (C++)

### House Robber: Space-Optimized 1D DP (LC 198 & LC 213)

```cpp
// Time: O(n) | Space: O(1)
int robRange(const vector<int>& nums, int lo, int hi) {
    int prev2 = 0, prev1 = 0; // dp[i-2], dp[i-1]
    for (int i = lo; i <= hi; ++i) {
        int cur = max(prev1, prev2 + nums[i]); // skip vs rob
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```

### Unbounded Knapsack: Min Coins (LC 322) & Combo Ways (LC 518)

```cpp
// Min Coins: Time: O(n * amount) | Space: O(amount)
int coinChange(const vector<int>& coins, int amount) {
    const int INF = amount + 1; // avoids INT_MAX + 1 signed overflow
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int c : coins)
        for (int a = c; a <= amount; ++a)     // forward: reuse allowed
            dp[a] = min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}

// Combination Ways: coins OUTER, amount INNER
int change(int amount, const vector<int>& coins) {
    vector<unsigned long long> dp(amount + 1, 0); // prevents intermediate overflow
    dp[0] = 1;
    for (int c : coins)
        for (int a = c; a <= amount; ++a)
            dp[a] += dp[a - c];
    return (int)dp[amount];
}
```

### Longest Common Subsequence (LC 1143)

```cpp
// Time: O(m * n) | Space: O(m * n) (compressible to O(min(m, n)))
int longestCommonSubsequence(const string& a, const string& b) {
    int m = a.size(), n = b.size();
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; ++i) {
        for (int j = 1; j <= n; ++j) {
            if (a[i - 1] == b[j - 1])
                dp[i][j] = 1 + dp[i - 1][j - 1];     // match → diagonal
            else
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}
```

### Longest Increasing Subsequence: Patience Sorting (LC 300)

```cpp
// Time: O(n log n) | Space: O(n)
int lengthOfLIS(const vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x); // strictly increasing
        if (it == tails.end()) tails.push_back(x);
        else *it = x; // lower tail eases future extensions
    }
    return (int)tails.size();
}
```

---

## Worked Walkthrough

Trace **LC 322 (Coin Change)** on `coins = [1, 3, 4]`, `amount = 6` (`INF = amount + 1 = 7`):

Init: `dp = [0, 7, 7, 7, 7, 7, 7]`.

| Coin `c` | Updated `dp[0..6]` | Notable Update |
|---|---|---|
| `1` | `[0, 1, 2, 3, 4, 5, 6]` | Base fill using only 1-coins |
| `3` | `[0, 1, 2, 1, 2, 3, 2]` | `dp[3] = dp[0]+1 = 1`; `dp[6] = dp[3]+1 = 2` (`3 + 3`) |
| `4` | `[0, 1, 2, 1, 1, 2, 2]` | `dp[4] = 1`; `dp[6]` keeps `min(2, dp[2]+1 = 3) = 2` |

Answer: **`2`** (`3 + 3`), beating the greedy output `4 + 1 + 1` (3 coins) from Chapter 16.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
|---|---|---|
| Using `INT_MAX` sentinel in LC 322 | `dp[a - c] + 1` overflows signed 32-bit `int` | Use `amount + 1` as sentinel |
| Looping forward in 0/1 Knapsack (LC 416) | Allows reusing the same element multiple times | Loop `s` **backward** from `target` down to `num` |
| Swapping loops in Coin Change II (LC 518) | Amount-outer counts **permutations** (`1+2` & `2+1`) | Keep **coins outer, amount inner** |
| Using `upper_bound` instead of `lower_bound` in LIS (LC 300) | Allows duplicate equal elements (non-decreasing) | Use `lower_bound` for strictly increasing |
| Not swapping `curMax`/`curMin` on `x < 0` (LC 152) | Drops best product formed by negative $\times$ negative | Swap before updating `curMax` and `curMin` |
| Ignoring `n == 1` in House Robber II (LC 213) | Ranges `[0..n-2]` and `[1..n-1]` are empty | Return `nums[0]` immediately when `n == 1` |
| Treating `'0'` as standalone in Decode Ways (LC 91) | `'0'` has no decoding; only `"10"`/`"20"` are valid | Guard 1-digit with `s[i] != '0'` and 2-digit with `10..26` |
| Integer overflow in intermediate LC 518 counts | Large reachable counts on intermediate passes exceed 32-bit `int` | Store counts in `unsigned long long` |

---

## Key Takeaways

1. **Apply the 4-step loop consistently:** state $\rightarrow$ transition $\rightarrow$ base case $\rightarrow$ order & space compression.
2. **Loop direction determines reuse:** backward prevents reuse (0/1); forward permits unlimited reuse (unbounded).
3. **Loop nesting determines ordering:** items outer gives combinations; capacity outer gives permutations.
4. **Expand state when invariants flip or wrap:** add `curMin` for negative products (LC 152) or run two linear passes for circular arrays (LC 213).

---

## Problems in This Pattern

- [70. Climbing Stairs](../solutions/lc-0070.md)
- [152. Maximum Product Subarray](../solutions/lc-0152.md)
- [198. House Robber](../solutions/lc-0198.md)
- [213. House Robber II](../solutions/lc-0213.md)
- [322. Coin Change](../solutions/lc-0322.md)
- [300. Longest Increasing Subsequence](../solutions/lc-0300.md)
- [139. Word Break](../solutions/lc-0139.md)
- [5. Longest Palindromic Substring](../solutions/lc-0005.md)
- [1143. Longest Common Subsequence](../solutions/lc-1143.md)
- [72. Edit Distance](../solutions/lc-0072.md)
- [62. Unique Paths](../solutions/lc-0062.md)
- [91. Decode Ways](../solutions/lc-0091.md)
- [416. Partition Equal Subset Sum](../solutions/lc-0416.md)
- [647. Palindromic Substrings](../solutions/lc-0647.md)
- [518. Coin Change II](../solutions/lc-0518.md)
