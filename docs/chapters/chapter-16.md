# Chapter 16: Greedy

> **Pattern 16 · 5 Problems · 1 Easy · 4 Medium**

After exploring backtracking (Chapter 13), where we test every branch, and structured containers like trees and heaps (Chapters 14 and 15), **Greedy** asks a sharper question: *what if we do not have to explore alternatives at all?* If we pick the option that looks best *right now*, commit to it, and never backtrack, can we still guarantee the globally optimal answer?

Sometimes the answer is yes, yielding $O(n)$ or $O(n \log n)$ solutions with $O(1)$ extra space. Other times, a tempting greedy rule silently produces a suboptimal answer, which is where Dynamic Programming (Chapter 19) takes over. Mastering greedy means learning two habits: spotting clean local invariants and **stress-testing every rule for a counterexample**.

## Core Intuition

Think of packing a suitcase with **uniform** boxes versus **irregularly shaped** items. When every choice obeys a clean total order (such as matching the smallest cookie to the least-greedy child), committing early never traps you later.

Two properties formalize every valid greedy algorithm:

1. **Greedy Choice Property:** There exists a globally optimal solution that *begins* with the locally best choice.
2. **Optimal Substructure:** Once that choice is committed, what remains is a smaller instance of the exact same problem.

In an interview, you verify both properties with an **exchange argument**:

> *Suppose an optimal solution did NOT make my greedy move. If I swap its move for my greedy move, does the solution remain valid and at least as good?*

If the answer is **yes**, your greedy rule is safe. If you can construct even **one small counterexample** where swapping hurts, discard greedy and switch to DP or search.

### Why Greedy Fails (Classic Counterexample)

Consider **Coin Change**: given coins `[1, 3, 4]`, make amount `6` using the fewest coins.

- **Greedy** takes the largest coin that fits: `4 + 1 + 1` $\rightarrow$ **3 coins**.
- **Optimal (DP)** takes `3 + 3` $\rightarrow$ **2 coins**.

Choosing `4` locked out `3 + 3`. Standard coin systems like `[1, 5, 10, 25]` are crafted so greedy happens to hold; arbitrary coin sets break it. Always test your rule on a tricky 3-element input before coding.

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 176" class="diagram-svg" role="img" aria-label="Coin Change counterexample for coins 1, 3, 4 and amount 6 comparing greedy 4 plus 1 plus 1 against optimal 3 plus 3">
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Counterexample: coins = [1, 3, 4], target = 6</text>
  <rect x="28" y="46" width="302" height="106" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="179" y="72" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">Greedy (largest first): 3 coins</text>
  <rect x="64" y="88" width="96" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="112" y="114" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">4</text>
  <rect x="170" y="88" width="56" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="198" y="114" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1</text>
  <rect x="236" y="88" width="56" height="40" rx="5" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="264" y="114" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1</text>
  <rect x="370" y="46" width="302" height="106" rx="7" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="521" y="72" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Optimal DP: 2 coins</text>
  <rect x="412" y="88" width="102" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="463" y="114" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--text-primary)">3</text>
  <rect x="528" y="88" width="102" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="579" y="114" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--text-primary)">3</text>
</svg>
<figcaption>Greedy commits to 4 too early, leaving 2 that needs two 1-coins. DP finds 3 + 3 in 2 coins.</figcaption>
</figure>

---

## When to Use This Pattern

| Problem Cue | Greedy Rule / Mental Model | Why It Works | When NOT to Use |
|---|---|---|---|
| Match supplies to demands (e.g., cookies to children) | Sort both ascending; assign smallest supply that fits | Saving larger supplies strictly dominates | Multi-dimensional item constraints or coupled values |
| Reachability or minimum steps with jump lengths | Track `farthest` reachable index; commit layer at `curEnd` | Every jump creates a contiguous reachable range (implicit BFS) | Jumps with varying costs or negative offsets (use BFS/DP) |
| Split sequence so identical items stay in one group | Precompute `last[c]`; extend `end = max(end, last[c])` | A cut is legal *iff* no seen element appears later | Groups have weight caps or reordering is allowed |
| Circular tour with gains and costs | Track `total` and running `tank`; reset `start = i + 1` when `tank < 0` | Failure from `start..i` rules out every station inside `[start..i]` | Multiple interacting tours or dynamic edge costs |
| Minimize/maximize over arbitrary subsets or sums | Propose a local rule, then hunt for a counterexample | Only safe if an exchange argument holds | Coin change `[1, 3, 4]`, 0/1 Knapsack, weighted scheduling $\rightarrow$ DP (Ch 19) |

---

## Deep Concepts

### 1. Sorting-Based Matching (LC 455: Assign Cookies)

Child $i$ is satisfied only by a cookie of size $\ge g[i]$, and each cookie goes to at most one child. We want to maximize the count of satisfied children.

**Greedy insight:** Sort both greed factors `g` and cookie sizes `s` ascending, then walk both with two pointers (`child`, `cookie`):
- If `s[cookie] >= g[child]`, assign this cookie to this child and advance **both** pointers.
- Otherwise, this cookie cannot satisfy the least-greedy remaining child, so it is too small for *every* remaining child. Discard it by advancing only `cookie`.

**Exchange check:** Giving a larger cookie to a less-greedy child can only restrict options for greedier children later. Assigning the smallest *fitting* cookie leaves strictly larger cookies available, preserving optimality.

### 2. Farthest-Reach Invariant (LC 55: Jump Game)

Given an array where `nums[i]` is the maximum jump length from index `i`, decide whether index `n - 1` is reachable.

**Mental model:** Instead of branching on *"Which square should I jump to next?"*, track one boundary: `maxReach`, the farthest index reachable from any visited position. Sweep `i` from `0` to `n - 1`:
1. If `i > maxReach`, index `i` is unreachable across a gap. Return `false`.
2. Update `maxReach = max(maxReach, i + nums[i])`.
3. If `maxReach >= n - 1`, return `true` early.

Because you can always take a shorter jump than `nums[i]`, every index in `[0 .. maxReach]` is reachable as one unbroken prefix. Zero backtracking, $O(n)$ time, $O(1)$ space.

### 3. Implicit BFS Layers in O(1) Space (LC 45: Jump Game II)

Now the end is guaranteed reachable, and we want the **minimum number of jumps**.

Think of **BFS** without allocating a queue. Each jump expands the reachable frontier to a contiguous index interval:
- **Layer 0 (0 jumps):** `[0 .. 0]`
- **Layer 1 (1 jump):** `[1 .. farthest_from_layer_0]`
- **Layer 2 (2 jumps):** `[farthest_from_layer_0 + 1 .. farthest_from_layer_1]`

Track two boundaries as `i` sweeps left to right:
- `curEnd`: right edge of the **current jump's layer**.
- `farthest`: right edge of the **next jump's layer**, updated via `farthest = max(farthest, i + nums[i])`.

When `i == curEnd`, we have scanned every launchpad in the current layer. Commit one jump (`++jumps`) and advance `curEnd = farthest`.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 236" class="diagram-svg" role="img" aria-label="Jump Game II BFS layers on array 2, 3, 1, 1, 4">
  <defs>
    <marker id="ch16-jmp-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch16-jmp-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <line x1="230" y1="38" x2="554" y2="38" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch16-jmp-acc)"/>
  <circle cx="230" cy="38" r="4" fill="var(--accent-color)"/>
  <line x1="230" y1="44" x2="230" y2="104" stroke="var(--accent-color)" stroke-width="1.2" stroke-opacity="0.45"/>
  <line x1="560" y1="44" x2="560" y2="104" stroke="var(--accent-color)" stroke-width="1.2" stroke-opacity="0.45"/>
  <text x="395" y="25" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">i = 1: farthest = 1 + 3 = 4 (end)</text>
  <line x1="120" y1="78" x2="334" y2="78" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch16-jmp-arr)"/>
  <circle cx="120" cy="78" r="3.5" fill="var(--text-secondary)"/>
  <line x1="120" y1="84" x2="120" y2="104" stroke="var(--text-secondary)" stroke-width="1.2" stroke-opacity="0.45"/>
  <line x1="340" y1="84" x2="340" y2="104" stroke="var(--text-secondary)" stroke-width="1.2" stroke-opacity="0.45"/>
  <text x="230" y="67" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">i = 0: farthest = 2</text>
  <rect x="82" y="106" width="76" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="120" y="134" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">2</text>
  <rect x="192" y="106" width="76" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="230" y="134" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">3</text>
  <rect x="302" y="106" width="76" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="340" y="134" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">1</text>
  <rect x="412" y="106" width="76" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.5"/>
  <text x="450" y="134" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">1</text>
  <rect x="522" y="106" width="76" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="560" y="134" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">4</text>
  <text x="120" y="170" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=0</text>
  <text x="230" y="170" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=1</text>
  <text x="340" y="170" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=2</text>
  <text x="450" y="170" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=3</text>
  <text x="560" y="170" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=4</text>
  <path d="M 84 186 L 84 196 L 156 196 L 156 186" fill="none" stroke="var(--text-secondary)" stroke-width="1.4"/>
  <text x="120" y="218" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Layer 0</text>
  <path d="M 194 186 L 194 196 L 376 196 L 376 186" fill="none" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="285" y="218" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">Layer 1 (jump 1)</text>
  <path d="M 414 186 L 414 196 L 596 196 L 596 186" fill="none" stroke="var(--text-tertiary)" stroke-width="1.4"/>
  <text x="505" y="218" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Layer 2 (jump 2)</text>
</svg>
<figcaption>Jump Game II on [2, 3, 1, 1, 4]: each commit at i == curEnd advances one implicit BFS layer until reaching index 4 in 2 jumps.</figcaption>
</figure>

**Loop bound:** Stop at `i < n - 1` rather than `i < n`. If `curEnd` already equals `n - 1`, checking `if (i == curEnd)` at `i = n - 1` would add an extra phantom jump after already reaching the destination.

### 4. Last-Occurrence Interval Expansion (LC 763: Partition Labels)

Split `s` into as many contiguous parts as possible so that each letter appears in **at most one** part, returning the part lengths.

This shares the exact frontier invariant of Jump Game II. Each character `c` has a mandatory span `[first[c], last[c]]`. If `c` is inside the current partition, that partition **cannot end** before `last[c]`.

1. **Pass 1:** Record `last[c]`, the rightmost index of every letter `'a'..'z'`.
2. **Pass 2:** Sweep `i` left to right, tracking `start` (beginning of the current part) and `end` (the maximum `last[c]` among characters seen in the current part):
   - Expand first: `end = max(end, last[s[i] - 'a'])`.
   - Then cut: if `i == end`, no character inside `[start..i]` appears again later. Record `end - start + 1` and set `start = i + 1`.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 206" class="diagram-svg" role="img" aria-label="Partition Labels merging last-occurrence spans into three partitions">
  <rect x="26" y="88" width="234" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.4"/>
  <rect x="272" y="88" width="184" height="44" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <rect x="468" y="88" width="208" height="44" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.4"/>
  <line x1="266" y1="24" x2="266" y2="168" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="462" y1="24" x2="462" y2="168" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="43" y1="38" x2="243" y2="38" stroke="var(--accent-color)" stroke-width="2.2"/>
  <circle cx="43" cy="38" r="3.5" fill="var(--accent-color)"/>
  <circle cx="243" cy="38" r="3.5" fill="var(--accent-color)"/>
  <text x="143" y="27" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">a: [0..8]</text>
  <line x1="143" y1="68" x2="218" y2="68" stroke="var(--text-secondary)" stroke-width="1.8"/>
  <circle cx="143" cy="68" r="3" fill="var(--text-secondary)"/>
  <circle cx="218" cy="68" r="3" fill="var(--text-secondary)"/>
  <text x="180" y="57" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">c: [4..7]</text>
  <line x1="289" y1="38" x2="414" y2="38" stroke="var(--text-secondary)" stroke-width="2"/>
  <circle cx="289" cy="38" r="3" fill="var(--text-secondary)"/>
  <circle cx="414" cy="38" r="3" fill="var(--text-secondary)"/>
  <text x="351" y="27" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">d: [9..14]</text>
  <line x1="314" y1="68" x2="439" y2="68" stroke="var(--text-primary)" stroke-width="1.8"/>
  <circle cx="314" cy="68" r="3" fill="var(--text-primary)"/>
  <circle cx="439" cy="68" r="3" fill="var(--text-primary)"/>
  <text x="376" y="57" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">e: [10..15]</text>
  <line x1="485" y1="38" x2="560" y2="38" stroke="var(--text-secondary)" stroke-width="1.8"/>
  <circle cx="485" cy="38" r="3" fill="var(--text-secondary)"/>
  <circle cx="560" cy="38" r="3" fill="var(--text-secondary)"/>
  <text x="522" y="27" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">h: [16..19]</text>
  <line x1="535" y1="68" x2="660" y2="68" stroke="var(--accent-color)" stroke-width="2.2"/>
  <circle cx="535" cy="68" r="3.5" fill="var(--accent-color)"/>
  <circle cx="660" cy="68" r="3.5" fill="var(--accent-color)"/>
  <text x="597" y="57" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">j: [18..23]</text>
  <text x="43" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">a</text>
  <text x="68" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">b</text>
  <text x="93" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">a</text>
  <text x="118" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">b</text>
  <text x="143" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">c</text>
  <text x="168" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">b</text>
  <text x="193" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">a</text>
  <text x="218" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">c</text>
  <text x="243" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">a</text>
  <text x="289" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">d</text>
  <text x="314" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">e</text>
  <text x="339" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">f</text>
  <text x="364" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">e</text>
  <text x="389" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">g</text>
  <text x="414" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">d</text>
  <text x="439" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">e</text>
  <text x="485" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">h</text>
  <text x="510" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i</text>
  <text x="535" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">j</text>
  <text x="560" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">h</text>
  <text x="585" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">k</text>
  <text x="610" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">l</text>
  <text x="635" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i</text>
  <text x="660" y="116" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">j</text>
  <text x="143" y="158" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">cut @ 8 (len 9)</text>
  <text x="364" y="158" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">cut @ 15 (len 7)</text>
  <text x="572" y="158" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">cut @ 23 (len 8)</text>
  <text x="350" y="190" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Overlapping spans merge implicitly without sorting → O(n) time, O(1) space</text>
</svg>
<figcaption>Partition Labels greedily cuts as soon as index i catches up to the farthest last-occurrence among all characters seen in the current part.</figcaption>
</figure>

### 5. Running-Deficit Reset Proof (LC 134: Gas Station)

On a circular track of `n` stations, station `i` grants `gas[i]` fuel and costs `cost[i]` to reach `(i + 1) % n`. Find the unique starting station that completes the circuit, or `-1`.

Define `net[i] = gas[i] - cost[i]`. Two facts give a single $O(n)$ pass:

1. **Global feasibility:** If $\sum \text{net}[i] < 0$, no start can complete the circle (total fuel is strictly less than total cost). Conversely, if $\sum \text{net}[i] \ge 0$, at least one valid start exists.
2. **Range elimination:** Suppose we start at `start` with `tank = 0`, and `i` is the **first** station where `tank < 0`. Any intermediate station `m` in `[start .. i]` was reached with `tank >= 0` left over; starting fresh at `m` with `tank = 0` gives at most that much fuel, so starting at `m` would also dip negative at or before `i`. Thus we discard the whole segment `[start .. i]` and reset `start = i + 1`, `tank = 0`.

When the loop finishes, if `total >= 0`, the surviving `start` completes the loop without wrapping around to verify: if wrapping around failed at some `j < start`, then $\text{sum}(\text{start}..n-1) + \text{sum}(0..j) < 0$, which forces the discarded middle segment `[j+1 .. start-1]` to have a strictly positive sum $\sum_{t=j+1}^{\text{start}-1} \text{net}[t] > 0$. That contradicts our reset rule, because every discarded suffix ending before `start` was negative.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 232" class="diagram-svg" role="img" aria-label="Gas Station net balance bar chart showing resets at indices 0, 1, 2 and valid start at index 3">
  <rect x="64" y="14" width="218" height="30" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="173" y="34" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">total = 0 ≥ 0 (feasible)</text>
  <line x1="64" y1="122" x2="620" y2="122" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="52" y="127" text-anchor="end" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <line x1="64" y1="68" x2="620" y2="68" stroke="var(--border-color)" stroke-width="1" stroke-opacity="0.5"/>
  <text x="52" y="73" text-anchor="end" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">+3</text>
  <line x1="64" y1="158" x2="620" y2="158" stroke="var(--border-color)" stroke-width="1" stroke-opacity="0.5"/>
  <text x="52" y="163" text-anchor="end" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">-2</text>
  <rect x="96" y="122" width="56" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="124" y="146" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">-2</text>
  <text x="124" y="182" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">reset→1</text>
  <rect x="200" y="122" width="56" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="228" y="146" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">-2</text>
  <text x="228" y="182" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">reset→2</text>
  <rect x="304" y="122" width="56" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="332" y="146" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">-2</text>
  <text x="332" y="182" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">reset→3</text>
  <line x1="384" y1="22" x2="384" y2="188" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="394" y="34" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">surviving start = 3</text>
  <rect x="412" y="68" width="56" height="54" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="440" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">+3</text>
  <text x="440" y="58" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">tank=3</text>
  <rect x="524" y="68" width="56" height="54" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="552" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">+3</text>
  <text x="552" y="58" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">tank=6</text>
  <text x="124" y="214" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=0</text>
  <text x="228" y="214" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=1</text>
  <text x="332" y="214" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=2</text>
  <text x="440" y="214" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">i=3</text>
  <text x="552" y="214" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">i=4</text>
</svg>
<figcaption>Net fuel net[i] = gas[i] - cost[i] for LC 134. Stations 0..2 drive tank negative and eliminate themselves; index 3 finishes with +6 surplus covering the earlier -6 deficit.</figcaption>
</figure>

---

## Templates (C++)

### Assign Cookies: Sort & Match (LC 455)

```cpp
// Time: O(n log n + m log m) | Space: O(1) extra (ignoring sort stack)
int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end()); // least-greedy child first
    sort(s.begin(), s.end()); // smallest cookie first
    int child = 0, cookie = 0;
    while (child < (int)g.size() && cookie < (int)s.size()) {
        if (s[cookie] >= g[child]) ++child; // cookie satisfies this child
        ++cookie;                           // either used or too small for everyone
    }
    return child;
}
```

### Jump Game I: Farthest-Reach Check (LC 55)

```cpp
// Time: O(n) | Space: O(1)
bool canJump(const vector<int>& nums) {
    int maxReach = 0;
    for (int i = 0; i < (int)nums.size(); ++i) {
        if (i > maxReach) return false;          // hit an unreachable gap
        maxReach = max(maxReach, i + nums[i]);   // expand frontier
        if (maxReach >= (int)nums.size() - 1) return true;
    }
    return true;
}
```

### Jump Game II: Implicit BFS Layers (LC 45)

```cpp
// Time: O(n) | Space: O(1)
int jump(const vector<int>& nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i < (int)nums.size() - 1; ++i) { // stop before n - 1
        farthest = max(farthest, i + nums[i]);
        if (i == curEnd) {   // finished current BFS layer → take 1 jump
            ++jumps;
            curEnd = farthest;
        }
    }
    return jumps;
}
```

### Partition Labels: Last-Occurrence Boundary (LC 763)

```cpp
// Time: O(n) | Space: O(1) (fixed 26-letter array)
vector<int> partitionLabels(const string& s) {
    int last[26] = {};
    for (int i = 0; i < (int)s.size(); ++i)
        last[s[i] - 'a'] = i;          // rightmost index where char appears

    vector<int> res;
    int start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); ++i) {
        end = max(end, last[s[i] - 'a']); // extend BEFORE checking cut
        if (i == end) {
            res.push_back(end - start + 1);
            start = i + 1;
        }
    }
    return res;
}
```

### Gas Station: Single-Pass Running Reset (LC 134)

```cpp
// Time: O(n) | Space: O(1)
int canCompleteCircuit(const vector<int>& gas, const vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); ++i) {
        int net = gas[i] - cost[i];
        total += net; // global feasibility check across whole loop
        tank += net;  // fuel carried from current candidate start
        if (tank < 0) {
            start = i + 1; // nobody in [start..i] can succeed
            tank = 0;
        }
    }
    return total >= 0 ? start : -1;
}
```

---

## Worked Walkthrough

Trace **LC 134 (Gas Station)** on `gas = [1, 2, 3, 4, 5]`, `cost = [3, 4, 5, 1, 2]`:

| `i` | `net = gas[i] - cost[i]` | `tank` after adding | `total` | Action |
|---|---|---|---|---|
| 0 | `-2` | `-2` | `-2` | `tank < 0` $\rightarrow$ `start = 1, tank = 0` |
| 1 | `-2` | `-2` | `-4` | `tank < 0` $\rightarrow$ `start = 2, tank = 0` |
| 2 | `-2` | `-2` | `-6` | `tank < 0` $\rightarrow$ `start = 3, tank = 0` |
| 3 | `+3` | `+3` | `-3` | keep `start = 3` |
| 4 | `+3` | `+6` | `0` | keep `start = 3` |

At the end of the loop, `total == 0 >= 0`, so the circuit is feasible and the answer is **`start = 3`**. Wrapping around from `3` confirms: `3 (+3)` $\rightarrow$ `4 (+6)` $\rightarrow$ `0 (+4)` $\rightarrow$ `1 (+2)` $\rightarrow$ `2 (0)` $\rightarrow$ back at `3`, staying non-negative at every step.

Quick trace of **LC 45 (Jump Game II)** on `nums = [2, 3, 1, 1, 4]` (`n - 1 = 4`, loop `i = 0..3`):

| `i` | `nums[i]` | `farthest` | `i == curEnd`? | `jumps`, `curEnd` after |
|---|---|---|---|---|
| 0 | 2 | `max(0, 2) = 2` | Yes (`0 == 0`) | `jumps = 1`, `curEnd = 2` |
| 1 | 3 | `max(2, 4) = 4` | No (`1 != 2`) | `jumps = 1`, `curEnd = 2` |
| 2 | 1 | `max(4, 3) = 4` | Yes (`2 == 2`) | `jumps = 2`, `curEnd = 4` |
| 3 | 1 | `max(4, 4) = 4` | No (`3 != 4`) | `jumps = 2`, `curEnd = 4` |

Returns **`2`**. Stopping before `i = 4` prevents counting an extra jump when `curEnd == 4`.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
|---|---|---|
| Applying greedy blindly when choices interact | Coin Change `[1, 3, 4]` for `6` yields `4+1+1` instead of `3+3` | Test a small counterexample first; switch to DP (Ch 19) if greedy fails |
| Looping `i < nums.size()` in Jump Game II | Triggers a phantom jump when `curEnd` already equals `n - 1` | Loop `i < (int)nums.size() - 1` (also returns `0` cleanly for `[x]`) |
| Single-element array `[0]` in Jump Game I/II | Already at the end; should return `true` / `0` | Both templates handle `n == 1` naturally without special cases |
| Forgetting `total >= 0` in Gas Station | Candidate `start` survives even when total gas < total cost | Return `total >= 0 ? start : -1` |
| Checking `i == end` before updating `end` in Partition Labels | Cuts prematurely before extending to `last[s[i]]` | Update `end = max(end, last[s[i] - 'a'])` **first** |
| Sorting only one array in Assign Cookies | Large cookies get wasted or greedy children block smaller ones | Sort **both** `g` and `s` ascending |
| Treating `total == 0` as infeasible in Gas Station | Exact-zero net sum still completes the circle with `0` fuel left | Use `total >= 0`, not `total > 0` |

---

## Key Takeaways

1. **Try to break your own greedy rule first:** one 3-number counterexample saves you from building on a flawed invariant.
2. **Track frontiers, not individual paths:** Jump Game I/II and Partition Labels collapse branching choices into one boundary (`maxReach` / `curEnd` / `end`).
3. **Commit at the boundary:** in both Jump Game II and Partition Labels, `i == end` marks the exact completion of the current window.
4. **Reset on negative prefix balance:** in circular accumulation (Gas Station), a negative running sum rules out every start inside `[start..i]` in one $O(1)$ reset.

---

## Problems in This Pattern

- [455. Assign Cookies](../solutions/lc-0455.md)
- [763. Partition Labels](../solutions/lc-0763.md)
- [55. Jump Game](../solutions/lc-0055.md)
- [45. Jump Game II](../solutions/lc-0045.md)
- [134. Gas Station](../solutions/lc-0134.md)
