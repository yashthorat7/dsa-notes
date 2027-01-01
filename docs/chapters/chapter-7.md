# Chapter 7: Matrix & Array Representation Transforms

> **Pattern 7 · 7 Problems · 1 Easy · 6 Medium**

This chapter teaches **coordinate transforms** and **representation reframing**: replacing messy direction switches, 4-way corner swaps, extra marker arrays, and $O(n^2)$ scans with clean index math, reflections, implicit graphs, and hash-set invariants.

## Core Intuition

Every problem here unlocks the moment you **change how you view the data** before writing code:

- **Shrinking walls** turn spiral traversal into four simple linear sweeps.
- **Two reflections** (transpose + row reverse) replace fragile 4-corner index rotation.
- **Pointer interpretation** (`i -> nums[i]`) reveals a linked-list cycle inside a read-only array.
- **Right-to-left pivot math** produces the next lexicographic arrangement in place.
- **Streak-head filtering** (`!st.count(x - 1)`) collapses consecutive-run search to $O(n)$.

## When to Use This Pattern

| Problem Cue | Concept / Transform | When NOT to Use |
| :--- | :--- | :--- |
| Walk a 2D grid layer by layer | Four shrinking boundary walls (`top, bot, left, right`) | Simple row-major or diagonal scans |
| Rotate an $n \times n$ matrix 90° in place | Transpose (`j > i`) + reverse rows (CW) or reverse rows first (CCW) | Non-square $m \times n$ matrices cannot rotate in place |
| Zero entire rows/cols in $O(1)$ extra space | Reuse row `0` and col `0` as boolean flags + 2 guards | When input must remain read-only |
| Search matrix sorted by both rows and cols | Saddle-point staircase walk from top-right `(0, n - 1)` | Globally sorted matrix ($\rightarrow$ virtual 1D Binary Search, Ch 9) |
| Size $n+1$ array with values in `[1, n]`, read-only | Implicit cycle detection on `i -> nums[i]` | Values include `0`, negatives, or exceed `n` |
| Next larger arrangement in place | Rightmost ascent pivot + successor swap + tail reverse | Need *all* permutations ($\rightarrow$ Backtracking, Ch 13) |
| Longest consecutive integer streak in $O(n)$ | Hash set + start-of-streak guard (`!st.count(x - 1)`) | Strict $O(1)$ space ($\rightarrow$ sort in $O(n \log n)$) |

## Concept Guides & Implementations

### 1. Matrix Coordinate Transforms & Diagonal Keys

> **Tier:** `Core`

An $m \times n$ matrix stores `m = mat.size()` rows (`0..m-1`) and `n = mat[0].size()` columns (`0..n-1`). Memorizing six coordinate mappings eliminates nearly every off-by-one matrix bug:

| Transform / Group | Formula `(r, c) ->` | Key Property |
| :--- | :--- | :--- |
| **Main diagonal ($\searrow$)** | `r - c = constant` | Identical difference along every top-left $\rightarrow$ bottom-right line |
| **Anti-diagonal ($\swarrow$)** | `r + c = constant` | Identical sum along every top-right $\rightarrow$ bottom-left line |
| **Transpose** | `(c, r)` | Mirrors across main diagonal (`j = i + 1` in place for square grids) |
| **90° Clockwise** | `(c, n - 1 - r)` | Transpose, then reverse every row |
| **90° Counter-Clockwise** | `(n - 1 - c, r)` | Reverse every row, then transpose |
| **180° Rotation** | `(m - 1 - r, n - 1 - c)` | Reverse row order, then reverse every row |

### 2. Boundary-Shrinking Layer Traversal

> **Tier:** `Core`

Fence the unvisited rectangle with four inclusive walls: `top = 0`, `bot = m - 1`, `left = 0`, `right = n - 1`. Picture peeling an onion ring by ring — right along `top`, down along `right`, left along `bot`, up along `left` — sliding each wall inward the instant you finish it.

**Boundary-shrinking invariant:** Before every sweep, the remaining unvisited cells are **exactly** the rectangle `[top..bot] × [left..right]`. Because Passes 1 and 2 modify `top` and `right`, Passes 3 and 4 **must** re-check `top <= bot` and `left <= right` so a leftover single row or column is never read backward a second time.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 236" class="diagram-svg" role="img" aria-label="Spiral traversal with 4 shrinking boundaries and single-row guard example">
  <defs>
    <marker id="ch07-sp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="230" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Shrinking Walls: 4 Passes per Layer</text>
  <rect x="106" y="62" width="240" height="120" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="166" y1="62" x2="166" y2="182" stroke="var(--border-color)" stroke-width="1"/>
  <line x1="226" y1="62" x2="226" y2="182" stroke="var(--border-color)" stroke-width="1"/>
  <line x1="286" y1="62" x2="286" y2="182" stroke="var(--border-color)" stroke-width="1"/>
  <line x1="106" y1="102" x2="346" y2="102" stroke="var(--border-color)" stroke-width="1"/>
  <line x1="106" y1="142" x2="346" y2="142" stroke="var(--border-color)" stroke-width="1"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="136" y="88" fill="var(--text-primary)">1</text>
    <text x="196" y="88" fill="var(--text-primary)">2</text>
    <text x="256" y="88" fill="var(--text-primary)">3</text>
    <text x="316" y="88" fill="var(--text-primary)">4</text>
    <text x="136" y="128" fill="var(--text-primary)">5</text>
    <text x="196" y="128" font-weight="700" fill="var(--accent-color)">6</text>
    <text x="256" y="128" font-weight="700" fill="var(--accent-color)">7</text>
    <text x="316" y="128" fill="var(--text-primary)">8</text>
    <text x="136" y="168" fill="var(--text-primary)">9</text>
    <text x="196" y="168" fill="var(--text-primary)">10</text>
    <text x="256" y="168" fill="var(--text-primary)">11</text>
    <text x="316" y="168" fill="var(--text-primary)">12</text>
  </g>
  <line x1="120" y1="52" x2="332" y2="52" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-sp-arr)"/>
  <text x="226" y="44" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">1. top++</text>
  <line x1="358" y1="74" x2="358" y2="170" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-sp-arr)"/>
  <text x="368" y="126" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">2. right--</text>
  <line x1="332" y1="194" x2="120" y2="194" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-sp-arr)"/>
  <text x="226" y="218" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">3. if top≤bot: bot--</text>
  <line x1="94" y1="170" x2="94" y2="108" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-sp-arr)"/>
  <text x="86" y="140" text-anchor="end" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">4. left++</text>
  <rect x="466" y="42" width="276" height="162" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="604" y="68" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Why Guard Passes 3 &amp; 4?</text>
  <text x="604" y="92" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Leftover center row:</text>
  <rect x="544" y="106" width="60" height="34" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.4"/>
  <rect x="604" y="106" width="60" height="34" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="574" y="129" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">6</text>
  <text x="634" y="129" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">7</text>
  <text x="604" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">Pass 1 reads [6,7], top++</text>
  <text x="604" y="188" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">top &gt; bot → skip Pass 3</text>
</svg>
<figcaption>Guarding Pass 3 and Pass 4 stops a leftover single row ([6, 7]) or column from being visited twice.</figcaption>
</figure>

<div class="viz-widget" data-viz="matrix-ops" data-mode="spiral"></div>

| Pass | Walls `(top, bot, left, right)` | Emitted Values | Wall Update |
| :---: | :---: | :--- | :--- |
| 1 | `(0, 2, 0, 3)` | `1, 2, 3, 4` | `top = 1` |
| 2 | `(1, 2, 0, 3)` | `8, 12` | `right = 2` |
| 3 | `(1, 2, 0, 2)` | `11, 10, 9` (`top <= bot` true) | `bot = 1` |
| 4 | `(1, 1, 0, 2)` | `5` (`left <= right` true) | `left = 1` |
| 5 | `(1, 1, 1, 2)` | `6, 7` | `top = 2` |
| 6–7 | `(2, 1, 1, 2)` | *(skipped — `top > bot`)* | Loop exits |

```cpp
// Time: O(m * n) | Space: O(1) extra (excluding output)
vector<int> spiralOrder(const vector<vector<int>>& mat) {
    int top = 0, bot = static_cast<int>(mat.size()) - 1;
    int left = 0, right = static_cast<int>(mat[0].size()) - 1;
    vector<int> res;
    res.reserve((bot + 1) * (right + 1));

    while (top <= bot && left <= right) {
        for (int c = left; c <= right; ++c) res.push_back(mat[top][c]);
        ++top;
        for (int r = top; r <= bot; ++r) res.push_back(mat[r][right]);
        --right;
        if (top <= bot) {                         // guard leftover single row
            for (int c = right; c >= left; --c) res.push_back(mat[bot][c]);
            --bot;
        }
        if (left <= right) {                      // guard leftover single col
            for (int r = bot; r >= top; --r) res.push_back(mat[r][left]);
            ++left;
        }
    }
    return res;
}
```

- **Code walkthrough:** `res.reserve(...)` avoids reallocations. Incrementing `top` and decrementing `right` immediately before checking `top <= bot` and `left <= right` keeps the inner rectangle exact on odd-dimension matrices (`1 × n`, `m × 1`, `3 × 4`).
- **Pitfall:** Omitting the `if` guards duplicates the final row or column in reverse.
- **Practice:** [54. Spiral Matrix](../solutions/lc-0054.md)

### 3. In-Place Square Rotation via Two Reflections

> **Tier:** `Core`

A 90° turn is secretly just **two mirror flips** — far easier to get right under pressure than juggling four corners at once. **Transpose** across the main diagonal, then **reverse** each row to land on `(r, c) -> (c, n - 1 - r)`.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 205" class="diagram-svg" role="img" aria-label="90 degree clockwise matrix rotation via transpose then reverse rows">
  <defs>
    <marker id="ch07-rot-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="98" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">1. Original</text>
  <rect x="32" y="38" width="132" height="132" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="32" y="38" width="44" height="44" fill="var(--accent-color)" fill-opacity="0.1"/>
  <rect x="76" y="82" width="44" height="44" fill="var(--accent-color)" fill-opacity="0.1"/>
  <rect x="120" y="126" width="44" height="44" fill="var(--accent-color)" fill-opacity="0.1"/>
  <line x1="76" y1="38" x2="76" y2="170" stroke="var(--border-color)"/>
  <line x1="120" y1="38" x2="120" y2="170" stroke="var(--border-color)"/>
  <line x1="32" y1="82" x2="164" y2="82" stroke="var(--border-color)"/>
  <line x1="32" y1="126" x2="164" y2="126" stroke="var(--border-color)"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="54" y="66" fill="var(--text-primary)">1</text>
    <text x="98" y="66" font-weight="600" fill="var(--accent-color)">2</text>
    <text x="142" y="66" font-weight="600" fill="var(--accent-color)">3</text>
    <text x="54" y="110" fill="var(--text-secondary)">4</text>
    <text x="98" y="110" fill="var(--text-primary)">5</text>
    <text x="142" y="110" font-weight="600" fill="var(--accent-color)">6</text>
    <text x="54" y="154" fill="var(--text-secondary)">7</text>
    <text x="98" y="154" fill="var(--text-secondary)">8</text>
    <text x="142" y="154" fill="var(--text-primary)">9</text>
  </g>
  <line x1="178" y1="104" x2="296" y2="104" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-rot-arr)"/>
  <text x="237" y="92" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Transpose</text>
  <text x="237" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">j &gt; i</text>
  <text x="378" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">2. Transposed</text>
  <rect x="312" y="38" width="132" height="132" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="356" y1="38" x2="356" y2="170" stroke="var(--border-color)"/>
  <line x1="400" y1="38" x2="400" y2="170" stroke="var(--border-color)"/>
  <line x1="312" y1="82" x2="444" y2="82" stroke="var(--border-color)"/>
  <line x1="312" y1="126" x2="444" y2="126" stroke="var(--border-color)"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle" fill="var(--text-primary)">
    <text x="334" y="66">1</text><text x="378" y="66">4</text><text x="422" y="66">7</text>
    <text x="334" y="110">2</text><text x="378" y="110">5</text><text x="422" y="110">8</text>
    <text x="334" y="154">3</text><text x="378" y="154">6</text><text x="422" y="154">9</text>
  </g>
  <line x1="458" y1="104" x2="576" y2="104" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-rot-arr)"/>
  <text x="517" y="92" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Reverse</text>
  <text x="517" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">each row</text>
  <text x="658" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">3. 90° CW</text>
  <rect x="592" y="38" width="132" height="132" rx="6" fill="var(--accent-color)" fill-opacity="0.1" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="636" y1="38" x2="636" y2="170" stroke="var(--border-color)"/>
  <line x1="680" y1="38" x2="680" y2="170" stroke="var(--border-color)"/>
  <line x1="592" y1="82" x2="724" y2="82" stroke="var(--border-color)"/>
  <line x1="592" y1="126" x2="724" y2="126" stroke="var(--border-color)"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" text-anchor="middle" fill="var(--text-primary)">
    <text x="614" y="66">7</text><text x="658" y="66">4</text><text x="702" y="66">1</text>
    <text x="614" y="110">8</text><text x="658" y="110">5</text><text x="702" y="110">2</text>
    <text x="614" y="154">9</text><text x="658" y="154">6</text><text x="702" y="154">3</text>
  </g>
</svg>
<figcaption>Swap only the upper triangle (j &gt; i) so pairs are never swapped twice.</figcaption>
</figure>

<div class="viz-widget" data-viz="matrix-ops" data-mode="rotate"></div>

| Step | Operation | Matrix State (`3×3`) |
| :---: | :--- | :--- |
| 0 | Input | `[1,2,3], [4,5,6], [7,8,9]` |
| 1 | Swap `(0,1),(0,2),(1,2)` | `[1,4,7], [2,5,8], [3,6,9]` |
| 2 | Reverse every row | `[7,4,1], [8,5,2], [9,6,3]` |

```cpp
// Time: O(n^2) | Space: O(1) extra
void rotate90CW(vector<vector<int>>& mat) {
    int n = static_cast<int>(mat.size());
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)           // upper triangle only
            swap(mat[i][j], mat[j][i]);
    for (auto& row : mat)
        reverse(row.begin(), row.end());
}
```

- **Code walkthrough:** Starting `j = i + 1` swaps each off-diagonal pair `(i, j)` and `(j, i)` **exactly once**. Reversing each row flips columns `c <-> n - 1 - c`, completing `(r, c) -> (c, n - 1 - r)`.
- **Pitfall:** Looping `j = 0 .. n - 1` swaps every pair twice and leaves the matrix unchanged.
- **Practice:** [48. Rotate Image](../solutions/lc-0048.md)

### 4. Implicit Functional-Graph Cycle Detection

> **Tier:** `Intermediate`

When an array of size `n + 1` stores values strictly in `[1, n]`, treat every index `i` as a node pointing to `next = nums[i]`. By the pigeonhole principle, at least one value repeats — two indices point to that value `d`, forming a cycle whose **entry node is `d`**. Starting at index `0` (in-degree `0`) lets Floyd's tortoise-and-hare locate `d` in $O(n)$ time and $O(1)$ space without modifying the array.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 200" class="diagram-svg" role="img" aria-label="Implicit linked list cycle graph for array [1, 3, 4, 2, 2] showing cycle entrance at node 2">
  <defs>
    <marker id="ch07-fl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch07-fl-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">nums = [1, 3, 4, 2, 2] → Follow edge i → nums[i]</text>
  <circle cx="80" cy="100" r="24" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="80" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">0</text>
  <text x="80" y="146" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">start</text>
  <circle cx="204" cy="100" r="24" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="204" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">1</text>
  <circle cx="328" cy="100" r="24" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="328" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">3</text>
  <circle cx="468" cy="100" r="26" fill="var(--accent-color)" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="468" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="700" fill="var(--bg-primary)">2</text>
  <text x="468" y="56" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Entry = Duplicate</text>
  <circle cx="628" cy="100" r="24" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="628" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">4</text>
  <text x="628" y="146" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">meet</text>
  <line x1="104" y1="100" x2="176" y2="100" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch07-fl-arr)"/>
  <line x1="228" y1="100" x2="300" y2="100" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch07-fl-arr)"/>
  <line x1="352" y1="100" x2="438" y2="100" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch07-fl-arr)"/>
  <path d="M 494 90 Q 548 64 602 90" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-fl-acc)"/>
  <path d="M 604 112 Q 548 140 494 114" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-fl-acc)"/>
  <text x="548" y="176" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">nums[3]=2 and nums[4]=2</text>
</svg>
<figcaption>Two edges entering value 2 guarantee a cycle whose entry is the duplicate value.</figcaption>
</figure>

| Phase | Step | `slow` | `fast` | Status |
| :--- | :---: | :---: | :---: | :--- |
| 1 (meet) | 0 | `0` | `0` | Start at in-degree-0 node `0` |
| 1 | 1 | `1` | `3` | Step 1× vs 2× |
| 1 | 2 | `3` | `4` | `fast` enters cycle |
| 1 | 3 | `2` | `4` | `fast` loops inside cycle |
| 1 | 4 | `4` | `4` | First collision at `4` |
| 2 (entry) | Reset | `0` | `4` | Reset `slow = 0` |
| 2 | 1 | `1` | `2` | Both step 1× |
| 2 | 2 | `3` | `4` | Both step 1× |
| 2 | 3 | **`2`** | **`2`** | **Entry = duplicate `2`** |

```cpp
// Time: O(n) | Space: O(1) | Read-only (values strictly in [1, n])
int findDuplicate(const vector<int>& nums) {
    int slow = 0, fast = 0;
    do {
        slow = nums[slow];                        // 1 hop
        fast = nums[nums[fast]];                  // 2 hops
    } while (slow != fast);

    slow = 0;                                     // reset one pointer to start
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}
```

- **Code walkthrough:** `do ... while` ensures we advance at least once since both pointers start at `0`. Phase 2 works by Floyd's distance identity `L ≡ C - k (mod C)` (full proof in [Chapter 10](chapter-10.md)).
- **Pitfall:** Fails if `nums` contains `0` (index `0` gets an incoming edge and may form a self-loop).
- **Practice:** [287. Find the Duplicate Number](../solutions/lc-0287.md)

### 5. Lexicographical Next-Permutation Derivation

> **Tier:** `Core`

To produce the **smallest** permutation strictly greater than the current array (following [Chapter 2](chapter-2.md#5-lexicographical-order-strings-arrays-permutations)):

1. Keep the longest possible prefix unchanged by finding the rightmost **pivot** `i` with `nums[i] < nums[i + 1]`. Everything right of `i` is already non-increasing (at its maximum arrangement).
2. Swap `nums[i]` with the **smallest** value `nums[j]` in the suffix that is still strictly greater than `nums[i]` (scan right-to-left for the first `nums[j] > nums[i]`).
3. Reverse the suffix `nums[i + 1 .. n - 1]` from descending to ascending — the minimum possible tail. (When `i == -1`, the entire array is descending, so reversing all wraps to the smallest permutation.)

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 198" class="diagram-svg" role="img" aria-label="Next permutation three-step transformation on [1, 3, 5, 4, 2]">
  <text x="16" y="42" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">1. Find</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="108" y="16" width="46" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="131" y="40" fill="var(--text-primary)">1</text>
    <rect x="160" y="16" width="46" height="36" rx="5" fill="var(--accent-color)" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="183" y="40" font-weight="700" fill="var(--bg-primary)">3</text>
    <rect x="212" y="16" width="46" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="235" y="40" fill="var(--text-primary)">5</text>
    <rect x="264" y="16" width="46" height="36" rx="5" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="287" y="40" font-weight="700" fill="var(--accent-color)">4</text>
    <rect x="316" y="16" width="46" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="339" y="40" fill="var(--text-primary)">2</text>
  </g>
  <text x="380" y="40" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">pivot i=1 (3) &lt; 5, succ j=3 (4)</text>
  <text x="16" y="102" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">2. Swap</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="108" y="76" width="46" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="131" y="100" fill="var(--text-primary)">1</text>
    <rect x="160" y="76" width="46" height="36" rx="5" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="183" y="100" font-weight="700" fill="var(--accent-color)">4</text>
    <rect x="212" y="76" width="150" height="36" rx="5" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="235" y="100" fill="var(--text-primary)">5</text>
    <text x="287" y="100" fill="var(--text-primary)">3</text>
    <text x="339" y="100" fill="var(--text-primary)">2</text>
  </g>
  <text x="380" y="100" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">suffix [5, 3, 2] stays descending</text>
  <text x="16" y="162" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">3. Rev</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="108" y="136" width="46" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="131" y="160" fill="var(--text-primary)">1</text>
    <rect x="160" y="136" width="46" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="183" y="160" font-weight="600" fill="var(--text-primary)">4</text>
    <rect x="212" y="136" width="150" height="36" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="235" y="160" font-weight="700" fill="var(--text-primary)">2</text>
    <text x="287" y="160" font-weight="700" fill="var(--text-primary)">3</text>
    <text x="339" y="160" font-weight="700" fill="var(--text-primary)">5</text>
  </g>
  <text x="380" y="160" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">smallest possible tail</text>
</svg>
<figcaption>Three linear scans from the right produce the next lexicographic arrangement in O(n) time and O(1) space.</figcaption>
</figure>

| Step | Action | `i` / `j` | Array State |
| :---: | :--- | :---: | :--- |
| 1 | Scan right-to-left while `a[i] >= a[i+1]` | `i = 1` (`3`) | `[1, 3, 5, 4, 2]` |
| 2 | Scan right-to-left while `a[j] <= a[i]` | `j = 3` (`4`) | `[1, 3, 5, 4, 2]` |
| 3 | `swap(a[1], a[3])` | `1 ↔ 3` | `[1, 4, 5, 3, 2]` |
| 4 | Reverse suffix `[2..4]` | — | **`[1, 4, 2, 3, 5]`** |

```cpp
// Time: O(n) | Space: O(1)
void nextPermutation(vector<int>& nums) {
    int n = static_cast<int>(nums.size()), i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) --i; // rightmost ascent
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) --j;           // smallest greater suffix val
        swap(nums[i], nums[j]);
    }
    reverse(nums.begin() + i + 1, nums.end());    // minimize suffix (or wrap all)
}
```

- **Code walkthrough:** Using `>=` and `<=` handles duplicates like `[1, 5, 1]` correctly by skipping equal values until a strict ascent/increase appears. After swapping, the suffix remains non-increasing, so `reverse` puts it in ascending order in $O(n)$. (STL equivalent: `std::next_permutation`.)
- **Pitfall:** When `i == -1`, `nums.begin() + i + 1` equals `nums.begin()`, wrapping `[3, 2, 1]` cleanly to `[1, 2, 3]`.
- **Practice:** [31. Next Permutation](../solutions/lc-0031.md)

### 6. Head-Only Streak Expansion with Hash Set

> **Tier:** `Core`

Insert all elements into an `unordered_set<int> st`, then expand upward (`x + 1, x + 2, ...`) **only** when `!st.count(x - 1)`. Because non-heads are skipped immediately, every element participates in at most one `while` chain — giving **$O(n)$** average time instead of $O(n^2)$.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 166" class="diagram-svg" role="img" aria-label="Head-only consecutive streak expansion skipping non-heads 2, 3, and 4">
  <defs>
    <marker id="ch07-lcs-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Set = {1, 2, 3, 4, 100, 200}: Expand Only When (x - 1) Is Absent</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="42" y="54" width="66" height="42" rx="5" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
    <text x="75" y="81" text-anchor="middle" fill="var(--accent-color)">1</text>
    <rect x="138" y="54" width="66" height="42" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="171" y="81" text-anchor="middle" fill="var(--text-primary)">2</text>
    <rect x="234" y="54" width="66" height="42" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="267" y="81" text-anchor="middle" fill="var(--text-primary)">3</text>
    <rect x="330" y="54" width="66" height="42" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="363" y="81" text-anchor="middle" fill="var(--text-primary)">4</text>
    <rect x="458" y="54" width="84" height="42" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="500" y="81" text-anchor="middle" fill="var(--text-primary)">100</text>
    <rect x="598" y="54" width="84" height="42" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="640" y="81" text-anchor="middle" fill="var(--text-primary)">200</text>
  </g>
  <line x1="110" y1="75" x2="134" y2="75" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-lcs-arr)"/>
  <line x1="206" y1="75" x2="230" y2="75" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-lcs-arr)"/>
  <line x1="302" y1="75" x2="326" y2="75" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch07-lcs-arr)"/>
  <g font-family="'Reddit Sans', sans-serif" font-size="15" text-anchor="middle">
    <text x="75" y="120" font-weight="600" fill="var(--accent-color)">head (no 0)</text>
    <text x="171" y="120" fill="var(--text-tertiary)">skip (1 in set)</text>
    <text x="267" y="120" fill="var(--text-tertiary)">skip</text>
    <text x="363" y="120" fill="var(--text-tertiary)">skip</text>
    <text x="500" y="120" font-weight="600" fill="var(--accent-color)">head (len 1)</text>
    <text x="640" y="120" font-weight="600" fill="var(--accent-color)">head (len 1)</text>
    <text x="219" y="148" font-weight="600" fill="var(--text-secondary)">longest streak = 4 (each item visited at most twice)</text>
  </g>
</svg>
<figcaption>Expanding only when (x - 1) is absent ensures each streak is traversed once.</figcaption>
</figure>

| `x` in `st` | `x - 1` in `st`? | Action | `best` |
| :---: | :---: | :--- | :---: |
| `2, 3, 4` | Yes | Skip immediately | `0` |
| `1` | No | Count `1 -> 2 -> 3 -> 4` (`len = 4`) | **`4`** |
| `100` | No | Count `100` (`len = 1`) | `4` |
| `200` | No | Count `200` (`len = 1`) | `4` |

```cpp
// Time: O(n) avg | Space: O(n)
int longestConsecutive(const vector<int>& nums) {
    unordered_set<int> st(nums.begin(), nums.end());
    int best = 0;
    for (int x : st) {                            // iterate set, NOT raw nums
        if (st.count(x - 1)) continue;            // not a streak head
        int len = 1;
        while (st.count(x + len)) ++len;
        best = max(best, len);
    }
    return best;
}
```

- **Code walkthrough:** Looping over `st` instead of `nums` deduplicates repeated streak heads automatically (preventing $O(n^2)$ on inputs full of duplicate `1`s).
- **Practice:** [128. Longest Consecutive Sequence](../solutions/lc-0128.md)

### 7. Saddle-Point Staircase Search & In-Place Marking

> **Tier:** `Intermediate`

When every row **and** every column of a matrix is sorted independently (not globally sorted), start at the **top-right corner** `(0, n - 1)`. Every step eliminates an entire row or column: strictly greater eliminates column `c` (`--c`), strictly smaller eliminates row `r` (`++r`), giving **$O(m + n)$** time and $O(1)$ space.

*(Similarly, to zero entire rows and columns in $O(1)$ space, store zero-flags in row `0` and column `0` plus two upfront booleans `firstRowZero` and `firstColZero` so cell `(0, 0)` never conflates row `0` with column `0`.)*

| Step | `(r, c)` | `mat[r][c]` vs `target = 5` | Eliminated |
| :---: | :---: | :--- | :--- |
| 1 | `(0, 3)` | `15 > 5` $\rightarrow$ `--c` | Column `3` |
| 2 | `(0, 2)` | `11 > 5` $\rightarrow$ `--c` | Column `2` |
| 3 | `(0, 1)` | `4 < 5` $\rightarrow$ `++r` | Row `0` |
| 4 | `(1, 1)` | **`5 == 5`** $\rightarrow$ return `true` | Found |

```cpp
// Time: O(m + n) | Space: O(1)
bool searchSorted2D(const vector<vector<int>>& mat, int target) {
    int m = static_cast<int>(mat.size()), n = static_cast<int>(mat[0].size());
    int r = 0, c = n - 1;                         // top-right saddle point
    while (r < m && c >= 0) {
        if (mat[r][c] == target) return true;
        if (mat[r][c] > target) --c;              // column c is all > target
        else ++r;                                 // row r is all < target
    }
    return false;
}
```

- **Code walkthrough:** Only the top-right `(0, n - 1)` and bottom-left `(m - 1, 0)` corners act as monotonic saddle points (one move increases, the other decreases). Top-left cannot decide between moving right or down because both increase.
- **Practice:** LC 240 (*Search a 2D Matrix II*), LC 73 (*Set Matrix Zeroes*)

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Missing `if (top <= bot)` / `if (left <= right)` in spiral scan | Leftover single row/col visited backward | Guard Pass 3 and Pass 4 right after shrinking walls |
| Transposing with `j = 0 .. n - 1` | Swaps each pair twice, canceling out | Start inner loop at `j = i + 1` |
| Iterating raw `nums` instead of `st` in streak expansion | Duplicate heads cause $O(n^2)$ work | Loop `for (int x : st)` |
| Using `>` / `<` instead of `>=` / `<=` in next permutation | Duplicates break pivot/successor scan | Use `nums[i] >= nums[i+1]` and `nums[j] <= nums[i]` |
| Starting staircase search at `(0, 0)` | Both down and right increase values | Start at `(0, n - 1)` or `(m - 1, 0)` |

## Key Takeaways

1. **Reframe before coding:** shrinking walls handle spirals, two reflections handle 90° rotation, and `i -> nums[i]` reveals hidden cycles.
2. **Guard asymmetric state updates:** re-check bounds before reverse spiral passes and keep row/col flags separate from inner cells.
3. **Skip redundant starts:** head-only expansion (`!st.count(x - 1)`) guarantees linear average work.

## Problems in This Pattern

- [118. Pascal's Triangle](../solutions/lc-0118.md) *(coming soon)*
- [54. Spiral Matrix](../solutions/lc-0054.md) ⭐
- [48. Rotate Image](../solutions/lc-0048.md) ⭐
- [73. Set Matrix Zeroes](../solutions/lc-0073.md) ⭐ *(coming soon)*
- [287. Find the Duplicate Number](../solutions/lc-0287.md)
- [31. Next Permutation](../solutions/lc-0031.md)
- [128. Longest Consecutive Sequence](../solutions/lc-0128.md) ⭐
