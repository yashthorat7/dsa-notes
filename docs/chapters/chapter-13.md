# Chapter 13: Recursion & Backtracking

> **Pattern 13 · 10 Problems · 1 Easy · 9 Medium**

**Recursion** delegates smaller copies of a problem to the call stack, while **backtracking** explores a decision tree systematically and undoes each choice upon return so sibling branches start cleanly (**choose $\rightarrow$ explore $\rightarrow$ unchoose**).

## Core Intuition

A recursive function has two parts: a **base case** for the smallest trivial input, and a **recursive step** that shrinks the input strictly toward the base case and trusts the smaller call to return the right answer.

Backtracking uses recursion depth as a variable number of nested loops: each call picks one choice, recurses to extend it, and pops/restores the state right after returning.

---

## When to Use This Pattern

| Problem Cue | Approach | When NOT to Use |
| :--- | :--- | :--- |
| Recurrence $f(n)$ built from smaller $f(k)$ | Divide & conquer / recursion (or iterate/memoize) | Overlapping subproblems without memo (`fib(n)` is $O(2^n)$) |
| Return **all** subsets / combinations / permutations / cuts | Backtracking with `path` + `push_back` / `pop_back` | Only count or optimal value needed with overlapping states ($\rightarrow$ DP) |
| Generate only **valid** strings (`()` pairs, phone combos) | Build prefix + prune invalid branches early | Post-filtering all $2^{2n}$ strings wastes exponential work |
| Path exists on a 2D board without reusing cells | Grid DFS with in-place mark & restore | Shortest path in unweighted grid ($\rightarrow$ BFS, Ch 18) |
| Small bounds ($n \le 20$ or grid side $\le 6$ to $10$) | Strong cue for exponential search with pruning | $n \ge 100$ requires DP, greedy, or math |

---

## Deep Concepts

### 1. Recursion Anatomy, Call-Stack Trade-offs & Recurrence Trees

> **Level: Core**

**Recursion vs. Iteration:**

| Factor | Recursion | Explicit Stack / Loop |
| :--- | :--- | :--- |
| **Memory** | Implicit call-stack frames ($O(\text{depth})$) | Heap stack or $O(1)$ locals |
| **Overflow Risk** | Stack overflow if depth $> 10^4\text{–}10^5$ | Safe up to RAM limit |
| **Best Fit** | Trees, backtracking, divide & conquer | Linear scans, deep skewed chains |

Every recursive algorithm defines a **recurrence relation** whose total cost is `(nodes) × (work per node)`:

| Recurrence | Tree Shape | Time | Classic Example |
| :--- | :--- | :--- | :--- |
| $T(n) = T(n-1) + O(1)$ | Single chain, depth $n$ | $O(n)$ | Factorial, linked-list DFS |
| $T(n) = T(n/2) + O(1)$ | Single chain, depth $\log n$ | $O(\log n)$ | Binary search, `myPow(x, n)` |
| $T(n) = 2T(n/2) + O(n)$ | $\log n$ levels, $O(n)$ work/level | $O(n \log n)$ | Merge sort |
| $T(n) = 2T(n-1) + O(1)$ | Binary tree, depth $n$ | $O(2^n)$ | Naive `fib(n)`, Subsets |
| $T(n) = n \cdot T(n-1) + O(1)$ | Shrinking fan-out $n, n-1, \dots$ | $O(n!)$ | Permutations, N-Queens |

(For the formal **Master Theorem** on divide-and-conquer recurrences, see [Chapter 0](chapter-0.md).)

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 184" class="diagram-svg" role="img" aria-label="Comparison of recursion tree shapes: linear O(n), halving O(log n), and branching O(2^n)">
  <rect x="14" y="14" width="234" height="156" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="131" y="38" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Linear: T(n-1)+1</text>
  <line x1="131" y1="62" x2="131" y2="128" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <circle cx="131" cy="62" r="10" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="131" cy="95" r="10" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <circle cx="131" cy="128" r="10" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="131" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">depth n → O(n)</text>
  <rect x="273" y="14" width="234" height="156" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="390" y="38" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Halving: T(n/2)+1</text>
  <line x1="390" y1="62" x2="390" y2="128" stroke="var(--accent-color)" stroke-width="1.6"/>
  <circle cx="390" cy="62" r="10" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="390" cy="95" r="10" fill="var(--bg-primary)" stroke="var(--accent-color)"/>
  <circle cx="390" cy="128" r="10" fill="var(--bg-primary)" stroke="var(--accent-color)"/>
  <text x="390" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">depth log n → O(log n)</text>
  <rect x="532" y="14" width="234" height="156" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="649" y="38" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Branching: 2T(n-1)+1</text>
  <line x1="649" y1="62" x2="604" y2="95" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="649" y1="62" x2="694" y2="95" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="604" y1="95" x2="582" y2="128" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="604" y1="95" x2="626" y2="128" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="694" y1="95" x2="672" y2="128" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="694" y1="95" x2="716" y2="128" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <circle cx="649" cy="62" r="9" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.5"/>
  <circle cx="604" cy="95" r="8" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <circle cx="694" cy="95" r="8" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <circle cx="582" cy="128" r="7" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <circle cx="626" cy="128" r="7" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <circle cx="672" cy="128" r="7" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <circle cx="716" cy="128" r="7" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="649" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2^n nodes → O(2^n)</text>
</svg>
<figcaption>Branching factor b and depth d dictate recursion cost: single halving chains stay logarithmic, while unmemoized binary trees explode exponentially.</figcaption>
</figure>

In **Pow(x, n) (`LC 50`)**, halving the exponent reaches `0` in $\lfloor \log_2 |n| \rfloor + 1$ steps:

$$x^n = \begin{cases} (x^{n/2})^2 & \text{if } n \text{ is even} \\ x \cdot (x^{n/2})^2 & \text{if } n \text{ is odd} \end{cases}$$

Iterative binary exponentiation runs in **$O(\log |n|)$ time and $O(1)$ space** by inspecting the lowest bit `exp & 1`, squaring `x *= x`, and shifting `exp >>= 1`. Widen `int n` to `long long exp = n` before negating so `n = INT_MIN` never overflows.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 218" class="diagram-svg" role="img" aria-label="Binary exponentiation call chain halving myPow(2, 10) down to base case 0 in O(log n) steps">
  <defs>
    <marker id="ch13-pow-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch13-pow-ret" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--text-tertiary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Call Stack for myPow(2, 10): 5 Frames Instead of 10 Loops</text>
  <rect x="16" y="46" width="128" height="58" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="80" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">pow(2,10)</text>
  <text x="80" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">even: h*h</text>
  <line x1="146" y1="75" x2="168" y2="75" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch13-pow-arr)"/>
  <rect x="172" y="46" width="124" height="58" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="234" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">pow(2,5)</text>
  <text x="234" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">odd: 2*h*h</text>
  <line x1="298" y1="75" x2="320" y2="75" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch13-pow-arr)"/>
  <rect x="324" y="46" width="124" height="58" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="386" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">pow(2,2)</text>
  <text x="386" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">even: h*h</text>
  <line x1="450" y1="75" x2="472" y2="75" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch13-pow-arr)"/>
  <rect x="476" y="46" width="124" height="58" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="538" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">pow(2,1)</text>
  <text x="538" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">odd: 2*h*h</text>
  <line x1="602" y1="75" x2="624" y2="75" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch13-pow-arr)"/>
  <rect x="628" y="46" width="132" height="58" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="694" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">pow(2,0)</text>
  <text x="694" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">base → 1</text>
  <line x1="694" y1="108" x2="694" y2="136" stroke="var(--text-tertiary)" stroke-width="1.4"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <text x="694" y="160" fill="var(--text-primary)">1</text>
    <line x1="672" y1="154" x2="564" y2="154" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch13-pow-ret)"/>
    <text x="538" y="160" fill="var(--text-primary)">2</text>
    <line x1="516" y1="154" x2="412" y2="154" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch13-pow-ret)"/>
    <text x="386" y="160" fill="var(--text-primary)">4</text>
    <line x1="364" y1="154" x2="260" y2="154" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch13-pow-ret)"/>
    <text x="234" y="160" fill="var(--text-primary)">32</text>
    <line x1="208" y1="154" x2="112" y2="154" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch13-pow-ret)"/>
    <text x="80" y="160" font-weight="600" fill="var(--accent-color)">1024</text>
  </g>
  <text x="390" y="198" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">For n = INT_MIN, widen to long long exp = n before negating.</text>
</svg>
<figcaption>Compute half once per frame, never call myPow twice per step, or complexity falls back to O(n).</figcaption>
</figure>

### 2. The Core Backtracking Template & Combinatorial Families

> **Level: Core**

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 250" class="diagram-svg" role="img" aria-label="Start-index backtracking tree for Subsets([1,2,3]) showing all 8 subsets">
  <line x1="370" y1="54" x2="180" y2="104" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="370" y1="54" x2="430" y2="104" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="370" y1="54" x2="620" y2="104" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="180" y1="138" x2="108" y2="174" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="180" y1="138" x2="266" y2="174" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="430" y1="138" x2="430" y2="174" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <line x1="108" y1="208" x2="108" y2="218" stroke="var(--accent-color)" stroke-width="1.5"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="250" y="74" fill="var(--text-tertiary)">+1</text>
    <text x="412" y="76" fill="var(--text-tertiary)">+2</text>
    <text x="512" y="74" fill="var(--text-tertiary)">+3</text>
    <text x="122" y="158" fill="var(--text-tertiary)">+2</text>
    <text x="234" y="158" fill="var(--text-tertiary)">+3</text>
    <text x="442" y="160" fill="var(--text-tertiary)">+3</text>
  </g>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="330" y="20" width="80" height="34" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="370" y="42" font-weight="600" fill="var(--text-primary)">[]</text>
    <rect x="140" y="104" width="80" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="180" y="126" fill="var(--text-primary)">[1]</text>
    <rect x="390" y="104" width="80" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="430" y="126" fill="var(--text-primary)">[2]</text>
    <rect x="580" y="104" width="80" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="620" y="126" fill="var(--text-primary)">[3]</text>
    <rect x="64" y="174" width="88" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="108" y="196" fill="var(--text-primary)">[1,2]</text>
    <rect x="222" y="174" width="88" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="266" y="196" fill="var(--text-primary)">[1,3]</text>
    <rect x="386" y="174" width="88" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="430" y="196" fill="var(--text-primary)">[2,3]</text>
    <rect x="52" y="214" width="112" height="32" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <text x="108" y="236" font-weight="600" fill="var(--text-primary)">[1,2,3]</text>
  </g>
  <text x="605" y="198" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Every node is a valid subset</text>
  <text x="605" y="222" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">next = i + 1 (no dupes)</text>
</svg>
<figcaption>Advancing start to i + 1 prevents generating both [1, 2] and [2, 1]. Total subsets = 2^3 = 8.</figcaption>
</figure>

| Problem Family | Next Recursive Call | Duplicate-Skip Rule (after `sort`) |
| :--- | :--- | :--- |
| **Subsets (`LC 78`)** | `i + 1` (each element once) | Not needed (unique inputs) |
| **Combination Sum (`LC 39`)** | `i` (reuse allowed) | Sort and `if (nums[i] > remain) break;` |
| **Combination Sum II (`LC 40`)** | `i + 1` (once each, input has dupes) | `if (i > start && nums[i] == nums[i-1]) continue;` |
| **Permutations (`LC 46`)** | Loop `0..n-1` with `used[]` (or swap) | For dupes: `if (i > 0 && nums[i] == nums[i-1] && !used[i-1]) continue;` |

Step through the choose, recurse, and backtrack decision tree:

<div class="viz-widget" data-viz="backtracking-tree"></div>

### 3. Duplicate Pruning & Lexicographical Order Generation

> **Level: Intermediate**

When the input contains duplicate values (e.g., `[1, 1, 2]`), sort the array first so equal values sit side by side. Two distinct rules prevent duplicate branches depending on the problem family:

- **Same-Depth Skip (Subsets II / Combination Sum II):** `if (i > start && nums[i] == nums[i - 1]) continue;`
  - Think **horizontally vs. vertically**: allowing `i == start` lets the *same* value be picked at **deeper** levels (`[1, 1]` is valid), while skipping `i > start` blocks choosing a second identical `1` as an *alternative* at the **same** tree level.
- **Permutations with Duplicates (`LC 47`):** `if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;`
  - Enforces a canonical order among identical copies: copy `i` can only be placed after copy `i - 1` is already active in the current path. (Using `used[i - 1]` works too, though `!used[i - 1]` prunes much earlier in the tree.)
- **Lexicographical Order Guarantee:** Sorting input first and looping indices `0..n-1` (or `start..n-1`) **automatically emits outputs in lexicographical order** (see [Chapter 2](chapter-2.md) for lexicographical comparison and [Chapter 7](chapter-7.md) for Next Permutation `LC 31`). Note that **in-place swap permutations** break lexicographical ordering after the first branch unless you sort the suffix; use a `used[]` array whenever sorted output order matters.

### 4. Specialized Branching: Partitions, Parentheses, Phone Keypad & Grid DFS

> **Level: Core**

- **Palindrome Partitioning (`LC 131`):** At index `start`, try `end = start .. n-1`; recurse on `end + 1` only if `s[start..end]` is a palindrome.
- **Letter Combinations (`LC 17`):** Cartesian product branching across digits in $O(4^n \cdot n)$.
- **Generate Parentheses (`LC 22`):** Add `'('` if `open < n`; add `')'` if `close < open`.
- **Word Search (`LC 79`):** Save `board[r][c]`, stamp `'#'`, explore 4 neighbors, and restore `board[r][c]` on return.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 232" class="diagram-svg" role="img" aria-label="Generate Parentheses n=2 pruning tree keeping only valid open/close prefixes">
  <line x1="340" y1="48" x2="230" y2="88" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="230" y1="120" x2="132" y2="154" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="230" y1="120" x2="328" y2="154" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="132" y1="186" x2="132" y2="194" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="328" y1="186" x2="328" y2="194" stroke="var(--accent-color)" stroke-width="1.6"/>
  <line x1="340" y1="48" x2="504" y2="88" stroke="var(--text-tertiary)" stroke-width="1.4"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="284" y="16" width="112" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="340" y="38" fill="var(--text-primary)">"" (0,0)</text>
    <rect x="170" y="88" width="120" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)"/>
    <text x="230" y="110" fill="var(--text-primary)">"(" (1,0)</text>
    <rect x="434" y="88" width="140" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--text-tertiary)"/>
    <text x="504" y="110" fill="var(--text-tertiary)">")" pruned</text>
    <rect x="72" y="154" width="120" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)"/>
    <text x="132" y="176" fill="var(--text-primary)">"((" (2,0)</text>
    <rect x="268" y="154" width="120" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)"/>
    <text x="328" y="176" fill="var(--text-primary)">"()" (1,1)</text>
    <rect x="72" y="194" width="120" height="32" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="132" y="216" font-weight="600" fill="var(--text-primary)">"(())"</text>
    <rect x="268" y="194" width="120" height="32" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="328" y="216" font-weight="600" fill="var(--text-primary)">"()()"</text>
  </g>
  <text x="568" y="160" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Pruning Rules:</text>
  <text x="568" y="186" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">add '(' if open &lt; n</text>
  <text x="568" y="210" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">add ')' if close &lt; open</text>
</svg>
<figcaption>Pruning with open &lt; n and close &lt; open drops invalid branches early so every length-2n leaf is balanced.</figcaption>
</figure>

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 195" class="diagram-svg" role="img" aria-label="Word Search 3x3 grid showing in-place visited mark # and backtrack restore">
  <defs>
    <marker id="ch13-grid-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="116" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">1. Mark visited as '#'</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="34" y="42" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="60" y="68" font-weight="600" fill="var(--accent-color)">#</text>
    <rect x="90" y="42" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="116" y="68" font-weight="600" fill="var(--accent-color)">#</text>
    <rect x="146" y="42" width="52" height="40" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="172" y="68" font-weight="600" fill="var(--text-primary)">C</text>
    <rect x="34" y="86" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="60" y="112" fill="var(--text-secondary)">S</text>
    <rect x="90" y="86" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="116" y="112" fill="var(--text-secondary)">F</text>
    <rect x="146" y="86" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="172" y="112" fill="var(--text-primary)">C</text>
    <rect x="34" y="130" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="60" y="156" fill="var(--text-secondary)">A</text>
    <rect x="90" y="130" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="116" y="156" fill="var(--text-secondary)">D</text>
    <rect x="146" y="130" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="172" y="156" fill="var(--text-secondary)">E</text>
  </g>
  <line x1="214" y1="88" x2="352" y2="88" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch13-grid-arr)"/>
  <text x="283" y="74" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">saved = b[r][c]</text>
  <text x="283" y="114" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">prevents cycling</text>
  <text x="283" y="136" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">back to A or B</text>
  <text x="454" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">2. Restore on return</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="372" y="42" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="398" y="68" fill="var(--text-primary)">A</text>
    <rect x="428" y="42" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="454" y="68" fill="var(--text-primary)">B</text>
    <rect x="484" y="42" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="510" y="68" fill="var(--text-primary)">C</text>
    <rect x="372" y="86" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="398" y="112" fill="var(--text-secondary)">S</text>
    <rect x="428" y="86" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="454" y="112" fill="var(--text-secondary)">F</text>
    <rect x="484" y="86" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="510" y="112" fill="var(--text-secondary)">C</text>
    <rect x="372" y="130" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="398" y="156" fill="var(--text-secondary)">A</text>
    <rect x="428" y="130" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="454" y="156" fill="var(--text-secondary)">D</text>
    <rect x="484" y="130" width="52" height="40" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="510" y="156" fill="var(--text-secondary)">E</text>
  </g>
  <text x="642" y="76" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">b[r][c] = saved</text>
  <text x="642" y="106" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Space: O(L) stack</text>
  <text x="642" y="130" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">No visited matrix</text>
</svg>
<figcaption>Temporarily stamping '#' stops the active path from revisiting a cell; restoring saved cleans the board for other paths.</figcaption>
</figure>

### 5. Constraint-Satisfaction Backtracking Beyond the Sheet (Overview)

> **Level: Advanced**

Classic interview hard extensions reuse the exact same **choose $\rightarrow$ explore $\rightarrow$ unchoose** loop paired with **$O(1)$ constraint bitmasks or boolean arrays**:
- **N-Queens (`LC 51`):** Place one queen per row; track occupied columns (`col[c]`), main diagonals (`diag1[r - c + n]`), and anti-diagonals (`diag2[r + c]`) in $O(1)$ instead of scanning the board.
- **Sudoku Solver (`LC 37`):** Track 9-bit masks for each row, column, and `3x3` box (`box = (r / 3) * 3 + c / 3`). Pruning cells with the fewest legal digits (MRV heuristic) cuts search time dramatically.

## Templates (C++)

### Combinations with Duplicate Skip

Sort `nums` first so equal values sit adjacent and `nums[i] > remain` prunes dead tails immediately.

| Call (`nums=[1,1,2], tgt=2`) | `start` | `path` | Action |
| :--- | :---: | :--- | :--- |
| Enter | `0` | `[]` | Pick `i=0 (1)` → `remain=1` |
| Child | `1` | `[1]` | Pick `i=1 (1)` → **`[1, 1]`** |
| Backtrack | `0` | `[]` | `i=1 (1 == nums[0])` → **skip** |
| Sibling | `0` | `[]` | Pick `i=2 (2)` → **`[2]`** |

```cpp
// Time: O(n * 2^n) | Space: O(n)
void backtrack(int start, int remain, vector<int>& nums,
               vector<int>& path, vector<vector<int>>& res) {
    if (remain == 0) { res.push_back(path); return; }
    for (int i = start; i < (int)nums.size(); ++i) {
        if (i > start && nums[i] == nums[i - 1]) continue; // skip same-depth dupes
        if (nums[i] > remain) break;                       // requires sorted nums
        path.push_back(nums[i]);
        backtrack(i + 1, remain - nums[i], nums, path, res);
        path.pop_back();
    }
}
```

**Code Walkthrough:**
- **`i > start` vs `i > 0`:** Allows picking the second `1` in a deeper call (`[1, 1]`), while blocking duplicate branches at the same tree depth.
- **Reuse variant:** Pass `i` instead of `i + 1` when elements may repeat arbitrarily.

**Practice:**
- [78. Subsets](../solutions/lc-0078.md)
- [39. Combination Sum](../solutions/lc-0039.md)
- [40. Combination Sum II](../solutions/lc-0040.md)

### Distinct-Element Permutations

Loop all indices `0..n-1` skipping already-chosen positions via `used[]` to visit every ordering in lexicographical sequence.

| Depth | `used` | `path` | Next Choice |
| :---: | :--- | :--- | :--- |
| 0 | `[F,F,F]` | `[]` | Try `0, 1, 2` |
| 1 | `[T,F,F]` | `[1]` | Try `1, 2` |
| 2 | `[T,T,F]` | `[1, 2]` | Try `2` → **`[1, 2, 3]`** |

```cpp
// Time: O(n * n!) | Space: O(n)
void permuteDFS(vector<int>& nums, vector<bool>& used,
                vector<int>& path, vector<vector<int>>& res) {
    if (path.size() == nums.size()) { res.push_back(path); return; }
    for (int i = 0; i < (int)nums.size(); ++i) {
        if (used[i]) continue;
        used[i] = true; path.push_back(nums[i]);
        permuteDFS(nums, used, path, res);
        path.pop_back(); used[i] = false;
    }
}
```

**Code Walkthrough:**
- **Mirror undo:** `pop_back()` and `used[i] = false` restore exact parent state before the next sibling branch.
- **Order guarantee:** With sorted `nums`, scanning `0..n-1` emits permutations in exact lexicographical order.

**Practice:**
- [46. Permutations](../solutions/lc-0046.md)

### Unique Permutations (Duplicate Pruning)

Sort `nums` first, then enforce canonical copy order with `!used[i - 1]` so duplicate values never spawn identical subtrees.

| Branch (`[1a, 1b, 2]`) | `i` | `used[i-1]` | Action |
| :--- | :---: | :---: | :--- |
| Root | `0 (1a)` | — | Pick `1a` |
| Under `[1a]` | `1 (1b)` | `true` | Allow → `[1a, 1b, 2]` |
| Root | `1 (1b)` | **`false`** | **Skip** (duplicate of `1a` subtree) |

```cpp
// Preserves lexicographical order | Time: O(n * n!) | Space: O(n)
void permuteUniqueDFS(const vector<int>& nums, vector<bool>& used,
                      vector<int>& path, vector<vector<int>>& res) {
    if (path.size() == nums.size()) { res.push_back(path); return; }
    for (int i = 0; i < (int)nums.size(); ++i) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
        used[i] = true; path.push_back(nums[i]);
        permuteUniqueDFS(nums, used, path, res);
        path.pop_back(); used[i] = false;
    }
}
```

**Code Walkthrough:**
- **Why `!used[i - 1]`:** Forces identical copies to enter the path strictly left-to-right, cutting duplicate subtrees at the highest possible depth.
- **Complexity:** $O(n \cdot n!)$ worst-case when distinct; shrinks by factor $c_1! c_2! \dots$ on duplicates.

### Balanced Parentheses Generation

Build only valid prefixes by gating `'('` on `open < n` and `')'` on `close < open`.

| `cur` (`n = 2`) | `open` | `close` | Allowed Next |
| :--- | :---: | :---: | :--- |
| `""` | `0` | `0` | `'('` only |
| `"("` | `1` | `0` | `'('` or `')'` |
| `"(("` | `2` | `0` | `')'` only → `"(())"` |
| `"()"` | `1` | `1` | `'('` only → `"()()"` |

```cpp
// Time: O(C_n * n) | Space: O(n) stack
void genParens(int n, int open, int close, string& cur, vector<string>& res) {
    if ((int)cur.size() == 2 * n) { res.push_back(cur); return; }
    if (open < n)     { cur.push_back('('); genParens(n, open + 1, close, cur, res); cur.pop_back(); }
    if (close < open) { cur.push_back(')'); genParens(n, open, close + 1, cur, res); cur.pop_back(); }
}
```

**Code Walkthrough:**
- **Zero wasted leaves:** Every length-$2n$ string reached is valid (count equals the $n$-th Catalan number $C_n$).
- **Invariant:** `close <= open <= n` holds at every recursive call.

**Practice:**
- [22. Generate Parentheses](../solutions/lc-0022.md)

### Grid Path Backtracking (In-Place Mark)

Stamp the active cell with `'#'` before recursing into 4 neighbors, then restore `saved` on unwind so sibling paths stay clean.

| Step | `(r, c)` | `b[r][c]` | Action |
| :---: | :---: | :---: | :--- |
| 1 | `(0, 0)` | `'A'` | Save `'A'`, mark `'#'`, explore 4 neighbors |
| 2 | `(0, 1)` | `'B'` | Match `w[1]`, save `'B'`, mark `'#'` |
| 3 | unwind | `'#'` | Restore `b[r][c] = saved` |

```cpp
// Time: O(R * C * 3^L) | Space: O(L) stack
bool dfs(vector<vector<char>>& b, int r, int c, const string& w, int k) {
    if (k == (int)w.size()) return true;
    if (r < 0 || c < 0 || r >= (int)b.size() || c >= (int)b[0].size()
        || b[r][c] != w[k]) return false;
    char saved = b[r][c];
    b[r][c] = '#';
    bool ok = dfs(b, r + 1, c, w, k + 1) || dfs(b, r - 1, c, w, k + 1)
           || dfs(b, r, c + 1, w, k + 1) || dfs(b, r, c - 1, w, k + 1);
    b[r][c] = saved;
    return ok;
}
```

**Code Walkthrough:**
- **Why `3^L`:** After step 1, the cell you came from is stamped `'#'`, leaving at most 3 valid moves per step.
- **Short-circuit `||`:** Still restores `b[r][c] = saved` before returning `true`, leaving the caller's board intact.

**Practice:**
- [79. Word Search](../solutions/lc-0079.md)

### Binary Exponentiation

Square `x` and shift `exp` right each step to compute $x^n$ in **$O(\log |n|)$** time and **$O(1)$** space.

| Step | `exp` (bin) | `exp & 1` | `ans` | `x` |
| :---: | :---: | :---: | :---: | :---: |
| 0 | `10` (`1010`) | `0` | `1` | `2 → 4` |
| 1 | `5` (`101`) | `1` | `4` | `4 → 16` |
| 2 | `2` (`10`) | `0` | `4` | `16 → 256` |
| 3 | `1` (`1`) | `1` | **`1024`** | — |

```cpp
// Time: O(log |n|) | Space: O(1)
double myPow(double x, int n) {
    long long exp = n;                                     // guard n == INT_MIN
    if (exp < 0) { x = 1.0 / x; exp = -exp; }
    double ans = 1.0;
    while (exp > 0) {
        if (exp & 1) ans *= x;
        x *= x;
        exp >>= 1;
    }
    return ans;
}
```

**Code Walkthrough:**
- **Widening guard:** `int` cannot represent `-INT_MIN` (`+2147483648`); copying to `long long` prevents signed overflow UB.
- **Iterative vs recursive:** Achieves the exact same halving steps in $O(1)$ space with zero call-stack frames.

**Practice:**
- [50. Pow(x, n)](../solutions/lc-0050.md)

---

## Worked Walkthrough

Trace `combinationSum([2, 3, 6], target = 6)` (reuse allowed, so pass `i` instead of `i + 1`):

| Step | Current `path` | `remain` | Action |
| :---: | :--- | :---: | :--- |
| 1 | `[]` | `6` | Pick `2` (idx 0) |
| 2 | `[2]` | `4` | Pick `2` (idx 0 again) |
| 3 | `[2, 2]` | `2` | Pick `2` (idx 0) $\rightarrow$ `remain = 0`, **record `[2, 2, 2]`** |
| 4 | `[2, 2]` | `2` | Try `3 > 2` $\rightarrow$ **break (prune)** |
| 5 | `[2]` | `4` | Try `3` $\rightarrow$ `[2, 3]`, `remain = 1`, next `3 > 1` $\rightarrow$ prune |
| 6 | `[2]` | `4` | Try `6 > 4` $\rightarrow$ **break (prune)** |
| 7 | `[]` | `6` | Pick `3` (idx 1) $\rightarrow$ pick `3` $\rightarrow$ **record `[3, 3]`** |
| 8 | `[]` | `6` | Pick `6` (idx 2) $\rightarrow$ `remain = 0`, **record `[6]`** |

Output: `[[2, 2, 2], [3, 3], [6]]`.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Negating `INT_MIN` in `Pow(x, n)` | `-(-2147483648)` overflows 32-bit `int` | Widen `long long exp = n;` before negating |
| Calling `myPow(x, n/2) * myPow(x, n/2)` twice | Turns $O(\log n)$ into $O(n)$ | Store `double half = myPow(x, n/2);` once |
| Using `i > 0` instead of `i > start` in `LC 40` | Blocks reusing equal values at deeper levels (`[1, 1]`) | Use `i > start && nums[i] == nums[i - 1]` after sorting |
| Skipping `sort()` before duplicate check or pruning | Non-adjacent dupes leak; `break` skips smaller values | Call `sort(nums.begin(), nums.end())` upfront |
| Passing `0` instead of `i + 1` for combinations | Generates duplicate permutations (`[2, 3]` and `[3, 2]`) | Pass `i` (reuse) or `i + 1` (single use) |
| Forgetting `pop_back()` or restoring `board[r][c]` | Corrupted state leaks into sibling branches | Mirror every mutation immediately after recursion |

---

## Key Takeaways

1. **Choose $\rightarrow$ Explore $\rightarrow$ Unchoose** structures every backtracking tree cleanly.
2. **Next start parameter encodes reuse:** `i` (reuse allowed), `i + 1` (once each), `0` + `used[]` (permutations).
3. **Prune before recursing** (`open < n`, `close < open`, `nums[i] > remain`) to eliminate dead subtrees early.
4. **Sort once for both dedup & lexicographical order:** use `i > start && nums[i] == nums[i-1]` for combinations and `!used[i-1]` for unique permutations.

---

## Problems in This Pattern

- [509. Fibonacci Number](../solutions/lc-0509.md)
- [50. Pow(x, n)](../solutions/lc-0050.md)
- [78. Subsets](../solutions/lc-0078.md)
- [90. Subsets II](../solutions/lc-0090.md) *(coming soon)*
- [39. Combination Sum](../solutions/lc-0039.md) ⭐
- [46. Permutations](../solutions/lc-0046.md)
- [131. Palindrome Partitioning](../solutions/lc-0131.md)
- [22. Generate Parentheses](../solutions/lc-0022.md)
- [17. Letter Combinations of a Phone Number](../solutions/lc-0017.md)
- [79. Word Search](../solutions/lc-0079.md) ⭐
