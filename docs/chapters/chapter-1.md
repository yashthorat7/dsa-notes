# Chapter 1: Arrays & Math

> **Pattern 1 · 10 Problems · 8 Easy · 2 Medium**

Arrays are contiguous blocks of memory sitting side by side, and nearly every interview algorithm builds on how fast you scan, rearrange, and reason about them. This chapter pairs array fundamentals with three lightweight math tools: digit extraction, Roman numeral comparison, and bitwise XOR tricks. For the full STL and complexity reference, see [Chapter 0](chapter-0.md).

## Core Intuition

Think of an array as a row of numbered lockers in a hallway. Because every locker has the exact same width and sits right next to the previous one, you do not have to walk past lockers `0, 1, 2` to open locker `3`. You jump straight to `base + 3 * size` in $O(1)$ time. That physical layout explains both the **strength** of arrays (instant random access, strong CPU cache locality) and their **weakness** (inserting or deleting in the middle shifts every later element by one, costing $O(n)$).

<figure class="diagram-figure diagram-wide">
<svg width="680" viewBox="0 0 680 195" class="diagram-svg" role="img" aria-label="Contiguous array memory layout showing O(1) index address calculation base plus i times 4">
  <defs>
    <marker id="ch01-mem-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="340" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Contiguous Memory: address(nums[i]) = base + i × sizeof(int)</text>
  <rect x="82" y="60" width="86" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <rect x="168" y="60" width="86" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <rect x="254" y="60" width="86" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <rect x="340" y="60" width="86" height="48" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="2"/>
  <rect x="426" y="60" width="86" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <rect x="512" y="60" width="86" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="125" y="90" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">4</text>
  <text x="211" y="90" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">7</text>
  <text x="297" y="90" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">2</text>
  <text x="383" y="90" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="700" fill="var(--text-primary)">9</text>
  <text x="469" y="90" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">5</text>
  <text x="555" y="90" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600" fill="var(--text-primary)">1</text>
  <text x="125" y="50" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">i=0</text>
  <text x="211" y="50" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">i=1</text>
  <text x="297" y="50" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">i=2</text>
  <text x="383" y="50" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">i=3</text>
  <text x="469" y="50" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">i=4</text>
  <text x="555" y="50" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">i=5</text>
  <text x="125" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1000</text>
  <text x="211" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1004</text>
  <text x="297" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1008</text>
  <text x="383" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">1012</text>
  <text x="469" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1016</text>
  <text x="555" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1020</text>
  <path d="M 125 140 C 125 166, 383 166, 383 140" fill="none" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch01-mem-arrow)"/>
  <text x="254" y="182" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Direct O(1) jump: 1000 + 3 × 4 = 1012</text>
</svg>
<figcaption>Each 4-byte integer sits immediately after the previous one, enabling instant O(1) index arithmetic.</figcaption>
</figure>

**Why brute force falls short:** Naive code often recomputes work it already did, such as re-summing `nums[0..i]` for every index, shifting the whole array by 1 step $k$ times to rotate, or converting numbers to strings just to read digits. Every technique here replaces repeated work with a single pass and $O(1)$ extra memory.

---

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Running total or cumulative stat at every index | Accumulate in one pass (`running += nums[i]`) | Dynamic point updates ($\rightarrow$ Fenwick / Segment Tree) |
| Longest unbroken streak of a condition | Maintain `streak` + `best`, reset on failure | Gaps or replacements allowed ($\rightarrow$ Sliding Window) |
| Remove/compact items in a **sorted** array in $O(1)$ space | `slow` write pointer + `fast` scan pointer | Unsorted array where order does not matter (swap with back) |
| Rotate an array right/left by $k$ steps in $O(1)$ space | Three reversals after `k %= n` | When mutating the input array is forbidden |
| Inspect, reverse, or test symmetry of integer digits | `% 10` and `/ 10` with overflow guard | Number exceeds 64-bit integer range (treat as string) |
| Pairs cancel out, or one number missing from $0\dots n$ | XOR cancellation (`a ^ a == 0`) | Duplicates appear 3+ times (bit count mod 3 or hashing) |
| Count `1`-bits in an integer | Brian Kernighan `n &= (n - 1)` | Bit counts needed for every `0..n` (use DP) |

---

## Deep Concepts

### 1. Single-Pass Traversal: Running Sums & Streaks

The two core linear-scan state machines update a single accumulator as `i` walks left to right:

- **Running Sum (`1480`):** `sum(0..i)` equals `sum(0..i-1) + nums[i]`. Instead of re-adding from index `0` every time ($O(n^2)$), reuse the previous cell: `nums[i] += nums[i - 1]` (or write into a new vector if the caller needs the original intact). Chapter 4 builds full Prefix Sum patterns on top of this idea.
- **Consecutive Streak (`485`):** Keep two integers: `curr` (run ending at `i`) and `best` (longest run seen). When `nums[i] == 1`, increment `curr` and update `best = max(best, curr)`. When `nums[i] == 0`, reset `curr = 0`. Never update `best` only inside the `else` branch, or an array ending in `1`s loses its final streak.

### 2. In-Place Array Manipulation: Compaction & Rotation

#### Read/Write Compaction (`26. Remove Duplicates from Sorted Array`)

Because the input is sorted, duplicates sit next to each other. Instead of deleting duplicates and shifting the tail left every time ($O(n^2)$), split the job across two indices:

- `slow` marks the **last unique value written** so far.
- `fast` **reads ahead** for the next value strictly different from `nums[slow]`.

Whenever `nums[fast] != nums[slow]`, advance `slow` and write `nums[slow] = nums[fast]`. Everything in `[0..slow]` stays sorted and unique, and the unique count is `slow + 1` (guarding `nums.empty()` up front).

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 248" class="diagram-svg" role="img" aria-label="Slow and fast pointer compaction trace on sorted array 1, 1, 2, 2, 3">
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">In-Place Compaction: nums = [1, 1, 2, 2, 3]</text>
  <text x="20" y="68" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">f=1 (skip)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="160" y="44" width="66" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="232" y="44" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
    <rect x="304" y="44" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="376" y="44" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="448" y="44" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <text x="193" y="69" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="265" y="69" text-anchor="middle" fill="var(--text-secondary)">1</text>
    <text x="337" y="69" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="409" y="69" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="481" y="69" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="193" y="99" text-anchor="middle" fill="var(--accent-color)">s</text>
    <text x="265" y="99" text-anchor="middle" fill="var(--text-secondary)">f</text>
  </g>
  <text x="534" y="68" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">nums[f] == nums[s]</text>
  <text x="20" y="138" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">f=2 (copy)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="160" y="114" width="66" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.3"/>
    <rect x="232" y="114" width="66" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.24" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="304" y="114" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
    <rect x="376" y="114" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="448" y="114" width="66" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <text x="193" y="139" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="265" y="139" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="337" y="139" text-anchor="middle" fill="var(--text-secondary)">2</text>
    <text x="409" y="139" text-anchor="middle" fill="var(--text-secondary)">2</text>
    <text x="481" y="139" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="265" y="169" text-anchor="middle" fill="var(--accent-color)">s</text>
    <text x="337" y="169" text-anchor="middle" fill="var(--text-secondary)">f</text>
  </g>
  <text x="534" y="138" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">write 2 at s = 1</text>
  <text x="20" y="208" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">f=4 (copy)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="160" y="184" width="66" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.3"/>
    <rect x="232" y="184" width="66" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.3"/>
    <rect x="304" y="184" width="66" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.24" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="376" y="184" width="66" height="38" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="448" y="184" width="66" height="38" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <text x="193" y="209" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="265" y="209" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="337" y="209" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="409" y="209" text-anchor="middle" fill="var(--text-tertiary)">2</text>
    <text x="481" y="209" text-anchor="middle" fill="var(--text-tertiary)">3</text>
    <text x="337" y="239" text-anchor="middle" fill="var(--accent-color)">s=2</text>
    <text x="481" y="239" text-anchor="middle" fill="var(--text-secondary)">f=4</text>
  </g>
  <text x="534" y="208" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">unique len = s + 1 = 3</text>
</svg>
<figcaption>Invariant: indices [0..s] always hold the unique sorted elements discovered so far; trailing slots beyond s are ignored.</figcaption>
</figure>

#### Three-Reversal Rotation (`189. Rotate Array`)

Placing element `i` at `(i + k) % n` in a temporary array takes $O(n)$ extra space. Cyclic replacements use $O(1)$ space, but require care when `gcd(n, k) > 1`.

The cleanest $O(1)$-space method is **three reversals**. After `k %= n`, split the array into block $A$ (first $n - k$ items) and block $B$ (last $k$ items). We want $AB \rightarrow BA$:

1. Reverse everything: $(AB)^R = B^R A^R$.
2. Reverse `[0, k)`: $B$ flips right-side up.
3. Reverse `[k, n)`: $A$ flips right-side up, leaving $BA$.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 246" class="diagram-svg" role="img" aria-label="Three reversal array rotation on 1,2,3,4,5,6,7 with k equals 3">
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Rotate Right by k = 3 via Three Reversals</text>
  <g font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">
    <text x="16" y="66">Start</text>
    <text x="16" y="114">1. Rev all</text>
    <text x="16" y="162">2. Rev [0, k)</text>
    <text x="16" y="210">3. Rev [k, n)</text>
  </g>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="168" y="42" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="230" y="42" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="292" y="42" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="354" y="42" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="424" y="42" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="486" y="42" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="548" y="42" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <text x="197" y="66" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="259" y="66" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="321" y="66" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="383" y="66" text-anchor="middle" fill="var(--text-primary)">4</text>
    <text x="453" y="66" text-anchor="middle" fill="var(--text-primary)">5</text>
    <text x="515" y="66" text-anchor="middle" fill="var(--text-primary)">6</text>
    <text x="577" y="66" text-anchor="middle" fill="var(--text-primary)">7</text>
    <text x="624" y="66" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">A | B</text>
    <rect x="168" y="90" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="230" y="90" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="292" y="90" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
    <rect x="362" y="90" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="424" y="90" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="486" y="90" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="548" y="90" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="197" y="114" text-anchor="middle" fill="var(--text-primary)">7</text>
    <text x="259" y="114" text-anchor="middle" fill="var(--text-primary)">6</text>
    <text x="321" y="114" text-anchor="middle" fill="var(--text-primary)">5</text>
    <text x="391" y="114" text-anchor="middle" fill="var(--text-primary)">4</text>
    <text x="453" y="114" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="515" y="114" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="577" y="114" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="624" y="114" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">rev(B) | rev(A)</text>
    <rect x="168" y="138" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="230" y="138" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="292" y="138" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="362" y="138" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="424" y="138" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="486" y="138" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="548" y="138" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="197" y="162" text-anchor="middle" fill="var(--text-primary)">5</text>
    <text x="259" y="162" text-anchor="middle" fill="var(--text-primary)">6</text>
    <text x="321" y="162" text-anchor="middle" fill="var(--text-primary)">7</text>
    <text x="391" y="162" text-anchor="middle" fill="var(--text-primary)">4</text>
    <text x="453" y="162" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="515" y="162" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="577" y="162" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="624" y="162" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">B | rev(A)</text>
    <rect x="168" y="186" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="230" y="186" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="292" y="186" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="362" y="186" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
    <rect x="424" y="186" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
    <rect x="486" y="186" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
    <rect x="548" y="186" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
    <text x="197" y="210" text-anchor="middle" fill="var(--text-primary)">5</text>
    <text x="259" y="210" text-anchor="middle" fill="var(--text-primary)">6</text>
    <text x="321" y="210" text-anchor="middle" fill="var(--text-primary)">7</text>
    <text x="391" y="210" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="453" y="210" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="515" y="210" text-anchor="middle" fill="var(--text-primary)">3</text>
    <text x="577" y="210" text-anchor="middle" fill="var(--text-primary)">4</text>
    <text x="624" y="210" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">B | A</text>
  </g>
</svg>
<figcaption>Each element is swapped at most twice, giving O(n) time and O(1) extra space.</figcaption>
</figure>

### 3. Digit Math, Overflow Guards & Roman Numerals

#### Peeling & Building Digits (`7. Reverse Integer`, `9. Palindrome Number`)

Peel the rightmost base-10 digit with `d = x % 10` and drop it with `x /= 10`. Push it onto the reversed value with `rev = rev * 10 + d`. Because C++ `%` preserves the dividend's sign (`-123 % 10 == -3`), the same loop works for negative numbers.

Because signed `int` overflow is undefined behavior in C++, you cannot compute `rev * 10 + d` first and check afterward. Guard **one step early** against $[-2{,}147{,}483{,}648,\; 2{,}147{,}483{,}647]$:

- Positive limit: `rev > INT_MAX / 10` (or `rev == INT_MAX / 10 && d > 7`).
- Negative limit: `rev < INT_MIN / 10` (or `rev == INT_MIN / 10 && d < -8`).

For **Palindrome Number (`9`)**, reverse **only the second half** until `x <= rev`. Reject negative numbers and non-zero numbers ending in `0` up front (like `10`). At loop exit:
- Even digit count (e.g., `1221` $\rightarrow$ `x = 12, rev = 12`): check `x == rev`.
- Odd digit count (e.g., `12321` $\rightarrow$ `x = 12, rev = 123`): drop the middle digit with `x == rev / 10`.

#### Roman Numerals: The Subtractive Rule (`13. Roman to Integer`)

Roman numerals add left to right (`I=1, V=5, X=10, L=50, C=100, D=500, M=1000`), except whenever a **smaller** symbol sits directly before a **larger** symbol (`IV`, `IX`, `XL`, `XC`, `CD`, `CM`), it **subtracts** instead of adding:

| Pair | Normal vs. Subtractive | Rule Result |
| :--- | :--- | :--- |
| `VI` | `val('V') = 5 >= val('I') = 1` | `+5 + 1 = 6` |
| `IV` | `val('I') = 1 < val('V') = 5` | `-1 + 5 = 4` |
| `MCM` | `1000 >= 100`, then `100 < 1000`, then `+1000` | `+1000 - 100 + 1000 = 1900` |

### 4. XOR Identities & Brian Kernighan's Bit Trick

XOR ($\oplus$) obeys three algebraic laws:

1. **Self-cancellation:** $a \oplus a = 0$
2. **Identity:** $a \oplus 0 = a$
3. **Commutative and associative:** grouping and order do not change the result.

- **Single Number (`136`):** Paired values cancel to `0`, leaving the lone survivor: $4 \oplus 1 \oplus 2 \oplus 1 \oplus 2 = 4$.
- **Missing Number (`268`):** XOR every index $0 \dots n$ with every value in `nums`. Every present number cancels; only the missing number remains, with zero overflow risk compared to $\frac{n(n+1)}{2}$.

#### Counting Set Bits (`191. Number of 1 Bits`)

Instead of checking all 32 bit positions, **Brian Kernighan's trick** loops once **per `1`-bit**:

$$n \leftarrow n \mathbin{\&} (n - 1)$$

Subtracting `1` borrows from the rightmost `1`-bit, flipping that `1` to `0` and every trailing `0` to `1` while leaving higher bits untouched. Bitwise-ANDing `n` with `n - 1` clears that lowest `1`-bit and all trailing bits.

<figure class="diagram-figure diagram-wide">
<svg width="680" viewBox="0 0 680 215" class="diagram-svg" role="img" aria-label="Brian Kernighan bit trick clearing the rightmost set bit of binary 110100">
  <text x="340" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Brian Kernighan: n &amp; (n - 1) Clears the Lowest Set Bit</text>
  <text x="242" y="54" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">unchanged prefix</text>
  <text x="444" y="54" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">cleared rightmost 1 &amp; suffix</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <text x="24" y="90" fill="var(--text-secondary)">n</text>
    <text x="24" y="136" fill="var(--text-secondary)">n - 1</text>
    <text x="24" y="186" font-weight="700" fill="var(--accent-color)">n &amp; (n-1)</text>
    <rect x="148" y="66" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="212" y="66" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="276" y="66" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="66" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="404" y="66" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="468" y="66" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="177" y="90" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="241" y="90" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="305" y="90" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="369" y="90" text-anchor="middle" fill="var(--accent-color)">1</text>
    <text x="433" y="90" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="497" y="90" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="548" y="90" fill="var(--text-tertiary)">= 52</text>
    <rect x="148" y="112" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="212" y="112" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="276" y="112" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="112" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--accent-color)" stroke-width="1.6"/>
    <rect x="404" y="112" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="468" y="112" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="177" y="136" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="241" y="136" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="305" y="136" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="369" y="136" text-anchor="middle" fill="var(--text-secondary)">0</text>
    <text x="433" y="136" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="497" y="136" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="548" y="136" fill="var(--text-tertiary)">= 51</text>
    <line x1="142" y1="156" x2="534" y2="156" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="148" y="164" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="212" y="164" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="276" y="164" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="164" width="58" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="404" y="164" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="468" y="164" width="58" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="177" y="188" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="241" y="188" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="305" y="188" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="369" y="188" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="433" y="188" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="497" y="188" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="548" y="188" fill="var(--text-tertiary)">= 48</text>
  </g>
</svg>
<figcaption>Borrowing in n - 1 flips the lowest 1-bit and all trailing zeros; bitwise AND wipes out that 1-bit.</figcaption>
</figure>

---

## Templates (C++)

### Reverse-Based Array Rotation

*Time: $O(n)$ · Space: $O(1)$*

```cpp
void rotate(vector<int>& nums, int k) {
    int n = nums.size();
    if (n == 0) return;
    k %= n;                                 // full rotations do nothing
    reverse(nums.begin(), nums.end());      // AB  → B^R A^R
    reverse(nums.begin(), nums.begin() + k);// B^R → B
    reverse(nums.begin() + k, nums.end());  // A^R → A  (result: BA)
}
```

### Safe 32-Bit Integer Reversal

*Time: $O(\log_{10} |x|)$ · Space: $O(1)$*

```cpp
int reverseInt(int x) {
    int rev = 0;
    while (x != 0) {
        int d = x % 10;                     // preserves sign in C++
        x /= 10;
        if (rev > INT_MAX / 10 || (rev == INT_MAX / 10 && d > 7)) return 0;
        if (rev < INT_MIN / 10 || (rev == INT_MIN / 10 && d < -8)) return 0;
        rev = rev * 10 + d;                 // safe after early overflow check
    }
    return rev;
}
```

### Half-Number Palindrome Check

*Time: $O(\log_{10} x)$ · Space: $O(1)$*

```cpp
bool isPalindrome(int x) {
    if (x < 0 || (x % 10 == 0 && x != 0)) return false;
    int revHalf = 0;
    while (x > revHalf) {                   // stop once we cross the middle
        revHalf = revHalf * 10 + x % 10;
        x /= 10;
    }
    return x == revHalf || x == revHalf / 10; // even vs odd digit count
}
```

### Set Bit Count (Brian Kernighan)

*Time: $O(\text{number of 1-bits})$ · Space: $O(1)$*

```cpp
int countBits(uint32_t n) {                 // unsigned avoids signed UB
    int count = 0;
    while (n != 0) {
        n &= (n - 1);                       // erase lowest set bit
        ++count;
    }
    return count;
}
```

---

## Worked Walkthrough

Find the missing number in `nums = [3, 0, 1]` ($n = 3$) using XOR cancellation. Seed `x = n = 3` so every index `0..n` appears:

| Step | `i` | `nums[i]` | Operation | `x` (dec) | `x` (bin) | Cancellation Note |
| :--- | :---: | :---: | :--- | :---: | :---: | :--- |
| Init | | | `x = n` | `3` | `11` | Starts with top index `3` |
| 1 | `0` | `3` | `x ^= 0 ^ 3` | `0` | `00` | `3` cancels initial `3` |
| 2 | `1` | `0` | `x ^= 1 ^ 0` | `1` | `01` | `0` cancels index `0` |
| 3 | `2` | `1` | `x ^= 2 ^ 1` | `2` | `10` | `1` cancels index `1` |

**Result:** `2`, the only integer in `[0, 3]` without a partner to cancel it. $O(n)$ time, $O(1)$ space, zero overflow risk.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Rotating by $k \ge n$ or empty array | `nums.begin() + k` walks out of bounds | Guard `n == 0` and compute `k %= n` first |
| Updating `best` streak only on `0` | Misses longest run when array ends in `1` | Update `best = max(best, curr)` each time `curr` increments |
| Signed overflow in `rev * 10 + d` | Checking *after* multiplying is UB in C++ | Compare `rev` against `INT_MAX / 10` and `INT_MIN / 10` **before** |
| Trailing zero in palindrome check (`10`, `100`) | Reversing half yields `x = 0, revHalf = 1` or false match | Reject `x < 0 \|\| (x % 10 == 0 && x != 0)` up front |
| `n * (n + 1) / 2` in 32-bit `int` | Overflows when $n \ge 65{,}536$ | Cast to `long long` or prefer XOR cancellation |
| Signed `n` in `n &= (n - 1)` | `INT_MIN - 1` is signed underflow UB | Cast parameter to `uint32_t` |
| Roman numeral last character bounds | Reading `s[i + 1]` at `i == s.size() - 1` | Check `i + 1 < s.size() && val(s[i]) < val(s[i + 1])` |

---

## Key Takeaways

1. **Reuse previous work:** Running sums and streaks turn $O(n^2)$ nested loops into single $O(n)$ passes.
2. **Respect 32-bit limits:** Guard *before* multiplying by 10, cast to `uint32_t` for bit tricks, and prefer XOR over Gauss sums.
3. **Three reversals rotate in place:** Flipping the whole array and both halves achieves cyclic shifts in $O(n)$ time and $O(1)$ space.
4. **Understand the bit borrow:** `n &= (n - 1)` clears the rightmost `1`-bit because subtracting `1` flips only that bit and its trailing `0`s.

---

## Problems in This Pattern

- [1480. Running Sum of 1d Array](../solutions/lc-1480.md)
- [485. Max Consecutive Ones](../solutions/lc-0485.md)
- [136. Single Number](../solutions/lc-0136.md)
- [26. Remove Duplicates from Sorted Array](../solutions/lc-0026.md)
- [189. Rotate Array](../solutions/lc-0189.md)
- [9. Palindrome Number](../solutions/lc-0009.md)
- [7. Reverse Integer](../solutions/lc-0007.md)
- [13. Roman to Integer](../solutions/lc-0013.md)
- [268. Missing Number](../solutions/lc-0268.md)
- [191. Number of 1 Bits](../solutions/lc-0191.md)
