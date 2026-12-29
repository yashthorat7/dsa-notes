# Chapter 16: Greedy

> **Pattern 16 · Exchange Argument · Stays Ahead · Frontier Sweeps**

**Greedy** commits to the locally best choice at every step and never backtracks. When provably safe, it yields $O(n)$ or $O(n\log n)$ solutions; when even one counterexample breaks it, switch to Dynamic Programming (Ch 19).

## Core Intuition

Two properties formalize every valid greedy algorithm:
1. **Greedy Choice Property:** Some optimal solution starts with the locally best move.
2. **Optimal Substructure:** Committing that move leaves a smaller copy of the same problem.

### Greedy vs DP Decision Checklist

| Check | Safe for Greedy | Switch to DP (Ch 19) |
| :--- | :--- | :--- |
| **3-element counterexample?** | None found; proof holds | Even 1 counterexample breaks rule |
| **Proof template** | Exchange argument / Stays ahead | Overlapping subproblems |
| **Future impact** | Choice strictly dominates alternatives | Early pick may trap later state |
| **Typical examples** | Fractional Knapsack, Activity Selection | Coin Change, 0/1 Knapsack |

### Classic Counterexample: When Greedy Fails

On **Coin Change** with coins `[1, 3, 4]` and target `6`, greedy takes `4 + 1 + 1` (**3 coins**), while optimal DP takes `3 + 3` (**2 coins**).

<figure class="diagram-figure diagram-wide">
<svg width="700" height="176" viewBox="0 0 700 176" class="diagram-svg" role="img" aria-label="Coin Change counterexample for coins 1, 3, 4 and amount 6 comparing greedy 4 plus 1 plus 1 against optimal 3 plus 3">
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

### Proof Templates: Exchange Argument vs Stays-Ahead

| Proof Method | Template | Typical Problems |
| :--- | :--- | :--- |
| **Exchange Argument** | Swap the first differing choice in $OPT$ for greedy's choice; show validity holds and objective is no worse | Matching, Fractional Knapsack, Huffman |
| **Stays Ahead** | By induction, greedy's partial state is always $\ge$ any optimal state (finishes earlier / reaches farther) | Activity Selection, Jump Layers, Gas Tour |

## When to Use This Pattern

| Problem Cue | Greedy Rule | When NOT to Use |
| :--- | :--- | :--- |
| Match supplies to demands | Sort both ascending; assign smallest fit | Coupled multi-dimensional caps |
| Reachability / min jumps | Track `farthest`; commit layer at `curEnd` | Variable edge costs (use BFS/DP) |
| Keep identical items grouped | Precompute `last[c]`; cut when `i == end` | Reordering allowed or weight caps |
| Circular tour with gains/costs | Reset `start = i + 1` when `tank < 0` | Multiple interacting tours |
| Maximize non-overlapping ranges | Sort by earliest end time | Weighted intervals (use DP) |

## Greedy Patterns & Implementations

### Sorting-Based Two-Pointer Matching

Sort both demand `g` and supply `s` ascending. If the smallest remaining supply satisfies the least-greedy remaining demand, pair them; otherwise discard that supply because no remaining demand can use it.

| `child` (`g`) | `cookie` (`s`) | `s >= g`? | Action |
| :---: | :---: | :---: | :--- |
| `0 (1)` | `0 (1)` | yes | match, advance both |
| `1 (2)` | `1 (1)` | no | discard cookie `1` |
| `1 (2)` | `2 (3)` | yes | match, advance both |

```cpp
int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end());                   // least-greedy child first
    sort(s.begin(), s.end());                   // smallest cookie first
    int child = 0, cookie = 0;
    while (child < static_cast<int>(g.size()) && cookie < static_cast<int>(s.size())) {
        if (s[cookie] >= g[child]) ++child;     // satisfied → next child
        ++cookie;                               // used or too small for all
    }
    return child;
}
```

**Code walkthrough:**
- **Exchange proof:** Giving a larger cookie to a less-greedy child only narrows choices for greedier children later.
- **Complexity:** $O(n\log n + m\log m)$ time · $O(1)$ extra space.

*Practice:* [455. Assign Cookies](../solutions/lc-0455.md)

### Farthest-Reach Prefix Check

Track one scalar `maxReach` — the farthest reachable index from any visited square. Because shorter jumps are always legal, `[0..maxReach]` forms one unbroken reachable prefix.

| `i` | `nums[i]` | `i > maxReach`? | `maxReach` After |
| :---: | :---: | :---: | :---: |
| `0` | `2` | no | `2` |
| `1` | `3` | no | **`4 >= n-1` → true** |

```cpp
bool canJump(const vector<int>& nums) {
    int maxReach = 0, last = static_cast<int>(nums.size()) - 1;
    for (int i = 0; i <= last; ++i) {
        if (i > maxReach) return false;         // crossed unreachable gap
        maxReach = max(maxReach, i + nums[i]);
        if (maxReach >= last) return true;      // early exit
    }
    return true;
}
```

**Code walkthrough:**
- **Unreachable gap check:** Checking `i > maxReach` before updating catches dead-end zeroes cleanly.
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [55. Jump Game](../solutions/lc-0055.md)

### Implicit BFS Layers for Minimum Jumps

Think of BFS without a queue: `curEnd` is the right edge of the current jump's layer, and `farthest` is the right edge of the next layer. When `i == curEnd`, commit one jump and advance `curEnd = farthest`.

<figure class="diagram-figure diagram-wide">
<svg width="680" height="236" viewBox="0 0 680 236" class="diagram-svg" role="img" aria-label="Jump Game II BFS layers on array 2, 3, 1, 1, 4">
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
<figcaption>Each commit at i == curEnd advances one implicit BFS layer until reaching index 4 in 2 jumps.</figcaption>
</figure>

| `i` | `nums[i]` | `farthest` | `i == curEnd`? | `jumps, curEnd` |
| :---: | :---: | :---: | :---: | :---: |
| `0` | `2` | `2` | yes | `1, 2` |
| `1` | `3` | `4` | no | `1, 2` |
| `2` | `1` | `4` | yes | **`2, 4`** |
| `3` | `1` | `4` | no | `2, 4` |

```cpp
int jump(const vector<int>& nums) {
    int jumps = 0, curEnd = 0, farthest = 0;
    for (int i = 0; i < static_cast<int>(nums.size()) - 1; ++i) {
        farthest = max(farthest, i + nums[i]);
        if (i == curEnd) {                      // finished layer → take 1 jump
            ++jumps;
            curEnd = farthest;
        }
    }
    return jumps;
}
```

**Code walkthrough:**
- **Loop bound `i < n - 1`:** Stops before the destination so landing on `curEnd == n - 1` never triggers a phantom extra jump.
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [45. Jump Game II](../solutions/lc-0045.md)

### Last-Occurrence Partition Expansion

Precompute each character's rightmost index `last[c]`. Sweep left to right extending `end = max(end, last[s[i]])`; cut a new group as soon as `i == end`.

<figure class="diagram-figure diagram-wide">
<svg width="700" height="206" viewBox="0 0 700 206" class="diagram-svg" role="img" aria-label="Partition Labels merging last-occurrence spans into three partitions">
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
<figcaption>Greedy cuts as soon as i catches up to the farthest last-occurrence among seen characters.</figcaption>
</figure>

| Group | `start..end` | Characters | Length |
| :---: | :---: | :--- | :---: |
| 1 | `0..8` | `a, b, c` | `9` |
| 2 | `9..15` | `d, e, f, g` | `7` |
| 3 | `16..23` | `h, i, j, k, l` | `8` |

```cpp
vector<int> partitionLabels(const string& s) {
    int last[26] = {};
    for (int i = 0; i < static_cast<int>(s.size()); ++i)
        last[s[i] - 'a'] = i;                   // rightmost occurrence
    vector<int> res;
    int start = 0, end = 0;
    for (int i = 0; i < static_cast<int>(s.size()); ++i) {
        end = max(end, last[s[i] - 'a']);       // extend BEFORE cut check
        if (i == end) {
            res.push_back(end - start + 1);
            start = i + 1;
        }
    }
    return res;
}
```

**Code walkthrough:**
- **Extend before cut:** Guarantees single-occurrence letters (`end == i`) emit length `1` cleanly without skipping.
- **Complexity:** $O(n)$ time · $O(1)$ space (fixed 26-letter table).

*Practice:* [763. Partition Labels](../solutions/lc-0763.md)

### Running-Deficit Reset on Circular Tours

If `total net >= 0`, a valid circular start exists. Whenever running `tank` drops below `0` at station `i`, no station inside `[start..i]` could succeed (each began with $\ge 0$ carried fuel), so discard the entire range and reset `start = i + 1, tank = 0`.

<figure class="diagram-figure diagram-wide">
<svg width="680" height="232" viewBox="0 0 680 232" class="diagram-svg" role="img" aria-label="Gas Station net balance bar chart showing resets at indices 0, 1, 2 and valid start at index 3">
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
<figcaption>Stations 0..2 drive tank negative and eliminate themselves; index 3 covers the earlier -6 deficit with +6 surplus.</figcaption>
</figure>

| `i` | `net` | `tank` | `total` | Action |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `-2` | `-2` | `-2` | reset `start=1, tank=0` |
| `1` | `-2` | `-2` | `-4` | reset `start=2, tank=0` |
| `2` | `-2` | `-2` | `-6` | reset `start=3, tank=0` |
| `3` | `+3` | `+3` | `-3` | keep `start=3` |
| `4` | `+3` | `+6` | `0` | **`total >= 0` → return `3`** |

```cpp
int canCompleteCircuit(const vector<int>& gas, const vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < static_cast<int>(gas.size()); ++i) {
        int net = gas[i] - cost[i];
        total += net;                           // global feasibility
        tank += net;                            // fuel from candidate start
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total >= 0 ? start : -1;
}
```

**Code walkthrough:**
- **Use `total >= 0`:** Exact-zero net sum still completes the circuit with `0` fuel remaining.
- **Complexity:** $O(n)$ time · $O(1)$ space.

*Practice:* [134. Gas Station](../solutions/lc-0134.md)

### Activity Selection (Earliest-Finish Greedy)

Sort intervals by **earliest end time** and keep each interval starting at or after `lastEnd` (stays-ahead proof; identical rule to [Ch 6 Non-Overlapping Intervals](chapter-6.md#non-overlapping-intervals)).

| Interval | `start >= lastEnd`? | Action | `lastEnd` |
| :---: | :---: | :--- | :---: |
| `(1, 3)` | yes | keep (`1`) | `3` |
| `(2, 4)` | `2 < 3` no | drop | `3` |
| `(3, 5)` | `3 >= 3` yes | keep (`2`) | `5` |

```cpp
int maxNonOverlapping(vector<pair<int, int>>& intervals) {
    sort(intervals.begin(), intervals.end(),
         [](const auto& a, const auto& b) { return a.second < b.second; });
    int count = 0, lastEnd = INT_MIN;
    for (auto [start, end] : intervals) {
        if (start >= lastEnd) { ++count; lastEnd = end; }
    }
    return count;
}
```

**Code walkthrough:**
- **Stays-ahead proof:** Earliest end leaves the widest remaining timeline for every future choice.
- **Complexity:** $O(n\log n)$ time · $O(1)$ extra space.

### Fractional Knapsack (Value-Density Order)

When items are **divisible**, sort by `value / weight` ratio descending and pack whole items until only a fraction fits (exchange-argument proof).

| Item `{val, wt}` | Ratio | Taken | `totalVal` |
| :---: | :---: | :---: | :---: |
| `{60, 10}` | `6.0` | `10` | `60` |
| `{100, 20}` | `5.0` | `20` | `160` |
| `{120, 30}` | `4.0` | `20` (rem) | **`240`** |

```cpp
double fractionalKnapsack(int cap, vector<pair<double, double>>& items) {
    sort(items.begin(), items.end(), [](const auto& a, const auto& b) {
        return (a.first / a.second) > (b.first / b.second);
    });
    double totalVal = 0.0, rem = cap;
    for (auto [val, wt] : items) {
        if (rem <= 0) break;
        double take = min(wt, rem);
        totalVal += take * (val / wt);
        rem -= take;
    }
    return totalVal;
}
```

**Code walkthrough:**
- **Divisible items only:** For indivisible 0/1 Knapsack, greedy fails — use DP (Ch 19).
- **Complexity:** $O(n\log n)$ time · $O(1)$ extra space.

### Huffman Coding Cost (Min-Heap Merge)

Repeatedly merge the two lowest-frequency symbols in a min-heap (Ch 15) to produce an optimal prefix-free binary code minimizing total weighted message bits.

| Merge Step | Popped Pair | Sum | Added Cost | Running Total |
| :---: | :---: | :---: | :---: | :---: |
| 1 | `5, 9` | `14` | `14` | `14` |
| 2 | `12, 13` | `25` | `25` | `39` |
| 3 | `14, 16` | `30` | `30` | `69` |
| 4 | `25, 30` | `55` | `55` | `124` |
| 5 | `45, 55` | `100` | `100` | **`224`** |

```cpp
long long huffmanTotalBits(const vector<long long>& freqs) {
    if (freqs.size() <= 1) return freqs.empty() ? 0 : freqs[0];
    priority_queue<long long, vector<long long>, greater<long long>> pq(freqs.begin(), freqs.end());
    long long totalBits = 0;
    while (pq.size() > 1) {
        long long a = pq.top(); pq.pop();
        long long b = pq.top(); pq.pop();
        totalBits += a + b;                     // depth contribution of subtree
        pq.push(a + b);
    }
    return totalBits;
}
```

**Code walkthrough:**
- **Why sum equals total bits:** Every merge adds `1` bit to all symbols inside both merged subtrees, so summing merged weights equals $\sum \text{freq}_i \cdot \text{depth}_i$.
- **Complexity:** $O(n\log n)$ time · $O(n)$ heap space.

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Blind greedy when choices interact | Coins `[1,3,4]`, target `6` → `4+1+1` vs `3+3` | Hunt a 3-element counterexample first |
| Looping `i < nums.size()` in min-jumps | Phantom extra jump when `curEnd == n - 1` | Loop `i < n - 1` |
| Missing `total >= 0` in circular tour | Candidate survives even when infeasible | Return `total >= 0 ? start : -1` |
| Cutting before extending `end` in partition | Cuts prematurely before seeing `last[c]` | Update `end = max(end, last[s[i]])` first |
| Sorting only one list in matching | Wastes large supplies or blocks small ones | Sort **both** demand and supply ascending |

## Key Takeaways

1. **Try to break your own rule first:** one 3-number counterexample catches non-greedy traps immediately.
2. **Track frontiers, not branches:** `maxReach`, `curEnd`, and `end` collapse exponential search into one pass.
3. **Reset on negative prefix balance:** a dipping tank eliminates an entire segment in $O(1)$.
4. **Match proof to structure:** stays-ahead for earliest-finish/farthest-reach; exchange argument for ratios and Huffman.

## Problems in This Pattern

- [455. Assign Cookies](../solutions/lc-0455.md)
- [763. Partition Labels](../solutions/lc-0763.md)
- [55. Jump Game](../solutions/lc-0055.md)
- [45. Jump Game II](../solutions/lc-0045.md)
- [134. Gas Station](../solutions/lc-0134.md)
