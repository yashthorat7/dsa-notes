# Chapter 8: Sliding Window

> **Pattern 8 · 5 Problems · 1 Easy · 4 Medium**

In **Sliding Window**, both pointers `l` and `r` march in the same direction across a contiguous slice `[l, r]`. Because neither pointer ever moves backward, every index enters and leaves the window at most once, turning brute-force $O(n \cdot k)$ or $O(n^2)$ scans into a single $O(n)$ pass.

## Core Intuition

Think of viewing an array through an elastic frame `[l, r]`. To slide right by one step, keep the overlapping elements inside the frame, **add** `nums[r]`, and **drop** `nums[l]`. Even with an inner `while` loop shrinking `l`, total pointer advances across the entire run are bounded by $2n = O(n)$.

> [!IMPORTANT]
> **The Hidden Requirement: Monotonicity.** Sliding window only works when shrinking from the left moves validity or sum predictably in one direction. When negative numbers appear in a sum problem, shrinking can increase the sum, breaking the window invariant. Switch to Prefix Sum + Hash Map (Chapter 4).

---

## When to Use This Pattern

| Cue in the Problem | Approach | When NOT to Use |
| :--- | :--- | :--- |
| **Contiguous** subarray/substring of **exact length `k`** | **Fixed-size window**: add `r`, drop `r - k` | Non-contiguous subsequences |
| **Longest** contiguous range with monotonic constraint | **Variable window (longest)**: shrink while invalid, update `best` outside | Validity is not monotonic |
| **Shortest** contiguous range with sum `>= target` (positives) | **Variable window (shortest)**: shrink while valid, update `best` inside | Negative numbers allowed ($\rightarrow$ Ch 4 / Ch 20 deque) |
| Exact subarray sum `== k` with negative numbers | **Prefix Sum + Hash Map** (Ch 4) | Sliding window cannot tell whether to expand or shrink |

---

## Deep Concepts

### 1. Fixed-Size Window: Add Right, Drop Left (`LC 643`)

Compute the initial sum for `[0, k - 1]`, then for `r = k .. n - 1`:

$$\text{sum}_{\text{new}} = \text{sum}_{\text{old}} + \text{nums}[r] - \text{nums}[r - k]$$

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 205" class="diagram-svg" role="img" aria-label="Fixed-size sliding window of size k=4 sliding across [1, 12, -5, -6, 50, 3]">
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">nums = [1, 12, -5, -6, 50, 3], k = 4</text>
  <rect x="44" y="42" width="272" height="40" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="78" y="68" fill="var(--text-primary)">1</text>
    <text x="146" y="68" fill="var(--text-primary)">12</text>
    <text x="214" y="68" fill="var(--text-primary)">-5</text>
    <text x="282" y="68" fill="var(--text-primary)">-6</text>
    <text x="350" y="68" fill="var(--text-tertiary)">50</text>
    <text x="418" y="68" fill="var(--text-tertiary)">3</text>
  </g>
  <text x="468" y="68" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">sum = 2</text>
  <text x="78" y="104" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-tertiary)">-1 drop</text>
  <text x="214" y="104" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">3 elements stay</text>
  <text x="350" y="104" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">+50 add</text>
  <rect x="112" y="114" width="272" height="40" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="78" y="140" fill="var(--text-tertiary)">1</text>
    <text x="146" y="140" fill="var(--text-primary)">12</text>
    <text x="214" y="140" fill="var(--text-primary)">-5</text>
    <text x="282" y="140" fill="var(--text-primary)">-6</text>
    <text x="350" y="140" font-weight="600" fill="var(--accent-color)">50</text>
    <text x="418" y="140" fill="var(--text-tertiary)">3</text>
  </g>
  <text x="468" y="140" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">sum = 2 + 50 - 1 = 51</text>
  <rect x="44" y="166" width="652" height="30" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="370" y="186" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Track bestSum in integers; divide by k as double once at the end.</text>
</svg>
<figcaption>Each slide takes O(1) work instead of re-summing k elements, reducing O(n·k) to O(n) with O(1) extra space.</figcaption>
</figure>

### 2. Fixed-Window Frequency Match: The `matches` Counter (`LC 567`)

To test whether `s2` contains any permutation of `s1`, maintain `matches` (how many of the 26 letters currently have `need[c] == have[c]`). On adding right char `add` and removing left char `rem`, update `matches` before and after modifying each bucket so every slide stays true **$O(1)$**, returning `true` when `matches == 26`.

### 3. Variable-Size Window: Longest vs. Shortest Templates (`LC 209`)

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 198" class="diagram-svg" role="img" aria-label="Comparing Longest Valid and Shortest Valid variable sliding window templates">
  <rect x="20" y="18" width="336" height="162" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="188" y="46" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Longest Valid (LC 3, 424)</text>
  <text x="188" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1. expand r (add nums[r])</text>
  <text x="188" y="100" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">2. while (!valid) shrink l++</text>
  <rect x="40" y="114" width="296" height="32" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.3"/>
  <text x="188" y="135" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">3. best = max(best, r - l + 1)</text>
  <text x="188" y="168" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Record AFTER restoring validity</text>
  <rect x="384" y="18" width="336" height="162" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="552" y="46" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Shortest Valid (LC 209)</text>
  <text x="552" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1. expand r (add nums[r])</text>
  <rect x="404" y="88" width="296" height="58" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.3"/>
  <text x="552" y="112" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">2. while (valid) {</text>
  <text x="552" y="135" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">  best=min(best,r-l+1); l++; }</text>
  <text x="552" y="168" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Record INSIDE loop while valid</text>
</svg>
<figcaption>For longest valid, shrink while broken and record outside; for shortest valid, shrink while valid and record inside.</figcaption>
</figure>

Step through window expansion and shrinking interactively:

<div class="viz-widget" data-viz="sliding-window"></div>

### 4. Unique Characters & The Stale-Index Jump Guard (`LC 3`)

Using `last[128]` initialized to `-1` lets `l` jump straight past a repeated character. On `"abba"` at `r = 3`, `last['a']` is `0`, while `l` is already `2` from the repeated `'b'`. Blindly setting `l = last['a'] + 1` would move `l` **backward** to `1`. Always guard with `if (last[c] >= l) l = last[c] + 1;`.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 190" class="diagram-svg" role="img" aria-label="Stale index trap on string abba showing why l must never jump backward">
  <defs>
    <marker id="ch08-ab-bad" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-tertiary)"/>
    </marker>
  </defs>
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Trace "abba" at r = 3 ('a'): Guard Stale last['a'] = 0</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" text-anchor="middle">
    <text x="114" y="54" font-size="15" fill="var(--text-tertiary)">0 (stale)</text>
    <text x="208" y="54" font-size="15" fill="var(--text-tertiary)">1</text>
    <text x="302" y="54" font-size="15" font-weight="600" fill="var(--accent-color)">2 (l)</text>
    <text x="396" y="54" font-size="15" font-weight="600" fill="var(--accent-color)">3 (r)</text>
    <rect x="78" y="64" width="72" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.3"/>
    <text x="114" y="92" font-size="16" fill="var(--text-tertiary)">a</text>
    <rect x="172" y="64" width="72" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.3"/>
    <text x="208" y="92" font-size="16" fill="var(--text-tertiary)">b</text>
    <rect x="266" y="64" width="72" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.8"/>
    <text x="302" y="92" font-size="16" font-weight="700" fill="var(--text-primary)">b</text>
    <rect x="360" y="64" width="72" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.8"/>
    <text x="396" y="92" font-size="16" font-weight="700" fill="var(--text-primary)">a</text>
  </g>
  <path d="M 302 114 Q 255 150 208 118" fill="none" stroke="var(--text-tertiary)" stroke-width="1.6" marker-end="url(#ch08-ab-bad)"/>
  <text x="255" y="168" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">NO: l must not jump back to 1</text>
  <text x="466" y="84" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">last['a']=0 &lt; l=2</text>
  <text x="466" y="108" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">→ keep l = 2 ("ba")</text>
</svg>
<figcaption>Always guard with if (last[c] &gt;= l) l = last[c] + 1; so stale indices left of l are ignored.</figcaption>
</figure>

### 5. Why `maxFreq` Never Needs Decrementing (`LC 424`)

In **Longest Repeating Character Replacement**, a window of length `len = r - l + 1` is valid iff $\text{len} - \text{maxFreq} \le k$. When shrinking `l`, we **do not recompute `maxFreq` downward**. To beat an earlier best length `best`, we need a longer window with strictly higher `trueMaxFreq > best - k`. Leaving `maxFreq` at its historical peak never produces a false longer answer and keeps runtime **$O(n)$** without scanning 26 buckets per step.

---

## Templates (C++)

### Fixed Window: Max Average (`LC 643`) & Permutation (`LC 567`)

```cpp
// LC 643: Time: O(n) | Space: O(1)
double findMaxAverage(vector<int>& nums, int k) {
    int sum = 0;
    for (int i = 0; i < k; ++i) sum += nums[i];
    int best = sum;
    for (int r = k; r < static_cast<int>(nums.size()); ++r) {
        sum += nums[r] - nums[r - k];
        best = max(best, sum);
    }
    return static_cast<double>(best) / k;
}

// LC 567: Time: O(|s1| + |s2|) | Space: O(1)
bool checkInclusion(const string& s1, const string& s2) {
    int k = s1.size(), n = s2.size();
    if (k > n) return false;
    array<int, 26> need{}, have{};
    for (int i = 0; i < k; ++i) { ++need[s1[i] - 'a']; ++have[s2[i] - 'a']; }
    int matches = 0;
    for (int i = 0; i < 26; ++i) matches += (need[i] == have[i]);
    for (int r = k; r < n; ++r) {
        if (matches == 26) return true;
        int add = s2[r] - 'a', rem = s2[r - k] - 'a';
        if (have[add] == need[add]) --matches;
        if (++have[add] == need[add]) ++matches;
        if (have[rem] == need[rem]) --matches;
        if (--have[rem] == need[rem]) ++matches;
    }
    return matches == 26;
}
```

### Variable Windows: Unique Substring (`LC 3`), Char Replacement (`LC 424`), Min Subarray (`LC 209`)

```cpp
// LC 3: Time: O(n) | Space: O(1)
int lengthOfLongestSubstring(const string& s) {
    array<int, 128> last;
    last.fill(-1);
    int l = 0, best = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        unsigned char c = s[r];
        if (last[c] >= l) l = last[c] + 1;      // ignore stale occurrences < l
        last[c] = r;
        best = max(best, r - l + 1);
    }
    return best;
}

// LC 424: Time: O(n) | Space: O(1)
int characterReplacement(const string& s, int k) {
    array<int, 26> freq{};
    int l = 0, maxFreq = 0, best = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        maxFreq = max(maxFreq, ++freq[s[r] - 'A']);
        while ((r - l + 1) - maxFreq > k) {
            --freq[s[l++] - 'A'];
        }
        best = max(best, r - l + 1);
    }
    return best;
}

// LC 209: Time: O(n) | Space: O(1)
int minSubArrayLen(int target, vector<int>& nums) {
    int l = 0, sum = 0, best = INT_MAX;
    for (int r = 0; r < static_cast<int>(nums.size()); ++r) {
        sum += nums[r];
        while (sum >= target) {                 // shrink while valid
            best = min(best, r - l + 1);        // record INSIDE loop
            sum -= nums[l++];
        }
    }
    return best == INT_MAX ? 0 : best;
}
```

---

## Worked Walkthrough

Trace `minSubArrayLen(target = 7, nums = [2, 3, 1, 2, 4, 3])`:

| `r` | Add `nums[r]` | Window `[l, r]` | `sum` | Shrink Actions (`sum >= 7`) | `best` |
| :---: | :---: | :--- | :---: | :--- | :---: |
| 0 | `2` | `[2]` | `2` | | $\infty$ |
| 1 | `3` | `[2, 3]` | `5` | | $\infty$ |
| 2 | `1` | `[2, 3, 1]` | `6` | | $\infty$ |
| 3 | `2` | `[2, 3, 1, 2]` | `8` | Record `len=4`, drop `2` $\rightarrow$ `sum=6` | `4` |
| 4 | `4` | `[3, 1, 2, 4]` | `10` | Record `4`, drop `3` $\rightarrow$ `7`; record `3`, drop `1` $\rightarrow$ `6` | `3` |
| 5 | `3` | `[2, 4, 3]` | `9` | Record `3`, drop `2` $\rightarrow$ `7`; record `2`, drop `4` $\rightarrow$ `3` | **`2`** |

**Result:** `2` (subarray `[4, 3]`).

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Letting `l` jump backward on stale entries (`"abba"`) | Pulls old duplicates back into `[l, r]` | Guard with `if (last[c] >= l)` or `l = max(l, last[c] + 1)` |
| Recording `best` in the wrong place | Longest records invalid windows; shortest misses tighter ones | Longest: **after** `while (!valid)`; Shortest: **inside** `while (valid)` |
| Using sliding window with **negative** numbers for sum | Removing a negative number increases `sum`, breaking monotonicity | Use Prefix Sum + Hash Map (Ch 4) |
| Returning `INT_MAX` when no subarray meets `target` | Leaks sentinel on impossible inputs | Return `best == INT_MAX ? 0 : best` |
| Integer division in `Maximum Average Subarray I` | `best / k` truncates decimals | Cast `static_cast<double>(best) / k` |
| `s1.size() > s2.size()` in `Permutation in String` | Initial loop walks past end of `s2` | Return `false` immediately if `k > n` |
| Signed `char` indexing `last[s[r]]` | Negative index is UB on extended ASCII | Cast to `unsigned char` |

---

## Key Takeaways

1. **Two pointers moving right = amortized $O(n)$:** even with an inner `while` loop, each index enters and exits at most once.
2. **Verify monotonicity first:** if shrinking can flip validity unpredictably, sliding window does not apply.
3. **Update `best` at the right moment:** outside the shrink loop for longest valid; inside the shrink loop for shortest valid.

---

## Problems in This Pattern

- [643. Maximum Average Subarray I](../solutions/lc-0643.md)
- [3. Longest Substring Without Repeating Characters](../solutions/lc-0003.md)
- [424. Longest Repeating Character Replacement](../solutions/lc-0424.md)
- [567. Permutation in String](../solutions/lc-0567.md)
- [209. Minimum Size Subarray Sum](../solutions/lc-0209.md)
