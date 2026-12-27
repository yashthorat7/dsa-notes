# Chapter 12: Monotonic Stack

> **Pattern 12 · 5 Problems · 1 Easy · 4 Medium**

Maintaining elements inside a stack in **strictly or weakly monotonic order** turns $O(n^2)$ "next warmer day / next greater element / nearest boundary" scans into single-pass $O(n)$ algorithms. Each index is pushed once and popped at most once.

## Core Intuition

Suppose you have daily temperatures `[73, 74, 75, 71, 69, 72, 76, 73]` and want, for each day, how many days until a strictly warmer temperature. Instead of looking forward from day `i` ($O(n^2)$), walk left-to-right keeping a stack of unresolved days. When `72` arrives on `[75, 71, 69]`:
- `69 < 72`: today is the first warmer day for `69`, so record its distance and pop `69`.
- `71 < 72`: today is the first warmer day for `71`, so record its distance and pop `71`.
- `75 >= 72`: stop and push `72`.

Because warmer elements clear cooler ones above them before sitting down, the stack stays sorted from hottest (bottom) to coolest (top).

---

## When to Use This Pattern

| Problem Cue | Stack Direction & Variant | When NOT to Use |
| :--- | :--- | :--- |
| "Next greater element" / days until higher value | **Monotonic decreasing** stack (L $\rightarrow$ R); pop when `cur > top` | Global maximum only (single variable suffices) |
| "Next smaller element" / nearest shorter bar | **Monotonic increasing** stack (L $\rightarrow$ R); pop when `cur < top` | Arbitrary range queries ($\rightarrow$ Segment Tree) |
| "Previous greater/smaller" or consecutive prior span | Decreasing/increasing stack; read `st.top()` **after** popping | Sorted input ($O(1)$ index math) |
| Circular array wrapping back to index `0` | Loop `i = 0 .. 2n - 1` reading `nums[i % n]`; push only `i < n` | Unbounded streams |
| Opposite directions colliding (`+` right, `-` left) | Simulation stack (pop smaller `+` when `-` arrives) | All elements move in same direction |

---

## Deep Concepts

### 1. Why Every Pop Is Permanent & Amortized O(n)

Every index `0..n-1` is pushed **once** ($n$ pushes) and popped **at most once** ($\le n$ pops). Therefore total operations across the outer `for` loop and inner `while` loop are bounded by $2n = O(n)$.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 232" class="diagram-svg" role="img" aria-label="Decreasing monotonic stack [75, 71, 69] receives 72, pops 69 and 71, stops at 75, pushes 72">
  <defs>
    <marker id="ch12-m-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch12-m-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--text-tertiary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="140" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Before 72</text>
  <line x1="76" y1="184" x2="204" y2="184" stroke="var(--border-color-hover)" stroke-width="2"/>
  <rect x="90" y="142" width="100" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="140" y="165" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">75</text>
  <rect x="90" y="98" width="100" height="34" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="140" y="121" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">71</text>
  <rect x="90" y="54" width="100" height="34" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="140" y="77" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">69</text>
  <text x="72" y="77" text-anchor="end" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">top</text>
  <text x="72" y="165" text-anchor="end" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">bot</text>
  <rect x="330" y="52" width="112" height="38" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="386" y="77" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">cur = 72</text>
  <line x1="196" y1="71" x2="324" y2="71" stroke="var(--text-tertiary)" stroke-width="1.5" marker-end="url(#ch12-m-dim)"/>
  <text x="260" y="62" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">69&lt;72 pop</text>
  <line x1="196" y1="115" x2="324" y2="82" stroke="var(--text-tertiary)" stroke-width="1.5" marker-end="url(#ch12-m-dim)"/>
  <text x="264" y="118" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">71&lt;72 pop</text>
  <text x="386" y="142" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">75 ≥ 72 → stop</text>
  <text x="386" y="166" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">ans[69]=1, ans[71]=2</text>
  <line x1="448" y1="72" x2="534" y2="112" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch12-m-arr)"/>
  <text x="494" y="80" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">push</text>
  <text x="624" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">After Push 72</text>
  <line x1="560" y1="184" x2="688" y2="184" stroke="var(--border-color-hover)" stroke-width="2"/>
  <rect x="574" y="142" width="100" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="624" y="165" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">75</text>
  <rect x="574" y="98" width="100" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="624" y="121" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">72</text>
  <text x="380" y="216" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Still strictly decreasing (75 &gt; 72): each item pushed once and popped at most once.</text>
</svg>
<figcaption>Incoming 72 resolves and pops cooler items (69, 71), stops at 75, and pushes 72, preserving decreasing order.</figcaption>
</figure>

### 2. All Four Monotonic Stack Combinations

| Query | Scan | Stack Order (bottom $\rightarrow$ top) | Pop Condition | Answer Recorded |
| :--- | :--- | :--- | :--- | :--- |
| **Next Greater** | L $\rightarrow$ R | Decreasing | `nums[top] < cur` | When popped: `ans[top] = cur` (or `i`) |
| **Next Smaller** | L $\rightarrow$ R | Increasing | `nums[top] > cur` | When popped: `ans[top] = cur` (or `i`) |
| **Previous Greater** | L $\rightarrow$ R | Decreasing | `nums[top] <= cur` | After pops: `ans[i] = st.empty() ? -1 : st.top()` |
| **Previous Smaller** | L $\rightarrow$ R | Increasing | `nums[top] >= cur` | After pops: `ans[i] = st.empty() ? -1 : st.top()` |

Always store **indices**, not raw values, so distances (`i - j`) and duplicate values stay unambiguous.

Step through pushes and pops on a monotonic decreasing stack (`Daily Temperatures`):

<div class="viz-widget" data-viz="monotonic-stack"></div>

### 3. Circular Arrays (`LC 503`), Stock Span (`LC 901`) & Collision (`LC 735`)

- **Circular Arrays (`LC 503`):** Simulate doubling by looping `i = 0 .. 2n - 1` and reading `nums[i % n]`, pushing only when `i < n`.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 198" class="diagram-svg" role="img" aria-label="Circular array [1, 2, 1] unrolled to 2n=6 virtual indices using i mod n">
  <defs>
    <marker id="ch12-circ-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Unrolling Circular [1, 2, 1] via i = 0 .. 2n-1 (nums[i % n])</text>
  <line x1="390" y1="48" x2="390" y2="146" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="34" y="58" width="102" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
    <text x="85" y="88" font-weight="600" fill="var(--text-primary)">1</text>
    <text x="85" y="128" fill="var(--text-tertiary)">i=0 (0)</text>
    <rect x="148" y="58" width="102" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
    <text x="199" y="88" font-weight="600" fill="var(--text-primary)">2</text>
    <text x="199" y="128" fill="var(--text-tertiary)">i=1 (1)</text>
    <rect x="262" y="58" width="102" height="48" rx="5" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="313" y="88" font-weight="600" fill="var(--text-primary)">1</text>
    <text x="313" y="128" fill="var(--accent-color)">i=2 (2)</text>
    <rect x="416" y="58" width="102" height="48" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <text x="467" y="88" fill="var(--text-secondary)">1</text>
    <text x="467" y="128" fill="var(--text-tertiary)">i=3 (0)</text>
    <rect x="530" y="58" width="102" height="48" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="581" y="88" font-weight="600" fill="var(--text-primary)">2</text>
    <text x="581" y="128" fill="var(--accent-color)">i=4 (1)</text>
    <rect x="644" y="58" width="102" height="48" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <text x="695" y="88" fill="var(--text-secondary)">1</text>
    <text x="695" y="128" fill="var(--text-tertiary)">i=5 (2)</text>
  </g>
  <text x="199" y="156" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Pass 1 (i &lt; n): pop &amp; PUSH</text>
  <text x="581" y="156" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">Pass 2 (i ≥ n): pop ONLY</text>
  <path d="M 313 56 C 378 30, 516 30, 581 56" fill="none" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch12-circ-arr)"/>
  <text x="390" y="184" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Index 2 wraps around to resolve against value 2 at i=4 → ans = [2, -1, 2]</text>
</svg>
<figcaption>A virtual double pass handles circular wrap-around in O(n) time with if (i &lt; n) st.push(i);.</figcaption>
</figure>

- **Online Stock Span (`LC 901`):** Compress consecutive days into `{price, span}` pairs on a decreasing stack. When `price` arrives, absorb `span += st.top().second` while `st.top().first <= price` (using `<=` because equal prices extend the span).
- **Asteroid Collision (`LC 735`):** Positive asteroids move right, negatives move left. Only a right-moving `st.back() > 0` followed by a left-moving `a < 0` can collide.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 165" class="diagram-svg" role="img" aria-label="Four asteroid direction pairs showing only right-moving followed by left-moving collides">
  <defs>
    <marker id="ch12-ast-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--text-secondary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch12-ast-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <rect x="14" y="20" width="176" height="124" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="102" y="48" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">top &gt; 0, cur &gt; 0</text>
  <line x1="42" y1="84" x2="90" y2="84" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch12-ast-arr)"/>
  <line x1="112" y1="84" x2="160" y2="84" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch12-ast-arr)"/>
  <text x="102" y="124" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">same dir → safe</text>
  <rect x="206" y="20" width="176" height="124" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="294" y="48" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">top &lt; 0, cur &lt; 0</text>
  <line x1="282" y1="84" x2="234" y2="84" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch12-ast-arr)"/>
  <line x1="354" y1="84" x2="306" y2="84" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch12-ast-arr)"/>
  <text x="294" y="124" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">same dir → safe</text>
  <rect x="398" y="20" width="176" height="124" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="486" y="48" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">top &lt; 0, cur &gt; 0</text>
  <line x1="472" y1="84" x2="424" y2="84" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch12-ast-arr)"/>
  <line x1="500" y1="84" x2="548" y2="84" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch12-ast-arr)"/>
  <text x="486" y="124" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">apart → safe</text>
  <rect x="590" y="20" width="176" height="124" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="678" y="48" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">top &gt; 0, cur &lt; 0</text>
  <line x1="616" y1="84" x2="668" y2="84" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch12-ast-acc)"/>
  <line x1="740" y1="84" x2="688" y2="84" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch12-ast-acc)"/>
  <text x="678" y="124" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">COLLISION</text>
</svg>
<figcaption>Only top &gt; 0 meeting incoming cur &lt; 0 triggers collision resolution in a while loop.</figcaption>
</figure>

---

## Templates (C++)

### Daily Temperatures (`LC 739`) & Circular Next Greater (`LC 503`)

```cpp
// LC 739: Time: O(n) | Space: O(n)
vector<int> dailyTemperatures(const vector<int>& temps) {
    int n = temps.size();
    vector<int> ans(n, 0);
    stack<int> st;                             // indices with decreasing temps
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && temps[st.top()] < temps[i]) {
            int j = st.top(); st.pop();
            ans[j] = i - j;
        }
        st.push(i);
    }
    return ans;
}

// LC 503: Time: O(n) | Space: O(n)
vector<int> nextGreaterCircular(const vector<int>& nums) {
    int n = nums.size();
    vector<int> ans(n, -1);
    stack<int> st;
    for (int i = 0; i < 2 * n; ++i) {
        int cur = nums[i % n];
        while (!st.empty() && nums[st.top()] < cur) {
            ans[st.top()] = cur;
            st.pop();
        }
        if (i < n) st.push(i);                 // push each real index once
    }
    return ans;
}
```

### Online Stock Span (`LC 901`) & Asteroid Collision (`LC 735`)

```cpp
// LC 901: next(): amortized O(1) | Space: O(n)
class StockSpanner {
    stack<pair<int, int>> st;                  // {price, compressed span}
public:
    int next(int price) {
        int span = 1;
        while (!st.empty() && st.top().first <= price) {
            span += st.top().second;
            st.pop();
        }
        st.push({price, span});
        return span;
    }
};

// LC 735: Time: O(n) | Space: O(n)
vector<int> asteroidCollision(const vector<int>& asteroids) {
    vector<int> st;
    for (int a : asteroids) {
        bool alive = true;
        while (alive && !st.empty() && st.back() > 0 && a < 0) {
            if (st.back() < -a)      { st.pop_back(); }
            else if (st.back() == -a){ st.pop_back(); alive = false; }
            else                     { alive = false; }
        }
        if (alive) st.push_back(a);
    }
    return st;
}
```

---

## Worked Walkthrough

Trace `dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73])`:

| `i` | `temps[i]` | Popped Indices (`ans[j] = i - j`) | Stack After Step (indices $\rightarrow$ values) |
| :---: | :---: | :--- | :--- |
| 0 | 73 | | `[0]` $\rightarrow$ `[73]` |
| 1 | 74 | `0` (`ans[0] = 1`) | `[1]` $\rightarrow$ `[74]` |
| 2 | 75 | `1` (`ans[1] = 1`) | `[2]` $\rightarrow$ `[75]` |
| 3 | 71 | | `[2, 3]` $\rightarrow$ `[75, 71]` |
| 4 | 69 | | `[2, 3, 4]` $\rightarrow$ `[75, 71, 69]` |
| 5 | 72 | `4` (`ans[4] = 1`), `3` (`ans[3] = 2`) | `[2, 5]` $\rightarrow$ `[75, 72]` |
| 6 | 76 | `5` (`ans[5] = 1`), `2` (`ans[2] = 4`) | `[6]` $\rightarrow$ `[76]` |
| 7 | 73 | | `[6, 7]` $\rightarrow$ `[76, 73]` |

Final output: `[1, 1, 4, 2, 1, 1, 0, 0]`.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Storing values instead of indices | Loses position for `i - j` and breaks on duplicates | Push index `i` and compare `nums[st.top()]` |
| Mixing up `<` vs `<=` in pop check | Wrong result on equal neighbors | Next strictly greater: `<`; Stock span: `<=` |
| Pushing during Pass 2 of circular NGE | Resolves indices twice | Guard with `if (i < n) st.push(i);` |
| Checking `st.back() * a < 0` in collision | Collides `[-1, 1]`, which are moving apart | Explicitly check `st.back() > 0 && a < 0` |
| Thinking the `while` loop is $O(n^2)$ | Miscounts inner loop as $n$ pops per step | Total pops across the run cannot exceed $n$ |

---

## Key Takeaways

1. **Maintain the sorted invariant:** push indices into a decreasing stack for greater neighbors or an increasing stack for smaller neighbors.
2. **One push + at most one pop per element** guarantees amortized $O(n)$ time.
3. **Store indices** unless compressing `{price, span}` pairs in a stream.

---

## Problems in This Pattern

- [496. Next Greater Element I](../solutions/lc-0496.md)
- [739. Daily Temperatures](../solutions/lc-0739.md)
- [503. Next Greater Element II](../solutions/lc-0503.md)
- [901. Online Stock Span](../solutions/lc-0901.md)
- [735. Asteroid Collision](../solutions/lc-0735.md)
