# Chapter 7: Matrix & Arrays

> **Pattern 7 · 5 Problems · 5 Medium**

This chapter covers **index discipline** and **representation transforms**: walking a 2D grid in shrinking layers, rotating a square matrix in place, detecting a duplicate in $O(1)$ space via an implicit linked-list cycle, computing the next lexicographic permutation, and scanning consecutive streaks in $O(n)$ time.

## Core Intuition

These five problems share one habit: **transform the representation before coding.**

- **Spiral Matrix:** turn direction switches into four shrinking boundaries (`top`, `bottom`, `left`, `right`).
- **Rotate Image:** turn 4-way corner swaps into two reflections: transpose, then reverse rows.
- **Find the Duplicate Number:** treat array values as `next` pointers to reveal a linked list cycle.
- **Next Permutation:** view the array as a base-10 integer and make the smallest bump from the right.
- **Longest Consecutive Sequence:** start counting only at the minimum of each streak (`x - 1` absent).

---

## When to Use This Pattern

| Cue in the Problem | Approach | Why / When NOT to Use |
| :--- | :--- | :--- |
| Walk a 2D grid **layer by layer** | **4 shrinking boundaries** (`top`, `bottom`, `left`, `right`) | Overkill for simple row-by-row or diagonal scans |
| **Rotate** square matrix 90° CW **in place** | **Transpose + reverse each row** | Rectangular $m \times n$ grids cannot rotate in place |
| Size $n+1$ array with values in `1..n`, read-only, $O(1)$ space | **Floyd's cycle detection** on `i` $\rightarrow$ `nums[i]` | Fails if values can be `0`, negative, or outside `[1, n]` |
| Produce **next larger arrangement** in place | **Pivot $\rightarrow$ swap successor $\rightarrow$ reverse suffix** | If asked for *all* permutations ($\rightarrow$ Backtracking, Ch 13) |
| **Longest consecutive integer run** in $O(n)$ | Hash set + start-of-run guard (`!st.count(x - 1)`) | If $O(1)$ space is required and $O(n \log n)$ is fine, sort |

---

## Deep Concepts

### 1. 2D Grid Indexing & Spiral Matrix (`LC 54`)

An $m \times n$ matrix has `m = matrix.size()` rows (`0..m-1`) and `n = matrix[0].size()` columns (`0..n-1`):
- Main diagonal: `row == col`
- Anti-diagonal: `row + col == n - 1`
- Transpose: `(r, c)` $\leftrightarrow$ `(c, r)`

For **Spiral Matrix (`LC 54`)**, fence the unvisited rectangle with `top = 0`, `bottom = m - 1`, `left = 0`, `right = n - 1`:
1. **Right** along `top`, then `top++`
2. **Down** along `right`, then `right--`
3. **If `top <= bottom`:** **Left** along `bottom`, then `bottom--`
4. **If `left <= right`:** **Up** along `left`, then `left++`

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 236" class="diagram-svg" role="img" aria-label="Spiral Matrix 4 shrinking boundaries and single-row guard example">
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
<figcaption>Guarding Pass 3 and Pass 4 stops a leftover single row ([6, 7]) or column from being visited backward a second time.</figcaption>
</figure>

### 2. Rotate Image: Transpose + Reverse (`LC 48`)

A **90° clockwise** rotation maps $(r, c) \rightarrow (c, n - 1 - r)$. Split this into two $O(1)$-space steps:
1. **Transpose:** $(r, c) \rightarrow (c, r)$ across the main diagonal with `j` starting at **`i + 1`**.
2. **Reverse each row:** $(c, r) \rightarrow (c, n - 1 - r)$.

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
<figcaption>Only swap upper-triangle entries (j &gt; i) during transpose; for 90° counter-clockwise, reverse each row first, then transpose.</figcaption>
</figure>

**Other useful matrix rotations ($n \times n$):**
- **90° counter-clockwise:** reverse each row, then transpose (or transpose, then reverse each column).
- **180°:** reverse the order of rows, and reverse each row.

Step through both layer-by-layer traversal and in-place matrix rotation interactively. Toggle **Spiral · Rotate** to switch modes:

<div class="viz-widget" data-viz="matrix-ops" data-mode="spiral"></div>

### 3. Find the Duplicate Number: Implicit Cycle (`LC 287`)

Given `n + 1` integers in `[1, n]`, treating index `i` as a node pointing to `nums[i]` creates a linked list starting at `0` (nothing points to `0`). Because a duplicate `d` appears at two indices, two edges enter `d`, creating a cycle whose entrance is `d`. Floyd's cycle detection finds it in $O(n)$ time and $O(1)$ space without modifying `nums`.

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
<figcaption>Two indices pointing to 2 create a cycle entrance at 2. Floyd's tortoise-and-hare locates it in O(n) time and O(1) space.</figcaption>
</figure>

### 4. Next Permutation: Pivot, Successor, Reverse (`LC 31`)

1. Walk from the right to find the rightmost **pivot** `i` where `nums[i] < nums[i + 1]`. Everything right of `i` is non-increasing.
2. If `i >= 0`, walk from the right to find the smallest value `nums[j] > nums[i]` and swap them.
3. Reverse `nums[i + 1 .. n - 1]` into ascending order (or reverse the whole array when `i == -1`).

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 198" class="diagram-svg" role="img" aria-label="Next Permutation three-step transformation on [1, 3, 5, 4, 2]">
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
  <text x="380" y="40" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">pivot i=1 (3) &lt; 5, successor j=3 (4)</text>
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
<figcaption>Three linear scans from the right produce the next lexicographic permutation in O(n) time and O(1) space.</figcaption>
</figure>

### 5. Longest Consecutive Sequence: Head-Only Expansion (`LC 128`)

Put all numbers into an `unordered_set<int> st`. Only count upward `x+1, x+2, ...` when **`!st.count(x - 1)`** (meaning `x` is the head of a streak). Every element is visited at most twice overall, guaranteeing **$O(n)$** average time.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 166" class="diagram-svg" role="img" aria-label="Longest Consecutive Sequence head-only expansion on 100, 4, 200, 1, 3, 2 skipping non-heads 2, 3, and 4">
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
<figcaption>Skipping every x whose predecessor (x - 1) exists ensures each consecutive streak is walked once from its true start.</figcaption>
</figure>

---

## Templates (C++)

### Spiral Matrix (`LC 54`)

*Time: $O(m \cdot n)$ · Space: $O(1)$ extra*

```cpp
vector<int> spiralOrder(vector<vector<int>>& mat) {
    int top = 0, bot = mat.size() - 1, left = 0, right = mat[0].size() - 1;
    vector<int> res;
    while (top <= bot && left <= right) {
        for (int c = left; c <= right; ++c) res.push_back(mat[top][c]);
        ++top;
        for (int r = top; r <= bot; ++r) res.push_back(mat[r][right]);
        --right;
        if (top <= bot) {                       // guard single leftover row
            for (int c = right; c >= left; --c) res.push_back(mat[bot][c]);
            --bot;
        }
        if (left <= right) {                    // guard single leftover column
            for (int r = bot; r >= top; --r) res.push_back(mat[r][left]);
            ++left;
        }
    }
    return res;
}
```

### Rotate Image 90° Clockwise (`LC 48`)

*Time: $O(n^2)$ · Space: $O(1)$*

```cpp
void rotate(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)         // j = i + 1: upper triangle only
            swap(matrix[i][j], matrix[j][i]);
    for (auto& row : matrix)
        reverse(row.begin(), row.end());
}
```

### Find the Duplicate Number (`LC 287`)

*Time: $O(n)$ · Space: $O(1)$*

```cpp
int findDuplicate(vector<int>& nums) {
    int slow = 0, fast = 0;
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    slow = 0;
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}
```

### Next Permutation (`LC 31`) & Longest Consecutive (`LC 128`)

```cpp
// LC 31: Time: O(n) | Space: O(1)
void nextPermutation(vector<int>& nums) {
    int n = nums.size(), i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) --i;
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) --j;
        swap(nums[i], nums[j]);
    }
    reverse(nums.begin() + i + 1, nums.end());
}

// LC 128: Time: O(n) avg | Space: O(n)
int longestConsecutive(vector<int>& nums) {
    unordered_set<int> st(nums.begin(), nums.end());
    int best = 0;
    for (int x : st) {
        if (st.count(x - 1)) continue;
        int len = 1;
        while (st.count(x + len)) ++len;
        best = max(best, len);
    }
    return best;
}
```

---

## Worked Walkthrough

Trace `findDuplicate([1, 3, 4, 2, 2])` following `0` $\rightarrow$ `1` $\rightarrow$ `3` $\rightarrow$ `2` $\rightarrow$ `4` $\rightarrow$ `2`:

| Phase | Step | `slow` | `fast` | Status |
| :--- | :--- | :---: | :---: | :--- |
| 1 (meet) | 0 | `0` | `0` | Start |
| 1 | 1 | `1` | `3` | Advancing 1 vs 2 |
| 1 | 2 | `3` | `4` | `fast` enters cycle |
| 1 | 3 | `2` | `4` | `fast` loops |
| 1 | 4 | `4` | `4` | Meet at `4` |
| 2 (entry) | Reset | `0` | `4` | Reset `slow = 0` |
| 2 | 1 | `1` | `2` | Both step by 1 |
| 2 | 2 | `3` | `4` | Both step by 1 |
| 2 | 3 | **`2`** | **`2`** | **Entrance = `2`** |

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Missing `if (top <= bot)` / `if (left <= right)` in Spiral | Leftover single row/col visited forward and backward | Check bounds right before Pass 3 and Pass 4 |
| Transposing with `j = 0 .. n - 1` | Swaps `(i, j)` and `(j, i)` twice, canceling out | Start inner loop at `j = i + 1` |
| Iterating `nums` instead of `st` in `LC 128` | Duplicate streak heads cause $O(n^2)$ work | Loop `for (int x : st)` over the deduplicated set |
| Skipping full reversal in `Next Permutation` when `i == -1` | Descending `[3, 2, 1]` must wrap to `[1, 2, 3]` | `nums.begin() + (-1) + 1` equals `nums.begin()` |
| Using `>` instead of `>=` in Next Permutation scans | Duplicates like `[1, 5, 1]` break strictly increasing pivot | Use `nums[i] >= nums[i+1]` and `nums[j] <= nums[i]` |
| Mutating `nums` in `Duplicate Number` | Violates read-only and $O(1)$ space rules | Use Floyd's cycle detection |

---

## Key Takeaways

1. **Decompose grid moves:** shrinking boundaries handle spirals; transpose + reverse handles 90° rotation.
2. **Spot implicit graphs:** values `1..n` in an array of size `n + 1` form a cycle whose entrance is the duplicate.
3. **Skip non-heads in sequence runs:** starting only when `x - 1` is missing guarantees $O(n)$ average runtime.

---

## Problems in This Pattern

- [54. Spiral Matrix](../solutions/lc-0054.md)
- [48. Rotate Image](../solutions/lc-0048.md)
- [287. Find the Duplicate Number](../solutions/lc-0287.md)
- [31. Next Permutation](../solutions/lc-0031.md)
- [128. Longest Consecutive Sequence](../solutions/lc-0128.md)
