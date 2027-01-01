# Chapter 20: Pattern Synthesis Capstone

> **Pattern 20 · 20 Problems · 20 Hard**

Hard interview problems rarely invent brand-new data structures. Instead, they fuse **two core patterns from earlier chapters** around **one decisive invariant** that drops brute-force $O(n^2)$ or $O(n)$-space solutions to optimal linear time.

## Hard-Problem Synthesis Playbook

1. **Frame the naive solution first** ($O(n^2)$ scan or extra prefix arrays) to lock down the exact condition.
2. **Spot the wasted work:** repeated neighbor scans, redundant prefix/suffix arrays, or full map rescans.
3. **Choose the single invariant or sentinel** that resolves each element in amortized $O(1)$.
4. **Test extreme cases:** empty/single-node inputs, all-negative trees, ascending bars, duplicates, and mixed ASCII case.

## Pattern-Combination Matrix

| Synthesis Pattern | Combines | Key Invariant |
| :--- | :--- | :--- |
| **Two-Pointer Envelope** | Two Pointers + Prefix/Suffix Max | Smaller wall guarantees bottleneck |
| **Monotonic Deque Window** | Sliding Window + Monotonic Order | Front expires, back drops dominated |
| **Boundary-Expansion Stack** | Monotonic Stack + `0` Sentinel | Pop reveals `L = st.top(), R = i` |
| **Need/Have Contracting Window** | Variable Window + Frequency Map | Track `formed == required` in $O(1)$ |
| **Arch-vs-Branch Tree DP** | Post-Order DFS + Tree DP | Bend for `best`, straight stem upward |

## Concept Guides & Implementations

### 1. Two-Pointer Envelope (`O(1)` Space)

> **Level: Advanced** · *Combines: Two Pointers (Ch 5) + Prefix/Suffix Maxima (Ch 4)*

Trapped water above bar `i` equals `min(leftMax[i], rightMax[i]) - h[i]`. Instead of storing two $O(n)$ arrays, advance whichever endpoint is strictly smaller (`h[l] < h[r]`): the opposite side already guarantees a wall at least as tall as `leftMax`, so `leftMax` is the exact bottleneck.

<div class="viz-widget" data-viz="trapping-rain-water"></div>

| Step | `l, r` | `h[l], h[r]` | `leftMax, rightMax` | Added Water | Total |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `0, 11` | `0, 1` | `0, 0` | `0` (`l++`) | `0` |
| 2 | `1, 11` | `1, 1` | `1, 1` | `0` (`r--`) | `0` |
| 3 | `1, 10` | `1, 2` | `1, 1` | `0` (`l++`) | `0` |
| 4 | `2, 10` | `0, 2` | `1, 1` | **`+1`** (`l++`) | `1` |

```cpp
// Time: O(n) | Space: O(1)
int trapRainWater(const vector<int>& h) {
    int l = 0, r = (int)h.size() - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            leftMax = max(leftMax, h[l]);
            water += leftMax - h[l++];            // left wall bottlenecks
        } else {
            rightMax = max(rightMax, h[r]);
            water += rightMax - h[r--];           // right wall bottlenecks
        }
    }
    return water;
}
```

- **Code walkthrough:** Equal heights take the `else` branch safely because both sides share the same ceiling bound.
- **Practice:** [42. Trapping Rain Water](../solutions/lc-0042.md)

### 2. Monotonic Deque Sliding Window

> **Level: Advanced** · *Combines: Sliding Window (Ch 8) + Monotonic Order (Ch 12)*

Any earlier element `a <= b` inside the same window is **permanently dominated** because `b` is both larger and expires later. Store **indices** in a decreasing `deque`: pop expired heads (`<= i - k`) from the front, pop dominated tails (`<= nums[i]`) from the back.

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
<figcaption>Storing indices lets pop_front expire out-of-window elements in O(1).</figcaption>
</figure>

<div class="viz-widget" data-viz="monotonic-deque"></div>

| `i` | `nums[i]` (`k=3: [1,3,-1,-3,5]`) | Expired / Popped | `dq` (indices) | Emit Max |
| :---: | :---: | :--- | :--- | :---: |
| 0 | `1` | — | `[0]` | — |
| 1 | `3` | pop back `0` (`1<=3`) | `[1]` | — |
| 2 | `-1` | — | `[1, 2]` | **`3`** |
| 3 | `-3` | — | `[1, 2, 3]` | **`3`** |
| 4 | `5` | expire `1`; pop `3, 2` | `[4]` | **`5`** |

```cpp
// Time: O(n) | Space: O(k)
vector<int> maxSlidingWindow(const vector<int>& nums, int k) {
    deque<int> dq;                                // decreasing values by index
    vector<int> res;
    for (int i = 0; i < (int)nums.size(); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) res.push_back(nums[dq.front()]);
    }
    return res;
}
```

- **Code walkthrough:** Every index enters once and leaves at most once (front or back), bounding total deque work to $2n = O(n)$.
- **Practice:** [239. Sliding Window Maximum](../solutions/lc-0239.md)

### 3. Histogram Boundary-Expansion Stack

> **Level: Advanced** · *Combines: Monotonic Stack (Ch 12) + Sentinel Flushing*

Maintain a **monotonic increasing stack** of bar indices. When shorter bar `i` pops bar `mid`, its right wall is `R = i` and its left wall is the **new** `st.top()` (or `-1` if empty), giving exact width **`st.empty() ? i : i - st.top() - 1`**. A virtual `0` bar at `i == n` flushes every surviving bar cleanly.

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
<figcaption>Popping on the first shorter bar right exposes both L and R in one O(1) step.</figcaption>
</figure>

| `i` | `cur` | Popped `(h, L, w, area)` | Stack |
| :---: | :---: | :--- | :--- |
| 0 | `2` | — | `[0]` |
| 1 | `1` | `(2, -1, 1, 2)` | `[1]` |
| 2–3 | `5, 6` | — | `[1, 2, 3]` |
| 4 | `2` | `(6, 2, 1, 6)`, `(5, 1, 2, 10)` | `[1, 4]` |
| 5 | `3` | — | `[1, 4, 5]` |
| 6 | `0` | `(3,4,1,3)`, `(2,1,4,8)`, `(1,-1,6,6)` | `[6]` |

```cpp
// Time: O(n) | Space: O(n)
int largestRectangleArea(const vector<int>& h) {
    int n = h.size(), best = 0;
    stack<int> st;                                // strictly increasing bars
    for (int i = 0; i <= n; ++i) {
        int cur = (i == n) ? 0 : h[i];            // sentinel flushes stack
        while (!st.empty() && h[st.top()] > cur) {
            int height = h[st.top()]; st.pop();
            int width = st.empty() ? i : i - st.top() - 1;
            best = max(best, height * width);
        }
        st.push(i);
    }
    return best;
}
```

- **Code walkthrough:** Looping `i <= n` with virtual height `0` removes duplicate cleanup code after the loop.
- **Practice:** [84. Largest Rectangle in Histogram](../solutions/lc-0084.md)

### 4. Need/Have Contracting Window

> **Level: Advanced** · *Combines: Variable Sliding Window (Ch 8) + Frequency Accounting (Ch 3)*

Track `required` = unique characters needed from `t`, and `formed` = how many currently satisfy `have[c] >= need[c]`. Increment `formed` only on the **exact crossing** `have[c] == need[c]`, and shrink `l` while `formed == required`.

| Event | Condition | Effect on `formed` |
| :--- | :--- | :--- |
| Expand `r` | `++have[c] == need[c]` | `++formed` (exact crossing) |
| Shrink `l` | `need[out] > 0 && --have[out] < need[out]` | `--formed` (dropped below req) |

```cpp
// Time: O(|s| + |t|) | Space: O(1) (fixed 128 ASCII table)
string minCoveringWindow(const string& s, const string& t) {
    int need[128] = {}, have[128] = {}, required = 0;
    for (unsigned char c : t) if (need[c]++ == 0) ++required;
    int formed = 0, l = 0, bestLen = INT_MAX, bestStart = 0;
    for (int r = 0; r < (int)s.size(); ++r) {
        unsigned char c = s[r];
        if (++have[c] == need[c]) ++formed;
        while (formed == required) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestStart = l; }
            unsigned char out = s[l++];
            if (need[out] > 0 && --have[out] < need[out]) --formed;
        }
    }
    return bestLen == INT_MAX ? "" : s.substr(bestStart, bestLen);
}
```

- **Code walkthrough:** Sizing tables to `128` with `unsigned char` handles both uppercase and lowercase ASCII safely without negative indexing.
- **Practice:** [76. Minimum Window Substring](../solutions/lc-0076.md)

### 5. Arch-vs-Branch Tree DP

> **Level: Advanced** · *Combines: Post-Order Tree DFS (Ch 14) + Tree DP (Ch 19)*

A simple path can **bend once** through `node` to update the global answer (`node->val + L + R`), but must return a **single unbranched stem** upward (`node->val + max(L, R)`) to avoid creating an illegal Y-fork at its parent.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 226" class="diagram-svg" role="img" aria-label="Separating arch path updating global best from single gain returned upward">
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
<figcaption>Clamping negative child gains to 0 discards harmful subtrees while best starts at INT_MIN.</figcaption>
</figure>

| Node | `L, R` (clamped) | Arch `val + L + R` | `best` | Returned Stem |
| :---: | :---: | :---: | :---: | :---: |
| `15` | `0, 0` | `15` | `15` | `15` |
| `7` | `0, 0` | `7` | `15` | `7` |
| `20` | `15, 7` | **`42`** | **`42`** | `35` |
| `-10` | `9, 35` | `34` | `42` | `25` |

```cpp
// Time: O(n) | Space: O(h)
int maxGain(TreeNode* node, int& best) {
    if (!node) return 0;
    int L = max(0, maxGain(node->left, best));    // discard negative subtrees
    int R = max(0, maxGain(node->right, best));
    best = max(best, node->val + L + R);          // arch -> global answer
    return node->val + max(L, R);                 // stem -> parent
}

int maxPathSum(TreeNode* root) {
    int best = INT_MIN;                           // NOT 0 (all-negative tree!)
    maxGain(root, best);
    return best;
}
```

- **Code walkthrough:** Initializing `best = INT_MIN` ensures single-node tree `[-3]` returns `-3` instead of `0`.
- **Practice:** [124. Binary Tree Maximum Path Sum](../solutions/lc-0124.md)

### Natural Hard Follow-Ups

| Pattern | Next-Level Cousin | Key Upgrade |
| :--- | :--- | :--- |
| Two-Pointer Envelope | LC 407 (*2D Rain Water*) | Border-seeded min-heap flood |
| Boundary Stack | LC 85 (*Maximal Rectangle*) | Rolling column histogram |
| Monotonic Deque | LC 862 (*Sum ≥ K, Negatives*) | Prefix sums + increasing deque |
| Arch-vs-Branch | [543. Diameter](../solutions/lc-0543.md) | Same split with edge heights |

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Missing sentinel flush in Histogram | Ascending tail bars never pop | Loop `i <= n` with virtual `0` |
| Returning `node->val + L + R` in Tree DP | Creates illegal Y-fork path | Return `node->val + max(L, R)` |
| Initializing `best = 0` in all-negative tree | Wrongly returns `0` for `[-3]` | Start with `best = INT_MIN` |
| Storing values instead of indices in deque | Cannot check expiration `<= i - k` | Store indices in `deque` |
| Inflating `formed` on duplicate hits | Exceeds `required` prematurely | Increment only on `have == need` |

## Key Takeaways

1. **Synthesize, don't memorize:** every hard problem fuses familiar building blocks around one clean invariant.
2. **Sentinels simplify cleanup:** virtual `0` bar and `L = -1` eliminate trailing loops.
3. **Store indices when span or expiry matters.**

## Problems in This Pattern

- [41. First Missing Positive](../solutions/lc-0041.md) *(coming soon)*
- [42. Trapping Rain Water](../solutions/lc-0042.md)
- [76. Minimum Window Substring](../solutions/lc-0076.md) ⭐
- [410. Split Array Largest Sum](../solutions/lc-0410.md) *(coming soon)*
- [4. Median of Two Sorted Arrays](../solutions/lc-0004.md) *(coming soon)*
- [25. Reverse Nodes in k-Group](../solutions/lc-0025.md) *(coming soon)*
- [84. Largest Rectangle in Histogram](../solutions/lc-0084.md)
- [239. Sliding Window Maximum](../solutions/lc-0239.md)
- [51. N-Queens](../solutions/lc-0051.md) *(coming soon)*
- [124. Binary Tree Maximum Path Sum](../solutions/lc-0124.md) ⭐
- [297. Serialize and Deserialize Binary Tree](../solutions/lc-0297.md) ⭐ *(coming soon)*
- [987. Vertical Order Traversal of a Binary Tree](../solutions/lc-0987.md) *(coming soon)*
- [23. Merge k Sorted Lists](../solutions/lc-0023.md) ⭐
- [295. Find Median from Data Stream](../solutions/lc-0295.md) ⭐
- [135. Candy](../solutions/lc-0135.md) *(coming soon)*
- [212. Word Search II](../solutions/lc-0212.md) ⭐ *(coming soon)*
- [127. Word Ladder](../solutions/lc-0127.md)
- [329. Longest Increasing Path in a Matrix](../solutions/lc-0329.md) *(coming soon)*
- [1235. Maximum Profit in Job Scheduling](../solutions/lc-1235.md) *(coming soon)*
- [312. Burst Balloons](../solutions/lc-0312.md) *(coming soon)*
