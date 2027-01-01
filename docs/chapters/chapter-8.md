# Chapter 8: Sliding Window

> **Pattern 8 · 6 Problems · 1 Easy · 5 Medium**

A **Sliding Window** maintains a contiguous range `[l, r]` using two pointers that only move forward. Because every element enters once (`r++`) and leaves at most once (`l++`), brute-force $O(n \cdot k)$ or $O(n^2)$ subarray scans collapse into amortized **$O(n)$** single passes.

## Core Intuition

View the array through an elastic frame `[l, r]`. Sliding right by one step keeps the overlapping interior, **adds `nums[r]`**, and **drops `nums[l]`** — even when an inner `while` loop shrinks `l`, total pointer moves across the entire run are at most $2n = O(n)$.

> [!IMPORTANT]
> **Shrink-Condition Monotonicity Proof:** Shrinking `l` is safe **only** when removing an element moves the metric predictably in one direction (e.g., sum decreases for **non-negative** arrays, or duplicate count decreases). If **negative numbers** appear in a sum problem, dropping a negative element *increases* the sum — so once `sum < target`, you still cannot tell whether shrinking further would exceed `target`. Switch to **Prefix Sum + Hash Map** ([Chapter 4](chapter-4.md)) or a **monotonic deque** ([Chapter 20](chapter-20.md)).

## Fixed vs. Variable Window Template Comparison

| Window Type | Size Rule | When to Record `best` | Shrink Condition | Typical Cue |
| :--- | :--- | :--- | :--- | :--- |
| **Fixed Size** | Exact length `k` | After each slide (`r >= k - 1`) | Drop `nums[r - k]` once `r >= k` | "every subarray of length `k`" |
| **Variable (Longest)** | Elastic `[l, r]` | **Outside** `while` (after restoring validity) | `while (!valid) shrink l++` | "longest contiguous subarray where…" |
| **Variable (Shortest)** | Elastic `[l, r]` | **Inside** `while` (while still valid) | `while (valid) { update; shrink l++; }` | "shortest subarray with sum `>= target`" |
| **Exact-K Count** | Two monotonic windows | `count += (r - l + 1)` inside `atMost` | `atMost(K) - atMost(K - 1)` | "number of subarrays with **exactly** `K`" |

## Concept Guides & Implementations

### 1. Fixed-Size Running Aggregate

> **Tier:** `Core`

Compute the first window `[0 .. k - 1]` once, then update in **$O(1)$** per slide by adding the incoming right element and subtracting the outgoing left element:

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
<figcaption>Each slide does O(1) arithmetic instead of re-summing k elements.</figcaption>
</figure>

| Step | Window Slice | Delta (`+add - drop`) | `sum` | `best` |
| :---: | :--- | :--- | :---: | :---: |
| Init | `[1, 12, -5, -6]` | initial sum | `2` | `2` |
| `r = 4` | `[12, -5, -6, 50]` | `+50 - 1` | `51` | **`51`** |
| `r = 5` | `[-5, -6, 50, 3]` | `+3 - 12` | `42` | `51` |

```cpp
// Time: O(n) | Space: O(1)
double findMaxAverage(const vector<int>& nums, int k) {
    long long sum = 0;
    for (int i = 0; i < k; ++i) sum += nums[i];    // seed first k elements
    long long best = sum;
    for (int r = k; r < static_cast<int>(nums.size()); ++r) {
        sum += nums[r] - nums[r - k];             // slide in O(1)
        best = max(best, sum);
    }
    return static_cast<double>(best) / k;         // divide once at the end
}
```

- **Code walkthrough:** Using `long long` prevents overflow on large window sums; converting to `double` only on return avoids floating-point drift across slides. (Note: fixed-size windows work even with negative numbers because they never make a shrink decision!)
- **Practice:** [643. Maximum Average Subarray I](../solutions/lc-0643.md)

### 2. Fixed-Window Frequency Matching (`matches` Counter)

> **Tier:** `Core`

To check whether a fixed length-`k` window matches a target multiset without comparing all 26 frequency buckets every step, track `matches` = number of alphabet slots where `have[c] == need[c]`. Only the two changed buckets (`add` and `rem`) can alter `matches`, keeping every slide **$O(1)$**.

| Slide Event | Change to `have[c]` | `matches` Transition |
| :--- | :--- | :--- |
| Before modifying `add` | `have[add] == need[add]`? | If equal, `--matches` (about to break match) |
| After `++have[add]` | `have[add] == need[add]`? | If equal, `++matches` (just formed match) |
| Before modifying `rem` | `have[rem] == need[rem]`? | If equal, `--matches` |
| After `--have[rem]` | `have[rem] == need[rem]`? | If equal, `++matches` |

```cpp
// Time: O(|s1| + |s2|) | Space: O(1) (fixed 26-letter alphabet)
bool checkPermutationInWindow(const string& s1, const string& s2) {
    int k = static_cast<int>(s1.size()), n = static_cast<int>(s2.size());
    if (k > n) return false;
    array<int, 26> need{}, have{};
    for (int i = 0; i < k; ++i) {
        ++need[s1[i] - 'a'];
        ++have[s2[i] - 'a'];
    }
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

- **Code walkthrough:** Checking `matches == 26` both inside the loop and after the loop ensures the very first window `[0..k-1]` and the very last window `[n-k..n-1]` are tested. Note that `add == rem` works cleanly because both updates adjust `matches` symmetrically.
- **Pitfall:** Skipping `if (k > n) return false;` reads out of bounds in the seeding loop.
- **Practice:** [567. Permutation in String](../solutions/lc-0567.md)

### 3. Variable Window: Longest vs. Shortest Invariant

> **Tier:** `Core`

The **only** structural difference between finding the *longest* valid window and the *shortest* valid window is whether you record `best` **after** or **inside** the shrinking `while` loop.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 198" class="diagram-svg" role="img" aria-label="Comparing Longest Valid and Shortest Valid variable sliding window templates">
  <rect x="20" y="18" width="336" height="162" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="188" y="46" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Longest Valid</text>
  <text x="188" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1. expand r (add nums[r])</text>
  <text x="188" y="100" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">2. while (!valid) shrink l++</text>
  <rect x="40" y="114" width="296" height="32" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.3"/>
  <text x="188" y="135" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">3. best = max(best, r - l + 1)</text>
  <text x="188" y="168" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Record AFTER restoring validity</text>
  <rect x="384" y="18" width="336" height="162" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="552" y="46" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Shortest Valid</text>
  <text x="552" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1. expand r (add nums[r])</text>
  <rect x="404" y="88" width="296" height="58" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.3"/>
  <text x="552" y="112" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">2. while (valid) {</text>
  <text x="552" y="135" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">  best=min(best,r-l+1); l++; }</text>
  <text x="552" y="168" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Record INSIDE loop while valid</text>
</svg>
<figcaption>Shrink while broken for longest valid; shrink while valid for shortest valid.</figcaption>
</figure>

<div class="viz-widget" data-viz="sliding-window"></div>

| `r` | `nums[r]` | Window `[l..r]` | `sum` | Shrink Steps (`sum >= 7`) | `best` |
| :---: | :---: | :--- | :---: | :--- | :---: |
| 0 | `2` | `[2]` | `2` | — | $\infty$ |
| 1 | `3` | `[2, 3]` | `5` | — | $\infty$ |
| 2 | `1` | `[2, 3, 1]` | `6` | — | $\infty$ |
| 3 | `2` | `[2, 3, 1, 2]` | `8` | record `4`, drop `2` $\rightarrow$ `6` | `4` |
| 4 | `4` | `[3, 1, 2, 4]` | `10` | record `4`, drop `3` $\rightarrow$ `7`; record `3`, drop `1` $\rightarrow$ `6` | `3` |
| 5 | `3` | `[2, 4, 3]` | `9` | record `3`, drop `2` $\rightarrow$ `7`; record `2`, drop `4` $\rightarrow$ `3` | **`2`** |

```cpp
// Shortest valid window (non-negative nums): Time: O(n) | Space: O(1)
int shortestSubarrayAtLeast(int target, const vector<int>& nums) {
    int l = 0, sum = 0, best = INT_MAX;
    for (int r = 0; r < static_cast<int>(nums.size()); ++r) {
        sum += nums[r];
        while (sum >= target) {                   // shrink while still valid
            best = min(best, r - l + 1);          // record INSIDE loop
            sum -= nums[l++];
        }
    }
    return best == INT_MAX ? 0 : best;
}
```

- **Code walkthrough:** Because `nums[i] > 0`, dropping `nums[l]` strictly lowers `sum`, guaranteeing the inner loop finds the tightest valid left edge ending at `r`. Returning `0` when `best == INT_MAX` avoids leaking the sentinel.
- **Practice:** [209. Minimum Size Subarray Sum](../solutions/lc-0209.md)

### 4. Unique-Window with Last-Seen Jump Guard

> **Tier:** `Core`

Instead of shrinking `l` one step at a time, store each character's last seen index in `last[128]` (initialized to `-1`). When a repeat occurs **inside** the active window (`last[c] >= l`), jump `l` straight to `last[c] + 1` — ignoring older indices left of `l` so the window never moves backward.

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
<figcaption>Guarding with if (last[c] &gt;= l) ensures stale indices never re-introduce duplicates.</figcaption>
</figure>

| `r` | `s[r]` | `last[c]` before | `l` after guard | Window | `best` |
| :---: | :---: | :---: | :---: | :--- | :---: |
| 0 | `'a'` | `-1` | `0` | `"a"` | `1` |
| 1 | `'b'` | `-1` | `0` | `"ab"` | **`2`** |
| 2 | `'b'` | `1` (`>= 0`) | `2` | `"b"` | `2` |
| 3 | `'a'` | `0` (`< 2`, stale!) | `2` | `"ba"` | `2` |

```cpp
// Time: O(n) | Space: O(1) (fixed 128 ASCII table)
int longestUniqueWindow(const string& s) {
    array<int, 128> last;
    last.fill(-1);
    int l = 0, best = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        unsigned char c = s[r];                   // safe non-negative index
        if (last[c] >= l) l = last[c] + 1;        // ignore stale hits < l
        last[c] = r;
        best = max(best, r - l + 1);
    }
    return best;
}
```

- **Code walkthrough:** Casting `s[r]` to `unsigned char` prevents negative indexing on extended ASCII bytes. Checking `last[c] >= l` (or writing `l = max(l, last[c] + 1)`) guarantees `l` is strictly non-decreasing.
- **Practice:** [3. Longest Substring Without Repeating Characters](../solutions/lc-0003.md)

### 5. Non-Decrementing Majority Frequency Window

> **Tier:** `Core`

When at most `k` replacements are allowed inside a window, `[l, r]` is valid iff **`(r - l + 1) - maxFreq <= k`**. You **never** need to decrement `maxFreq` when shrinking `l`: beating an existing record `best` requires a strictly larger `trueMaxFreq > best - k`, so keeping the historical maximum never produces a false longer answer.

| `r` | `s[r]` (`s="AABABBA", k=1`) | `l` | `maxFreq` | Window Len | Valid (`len - maxFreq <= 1`)? | `best` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 0 | `'A'` | `0` | `1` | `1` | Yes | `1` |
| 1 | `'A'` | `0` | `2` | `2` | Yes | `2` |
| 2 | `'B'` | `0` | `2` | `3` | Yes | `3` |
| 3 | `'A'` | `0` | `3` | `4` | Yes | **`4`** |
| 4 | `'B'` | `1` | `3` | `4` | Shrunk `l->1` | `4` |

```cpp
// Time: O(n) | Space: O(1)
int longestWithKReplacements(const string& s, int k) {
    array<int, 26> freq{};
    int l = 0, maxFreq = 0, best = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        maxFreq = max(maxFreq, ++freq[s[r] - 'A']);
        while ((r - l + 1) - maxFreq > k) {
            --freq[s[l++] - 'A'];                 // maxFreq stays historical peak
        }
        best = max(best, r - l + 1);
    }
    return best;
}
```

- **Code walkthrough:** Because `maxFreq` is never lowered, each iteration keeps the window at size `<= best` until a higher true frequency appears — guaranteeing $O(n)$ runtime without rescanning 26 buckets.
- **Practice:** [424. Longest Repeating Character Replacement](../solutions/lc-0424.md)

### 6. Exact-K Subarray Counting via `atMost(K) - atMost(K - 1)`

> **Tier:** `Intermediate`

Exact equality (`distinct == K`) is **not** monotonic under shrinking, so count it as the difference of two monotonic "at most" sets:

$$\text{exact}(K) = \text{atMost}(K) - \text{atMost}(K - 1)$$

**Proof sketch:** Every subarray with $\le K - 1$ distinct items is a strict subset of those with $\le K$ distinct items; subtracting leaves **precisely** those with $= K$. Inside `atMost(K)`, once `[l, r]` has $\le K$ distinct items, **every suffix ending at `r`** (`[l..r], [l+1..r], ..., [r..r]`) also has $\le K$, contributing **`r - l + 1`** valid subarrays in $O(1)$.

| `r` | `nums[r]` (`[1,2,1,2,3], k=2`) | `l` | Valid Suffixes Ending at `r` | Added `r-l+1` | Running `count` |
| :---: | :---: | :---: | :--- | :---: | :---: |
| 0 | `1` | `0` | `[1]` | `1` | `1` |
| 1 | `2` | `0` | `[1,2], [2]` | `2` | `3` |
| 2 | `1` | `0` | `[1,2,1], [2,1], [1]` | `3` | `6` |
| 3 | `2` | `0` | `[1,2,1,2], [2,1,2], [1,2], [2]` | `4` | `10` |
| 4 | `3` | `3` | `[2,3], [3]` (`freq` dropped `1`s) | `2` | **`12`** |

```cpp
// Helper: subarrays with at most k distinct values | Time: O(n) | Space: O(k)
long long atMostKDistinct(const vector<int>& nums, int k) {
    if (k < 0) return 0;
    unordered_map<int, int> freq;
    long long count = 0;
    int l = 0;
    for (int r = 0; r < static_cast<int>(nums.size()); ++r) {
        ++freq[nums[r]];
        while (static_cast<int>(freq.size()) > k) {
            if (--freq[nums[l]] == 0) freq.erase(nums[l]);
            ++l;
        }
        count += (r - l + 1);                     // all suffixes ending at r
    }
    return count;
}

long long exactKDistinct(const vector<int>& nums, int k) {
    return atMostKDistinct(nums, k) - atMostKDistinct(nums, k - 1);
}
```

- **Code walkthrough:** Erasing keys from `freq` when their count hits `0` keeps `freq.size()` equal to the exact distinct count in `[l, r]`. On `[1, 2, 1, 2, 3], k = 2`, `atMost(2) - atMost(1) = 12 - 5 = 7`.
- **Practice:** LC 992 (*Subarrays with K Different Integers*), LC 1248 (*Count Nice Subarrays*), [76. Minimum Window Substring](../solutions/lc-0076.md) (Ch 20)

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Letting `l` jump backward on stale entries | Pulls old duplicates back into `[l, r]` | Guard `if (last[c] >= l)` |
| Updating `best` in the wrong place | Longest records invalid windows; shortest misses tighter ones | Longest: **after** `while`; Shortest: **inside** `while` |
| Using variable sum window with negatives | Dropping negatives raises `sum` (breaks monotonicity) | Use Prefix Sum + Hash Map (Ch 4) |
| Returning `INT_MAX` when no window matches | Leaks sentinel on impossible inputs | Return `best == INT_MAX ? 0 : best` |
| `k > n` in fixed-window seeding loop | Reads past end of string/array | Guard `if (k > n) return false;` upfront |
| Signed `char` indexing `last[s[r]]` | Negative byte indices are UB | Cast `unsigned char c = s[r];` |

## Key Takeaways

1. **Verify monotonicity first:** variable sliding windows require shrinking to move validity predictably in one direction.
2. **Place `best` intentionally:** outside the shrink loop for longest valid; inside for shortest valid.
3. **Subtract two monotonic counts** (`atMost(K) - atMost(K - 1)`) whenever an exact target breaks monotonicity.

## Problems in This Pattern

- [643. Maximum Average Subarray I](../solutions/lc-0643.md)
- [3. Longest Substring Without Repeating Characters](../solutions/lc-0003.md) ⭐
- [424. Longest Repeating Character Replacement](../solutions/lc-0424.md) ⭐
- [1004. Max Consecutive Ones III](../solutions/lc-1004.md) *(coming soon)*
- [567. Permutation in String](../solutions/lc-0567.md)
- [209. Minimum Size Subarray Sum](../solutions/lc-0209.md)
