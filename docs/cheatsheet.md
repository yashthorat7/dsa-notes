# C++ DSA Quick-Reference Cheat Sheet

> **All 20 Patterns · 150 Problems · Constraints, STL, Templates & Pitfalls**

---

## Constraints $\rightarrow$ Target Complexity

| Input Constraint ($n$) | Max Safe Complexity | Typical Pattern / Tool |
|---|---|---|
| $n \le 12$ | $O(n!)$ | Permutations, N-Queens (Ch 13) |
| $n \le 22$ | $O(2^n)$ or $O(n \cdot 2^n)$ | Backtracking subsets, bitmask DFS (Ch 13) |
| $n \le 500$ | $O(n^3)$ | Floyd-Warshall, interval DP |
| $n \le 3{,}000$ | $O(n^2)$ | 2D string/grid DP, $O(n^2)$ Prim's (Ch 18, 19) |
| $n \le 10^5$ | $O(n \log n)$ | Sorting, binary search, heap, DSU, Dijkstra (Ch 6, 9, 15, 18) |
| $n \le 10^6$ | $O(n)$ | Hash map, two pointers, sliding window, monotonic stack (Ch 3, 5, 8, 12) |
| $n \le 10^{18}$ | $O(\log n)$ or $O(1)$ | Binary search on answer, binary exponentiation, math (Ch 1, 9, 13) |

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

## C++ STL Quick-Lookup

| Container / Algorithm | Key Operations & Complexity | Interview Gotcha |
|---|---|---|
| `vector<T>` | `push_back` $O(1)$ amort, `reserve(n)` avoids reallocs | Signed cast `(int)v.size() - 1` before subtraction |
| `string` | `substr(pos, len)` $O(\text{len})$, `+=` $O(1)$ amort | Index ASCII tables via `unsigned char`; `s = s + c` is $O(n)$ |
| `unordered_map<K,V>` | `find` / `insert` $O(1)$ avg ($O(n)$ worst) | `mp[k]` inserts default `0` on miss; use `mp.count(k)` or `find` |
| `map<K,V>` / `set<T>` | Ordered red-black tree, `lower_bound` $O(\log n)$ | Never use `std::lower_bound(s.begin(), ...)` ($O(n)$); call `s.lower_bound(x)` |
| `multiset<T>` | Duplicate sorted elements, $O(\log n)$ ops | `st.erase(val)` deletes ALL copies; use `st.erase(st.find(val))` for one |
| `deque<T>` / `list<T>` | `deque`: $O(1)$ ends; `list`: $O(1)$ `splice` anywhere | `list::splice` preserves iterators for LRU Cache (Ch 17) |
| `priority_queue` | Max-heap default; `greater<>` min-heap, `push`/`pop` $O(\log n)$ | Comparator `cmp(a, b)` returns `true` when `a` has LOWER priority than `b` |
| `<algorithm>` | `sort`, `nth_element` $O(n)$, `lower_bound`, `next_permutation` | Custom `sort` cmp must use strict `<`, never `<=`; `accumulate(..., 0LL)` |
| **Lexicographical Order** | `string` / `vector` `<` compares element-by-element at first mismatch, else shorter wins ([Ch 2](chapters/chapter-2.md)) | In ASCII, uppercase `'A'..'Z'` (65–90) sorts **before** lowercase `'a'..'z'` (97–122) |

---

## Sorting Quick-Reference ([Chapter 6](chapters/chapter-6.md))

| Algorithm | Best | Average | Worst | Space | Stable | In-Place |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **Insertion Sort** | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Yes | Yes |
| **Selection / Bubble** | $O(n^2)$ / $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | No / Yes | Yes |
| **Merge Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Yes | No |
| **Quick Sort** (rand/3-way) | $O(n \log n)$ | $O(n \log n)$ | $O(n^2)$ | $O(\log n)$ | No | Yes |
| **Heap Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(1)$ | No | Yes |
| **Counting / Radix (LSD)** | $O(n + k)$ / $O(d(n+b))$ | $O(n + k)$ / $O(d(n+b))$ | $O(n + k)$ / $O(d(n+b))$ | $O(n + k)$ | Yes | No |
| **Timsort / Introsort** | $O(n)$ / $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ / $O(\log n)$ | Yes / No | No / Yes |

---

## Shortest-Path Picker ([Chapter 18](chapters/chapter-18.md))

| Graph / Edge Weights | Algorithm | Negative Weights? | Time |
| :--- | :--- | :---: | :--- |
| Unweighted (all weights = `1`) | **BFS** | N/A | $O(V + E)$ |
| Weights strictly `0` or `1` | **0-1 BFS (`deque`)** | No | $O(V + E)$ |
| **DAG** (acyclic directed) | **Topo Sort + Relax** | Yes | $O(V + E)$ |
| Non-negative weights ($\ge 0$) | **Dijkstra** (min-heap) | No | $O((V + E) \log V)$ |
| Negative weights / $\le K$ stops | **Bellman-Ford** | Yes (detects cycles) | $O(V \cdot E)$ / $O(K \cdot E)$ |
| All-pairs ($V \le 500$) | **Floyd-Warshall** | Yes (detects cycles) | $O(V^3)$ |

---

## 20-Pattern Trigger Matrix

| Ch | Pattern | Core Signal in Prompt | Reference Link |
|---|---|---|---|
| 0 | STL & Complexity Toolkit | Constraints, containers, strict weak ordering | [Chapter 0](chapters/chapter-0.md) |
| 1 | Arrays & Math | Prefix scan, bit XOR, modulo arithmetic | [Chapter 1](chapters/chapter-1.md) |
| 2 | Strings | Character frequency, palindrome mirror | [Chapter 2](chapters/chapter-2.md) |
| 3 | Hashing & Frequency | Complement lookup, grouping, anagrams | [Chapter 3](chapters/chapter-3.md) |
| 4 | Prefix Sums & Kadane | Subarray sum `k`, max subarray, range sum | [Chapter 4](chapters/chapter-4.md) |
| 5 | Two Pointers | Sorted pair/triplet, opposite-end shrinking | [Chapter 5](chapters/chapter-5.md) |
| 6 | Sorting & Intervals | Overlapping intervals, $k$-th selection, sorting | [Chapter 6](chapters/chapter-6.md) |
| 7 | Matrix & Array Tricks | In-place rotation, spiral bounds, cycle duplicate | [Chapter 7](chapters/chapter-7.md) |
| 8 | Sliding Window | Longest/shortest contiguous valid subarray/substring | [Chapter 8](chapters/chapter-8.md) |
| 9 | Binary Search | Monotonic predicate, rotated sorted array | [Chapter 9](chapters/chapter-9.md) |
| 10 | Linked Lists | In-place reverse, cycle entry, dummy node | [Chapter 10](chapters/chapter-10.md) |
| 11 | Stacks & Queues | Bracket matching, expression eval, FIFO buffer | [Chapter 11](chapters/chapter-11.md) |
| 12 | Monotonic Stack | Next greater/smaller element, span, histogram | [Chapter 12](chapters/chapter-12.md) |
| 13 | Recursion & Backtracking | Subsets, permutations, constraint grid DFS | [Chapter 13](chapters/chapter-13.md) |
| 14 | Trees & BSTs | Recursive depth/LCA, level BFS, BST bounds | [Chapter 14](chapters/chapter-14.md) |
| 15 | Heaps & Priority Queues | Top-K, merge $k$ streams, running median | [Chapter 15](chapters/chapter-15.md) |
| 16 | Greedy | Exchange-safe sorting, frontier reach, deficit reset | [Chapter 16](chapters/chapter-16.md) |
| 17 | Design & Trie | $O(1)$ composed structures, prefix tree | [Chapter 17](chapters/chapter-17.md) |
| 18 | Graphs | Islands, multi-source BFS, Kahn's, DSU, Dijkstra, MST | [Chapter 18](chapters/chapter-18.md) |
| 19 | Dynamic Programming | 1D/2D recurrence, knapsack, LCS, LIS, edit distance | [Chapter 19](chapters/chapter-19.md) |
| 20 | Hard Capstone | Combined window/stack/deque/tree-DP invariants | [Chapter 20](chapters/chapter-20.md) |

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

## 150-Problem One-Liner Index

| # | Problem | Ch | Diff | Key Invariant / Trigger |
|---|---|---|---|---|
| 1 | [1480. Running Sum of 1d Array](solutions/lc-1480.md) | [Ch 1](chapters/chapter-1.md) | Easy | Running prefix accumulation `nums[i] += nums[i-1]` in place. |
| 2 | [485. Max Consecutive Ones](solutions/lc-0485.md) | [Ch 1](chapters/chapter-1.md) | Easy | Reset streak to 0 on `0`, increment on `1`, track max. |
| 3 | [136. Single Number](solutions/lc-0136.md) | [Ch 1](chapters/chapter-1.md) | Easy | XOR all elements; identical pairs cancel to `0` (`a ^ a = 0`). |
| 4 | [26. Remove Duplicates from Sorted Array](solutions/lc-0026.md) | [Ch 1](chapters/chapter-1.md) | Easy | Slow/fast two pointers overwrite only when `nums[fast] != nums[slow]`. |
| 5 | [189. Rotate Array](solutions/lc-0189.md) | [Ch 1](chapters/chapter-1.md) | Medium | Triple reverse (`0..n-1`, `0..k-1`, `k..n-1`) after `k %= n`. |
| 6 | [9. Palindrome Number](solutions/lc-0009.md) | [Ch 1](chapters/chapter-1.md) | Easy | Reverse half of digits (`rev >= x`) to avoid signed overflow. |
| 7 | [7. Reverse Integer](solutions/lc-0007.md) | [Ch 1](chapters/chapter-1.md) | Medium | Pre-check `rev > INT_MAX / 10` (and `< INT_MIN / 10`) before `* 10 + d`. |
| 8 | [13. Roman to Integer](solutions/lc-0013.md) | [Ch 1](chapters/chapter-1.md) | Easy | Subtract `val[s[i]]` when `val[s[i]] < val[s[i+1]]`, else add. |
| 9 | [268. Missing Number](solutions/lc-0268.md) | [Ch 1](chapters/chapter-1.md) | Easy | XOR indices `0..n` with all `nums[i]` (or `n*(n+1)/2 - sum`). |
| 10 | [191. Number of 1 Bits](solutions/lc-0191.md) | [Ch 1](chapters/chapter-1.md) | Easy | Clear lowest set bit via `n &= (n - 1)` per iteration. |
| 11 | [344. Reverse String](solutions/lc-0344.md) | [Ch 2](chapters/chapter-2.md) | Easy | Symmetric two-pointer swap from both ends inward. |
| 12 | [125. Valid Palindrome](solutions/lc-0125.md) | [Ch 2](chapters/chapter-2.md) | Easy | Skip `!isalnum`, compare `tolower` from `l` and `r` inward. |
| 13 | [387. First Unique Character in a String](solutions/lc-0387.md) | [Ch 2](chapters/chapter-2.md) | Easy | Fixed `int cnt[26]` pass 1, then first index with `cnt == 1`. |
| 14 | [242. Valid Anagram](solutions/lc-0242.md) | [Ch 2](chapters/chapter-2.md) | Easy | Single `int cnt[26]` incremented on `s` and decremented on `t`. |
| 15 | [14. Longest Common Prefix](solutions/lc-0014.md) | [Ch 2](chapters/chapter-2.md) | Easy | Vertical char scan comparing `strs[0][i]` against all other strings. |
| 16 | [217. Contains Duplicate](solutions/lc-0217.md) | [Ch 3](chapters/chapter-3.md) | Easy | `unordered_set` early return on first already-seen value. |
| 17 | [1. Two Sum](solutions/lc-0001.md) | [Ch 3](chapters/chapter-3.md) | Easy | Check `mp.find(target - x)` before inserting `mp[x] = i`. |
| 18 | [169. Majority Element](solutions/lc-0169.md) | [Ch 3](chapters/chapter-3.md) | Easy | Boyer-Moore vote counter: swap candidate when `votes == 0`. |
| 19 | [49. Group Anagrams](solutions/lc-0049.md) | [Ch 3](chapters/chapter-3.md) | Medium | Key each string by sorted copy (or 26-count key) into hash map. |
| 20 | [347. Top K Frequent Elements](solutions/lc-0347.md) | [Ch 3](chapters/chapter-3.md) | Medium | Frequency map + bucket sort indexed by frequency `1..n`. |
| 21 | [724. Find Pivot Index](solutions/lc-0724.md) | [Ch 4](chapters/chapter-4.md) | Easy | Left sum equals `total - leftSum - nums[i]` at first valid index. |
| 22 | [121. Best Time to Buy and Sell Stock](solutions/lc-0121.md) | [Ch 4](chapters/chapter-4.md) | Easy | Track running `minPrice` and maximize `price - minPrice`. |
| 23 | [53. Maximum Subarray](solutions/lc-0053.md) | [Ch 4](chapters/chapter-4.md) | Medium | Kadane: `cur = max(x, cur + x)`, `best = max(best, cur)`. |
| 24 | [560. Subarray Sum Equals K](solutions/lc-0560.md) | [Ch 4](chapters/chapter-4.md) | Medium | Count prior `prefix - k` hits in hash map (`mp[0] = 1`). |
| 25 | [238. Product of Array Except Self](solutions/lc-0238.md) | [Ch 4](chapters/chapter-4.md) | Medium | Left-to-right prefix product pass, then right-to-left suffix pass. |
| 26 | [283. Move Zeroes](solutions/lc-0283.md) | [Ch 5](chapters/chapter-5.md) | Easy | Slow pointer compacts non-zeros forward (`swap(nums[w++], nums[r])`). |
| 27 | [88. Merge Sorted Array](solutions/lc-0088.md) | [Ch 5](chapters/chapter-5.md) | Easy | Fill `nums1` backward from `m + n - 1` comparing tails. |
| 28 | [167. Two Sum II - Input Array Is Sorted](solutions/lc-0167.md) | [Ch 5](chapters/chapter-5.md) | Medium | Shrink sorted window from `l` or `r` based on sum vs `target`. |
| 29 | [15. 3Sum](solutions/lc-0015.md) | [Ch 5](chapters/chapter-5.md) | Medium | Sort, fix `i`, skip duplicates, then run two-pointer 2Sum. |
| 30 | [11. Container With Most Water](solutions/lc-0011.md) | [Ch 5](chapters/chapter-5.md) | Medium | Greedily advance the shorter vertical line (`h[l] < h[r]`). |
| 31 | [912. Sort an Array](solutions/lc-0912.md) | [Ch 6](chapters/chapter-6.md) | Medium | Merge sort or randomized 3-way quicksort for $O(n \log n)$ guarantee. |
| 32 | [75. Sort Colors](solutions/lc-0075.md) | [Ch 6](chapters/chapter-6.md) | Medium | Dutch National Flag 3 pointers (`lo`, `mid`, `hi`); don't advance `mid` on `2` swap. |
| 33 | [56. Merge Intervals](solutions/lc-0056.md) | [Ch 6](chapters/chapter-6.md) | Medium | Sort by start; extend `res.back()[1]` when overlapping. |
| 34 | [57. Insert Interval](solutions/lc-0057.md) | [Ch 6](chapters/chapter-6.md) | Medium | Append non-overlapping left, merge overlapping into `newInterval`, append right. |
| 35 | [435. Non-overlapping Intervals](solutions/lc-0435.md) | [Ch 6](chapters/chapter-6.md) | Medium | Sort by end ascending; keep interval if `start >= prevEnd`, else drop. |
| 36 | [54. Spiral Matrix](solutions/lc-0054.md) | [Ch 7](chapters/chapter-7.md) | Medium | Track shrinking `top/bottom/left/right` bounds with boundary re-checks. |
| 37 | [48. Rotate Image](solutions/lc-0048.md) | [Ch 7](chapters/chapter-7.md) | Medium | Transpose matrix (`swap(m[i][j], m[j][i])`), then reverse every row. |
| 38 | [287. Find the Duplicate Number](solutions/lc-0287.md) | [Ch 7](chapters/chapter-7.md) | Medium | Floyd cycle detection on functional graph `i` $\rightarrow$ `nums[i]`. |
| 39 | [31. Next Permutation](solutions/lc-0031.md) | [Ch 7](chapters/chapter-7.md) | Medium | Find rightmost ascent `a[i] < a[i+1]`, swap with larger right tail, reverse suffix. |
| 40 | [128. Longest Consecutive Sequence](solutions/lc-0128.md) | [Ch 7](chapters/chapter-7.md) | Medium | HashSet sequence starts only where `!st.count(x - 1)`. |
| 41 | [643. Maximum Average Subarray I](solutions/lc-0643.md) | [Ch 8](chapters/chapter-8.md) | Easy | Maintain fixed window sum of size `k`; add `nums[i]`, drop `nums[i-k]`. |
| 42 | [3. Longest Substring Without Repeating Characters](solutions/lc-0003.md) | [Ch 8](chapters/chapter-8.md) | Medium | Track `lastIdx[256]`; jump `l = max(l, last[c] + 1)` on repeat. |
| 43 | [424. Longest Repeating Character Replacement](solutions/lc-0424.md) | [Ch 8](chapters/chapter-8.md) | Medium | Allow window expansion while `winLen - maxFreq <= k` (monotonic `maxFreq`). |
| 44 | [567. Permutation in String](solutions/lc-0567.md) | [Ch 8](chapters/chapter-8.md) | Medium | Slide fixed `s1.size()` window over `s2` comparing 26-letter freq. |
| 45 | [209. Minimum Size Subarray Sum](solutions/lc-0209.md) | [Ch 8](chapters/chapter-8.md) | Medium | Expand `r` until `sum >= target`, shrink `l` while keeping `sum >= target`. |
| 46 | [704. Binary Search](solutions/lc-0704.md) | [Ch 9](chapters/chapter-9.md) | Easy | Closed `[l, r]` search returning `mid` on exact match. |
| 47 | [35. Search Insert Position](solutions/lc-0035.md) | [Ch 9](chapters/chapter-9.md) | Easy | Lower bound (`l` after loop) finds first index `>= target`. |
| 48 | [69. Sqrt(x)](solutions/lc-0069.md) | [Ch 9](chapters/chapter-9.md) | Easy | Binary search largest `m` with `m <= x / m` (avoid `m * m` overflow). |
| 49 | [34. Find First and Last Position of Element in Sorted Array](solutions/lc-0034.md) | [Ch 9](chapters/chapter-9.md) | Medium | Run `lower_bound(target)` and `lower_bound(target + 1) - 1`. |
| 50 | [74. Search a 2D Matrix](solutions/lc-0074.md) | [Ch 9](chapters/chapter-9.md) | Medium | Treat `m x n` grid as sorted 1D array via `(mid / n, mid % n)`. |
| 51 | [162. Find Peak Element](solutions/lc-0162.md) | [Ch 9](chapters/chapter-9.md) | Medium | Step toward rising slope (`nums[mid] < nums[mid+1]` $\rightarrow$ `l = mid + 1`). |
| 52 | [153. Find Minimum in Rotated Sorted Array](solutions/lc-0153.md) | [Ch 9](chapters/chapter-9.md) | Medium | Compare `nums[mid] > nums[r]` to locate inflection half (`l = mid + 1`). |
| 53 | [33. Search in Rotated Sorted Array](solutions/lc-0033.md) | [Ch 9](chapters/chapter-9.md) | Medium | Identify which half `[l..mid]` vs `[mid..r]` is sorted, then check range. |
| 54 | [875. Koko Eating Bananas](solutions/lc-0875.md) | [Ch 9](chapters/chapter-9.md) | Medium | Binary search speed `k` over monotonic ceiling-hours predicate. |
| 55 | [1011. Capacity To Ship Packages Within D Days](solutions/lc-1011.md) | [Ch 9](chapters/chapter-9.md) | Medium | Binary search capacity `cap` in `[max(w), sum(w)]` for `<= days`. |
| 56 | [206. Reverse Linked List](solutions/lc-0206.md) | [Ch 10](chapters/chapter-10.md) | Easy | Track `prev = nullptr`, flip `curr->next = prev`, advance. |
| 57 | [876. Middle of the Linked List](solutions/lc-0876.md) | [Ch 10](chapters/chapter-10.md) | Easy | `slow` steps 1, `fast` steps 2; `slow` lands at middle. |
| 58 | [21. Merge Two Sorted Lists](solutions/lc-0021.md) | [Ch 10](chapters/chapter-10.md) | Easy | Dummy node tail attaches smaller of `l1` and `l2` iteratively. |
| 59 | [141. Linked List Cycle](solutions/lc-0141.md) | [Ch 10](chapters/chapter-10.md) | Easy | Fast/slow pointers collide iff a cycle exists. |
| 60 | [160. Intersection of Two Linked Lists](solutions/lc-0160.md) | [Ch 10](chapters/chapter-10.md) | Easy | Switch `a` to `headB` and `b` to `headA` at null to equalize lengths. |
| 61 | [234. Palindrome Linked List](solutions/lc-0234.md) | [Ch 10](chapters/chapter-10.md) | Easy | Find middle, reverse second half, compare halves pairwise. |
| 62 | [19. Remove Nth Node From End of List](solutions/lc-0019.md) | [Ch 10](chapters/chapter-10.md) | Medium | Advance `fast` by `n` steps from dummy, then move both until `fast->next == nullptr`. |
| 63 | [2. Add Two Numbers](solutions/lc-0002.md) | [Ch 10](chapters/chapter-10.md) | Medium | Dummy head + `carry`, iterate while <code>l1 &#124;&#124; l2 &#124;&#124; carry</code>. |
| 64 | [142. Linked List Cycle II](solutions/lc-0142.md) | [Ch 10](chapters/chapter-10.md) | Medium | On meeting, reset `slow = head` and step both by 1 to cycle entry. |
| 65 | [143. Reorder List](solutions/lc-0143.md) | [Ch 10](chapters/chapter-10.md) | Medium | Split at middle, reverse second half, interleave alternating nodes. |
| 66 | [20. Valid Parentheses](solutions/lc-0020.md) | [Ch 11](chapters/chapter-11.md) | Easy | Push expected closing brackets or verify `st.top()` matches on close. |
| 67 | [232. Implement Queue using Stacks](solutions/lc-0232.md) | [Ch 11](chapters/chapter-11.md) | Easy | Two stacks (`in`, `out`); pour `in` $\rightarrow$ `out` only when `out` is empty. |
| 68 | [155. Min Stack](solutions/lc-0155.md) | [Ch 11](chapters/chapter-11.md) | Medium | Stack pairs `(val, runningMin)` for $O(1)$ `getMin()`. |
| 69 | [150. Evaluate Reverse Polish Notation](solutions/lc-0150.md) | [Ch 11](chapters/chapter-11.md) | Medium | Push numbers; pop `b` then `a` (`a op b`) for operators. |
| 70 | [394. Decode String](solutions/lc-0394.md) | [Ch 11](chapters/chapter-11.md) | Medium | Stack `(prevStr, repeatCount)` whenever entering `[`. |
| 71 | [496. Next Greater Element I](solutions/lc-0496.md) | [Ch 12](chapters/chapter-12.md) | Easy | Build `nextGreater` map via monotonic decreasing stack on `nums2`. |
| 72 | [739. Daily Temperatures](solutions/lc-0739.md) | [Ch 12](chapters/chapter-12.md) | Medium | Monotonic decreasing stack of indices resolves waiting days on pop. |
| 73 | [503. Next Greater Element II](solutions/lc-0503.md) | [Ch 12](chapters/chapter-12.md) | Medium | Loop `2 * n` indices modulo `n` on monotonic decreasing stack. |
| 74 | [901. Online Stock Span](solutions/lc-0901.md) | [Ch 12](chapters/chapter-12.md) | Medium | Monotonic decreasing stack of `(price, collapsedSpan)`. |
| 75 | [735. Asteroid Collision](solutions/lc-0735.md) | [Ch 12](chapters/chapter-12.md) | Medium | Pop smaller positive stack tops on negative asteroid until equal/blocked. |
| 76 | [509. Fibonacci Number](solutions/lc-0509.md) | [Ch 13](chapters/chapter-13.md) | Easy | Rolling two-variable Fibonacci `prev2, prev1` in $O(1)$ space. |
| 77 | [50. Pow(x, n)](solutions/lc-0050.md) | [Ch 13](chapters/chapter-13.md) | Medium | Binary exponentiation using `long long N = n` before `N = -N`. |
| 78 | [78. Subsets](solutions/lc-0078.md) | [Ch 13](chapters/chapter-13.md) | Medium | DFS choose/skip or start-index loop pushing every node to result. |
| 79 | [39. Combination Sum](solutions/lc-0039.md) | [Ch 13](chapters/chapter-13.md) | Medium | Stay at `i` when picking `cand[i]` (`rem - cand[i]`), prune when `< 0`. |
| 80 | [46. Permutations](solutions/lc-0046.md) | [Ch 13](chapters/chapter-13.md) | Medium | Swap `nums[idx]` with `i >= idx` (or `used[]` boolean array). |
| 81 | [131. Palindrome Partitioning](solutions/lc-0131.md) | [Ch 13](chapters/chapter-13.md) | Medium | Partition at every palindrome prefix `s[start..end]` and recurse. |
| 82 | [40. Combination Sum II](solutions/lc-0040.md) | [Ch 13](chapters/chapter-13.md) | Medium | Sort input; skip `i > start && cand[i] == cand[i-1]` at same depth. |
| 83 | [22. Generate Parentheses](solutions/lc-0022.md) | [Ch 13](chapters/chapter-13.md) | Medium | Track `(open, close)` counts; add `(` if `open < n`, `)` if `close < open`. |
| 84 | [17. Letter Combinations of a Phone Number](solutions/lc-0017.md) | [Ch 13](chapters/chapter-13.md) | Medium | Digit-to-letters phone map DFS over index `0..digits.size()-1`. |
| 85 | [79. Word Search](solutions/lc-0079.md) | [Ch 13](chapters/chapter-13.md) | Medium | Grid DFS matching `word[idx]` with in-place `'#'` mark + restore. |
| 86 | [94. Binary Tree Inorder Traversal](solutions/lc-0094.md) | [Ch 14](chapters/chapter-14.md) | Easy | Iterative stack walks left spine, visits `node`, shifts to `node->right`. |
| 87 | [104. Maximum Depth of Binary Tree](solutions/lc-0104.md) | [Ch 14](chapters/chapter-14.md) | Easy | Post-order `1 + max(depth(left), depth(right))`. |
| 88 | [226. Invert Binary Tree](solutions/lc-0226.md) | [Ch 14](chapters/chapter-14.md) | Easy | Swap `left` and `right` children recursively (or via BFS). |
| 89 | [100. Same Tree](solutions/lc-0100.md) | [Ch 14](chapters/chapter-14.md) | Easy | Match `!p && !q`, fail on one-null or unequal `val`, recurse both sides. |
| 90 | [101. Symmetric Tree](solutions/lc-0101.md) | [Ch 14](chapters/chapter-14.md) | Easy | Mirror DFS `isMirror(p->left, q->right) && isMirror(p->right, q->left)`. |
| 91 | [543. Diameter of Binary Tree](solutions/lc-0543.md) | [Ch 14](chapters/chapter-14.md) | Easy | Update `best = max(best, L + R)`; return `1 + max(L, R)` upward. |
| 92 | [110. Balanced Binary Tree](solutions/lc-0110.md) | [Ch 14](chapters/chapter-14.md) | Easy | Return `-1` sentinel upward as soon as `abs(L - R) > 1`. |
| 93 | [102. Binary Tree Level Order Traversal](solutions/lc-0102.md) | [Ch 14](chapters/chapter-14.md) | Medium | Snapshot `int sz = q.size()` per BFS wave. |
| 94 | [103. Binary Tree Zigzag Level Order Traversal](solutions/lc-0103.md) | [Ch 14](chapters/chapter-14.md) | Medium | Level BFS writing into reversed index `sz - 1 - i` on odd levels. |
| 95 | [199. Binary Tree Right Side View](solutions/lc-0199.md) | [Ch 14](chapters/chapter-14.md) | Medium | Level BFS recording last popped node per level (`i == sz - 1`). |
| 96 | [235. Lowest Common Ancestor of a Binary Search Tree](solutions/lc-0235.md) | [Ch 14](chapters/chapter-14.md) | Medium | Walk BST down until `p` and `q` split across `cur->val`. |
| 97 | [236. Lowest Common Ancestor of a Binary Tree](solutions/lc-0236.md) | [Ch 14](chapters/chapter-14.md) | Medium | Post-order returns non-null subtree hit; non-null both sides means LCA. |
| 98 | [98. Validate Binary Search Tree](solutions/lc-0098.md) | [Ch 14](chapters/chapter-14.md) | Medium | Pass strict `(lo, hi)` `long long` bounds down recursion. |
| 99 | [230. Kth Smallest Element in a BST](solutions/lc-0230.md) | [Ch 14](chapters/chapter-14.md) | Medium | Iterative inorder traversal counting down `k` to zero. |
| 100 | [105. Construct Binary Tree from Preorder and Inorder Traversal](solutions/lc-0105.md) | [Ch 14](chapters/chapter-14.md) | Medium | Preorder root splits inorder left/right sizes via value-to-index map. |
| 101 | [1046. Last Stone Weight](solutions/lc-1046.md) | [Ch 15](chapters/chapter-15.md) | Easy | Max-heap pops top two `y, x`, pushes `y - x` if `y > x`. |
| 102 | [215. Kth Largest Element in an Array](solutions/lc-0215.md) | [Ch 15](chapters/chapter-15.md) | Medium | Size-`k` min-heap (`greater<>`) or randomized Quickselect. |
| 103 | [973. K Closest Points to Origin](solutions/lc-0973.md) | [Ch 15](chapters/chapter-15.md) | Medium | Size-`k` max-heap of `{distSq, idx}` or `nth_element`. |
| 104 | [23. Merge k Sorted Lists](solutions/lc-0023.md) | [Ch 15](chapters/chapter-15.md) | Hard | Min-heap seeded with every list head (`val, node*`), push `node->next`. |
| 105 | [295. Find Median from Data Stream](solutions/lc-0295.md) | [Ch 15](chapters/chapter-15.md) | Hard | Two heaps (`maxLo`, `minHi`) rebalanced so `0 <= maxLo - minHi <= 1`. |
| 106 | [455. Assign Cookies](solutions/lc-0455.md) | [Ch 16](chapters/chapter-16.md) | Easy | Sort both `g` and `s`; match smallest sufficient cookie. |
| 107 | [763. Partition Labels](solutions/lc-0763.md) | [Ch 16](chapters/chapter-16.md) | Medium | Extend `end = max(end, last[s[i]])`; cut whenever `i == end`. |
| 108 | [55. Jump Game](solutions/lc-0055.md) | [Ch 16](chapters/chapter-16.md) | Medium | Track `maxReach`; fail early if `i > maxReach`. |
| 109 | [45. Jump Game II](solutions/lc-0045.md) | [Ch 16](chapters/chapter-16.md) | Medium | Implicit BFS layer jumps: increment `jumps` at `i == curEnd` (`i < n - 1`). |
| 110 | [134. Gas Station](solutions/lc-0134.md) | [Ch 16](chapters/chapter-16.md) | Medium | Reset `start = i + 1, tank = 0` on `tank < 0`; check `total >= 0`. |
| 111 | [138. Copy List with Random Pointer](solutions/lc-0138.md) | [Ch 17](chapters/chapter-17.md) | Medium | 3-pass weave (`A` $\rightarrow$ `A'`), wire `random->next`, unweave. |
| 112 | [146. LRU Cache](solutions/lc-0146.md) | [Ch 17](chapters/chapter-17.md) | Medium | `unordered_map<key, list::iterator>` + `list::splice` to front in $O(1)$. |
| 113 | [380. Insert Delete GetRandom O(1)](solutions/lc-0380.md) | [Ch 17](chapters/chapter-17.md) | Medium | `vector` + `unordered_map<val, idx>`; overwrite deleted slot with `back()`. |
| 114 | [208. Implement Trie (Prefix Tree)](solutions/lc-0208.md) | [Ch 17](chapters/chapter-17.md) | Medium | 26-ary Trie node with zero-init `child[26] = {}` and `isEnd`. |
| 115 | [211. Design Add and Search Words Data Structure](solutions/lc-0211.md) | [Ch 17](chapters/chapter-17.md) | Medium | Trie + DFS branching over all non-null children on `'.'`. |
| 116 | [733. Flood Fill](solutions/lc-0733.md) | [Ch 18](chapters/chapter-18.md) | Easy | Early-return if `orig == newColor`, then 4-dir flood DFS/BFS. |
| 117 | [200. Number of Islands](solutions/lc-0200.md) | [Ch 18](chapters/chapter-18.md) | Medium | Outer grid loop; sink each `'1'` component via DFS/BFS. |
| 118 | [695. Max Area of Island](solutions/lc-0695.md) | [Ch 18](chapters/chapter-18.md) | Medium | Component DFS returning `1 + sum(4 neighbors)` while sinking `'1'`. |
| 119 | [994. Rotting Oranges](solutions/lc-0994.md) | [Ch 18](chapters/chapter-18.md) | Medium | Multi-source BFS seeded with all initial `2`s at minute `0`. |
| 120 | [133. Clone Graph](solutions/lc-0133.md) | [Ch 18](chapters/chapter-18.md) | Medium | DFS/BFS with `cloned[node] = copy` stored **before** neighbor loop. |
| 121 | [547. Number of Provinces](solutions/lc-0547.md) | [Ch 18](chapters/chapter-18.md) | Medium | Count connected components in `isConnected` matrix via DFS or DSU. |
| 122 | [207. Course Schedule](solutions/lc-0207.md) | [Ch 18](chapters/chapter-18.md) | Medium | Kahn's indegree BFS (`b` $\rightarrow$ `a` for `[a, b]`); verify `visited == n`. |
| 123 | [210. Course Schedule II](solutions/lc-0210.md) | [Ch 18](chapters/chapter-18.md) | Medium | Return Kahn's topological order if size `== n`, else `{}`. |
| 124 | [684. Redundant Connection](solutions/lc-0684.md) | [Ch 18](chapters/chapter-18.md) | Medium | DSU over undirected edges; first edge where `!unite(u, v)` is redundant. |
| 125 | [417. Pacific Atlantic Water Flow](solutions/lc-0417.md) | [Ch 18](chapters/chapter-18.md) | Medium | Reverse uphill DFS/BFS from Pacific and Atlantic borders; intersect. |
| 126 | [542. 01 Matrix](solutions/lc-0542.md) | [Ch 18](chapters/chapter-18.md) | Medium | Multi-source BFS from all `0` cells setting shortest distances outward. |
| 127 | [127. Word Ladder](solutions/lc-0127.md) | [Ch 18](chapters/chapter-18.md) | Hard | Shortest-path BFS mutating each char `a..z` and erasing visited from set. |
| 128 | [743. Network Delay Time](solutions/lc-0743.md) | [Ch 18](chapters/chapter-18.md) | Medium | Dijkstra min-heap with lazy skip `if (d > dist[u]) continue;`. |
| 129 | [787. Cheapest Flights Within K Stops](solutions/lc-0787.md) | [Ch 18](chapters/chapter-18.md) | Medium | `k + 1` Bellman-Ford rounds reading snapshot `tmp = dist`. |
| 130 | [1584. Min Cost to Connect All Points](solutions/lc-1584.md) | [Ch 18](chapters/chapter-18.md) | Medium | Dense $O(V^2)$ Prim's MST updating `minDist[v]` from selected vertex. |
| 131 | [70. Climbing Stairs](solutions/lc-0070.md) | [Ch 19](chapters/chapter-19.md) | Easy | Fibonacci DP `dp[i] = dp[i-1] + dp[i-2]` in $O(1)$ space. |
| 132 | [152. Maximum Product Subarray](solutions/lc-0152.md) | [Ch 19](chapters/chapter-19.md) | Medium | Track `(curMax, curMin)`; swap both when `nums[i] < 0`. |
| 133 | [198. House Robber](solutions/lc-0198.md) | [Ch 19](chapters/chapter-19.md) | Medium | Rolling `cur = max(prev1, prev2 + nums[i])`. |
| 134 | [213. House Robber II](solutions/lc-0213.md) | [Ch 19](chapters/chapter-19.md) | Medium | Max of `robRange(0, n-2)` and `robRange(1, n-1)` (handle `n == 1`). |
| 135 | [322. Coin Change](solutions/lc-0322.md) | [Ch 19](chapters/chapter-19.md) | Medium | Unbounded knapsack `for c : coins`, `a = c..amount` with sentinel `amount + 1`. |
| 136 | [300. Longest Increasing Subsequence](solutions/lc-0300.md) | [Ch 19](chapters/chapter-19.md) | Medium | Patience sorting `tails` array with `lower_bound` in $O(n \log n)$. |
| 137 | [139. Word Break](solutions/lc-0139.md) | [Ch 19](chapters/chapter-19.md) | Medium | Prefix DP `dp[i]` checking `dp[j] && dict.count(s.substr(j, i - j))`. |
| 138 | [5. Longest Palindromic Substring](solutions/lc-0005.md) | [Ch 19](chapters/chapter-19.md) | Medium | Expand around `2n - 1` odd/even centers in $O(1)$ extra space. |
| 139 | [1143. Longest Common Subsequence](solutions/lc-1143.md) | [Ch 19](chapters/chapter-19.md) | Medium | 2D DP: match `1 + dp[i-1][j-1]`, mismatch `max(dp[i-1][j], dp[i][j-1])`. |
| 140 | [72. Edit Distance](solutions/lc-0072.md) | [Ch 19](chapters/chapter-19.md) | Medium | 2D DP: base borders `i, j`; mismatch `1 + min({diag, up, left})`. |
| 141 | [62. Unique Paths](solutions/lc-0062.md) | [Ch 19](chapters/chapter-19.md) | Medium | 1D row compression `dp[c] += dp[c-1]` initialized to `1`s. |
| 142 | [91. Decode Ways](solutions/lc-0091.md) | [Ch 19](chapters/chapter-19.md) | Medium | Branch-guarded Fibonacci checking valid 1-digit (`!= '0'`) & 2-digit (`10..26`). |
| 143 | [416. Partition Equal Subset Sum](solutions/lc-0416.md) | [Ch 19](chapters/chapter-19.md) | Medium | 0/1 knapsack bool `dp[s]` with `s` looping **backward** `target` down to `num`. |
| 144 | [647. Palindromic Substrings](solutions/lc-0647.md) | [Ch 19](chapters/chapter-19.md) | Medium | Expand around `2n - 1` centers, incrementing count per valid step. |
| 145 | [518. Coin Change II](solutions/lc-0518.md) | [Ch 19](chapters/chapter-19.md) | Medium | Coins outer, `a = c..amount` inner with `unsigned long long` ways. |
| 146 | [42. Trapping Rain Water](solutions/lc-0042.md) | [Ch 20](chapters/chapter-20.md) | Hard | Two pointers moving shorter side (`h[l] < h[r]`) with running maxima. |
| 147 | [239. Sliding Window Maximum](solutions/lc-0239.md) | [Ch 20](chapters/chapter-20.md) | Hard | Monotonic decreasing deque of indices; pop expired head and dominated back. |
| 148 | [84. Largest Rectangle in Histogram](solutions/lc-0084.md) | [Ch 20](chapters/chapter-20.md) | Hard | Monotonic increasing stack + `0` sentinel; `width = st.empty() ? i : i - st.top() - 1`. |
| 149 | [76. Minimum Window Substring](solutions/lc-0076.md) | [Ch 20](chapters/chapter-20.md) | Hard | Variable sliding window tracking `formed == required` on `int need[128]`. |
| 150 | [124. Binary Tree Maximum Path Sum](solutions/lc-0124.md) | [Ch 20](chapters/chapter-20.md) | Hard | Update global `best` with arch `val + L + R`; return single stem `val + max(L, R)`. |

---

## C++ Pitfalls Checklist

| Bug Class | Why It Happens | Fast Fix |
|---|---|---|
| Unsigned underflow | `v.size() - 1` wraps to `SIZE_MAX` on empty `vector` | Always write `(int)v.size() - 1` |
| Signed integer overflow | `mid = (l + r) / 2` or `accumulate(..., 0)` overflows `int` | Use `l + (r - l) / 2` and `0LL` / `long long` |
| Bad custom comparator | Using `<=` violates strict weak ordering (UB / crash) | Always return strict `<` (`a < b`) |
| `unordered_map` miss insertion | `mp[key]` inserts default `0` while testing existence | Use `mp.find(key) != mp.end()` or `mp.count(key)` |
| Enqueue duplicate in BFS | Marking `visited` on pop lets neighbors enqueue duplicates | Mark `visited` before `q.push(...)` |
| Stale `multiset` erase | `ms.erase(val)` deletes every duplicate copy | Call `ms.erase(ms.find(val))` |
| Signed `char` indexing | Negative byte values index before `freq[0]` | Cast to `unsigned char` |
| Knapsack loop direction | Forward loop in 0/1 knapsack reuses items | Loop `s` down to `w` for 0/1; forward for unbounded |

---

## Beyond the 150

| Algorithm / Technique | Problem Class | Core Time Complexity |
|---|---|---|
| **KMP (Prefix Function)** | Linear exact substring search without hashing collisions | $O(n + m)$ |
| **Sieve of Eratosthenes** | Precompute all primes up to $N$ | $O(N \log \log N)$ |
| **Fermat Modular Inverse** | Modular division $a / b \pmod p$ via $b^{p-2} \pmod p$ | $O(\log p)$ |
| **Floyd-Warshall** | All-pairs shortest paths on small graphs ($V \le 400$) | $O(V^3)$ |
| **Tarjan Bridges & Articulation Points** | Critical edges/nodes disconnecting an undirected graph | $O(V + E)$ |
| **Bipartite 2-Coloring** | Odd-cycle / 2-group conflict check via BFS/DFS parity | $O(V + E)$ |
| **LFU Cache** | Frequency-bucket doubly linked lists + `minFreq` tracking | $O(1)$ per op |
| **Fenwick / Segment Tree** | Dynamic point updates + prefix/range aggregate queries | $O(\log n)$ per op |
| **Bitmask / Interval / Digit DP** | Small-$n$ subsets, burst balloons, bounded digit counts | $O(n^2 2^n)$ / $O(n^3)$ |
| **Morris Traversal** | Inorder / preorder binary tree walk without recursion/stack | $O(n)$ time, $O(1)$ space |
