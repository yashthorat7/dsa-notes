# C++ DSA Cheat Sheet

Fast last-minute revision — constraints, STL traps, pattern triggers, and battle-tested bare-function C++ templates. For the full interactive problem list, jump to the [Problem Tracker](#problems) or [Chapters](index.md).

---

## Constraints → Target Complexity

Budget roughly $10^8$ simple operations per second:

- **$n \le 12$** → $O(n!)$ — permutations, N-Queens ([Ch 13](chapters/chapter-13.md))
- **$n \le 22$** → $O(2^n)$ / $O(n \cdot 2^n)$ — subsets, bitmask DFS ([Ch 13](chapters/chapter-13.md), [Ch 19](chapters/chapter-19.md))
- **$n \le 500$** → $O(n^3)$ — Floyd-Warshall, interval DP ([Ch 18](chapters/chapter-18.md), [Ch 19](chapters/chapter-19.md))
- **$n \le 3{,}000$** → $O(n^2)$ — 2D string/grid DP, dense Prim's ([Ch 18](chapters/chapter-18.md), [Ch 19](chapters/chapter-19.md))
- **$n \le 10^5$** → $O(n \log n)$ — sorting, binary search, heap, DSU, Dijkstra ([Ch 6](chapters/chapter-6.md), [Ch 9](chapters/chapter-9.md), [Ch 15](chapters/chapter-15.md), [Ch 18](chapters/chapter-18.md))
- **$n \le 10^6$** → $O(n)$ — hash map, two pointers, sliding window, monotonic stack ([Ch 3](chapters/chapter-3.md), [Ch 5](chapters/chapter-5.md), [Ch 8](chapters/chapter-8.md), [Ch 12](chapters/chapter-12.md))
- **$n \le 10^{18}$** → $O(\log n)$ / $O(1)$ — binary search on answer, binary exp, math ([Ch 1](chapters/chapter-1.md), [Ch 9](chapters/chapter-9.md), [Ch 13](chapters/chapter-13.md))

<figure class="diagram-figure">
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
<figcaption>Target complexity curves against a ~10^8 operations/sec budget.</figcaption>
</figure>

## C++ STL & Quick Rules

- **`vector<T>`** — `push_back` $O(1)$ amort, `reserve(n)` avoids reallocs; always cast `(int)v.size() - 1` before subtracting.
- **`string`** — `+=` $O(1)$ amort (`s = s + c` is $O(n)$!), `substr(pos, len)` $O(\text{len})$, index ASCII via `unsigned char`.
- **`unordered_map` / `unordered_set`** — $O(1)$ avg ($O(n)$ worst); `mp[k]` inserts default `0` on miss, so check with `find` or `count`.
- **`map` / `set`** — $O(\log n)$ ordered RB-tree; call member `s.lower_bound(x)` (never `std::lower_bound` — that's $O(n)$!).
- **`multiset`** — `ms.erase(val)` deletes **all** copies; erase one with `ms.erase(ms.find(val))`.
- **`deque` / `list`** — `deque`: $O(1)$ both ends; `list::splice`: $O(1)$ move preserving iterators (LRU Cache).
- **`priority_queue`** — max-heap by default; `greater<>` gives min-heap; custom `cmp(a, b)` returns `true` when `a` has **lower** priority.
- **`<algorithm>`** — `sort`, `stable_sort`, `partial_sort`, `nth_element` $O(n)$, `lower_bound`, `next_permutation`, `accumulate(..., 0LL)`.
- **Lexicographical Order** — compares element-by-element at first mismatch, else shorter wins; uppercase `'A'..'Z'` (65–90) sorts **before** `'a'..'z'` (97–122) ([Ch 2](chapters/chapter-2.md)).

---

## Sorting at a Glance ([Ch 6](chapters/chapter-6.md))

- **Insertion Sort** — $O(n)$ best / $O(n^2)$ avg & worst · $O(1)$ space · stable · in-place (great on tiny/nearly sorted data).
- **Merge Sort** — $O(n \log n)$ always · $O(n)$ space · stable (best for linked lists & guaranteed bounds).
- **Quick Sort** (rand / 3-way) — $O(n \log n)$ avg / $O(n^2)$ worst · $O(\log n)$ stack · in-place (fastest cache locality).
- **Heap Sort** — $O(n \log n)$ always · $O(1)$ space · unstable · in-place (guaranteed worst-case in zero extra RAM).
- **Counting / Radix (LSD)** — $O(n + k)$ / $O(d(n+b))$ · $O(n + k)$ space · stable (linear for bounded integer keys).
- **Timsort / Introsort** — $O(n \log n)$ worst · Python/Java use Timsort (stable), C++ `std::sort` uses Introsort (unstable).

---

## Shortest-Path Picker ([Ch 18](chapters/chapter-18.md))

- **Unweighted** (`w = 1`) → **BFS** · $O(V + E)$
- **Weights strictly `0` or `1`** → **0-1 BFS (`deque`)** · $O(V + E)$
- **DAG** (acyclic, allows negative `w`) → **Topo Sort + Relax** · $O(V + E)$
- **Non-negative weights** (`w ≥ 0`) → **Dijkstra** (min-heap) · $O((V + E) \log V)$
- **Negative weights / ≤ K stops** → **Bellman-Ford** (detects negative cycles) · $O(V \cdot E)$ / $O(K \cdot E)$
- **All-pairs** ($V \le 500$) → **Floyd-Warshall** · $O(V^3)$

---

## Pattern Triggers (Ch 0 to 20)

- **[Ch 0 · STL & Complexity](chapters/chapter-0.md)** — constraints, containers, strict weak ordering
- **[Ch 1 · Arrays & Math](chapters/chapter-1.md)** — single-pass scan, rotation, XOR, modular math
- **[Ch 2 · Strings](chapters/chapter-2.md)** — ASCII frequencies, mirror palindrome, lexicographical order
- **[Ch 3 · Hashing](chapters/chapter-3.md)** — complement lookup, canonical keys, Boyer-Moore majority
- **[Ch 4 · Prefix Sum & Kadane](chapters/chapter-4.md)** — range sum `k`, running min, max subarray, diff array
- **[Ch 5 · Two Pointers](chapters/chapter-5.md)** — sorted pair/triplet, opposite-end squeeze, in-place partition
- **[Ch 6 · Sorting & Intervals](chapters/chapter-6.md)** — merge/insert intervals, Quickselect, Dutch flag, 22 sorts
- **[Ch 7 · Matrix & Arrays](chapters/chapter-7.md)** — spiral bounds, transpose+reverse rotate, next permutation
- **[Ch 8 · Sliding Window](chapters/chapter-8.md)** — longest/shortest contiguous valid window, `atMost(K)`
- **[Ch 9 · Binary Search](chapters/chapter-9.md)** — monotonic predicate, rotated sorted array, answer space
- **[Ch 10 · Linked Lists](chapters/chapter-10.md)** — dummy sentinel, 3-pointer reverse, Floyd cycle entry
- **[Ch 11 · Stacks & Queues](chapters/chapter-11.md)** — matching brackets, ring buffer, expression evaluation
- **[Ch 12 · Monotonic Stack](chapters/chapter-12.md)** — next/prev greater or smaller, span, collisions
- **[Ch 13 · Recursion & Backtracking](chapters/chapter-13.md)** — subsets, permutations, duplicate pruning, grid DFS
- **[Ch 14 · Trees & BSTs](chapters/chapter-14.md)** — height/diameter, LCA, level BFS, BST global bounds
- **[Ch 15 · Heaps](chapters/chapter-15.md)** — Top-K, K-way merge frontier, two-heap running median
- **[Ch 16 · Greedy](chapters/chapter-16.md)** — earliest finish, farthest reach, running deficit reset
- **[Ch 17 · Design & Trie](chapters/chapter-17.md)** — LRU/LFU cache, `O(1)` randomized set, prefix/bitwise trie
- **[Ch 18 · Graphs](chapters/chapter-18.md)** — islands, multi-source BFS, Kahn's, DSU, Dijkstra, MST
- **[Ch 19 · Dynamic Programming](chapters/chapter-19.md)** — 1D/2D recurrence, knapsack loop order, LIS, LCS
- **[Ch 20 · Hard Capstone](chapters/chapter-20.md)** — rain water, monotonic deque, histogram, min window, tree path

---

## Core C++ Templates

### Prefix Sum + Hash Map

Count subarrays summing to `k` by tracking prior `sum - k` frequencies (seed `{0: 1}`).

```cpp
int subarraySum(const vector<int>& nums, int k) {
    unordered_map<int, int> seen = {{0, 1}};
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        if (auto it = seen.find(sum - k); it != seen.end()) count += it->second;
        ++seen[sum];
    }
    return count;
}
```

### Kadane's Maximum Subarray

Extend the running sum or restart at `nums[i]` whenever the prior prefix hurts.

```cpp
int maxSubArray(const vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); ++i) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}
```

### Variable Sliding Window (Shortest Valid)

Expand `r`, then shrink `l` inside `while (sum >= target)` while recording the minimum length.

```cpp
int minSubArrayLen(int target, const vector<int>& nums) {
    int l = 0, sum = 0, best = INT_MAX;
    for (int r = 0; r < (int)nums.size(); ++r) {
        sum += nums[r];
        while (sum >= target) {
            best = min(best, r - l + 1);
            sum -= nums[l++];
        }
    }
    return best == INT_MAX ? 0 : best;
}
```

### Binary Search on Predicate (First True)

Use floor midpoint paired with `hi = mid` and `lo = mid + 1` on `F..F T..T` predicates.

```cpp
int firstTrueBinarySearch(int lo, int hi, const function<bool(int)>& ok) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}
```

### Linked List Reverse (Iterative)

Save `head->next` before flipping the link to `prev`, then advance both pointers.

```cpp
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    while (head) {
        ListNode* nxt = head->next;
        head->next = prev;
        prev = head;
        head = nxt;
    }
    return prev;
}
```

### Monotonic Stack Next Greater

Store indices in decreasing value order; pop when a strictly larger element arrives.

```cpp
vector<int> nextGreater(const vector<int>& nums) {
    int n = nums.size();
    vector<int> res(n, -1);
    stack<int> st; // indices with decreasing values
    for (int i = 0; i < n; ++i) {
        while (!st.empty() && nums[st.top()] < nums[i]) {
            res[st.top()] = nums[i];
            st.pop();
        }
        st.push(i);
    }
    return res;
}
```

### Backtracking Subsets

Record every node, recurse on `i + 1` (prevent duplicate orders), and undo with `pop_back()`.

```cpp
void backtrackSubsets(int idx, const vector<int>& nums, vector<int>& cur, vector<vector<int>>& out) {
    out.push_back(cur);
    for (int i = idx; i < (int)nums.size(); ++i) {
        cur.push_back(nums[i]);
        backtrackSubsets(i + 1, nums, cur, out);
        cur.pop_back();
    }
}
```

### Tree Level-Order BFS

Snapshot `sz = q.size()` before the inner loop to isolate one tree depth per iteration.

```cpp
vector<vector<int>> levelOrder(TreeNode* root) {
    if (!root) return {};
    vector<vector<int>> levels;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        levels.emplace_back();
        while (sz--) {
            TreeNode* u = q.front(); q.pop();
            levels.back().push_back(u->val);
            if (u->left) q.push(u->left);
            if (u->right) q.push(u->right);
        }
    }
    return levels;
}
```

### Disjoint Set Union (Path Compression + Size)

Flattens lookup chains on `find` and attaches smaller trees under larger for amortized $O(\alpha(n))$.

```cpp
int dsuFind(vector<int>& p, int x) {
    return p[x] == x ? x : p[x] = dsuFind(p, p[x]);
}

bool dsuUnite(vector<int>& p, vector<int>& sz, int a, int b) {
    a = dsuFind(p, a); b = dsuFind(p, b);
    if (a == b) return false;
    if (sz[a] < sz[b]) swap(a, b);
    p[b] = a; sz[a] += sz[b];
    return true;
}
```

### Dijkstra (Min-Heap + Lazy Skip)

Discard stale heap pairs with `if (d > dist[u]) continue;` — non-negative weights only.

```cpp
vector<int> dijkstra(int n, const vector<vector<pair<int, int>>>& adj, int src) {
    vector<int> dist(n, INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    dist[src] = 0; pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
    }
    return dist;
}
```

### 1D 0/1 Knapsack Reachability

Loop `s` **backward** (`target` down to `x`) so each item is used at most once.

```cpp
bool canPartitionZeroOne(const vector<int>& nums, int target) {
    vector<char> dp(target + 1, 0);
    dp[0] = 1;
    for (int x : nums)
        for (int s = target; s >= x; --s) dp[s] |= dp[s - x];
    return dp[target];
}
```

---

## Top 8 C++ Pitfalls

- **Unsigned underflow** — `v.size() - 1` wraps on empty vector → write `(int)v.size() - 1`.
- **Signed overflow** — `(l + r) / 2` or `accumulate(..., 0)` overflows → use `l + (r - l) / 2` and `0LL`.
- **Bad comparator** — `<=` violates strict weak ordering (crash/UB) → always return strict `<`.
- **`mp[k]` side effect** — inserts default `0` while testing existence → use `find` or `count`.
- **BFS duplicate push** — marking visited on pop queues duplicates → mark visited **before** `q.push`.
- **`multiset::erase(val)`** — removes all copies → use `ms.erase(ms.find(val))` for one.
- **Signed `char` index** — negative bytes index before `freq[0]` → cast to `unsigned char`.
- **Knapsack loop order** — forward loop reuses items → loop **backward** for 0/1, **forward** for unbounded.

---

## Beyond the 150

- **KMP (Prefix Function)** — $O(n + m)$ exact substring search with zero hash collisions ([Ch 2](chapters/chapter-2.md)).
- **Sieve of Eratosthenes & Fermat Inverse** — primes up to $N$ in $O(N \log \log N)$; modular division $b^{p-2} \bmod p$ in $O(\log p)$ ([Ch 1](chapters/chapter-1.md)).
- **Morris Traversal** — $O(n)$ time, $O(1)$ space binary tree traversal via temporary threads ([Ch 14](chapters/chapter-14.md)).
- **LFU Cache & Bitwise Trie** — $O(1)$ frequency buckets + `minFreq`; $O(n)$ max-XOR pair ([Ch 17](chapters/chapter-17.md)).
- **Tarjan Bridges & Bipartite Check** — critical edges and odd-cycle detection in $O(V + E)$ ([Ch 18](chapters/chapter-18.md)).
- **Fenwick / Segment Tree** — dynamic point updates + range aggregates in $O(\log n)$ ([Ch 14](chapters/chapter-14.md)).
- **Bitmask / Interval / Digit DP** — small-$n$ subsets, matrix-chain/balloons, bounded digit counts ([Ch 19](chapters/chapter-19.md)).
