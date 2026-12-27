# Chapter 20: Hard Capstone

> **Pattern 20 · 5 Problems · 5 Hard**

Hard interview problems rarely introduce unfamiliar data structures. Instead, they fuse **two core patterns from earlier chapters** (two pointers, sliding window, monotonic stack, monotonic deque, or post-order tree DP) around **one decisive invariant**.

When tackling a Hard problem, start with the clean $O(n^2)$ or $O(n)$-space version, ask *"Which side is already decided, or which candidates are permanently dominated?"*, and tighten the invariant one step at a time.

## Core Intuition

Every capstone problem traces directly back to earlier building blocks:

| Problem | Earlier Foundation | The One Insight That Enables $O(n)$ |
|---|---|---|
| **LC 42. Trapping Rain Water** | Two Pointers + Prefix/Suffix (Ch 4, 5) | Whichever endpoint has the smaller wall already bottlenecks water, resolving it in $O(1)$ space |
| **LC 239. Sliding Window Maximum** | Sliding Window + Monotonic Order (Ch 8, 12) | A monotonic decreasing deque of **indices** drops expired heads and dominated tails in amortized $O(1)$ |
| **LC 84. Largest Rectangle in Histogram** | Monotonic Stack (Ch 12) | Popping bar `i` on the first shorter bar right exposes both boundaries at once (`width = R - L - 1`) |
| **LC 76. Minimum Window Substring** | Variable Sliding Window (Ch 8) | Track `formed == required` (distinct chars satisfied) to validate the window in $O(1)$ |
| **LC 124. Binary Tree Max Path Sum** | Bottom-Up Tree DFS (Ch 14) | Separate global arch update (`L + node + R`) from single-branch return value (`node + max(L, R)`) |

---

## When to Use This Pattern

| Signal in Problem | Combined Techniques | Bottleneck Eliminated | When NOT to Use |
|---|---|---|---|
| Water / elevation bounded by min of left & right maxima | Two Pointers (`l`, `r`) + running `leftMax` / `rightMax` | Eliminates $O(n)$ prefix/suffix arrays | 2D terrain heightmaps (use Dijkstra / min-heap from borders) |
| Sliding window extremum over fixed size `k` | Sliding Window + Monotonic Deque of indices | Removes $O(n \log k)$ heap overhead | Dynamic random deletions inside window (use `multiset`) |
| Max area / span bounded by first smaller bar left & right | Monotonic Increasing Stack + `0` sentinel | Avoids $O(n^2)$ expansion per bar | Unordered area queries without contiguous width constraints |
| Shortest substring covering target multiset `t` | Variable Sliding Window + `formed`/`required` counters | Avoids $O(\Sigma \cdot n)$ frequency map rescans | Subsequence matching instead of contiguous substring |
| Any-to-any max sum simple path in binary tree | Post-order DFS separating arch vs return gain | Prevents illegal forked paths when propagating up | Unweighted path count (simple edge-count DFS suffices) |

---

## Deep Concepts

### 1. Trapping Rain Water: From Prefix Arrays to O(1) Two Pointers (LC 42)

Water trapped above bar `i` depends on the shorter of the tallest walls on its left and right:
$$\text{water}[i] = \min(\text{leftMax}[i],\; \text{rightMax}[i]) - h[i]$$

**Step 1 ($O(n)$ time, $O(n)$ space):** Precompute prefix `leftMax[]` and suffix `rightMax[]`, then sum the formula per bar.

**Step 2 ($O(n)$ time, $O(1)$ space):** Place `l = 0`, `r = n - 1` with running maxima `leftMax` and `rightMax`. Because we always advance whichever endpoint is strictly smaller (`h[l] < h[r]`), the *other* side holds a wall at least as tall as every bar stepped past so far (`leftMax <= trueRightMax[l]`). Therefore `min(leftMax, trueRightMax[l])` equals `leftMax`:
- If `h[l] < h[r]`: update `leftMax = max(leftMax, h[l])`, add `leftMax - h[l]`, advance `l++`.
- Otherwise: update `rightMax = max(rightMax, h[r])`, add `rightMax - h[r]`, retreat `r--`.

Step through the two-pointer water accumulation trace:

<div class="viz-widget" data-viz="trapping-rain-water"></div>

### 2. Sliding Window Maximum: Monotonic Decreasing Deque (LC 239)

Given window size `k`, if element `a` precedes `b` inside the same window and `a <= b`, `a` can **never** be the maximum of this or any later window (`b` is both larger and expires later). Evict dominated elements immediately.

Maintain `deque<int> dq` storing **indices** in strictly decreasing value order (`nums[dq[0]] > nums[dq[1]] > ...`):
1. **Expire front:** if `!dq.empty() && dq.front() <= i - k`, `dq.pop_front()`.
2. **Maintain decreasing invariant:** while `!dq.empty() && nums[dq.back()] <= nums[i]`, `dq.pop_back()`.
3. **Push index:** `dq.push_back(i)`.
4. **Emit max:** once `i >= k - 1`, record `nums[dq.front()]`.

Each index enters and leaves `dq` at most once, giving **$O(n)$** total time and $O(k)$ space.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 202" class="diagram-svg" role="img" aria-label="Monotonic decreasing deque rules: expire front out of window, pop dominated back">
  <defs>
    <marker id="ch20-dq-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch20-dq-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="350" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Deque stores indices in decreasing value order</text>
  <rect x="166" y="46" width="368" height="72" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <rect x="180" y="56" width="106" height="52" rx="5" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="233" y="78" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">idx = 4</text>
  <text x="233" y="100" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">v=5 max</text>
  <rect x="296" y="56" width="106" height="52" rx="5" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="349" y="78" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">idx = 5</text>
  <text x="349" y="100" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">val = 3</text>
  <rect x="412" y="56" width="108" height="52" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="466" y="78" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">idx = 6</text>
  <text x="466" y="100" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">pop ≤ cur</text>
  <line x1="162" y1="82" x2="112" y2="82" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch20-dq-arr)"/>
  <text x="60" y="68" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">pop_front</text>
  <text x="60" y="89" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">idx ≤ i-k</text>
  <text x="60" y="109" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">(expired)</text>
  <line x1="538" y1="68" x2="594" y2="68" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch20-dq-arr)"/>
  <text x="646" y="73" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">pop_back</text>
  <line x1="598" y1="98" x2="542" y2="98" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch20-dq-acc)"/>
  <text x="646" y="103" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">push i</text>
  <text x="350" y="156" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">nums[front] ≥ ... ≥ nums[back] → max = nums[dq.front()]</text>
  <text x="350" y="182" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Each index enters and leaves at most once → O(n) time</text>
</svg>
<figcaption>Monotonic decreasing deque for Sliding Window Maximum (LC 239): front tracks the window max, back evicts elements permanently dominated by nums[i].</figcaption>
</figure>

Step through front expiration and back eviction in the monotonic deque:

<div class="viz-widget" data-viz="monotonic-deque"></div>

### 3. Largest Rectangle in Histogram: Monotonic Increasing Stack (LC 84)

Every maximal rectangle has height equal to some bar `heights[mid]`, spanning left and right until hitting the first **strictly shorter** bar on either side (`L` and `R`), giving width **`R - L - 1`**.

Maintain a **monotonic increasing stack** of bar indices. Whenever incoming height `cur = heights[i]` is smaller than `heights[st.top()]`:
- Pop `mid = st.top()`. Its right boundary is `i`.
- Because the stack is increasing, the **new** `st.top()` beneath it is its left boundary `L` (or `-1` if the stack is empty, giving `width = i`).
- Score `heights[mid] * width`.

Appending a virtual **`0`-height sentinel at `i == n`** flushes all remaining ascending bars without duplicate post-loop code.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 232" class="diagram-svg" role="img" aria-label="Histogram bars 2, 1, 5, 6, 2, 3 showing largest rectangle of height 5 and width 2 equals area 10">
  <line x1="66" y1="168" x2="614" y2="168" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <rect x="96" y="124" width="60" height="44" rx="3" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="126" y="152" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <rect x="176" y="146" width="60" height="22" rx="3" fill="var(--bg-secondary)" stroke="var(--text-secondary)" stroke-width="1.6"/>
  <text x="206" y="162" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <rect x="256" y="58" width="60" height="110" rx="3" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="286" y="48" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">5</text>
  <rect x="336" y="36" width="60" height="132" rx="3" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="366" y="26" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">6</text>
  <rect x="256" y="58" width="140" height="110" rx="3" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="2.2"/>
  <text x="326" y="106" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">area = 10</text>
  <text x="326" y="128" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">h=5 × w=2</text>
  <rect x="416" y="124" width="60" height="44" rx="3" fill="var(--bg-secondary)" stroke="var(--text-secondary)" stroke-width="1.6"/>
  <text x="446" y="152" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <rect x="496" y="102" width="60" height="66" rx="3" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="526" y="140" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">3</text>
  <line x1="246" y1="54" x2="246" y2="168" stroke="var(--accent-color)" stroke-width="1.4" stroke-opacity="0.55"/>
  <line x1="406" y1="54" x2="406" y2="168" stroke="var(--accent-color)" stroke-width="1.4" stroke-opacity="0.55"/>
  <text x="126" y="190" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <text x="206" y="190" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">L=1</text>
  <text x="286" y="190" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <text x="366" y="190" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">3</text>
  <text x="446" y="190" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">R=4</text>
  <text x="526" y="190" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">5</text>
  <text x="340" y="218" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">pop bar 2 at i=4: width = R - L - 1 = 4 - 1 - 1 = 2</text>
</svg>
<figcaption>Largest Rectangle in Histogram (LC 84): popping bar 2 on encountering shorter bar 4 immediately exposes both boundaries L = st.top() and R = i.</figcaption>
</figure>

### 4. Minimum Window Substring: `need` / `have` Window (LC 76)

To validate whether `s[l..r]` covers every character in `t` in **$O(1)$ per step**:
- `required`: count of distinct characters in `t`.
- `formed`: count of distinct characters currently satisfying `have[c] >= need[c]`.

1. **Expand `r`:** increment `have[c]`. Increment `formed` only on the exact crossing `have[c] == need[c]`.
2. **Shrink `l` while `formed == required`:** record minimum window length, decrement `have[out]`, and decrement `formed` only if `need[out] > 0 && have[out] < need[out]`.

Total runtime is **$O(|s| + |t|)$** because `l` and `r` only move forward.

### 5. Binary Tree Maximum Path Sum: Arch vs Single Return (LC 124)

A simple path can bend once through `node` to connect left and right subtrees, or pass straight upward to `node`'s parent, never forking:
- Clamp negative child gains to `0`: `L = max(0, maxGain(node->left, best))`, `R = max(0, maxGain(node->right, best))`.
- Update global `best = max(best, node->val + L + R)` (arch path).
- Return `node->val + max(L, R)` upward (single unbranched stem).
- Initialize `best = INT_MIN` so all-negative trees (such as `[-3]`) still return `-3`.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 226" class="diagram-svg" role="img" aria-label="Binary Tree Maximum Path Sum separating arch path updating global best from single gain returned upward">
  <defs>
    <marker id="ch20-tp-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <rect x="20" y="18" width="318" height="190" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="179" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Global Update: Arch Path</text>
  <line x1="114" y1="138" x2="179" y2="86" stroke="var(--accent-color)" stroke-width="2.5"/>
  <line x1="179" y1="86" x2="244" y2="138" stroke="var(--accent-color)" stroke-width="2.5"/>
  <circle cx="179" cy="86" r="21" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="179" y="92" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">20</text>
  <circle cx="114" cy="138" r="19" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="114" y="144" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">15</text>
  <circle cx="244" cy="138" r="19" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="244" y="144" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">7</text>
  <text x="179" y="188" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">best = max(best, 20+15+7=42)</text>
  <rect x="362" y="18" width="318" height="190" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="521" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Return Up: Single Branch</text>
  <line x1="521" y1="80" x2="521" y2="54" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch20-tp-acc)"/>
  <line x1="456" y1="146" x2="521" y2="100" stroke="var(--accent-color)" stroke-width="2.5"/>
  <line x1="521" y1="100" x2="586" y2="146" stroke="var(--border-color-hover)" stroke-width="1.4" stroke-opacity="0.6"/>
  <circle cx="521" cy="100" r="21" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="521" y="106" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">20</text>
  <circle cx="456" cy="146" r="19" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="456" y="152" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">15</text>
  <circle cx="586" cy="146" r="19" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.3"/>
  <text x="586" y="152" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">7</text>
  <text x="521" y="188" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">return 20 + max(15, 7) = 35</text>
</svg>
<figcaption>LC 124 post-order invariant: a path can bend once through a node to update best, but must return one straight branch upward without forking.</figcaption>
</figure>

---

## Templates (C++)

### Trapping Rain Water: O(1) Space Two Pointers (LC 42)

```cpp
// Time: O(n) | Space: O(1)
int trap(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            leftMax = max(leftMax, h[l]);
            water += leftMax - h[l++];    // left wall is guaranteed bottleneck
        } else {
            rightMax = max(rightMax, h[r]);
            water += rightMax - h[r--];   // right wall is guaranteed bottleneck
        }
    }
    return water;
}
```

### Sliding Window Maximum: Monotonic Deque (LC 239)

```cpp
// Time: O(n) | Space: O(k)
vector<int> maxSlidingWindow(const vector<int>& nums, int k) {
    deque<int> dq; // indices with strictly decreasing nums[idx]
    vector<int> res;
    for (int i = 0; i < (int)nums.size(); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front(); // expired
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) res.push_back(nums[dq.front()]);
    }
    return res;
}
```

### Largest Rectangle in Histogram: Monotonic Stack (LC 84)

```cpp
// Time: O(n) | Space: O(n)
int largestRectangleArea(const vector<int>& h) {
    int n = h.size(), best = 0;
    stack<int> st; // indices of strictly increasing bar heights
    for (int i = 0; i <= n; ++i) {
        int cur = (i == n) ? 0 : h[i]; // sentinel 0 flushes all remaining bars
        while (!st.empty() && h[st.top()] > cur) {
            int height = h[st.top()]; st.pop();
            int width = st.empty() ? i : i - st.top() - 1; // R - L - 1
            best = max(best, height * width);
        }
        st.push(i);
    }
    return best;
}
```

### Minimum Window Substring: `need` / `have` Window (LC 76)

```cpp
// Time: O(|s| + |t|) | Space: O(1) (fixed 128 ASCII table)
string minWindow(const string& s, const string& t) {
    int need[128] = {}, have[128] = {};
    int required = 0;
    for (unsigned char c : t)
        if (need[c]++ == 0) ++required; // count unique required chars

    int formed = 0, l = 0, bestLen = INT_MAX, bestStart = 0;
    for (int r = 0; r < (int)s.size(); ++r) {
        unsigned char c = s[r];
        if (++have[c] == need[c]) ++formed; // exact crossing
        while (formed == required) {
            if (r - l + 1 < bestLen) {
                bestLen = r - l + 1;
                bestStart = l;
            }
            unsigned char out = s[l++];
            if (need[out] > 0 && --have[out] < need[out]) --formed;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
}
```

### Binary Tree Maximum Path Sum: Tree DP (LC 124)

```cpp
// Time: O(n) | Space: O(h)
int maxGain(TreeNode* node, int& best) {
    if (!node) return 0;
    int L = max(0, maxGain(node->left, best));  // discard negative subtree gains
    int R = max(0, maxGain(node->right, best));
    best = max(best, node->val + L + R);        // bend here → global answer
    return node->val + max(L, R);               // single branch upward → no fork
}

int maxPathSum(TreeNode* root) {
    int best = INT_MIN; // NOT 0: handles all-negative trees
    maxGain(root, best);
    return best;
}
```

---

## Worked Walkthrough

Trace **LC 84 (Largest Rectangle in Histogram)** on `h = [2, 1, 5, 6, 2, 3]` (`n = 6`, sentinel `cur = 0` at `i = 6`):

| `i` | `cur` | Popped Bars `(height, L, width, area)` | Stack After Push |
|---|---|---|---|
| 0 | 2 | nil | `[0]` |
| 1 | 1 | `(h=2, L=-1, w=1, area=2)` | `[1]` |
| 2 | 5 | nil | `[1, 2]` |
| 3 | 6 | nil | `[1, 2, 3]` |
| 4 | 2 | `(h=6, L=2, w=1, 6)`, `(h=5, L=1, w=2, 10)` | `[1, 4]` |
| 5 | 3 | nil | `[1, 4, 5]` |
| 6 | 0 | `(h=3, L=4, w=1, 3)`, `(h=2, L=1, w=4, 8)`, `(h=1, L=-1, w=6, 6)` | `[6]` |

Maximum area = **`10`** (height `5`, width `2`, spanning indices `2..3`).

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
|---|---|---|
| Not flushing the stack at end of LC 84 | Ascending bars through the end never pop | Loop `i <= n` with sentinel `cur = (i == n) ? 0 : h[i]` |
| Returning `node->val + L + R` in LC 124 | Creates an illegal Y-fork path at the parent | Update `best` with `L + R`; return `node->val + max(L, R)` |
| Initializing `best = 0` in LC 124 | Returns `0` instead of `-3` for tree `[-3]` | Always initialize `best = INT_MIN` |
| Storing values instead of indices in LC 239 deque | Cannot check window expiration `idx <= i - k` | Push indices and compare `nums[dq.back()] <= nums[i]` |
| Incrementing `formed` on every match in LC 76 | Duplicate characters inflate `formed` past `required` | Increment only on exact equality `have[c] == need[c]` |
| Sizing LC 76 table to 26 lowercase letters | Test cases mix uppercase and lowercase ASCII letters | Use `int need[128]` with `unsigned char` indexing |
| Off-by-one width when stack becomes empty in LC 84 | `L = -1` implies `i - (-1) - 1 == i` | Use `st.empty() ? i : i - st.top() - 1` |

---

## Key Takeaways

1. **Hard problems fuse familiar mechanics with one invariant:** prove which wall bottlenecks (LC 42), which element is dominated (LC 239), or why paths cannot fork upward (LC 124).
2. **Sentinels remove cleanup code:** virtual `0` height at `i == n` in LC 84 and `L = -1` on empty stack unify every bar pop.
3. **Store indices when lifespan or width matters:** both LC 239's deque and LC 84's stack require indices rather than values.
4. **Test extreme inputs directly:** all-negative trees (LC 124), mixed case with duplicates (LC 76), and monotonically increasing bars (LC 84).

---

## Problems in This Pattern

- [42. Trapping Rain Water](../solutions/lc-0042.md)
- [239. Sliding Window Maximum](../solutions/lc-0239.md)
- [84. Largest Rectangle in Histogram](../solutions/lc-0084.md)
- [76. Minimum Window Substring](../solutions/lc-0076.md)
- [124. Binary Tree Maximum Path Sum](../solutions/lc-0124.md)
