# Chapter 0: C++ STL & Complexity Toolkit

> **Foundation · C++ STL & Complexity Toolkit**

> **Topic Tier Legend:** Sections across this guide are tagged so you can prioritize study time:
> - **`Core`** — Essential fundamentals expected in almost every coding interview.
> - **`Intermediate`** — Frequent Medium patterns, classic CS algorithms, and strong follow-up depth.
> - **`Advanced`** — Deeper CS/Senior/Hard techniques to learn after mastering Core & Intermediate.

Before jumping into the 20 problem patterns, you need two fundamentals that every single solution relies on: reading input constraints to pick the right time complexity, and knowing which C++ Standard Template Library (STL) container or `<algorithm>` helper gives you that complexity without subtle bugs.

## Core Intuition

Every interview problem hands you a clue in its **Constraints** section. C++ judges run roughly **$10^8$ simple operations per second**:
- At $n = 10^5$, an $O(n^2)$ loop takes $10^{10}$ ops (**TLE**), while $O(n \log n)$ takes $\approx 1.7 \times 10^6$ ops (milliseconds).

Meanwhile, the C++ STL gives you standard, reliable implementations of dynamic arrays, hash tables, balanced binary search trees, heaps, doubly linked lists, and sorting/search primitives. Picking the right container turns 40 lines of error-prone boilerplate into 5 clean lines, provided you respect each container's invariants and hidden traps.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 250" class="diagram-svg" role="img" aria-label="C++ STL container selector mapping data access requirements to vector, deque, list, map, unordered_map, and priority_queue">
  <defs>
    <marker id="ch00-stl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">C++ STL Container Selector by Access Pattern</text>
  <rect x="20" y="44" width="230" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="135" y="67" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-primary)">Index access + push back</text>
  <line x1="250" y1="62" x2="294" y2="62" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch00-stl-arr)"/>
  <rect x="302" y="44" width="236" height="36" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="420" y="67" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">vector&lt;T&gt;</text>
  <rect x="554" y="44" width="206" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="657" y="67" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">O(1) rand / amort.</text>
  <rect x="20" y="92" width="230" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="135" y="115" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-primary)">Push/pop at both ends</text>
  <line x1="250" y1="110" x2="294" y2="110" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch00-stl-arr)"/>
  <rect x="302" y="92" width="236" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="420" y="115" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">deque&lt;T&gt; / list&lt;T&gt;</text>
  <rect x="554" y="92" width="206" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="657" y="115" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">O(1) ends / splice</text>
  <rect x="20" y="140" width="230" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="135" y="163" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-primary)">Fast unordered lookup</text>
  <line x1="250" y1="158" x2="294" y2="158" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch00-stl-arr)"/>
  <rect x="302" y="140" width="236" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="420" y="163" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">unordered_map / set</text>
  <rect x="554" y="140" width="206" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="657" y="163" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">O(1) avg hash</text>
  <rect x="20" y="188" width="230" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="135" y="211" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-primary)">Sorted keys / running max</text>
  <line x1="250" y1="206" x2="294" y2="206" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch00-stl-arr)"/>
  <rect x="302" y="188" width="236" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="420" y="211" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">map / set / priority_queue</text>
  <rect x="554" y="188" width="206" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="657" y="211" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">O(log n) tree / heap</text>
</svg>
<figcaption>Match your dominant operation to the container whose asymptotic bound fits the input constraints.</figcaption>
</figure>

## When to Use This Pattern

| Constraint / Need | Tool to Reach For | Why / When NOT to Use |
| :--- | :--- | :--- |
| $n \le 20$ | Backtracking / bitmask ($O(2^n)$ or $O(n!)$) | Do not write exponential recursion when $n \ge 30$ |
| $n \le 2{,}000$ | Nested loops / 2D DP ($O(n^2)$) | Fails on $n = 10^5$ ($10^{10}$ ops) |
| $n \le 10^5$ | `sort`, Heap, Binary Search ($O(n \log n)$) or linear ($O(n)$) | Avoid $O(n^2)$ inner scans |
| $n \ge 10^9$ | Binary search, math, bit tricks ($O(\log n)$ or $O(1)$) | $O(n)$ loops time out immediately |
| Contiguous array, size unknown | `vector<T>` with `reserve(n)` | Avoid `insert`/`erase` at index `0` ($O(n)$ shift) |
| Key-value lookup, order irrelevant | `unordered_map<K, V>` | Switch to `map<K, V>` for sorted keys or `lower_bound` |
| Duplicate sorted values | `multiset<T>` | Erase by iterator `st.erase(it)` to remove a single copy |
| $O(1)$ node promotion by handle | `std::list` + `splice` | Never use `list` for random indexing (`O(n)`) |
| Dynamic min or max only | `priority_queue` | Use `set` if you also need arbitrary removal or range queries |

---

## Deep Concepts

### 1. Time & Space Complexity, Constraints & Amortized Analysis

> **Tier:** `Core` (Amortized & Master Theorem: `Intermediate`)

Asymptotic notation compares growth rates as input size $n \to \infty$:

| Notation | Bound Type | Formal Meaning | Typical Interview Meaning | Example |
| :---: | :--- | :--- | :--- | :--- |
| **$O(g)$** | Upper (tight or loose) | $f(n) \le c \cdot g(n)$ for large $n$ | Worst-case ceiling | Linear scan is $O(n)$ (also technically $O(n^2)$) |
| **$\Omega(g)$** | Lower | $f(n) \ge c \cdot g(n)$ for large $n$ | Minimum work required | Comparison sort is $\Omega(n \log n)$ |
| **$\Theta(g)$** | Tight | Both $O(g)$ and $\Omega(g)$ | Exact asymptotic growth | Merge Sort is $\Theta(n \log n)$ |
| **$o(g)$** | Strict upper | $\lim_{n\to\infty} f(n)/g(n) = 0$ | Strictly slower than $g$ | Binary search is $o(n)$ |

**Best, average, and worst case:** Quick Sort is $O(n \log n)$ average and best, $O(n^2)$ worst (bad pivots). `unordered_map` lookup is $O(1)$ average, $O(n)$ worst (hash collisions).

**How to compute time complexity quickly:**
- Drop constant factors and lower-order terms: $3n^2 + 12n + 50 \rightarrow O(n^2)$.
- Single loop over $n$: $O(n)$. Two nested loops over $n$: $O(n^2)$. Sequential loops add ($O(n + m)$); nested loops multiply ($O(n \cdot m)$).
- Halving/doubling loop (`i *= 2` or `hi = mid - 1`): $O(\log n)$.
- **Recursion & recurrences:** Total work = $(\text{nodes in recursion tree}) \times (\text{work per node})$. Common patterns:
  - $T(n) = T(n-1) + O(1) \rightarrow O(n)$ (linear scan recursion)
  - $T(n) = T(n/2) + O(1) \rightarrow O(\log n)$ (binary search)
  - $T(n) = 2T(n/2) + O(n) \rightarrow O(n \log n)$ (merge sort)
  - $T(n) = 2T(n-1) + O(1) \rightarrow O(2^n)$ (subsets / naive Fibonacci)

**Space complexity:** Count **auxiliary space** (extra memory allocated beyond the input; mention whether output space is excluded). Always include the **recursion call stack** ($O(n)$ for a skewed tree DFS, $O(\log n)$ for balanced binary search recursion).

<figure class="diagram-figure diagram-wide">
<div class="diagram-scroll">
<svg width="680" viewBox="0 0 680 236" class="diagram-svg" role="img" aria-label="Big-O complexity growth curves compared against input size budget">
  <line x1="88" y1="186" x2="624" y2="186" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="88" y1="24" x2="88" y2="186" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="356" y="216" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">Input Size (n)</text>
  <text x="32" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" transform="rotate(-90 32 108)">Ops</text>
  <path d="M 88 186 Q 112 162 126 30" fill="none" stroke="var(--text-tertiary)" stroke-width="2"/>
  <text x="142" y="40" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">O(2^n)</text>
  <path d="M 88 186 Q 198 158 268 36" fill="none" stroke="var(--text-secondary)" stroke-width="2"/>
  <text x="282" y="44" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">O(n^2)</text>
  <path d="M 88 186 Q 280 142 480 62" fill="none" stroke="var(--accent-color)" stroke-width="2.2"/>
  <text x="494" y="66" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">O(n log n)</text>
  <path d="M 88 186 L 560 118" fill="none" stroke="var(--accent-color)" stroke-width="2"/>
  <text x="572" y="122" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">O(n)</text>
  <path d="M 88 172 Q 250 156 560 152" fill="none" stroke="var(--text-primary)" stroke-width="2"/>
  <text x="572" y="158" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">O(log n)</text>
  <line x1="88" y1="180" x2="560" y2="180" stroke="var(--text-tertiary)" stroke-width="1.6"/>
  <text x="572" y="182" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">O(1)</text>
</svg>
</div>
<figcaption>Common time complexity growth curves from O(1) constant up to O(2^n) exponential.</figcaption>
</figure>

| Max Input $n$ | Safe Complexity | Typical Technique |
| :--- | :--- | :--- |
| $n \le 10$ | $O(n!)$ | Permutations, N-Queens |
| $n \le 20$ | $O(2^n)$ | Subsets, bitmask DP |
| $n \le 500$ | $O(n^3)$ | Floyd-Warshall, interval DP |
| $n \le 5{,}000$ | $O(n^2)$ | 2D DP, pair enumeration |
| $n \le 2 \times 10^5$ | $O(n \log n)$ | Sorting, Heap, Binary Search on Answer |
| $n \le 10^6$ | $O(n)$ | Two pointers, sliding window, hashing, prefix sum |
| $n \ge 10^9$ | $O(\log n)$ / $O(1)$ | Binary search, binary exponentiation, closed-form math |

**Amortized Analysis (`Intermediate`):** When an expensive operation happens rarely, averaging total cost over a sequence of $n$ operations gives a much tighter bound than multiplying worst-case cost by $n$. Three standard proof methods:
- **Aggregate method:** Sum total cost of $n$ operations and divide by $n$. Example: `v.push_back(x)` copies $1 + 2 + 4 + \dots + n < 2n$ elements across $n$ pushes $\Rightarrow O(1)$ amortized per push.
- **Accounting (banker's) method:** Overcharge cheap operations to build "credit" that pays for rare expensive ones. Example: charge $3$ tokens per `push_back` ($1$ to insert, $2$ saved to pay for copying old + new items on reallocation).
- **Potential method:** Define a non-negative potential $\Phi(D)$ measuring "stored energy" in data structure $D$; amortized cost $= c_i + \Phi(D_i) - \Phi(D_{i-1})$. For dynamic arrays, $\Phi = 2 \cdot \text{size} - \text{cap}$ spikes right before doubling and drops to $0$ after.

**Master Theorem Intuition (`Intermediate`):** For divide-and-conquer recurrences of the form $T(n) = aT(n / b) + f(n)$ (with $a \ge 1, b > 1$), compare the **leaf work** $n^{\log_b a}$ against the **root combine work** $f(n)$:

| Case | Condition | Solution | Classic Example |
| :--- | :--- | :--- | :--- |
| **1. Leaf-heavy** | $f(n) = O(n^{\log_b a - \varepsilon})$ | $\Theta(n^{\log_b a})$ | Tree DFS $T(n) = 2T(n/2) + O(1) \rightarrow \Theta(n)$ |
| **2. Balanced** | $f(n) = \Theta(n^{\log_b a} \log^k n)$ | $\Theta(n^{\log_b a} \log^{k+1} n)$ | Merge Sort $T(n) = 2T(n/2) + O(n) \rightarrow \Theta(n \log n)$ |
| **3. Root-heavy** | $f(n) = \Omega(n^{\log_b a + \varepsilon})$ (regular) | $\Theta(f(n))$ | Quickselect avg $T(n) = T(n/2) + O(n) \rightarrow \Theta(n)$ |

*(Quick check for Binary Search: $a = 1, b = 2, f(n) = O(1) = n^{\log_2 1} \Rightarrow$ Case 2 with $k = 0 \Rightarrow \Theta(\log n)$. The Master Theorem does not apply when subproblems have unequal sizes, e.g., Quick Sort worst-case $T(n) = T(n-1) + O(n) = O(n^2)$.)*

### 2. `vector`, `string`, `pair` & Structured Bindings

> **Tier:** `Core`

- **`vector`:** `size()` is the active element count; `capacity()` is allocated storage. Call `v.reserve(n)` when you know the final size up front to eliminate reallocations. Prefer `v.emplace_back(a, b)` to construct elements in-place. Initialize a $R \times C$ grid cleanly with `vector<vector<int>> grid(R, vector<int>(C, 0));`.

**Pass-by-Value vs Reference vs Const-Reference (`Core`):**

| Signature | Copies? | Can Mutate Caller? | When to Use |
| :--- | :---: | :---: | :--- |
| `void f(vector<int> a)` | **Yes ($O(n)$)** | No | Almost never (accidental $O(n)$ copy per call/recursion frame!) |
| `void f(vector<int>& a)` | No ($O(1)$) | Yes | In-place mutation (sorting, DFS state vector) |
| `void f(const vector<int>& a)` | No ($O(1)$) | No | Read-only access to `vector`, `string`, `map` (**default choice**) |

*(Primitive types like `int`, `long long`, `char`, and pointers are cheap to pass by value.)*
- **`string`:** `s.substr(pos, len)` copies `len` characters in $O(\text{len})$ time. `s.find(pat)` returns `string::npos` if absent. Append with `s.push_back(ch)` or `s += ch` ($O(1)$ amortized), never `s = s + ch` inside a loop ($O(n^2)$ total copies). Always cast to `unsigned char` before calling `<cctype>` helpers like `isalnum` or `tolower` (signed negative `char` values are undefined behavior).
- **`pair` & C++17 Structured Bindings:** `pair<int, int>` compares lexicographically (`first`, then `second`). Unpack cleanly with `auto [u, w] = pq.top();` or `for (const auto& [key, val] : mp)`.

### 3. `unordered_map` vs `map` and `unordered_set` vs `set` / `multiset`

> **Tier:** `Core`

| Container | Underlying Structure | Lookup / Insert | Ordered? | Key Gotcha |
| :--- | :--- | :--- | :--- | :--- |
| `unordered_map` / `unordered_set` | Hash table | $O(1)$ avg ($O(n)$ worst) | No | `mp[k]` inserts default `0` if `k` is missing; use `mp.find(k)` |
| `map` / `set` | Red-black tree | $O(\log n)$ worst-case | Yes (sorted) | Supports `lower_bound(k)` / `upper_bound(k)` in $O(\log n)$ |
| `multiset` | Red-black tree | $O(\log n)$ worst-case | Yes (allows dupes) | `ms.erase(val)` deletes **all** copies; pass an iterator `ms.erase(ms.find(val))` |

> [!IMPORTANT]
> Never write `if (mp[k] > 0)` just to check if `k` exists in a map. `operator[]` silently inserts `{k, 0}` on a miss, growing the map and skewing `mp.size()`. Always check `mp.find(k) != mp.end()` or `mp.count(k)`.

### 4. `stack`, `queue`, `deque`, `priority_queue`, and `list::splice`

> **Tier:** `Core` (`list::splice`: `Intermediate`)

- **`stack<T>` (LIFO):** `push`, `pop` (returns `void`), `top`, `empty`, `size` in $O(1)$.
- **`queue<T>` (FIFO):** `push`, `pop` (returns `void`), `front`, `back`, `empty` in $O(1)$.
- **`deque<T>`:** Double-ended queue with $O(1)$ `push_front`, `push_back`, `pop_front`, `pop_back`, plus $O(1)$ random access `dq[i]`. Ideal for monotonic sliding window problems.
- **`priority_queue<T, Container, Cmp>`:**
  - Max-heap (default): `priority_queue<int> maxH;`
  - Min-heap: `priority_queue<int, vector<int>, greater<int>> minH;`
  - **Custom comparator trap:** `cmp(a, b)` returns `true` when `a` has **lower** priority than `b` (opposite of `std::sort`). So `a.cost > b.cost` puts the smallest cost at `top()`.
- **`list<T>` & `splice`:** Doubly linked list where iterators stay valid across insertions and relinking. `dq.splice(dq.begin(), dq, it)` moves node `it` to the front in **$O(1)$** pointer swaps with zero allocation, which is why `list` + `unordered_map` solves LRU Cache cleanly.

### 5. `<algorithm>` Essentials

> **Tier:** `Core`

- **`sort` vs `stable_sort`:**

| Function | Typical Algorithm | Worst Time | Extra Space | Preserves Tie Order? | When to Use |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `std::sort` | Introsort (Quick + Heap + Insert) | $O(n \log n)$ | $O(\log n)$ | No | Default fastest in-place sort |
| `std::stable_sort` | Merge Sort hybrid | $O(n \log n)$ | $O(n)$ ($O(n\log^2 n)$ if no mem) | **Yes** | Equal keys must keep original relative order |

- **`sort` with custom lambda:** Must satisfy **strict weak ordering** (`cmp(x, x)` must be `false`). Always write `<` or `>`, never `<=` or `>=`, or `std::sort` can segfault on equal elements.
- **`lower_bound` / `upper_bound`:** On a sorted range `[begin, end)`, `lower_bound` returns an iterator to the first element `>= val`; `upper_bound` returns the first element `> val`. On `set`/`map`, call the **member** function `s.lower_bound(val)` ($O(\log n)$), never `std::lower_bound(s.begin(), s.end(), val)` ($O(n)$ on bidirectional iterators).
- **`nth_element`:** Partitions around the $k$-th position in **$O(n)$ average** time (Quickselect under the hood).
- **`next_permutation`:** Transforms range into the next lexicographically greater permutation in $O(n)$, returning `false` when wrapping back to sorted order.
- **`reverse`, `iota`, `accumulate`:** `iota(p.begin(), p.end(), 0)` fills `0, 1, 2, ...` (great for DSU). For `accumulate`, pass **`0LL`** as the initial value whenever the sum can exceed 32-bit `int`, because `accumulate(v.begin(), v.end(), 0)` forces `int` arithmetic and silently overflows.
- **Fast I/O (online judges / competitive setups):** Add `ios::sync_with_stdio(false); cin.tie(nullptr);` at the start of `main()` and prefer `'\n'` over `endl` (which flushes the buffer every line).

---

## Templates (C++)

### Vector, String & Map Hygiene

Builds a zero-initialized 2D grid and counts normalized alphanumeric letter frequencies in one linear pass.

| Step | Input `c` | `uc` (unsigned) | `isalnum`? | Action |
| :---: | :---: | :---: | :---: | :--- |
| 1 | `'A'` | `65` | Yes | `low = 'a'`, push `0`, `freq['a'] = 1` |
| 2 | `' '` | `32` | No | Skip |
| 3 | `'z'` | `122` | Yes | `low = 'z'`, push `25`, `freq['z'] = 1` |

```cpp
// Time: O(n) | Space: O(n)
vector<vector<int>> buildGridAndCount(int rows, int cols, const string& s) {
    vector<vector<int>> grid(rows, vector<int>(cols, 0)); // 2D zero-init
    vector<int> vals;
    vals.reserve(s.size());                               // avoid reallocations

    unordered_map<char, int> freq;
    for (char c : s) {
        unsigned char uc = static_cast<unsigned char>(c); // safe for <cctype>
        if (isalnum(uc)) {
            char low = static_cast<char>(tolower(uc));
            vals.push_back(low - 'a');
            ++freq[low];
        }
    }
    return grid;
}
```

**Code Walkthrough:**
- **Const-ref parameter (`const string& s`):** Avoids copying the entire input string into the function frame.
- **`vals.reserve(s.size())`:** Pre-allocates once so repeated `push_back` triggers zero reallocations.
- **Unsigned cast:** Casting `char` to `unsigned char` prevents UB on negative extended-ASCII bytes in `<cctype>`.
- **Complexity & pitfall:** $O(rows \cdot cols + |s|)$ time/space; watch out for `s.size() - 1` underflow if `s` is empty.

### Priority Queue (Min-Heap & Custom Struct)

Use `greater<T>` or a custom comparator returning `true` when `a` has **lower** priority than `b`:

| Operation | Input | Heap State (Top First) | Note |
| :---: | :--- | :--- | :--- |
| `push` | `{id:1, cost:5}` | `[(1, 5)]` | Root initialized |
| `push` | `{id:2, cost:2}` | `[(2, 2), (1, 5)]` | `5 > 2` so `(1, 5)` sinks |
| `push` | `{id:0, cost:2}` | `[(0, 2), (1, 5), (2, 2)]` | Tie broken by smaller `id` |

```cpp
struct Task {
    int id;
    int cost;
};

void priorityQueuePattern(const vector<Task>& tasks) {
    priority_queue<int, vector<int>, greater<int>> minH;
    minH.push(10);
    minH.push(3); // minH.top() == 3

    auto cmp = [](const Task& a, const Task& b) {
        if (a.cost != b.cost) return a.cost > b.cost;
        return a.id > b.id;
    };
    priority_queue<Task, vector<Task>, decltype(cmp)> pq(cmp);
    for (const auto& t : tasks) pq.push(t);
}
```

**Code Walkthrough:**
- **Comparator polarity:** `std::priority_queue` puts the element that loses all `cmp(a, b)` checks at `top()`, so `>` produces a **min-heap** (opposite of `std::sort`).
- **Tie-breaker:** Checking `a.cost != b.cost` first keeps strict weak ordering intact when costs match.
- **Complexity & pitfall:** $O(\log n)$ push/pop, $O(1)$ top; accidentally using `<` silently flips it into a max-heap.

### `std::list::splice` (O(1) Move-to-Front)

Pairs a doubly linked list with an iterator map to promote any node to the front in constant time (basis of LRU Cache, Ch 17):

| Step | Action | `dll` Order (Front → Back) | Heap Alloc? |
| :---: | :--- | :--- | :---: |
| 1 | `emplace_front(1, 100)` | `[1]` | Yes (node 1) |
| 2 | `emplace_front(2, 200)` | `[2, 1]` | Yes (node 2) |
| 3 | `splice(begin(), dll, pos[1])` | **`[1, 2]`** | **No** (pointer relink) |

```cpp
void listSplicePattern() {
    list<pair<int, int>> dll;
    unordered_map<int, list<pair<int, int>>::iterator> pos;
    dll.emplace_front(1, 100);
    pos[1] = dll.begin();
    dll.emplace_front(2, 200);
    pos[2] = dll.begin();
    dll.splice(dll.begin(), dll, pos[1]); // moves key 1 to front in O(1)
}
```

**Code Walkthrough:**
- **Iterator stability:** Unlike `vector`, `std::list` iterators stored in `pos` remain valid across inserts and `splice`.
- **`splice` mechanics:** Unlinks `pos[1]` and rewires it before `dll.begin()` in $O(1)$ with zero allocation or copying.
- **Complexity & pitfall:** $O(1)$ move/unlink; never index a `list` sequentially (`std::advance` is $O(n)$).

### `<algorithm>` Power Toolkit

Combines custom sorting, binary search bounds, average-$O(n)$ selection, and overflow-safe accumulation:

| Call | Input `nums` / `intervals` | Result | Time |
| :--- | :--- | :--- | :---: |
| `lower_bound(..., 5)` | `[1, 2, 5, 5, 8]` | index `2` (first `>= 5`) | $O(\log n)$ |
| `upper_bound(..., 5)` | `[1, 2, 5, 5, 8]` | index `4` (first `> 5`) | $O(\log n)$ |
| `nth_element(..., mid)` | `[9, 1, 5, 3, 7]` | `nums[2] == 5` (partitioned) | $O(n)$ avg |
| `accumulate(..., 0LL)` | `[1e9, 1e9, 1e9]` | `3000000000LL` (no overflow) | $O(n)$ |

```cpp
void algorithmToolkit(vector<pair<int, int>>& intervals, vector<int>& nums) {
    // 1. Custom sort (strict weak ordering: use <, never <=)
    sort(intervals.begin(), intervals.end(),
         [](const auto& a, const auto& b) {
             if (a.second != b.second) return a.second < b.second;
             return a.first < b.first;
         });

    // 2. Binary search bounds on sorted nums
    sort(nums.begin(), nums.end());
    auto it1 = lower_bound(nums.begin(), nums.end(), 5); // first >= 5
    auto it2 = upper_bound(nums.begin(), nums.end(), 5); // first > 5
    int countOfFive = static_cast<int>(it2 - it1);

    // 3. O(n) avg kth smallest via nth_element
    if (!nums.empty()) {
        int k = static_cast<int>(nums.size()) / 2;
        nth_element(nums.begin(), nums.begin() + k, nums.end());
        int median = nums[k];
        (void)median;
    }

    // 4. Overflow-safe sum with 0LL, iota, and reverse
    long long total = accumulate(nums.begin(), nums.end(), 0LL);
    vector<int> parent(5);
    iota(parent.begin(), parent.end(), 0); // [0, 1, 2, 3, 4]
    reverse(parent.begin(), parent.end());
    (void)total;
    (void)countOfFive;
}
```

**Code Walkthrough:**
- **Strict weak ordering:** Returning `<` (never `<=`) satisfies `cmp(x, x) == false`, preventing crashes on duplicate keys.
- **Range count:** `it2 - it1` works in $O(1)$ on random-access iterators (`vector`), giving exact frequency in $O(\log n)$.
- **`0LL` seed:** Forces 64-bit accumulation so sums over $2^{31}-1$ do not silently wrap in 32-bit `int`.

---

## Worked Walkthrough

Suppose you have `nums = [1, 2, 2, 2, 5, 8]` and query `target = 2`:

| Operation | Result Iterator / Value | Index | Meaning |
| :--- | :--- | :---: | :--- |
| `lower_bound(all, 2)` | Points to first `2` | `1` | First index where `nums[i] >= 2` |
| `upper_bound(all, 2)` | Points to `5` | `4` | First index where `nums[i] > 2` |
| `upper - lower` | `4 - 1` | `3` | Exact count of `2`s in $O(\log n)$ |
| `next_permutation` on `[1, 2, 3]` | `[1, 3, 2]` | `true` | Returns `true` until `[3, 2, 1]` wraps to `[1, 2, 3]` |

And on `multiset<int> ms = {4, 4, 7}`:
- Calling `ms.erase(4)` removes **both** `4`s, leaving `{7}`.
- Calling `ms.erase(ms.find(4))` removes **only one** `4`, leaving `{4, 7}`.

---

## Edge Cases & Pitfalls

| Pitfall | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| `accumulate(v.begin(), v.end(), 0)` | Initial `0` has type `int`; large sums silently overflow | Always pass `0LL` when summing integers |
| `s.size() - 1` on empty container | `size()` is unsigned `size_t`; `0 - 1` wraps to $2^{64} - 1$ | Cast `static_cast<int>(s.size()) - 1` or guard `empty()` |
| `<=` inside `sort` comparator | Violates strict weak ordering; causes UB or segfault | Always use strict `<` (or `>`) |
| `std::lower_bound(st.begin(), st.end(), x)` on `set` | Walks bidirectional iterators linearly in $O(n)$ | Call member `st.lower_bound(x)` ($O(\log n)$) |
| `mp[k]` for membership check | Silently inserts `{k, 0}` into the map | Use `mp.find(k) != mp.end()` or `mp.count(k)` |
| `ms.erase(val)` on `multiset` | Erases every copy of `val` instead of just one | Erase by iterator: `auto it = ms.find(val); if (it != ms.end()) ms.erase(it);` |
| `priority_queue` comparator reversed | Same `<` lambda as `sort` produces a max-heap, not min-heap | Use `a > b` when smaller elements belong at `top()` |
| Passing `vector<int>` by value in recursion | Copies the entire array on every call ($O(n)$ per frame) | Pass `const vector<int>&` or `vector<int>&` |

---

## Key Takeaways

1. **Read $n$ before writing code:** Constraints tell you whether $O(n^2)$, $O(n \log n)$, or $O(n)$ is required.
2. **Pass large objects by reference:** `const string&` and `const vector<int>&` prevent accidental $O(n)$ copies.
3. **Know the two STL traps:** `sort` uses `<` (strict weak ordering), while `priority_queue` flips the comparison (`>` for min-heap); `0LL` prevents `accumulate` overflow; `multiset::erase(it)` removes one copy.
4. **Use member lookups on trees:** `set::lower_bound` is $O(\log n)$, whereas free `std::lower_bound` on a `set` is $O(n)$.
