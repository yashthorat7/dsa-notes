# Chapter 15: Heap

> **Pattern 15 · Priority Queue · Top-K · K-Way Merge · Two-Heap Median**

When you only need the current **minimum or maximum** (or top $K$ items) rather than a fully sorted collection, a **Binary Heap** (`std::priority_queue`) delivers $O(1)$ peek, $O(\log n)$ push/pop, and $O(n)$ bottom-up build in a flat array.

## Core Intuition

A binary heap enforces two invariants:
1. **Shape:** A **complete binary tree** filled left to right (height $\lfloor \log_2 n \rfloor$, zero node pointers).
2. **Order:** Every parent is $\le$ its children (min-heap) or $\ge$ its children (max-heap).

## Top-K, Two-Heap & K-Way Decision Guide

| Problem Cue | Heap Strategy | Complexity | When NOT to Use |
| :--- | :--- | :---: | :--- |
| Top $K$ largest / $K$-th largest | **Min-heap** capped at size $K$ | $O(n\log K)$ | $K = 1$ (scan); $K \approx n$ (sort) |
| Top $K$ smallest / $K$ closest | **Max-heap** capped at size $K$ | $O(n\log K)$ | Full sorted order required |
| Repeatedly pull extreme, modify, push | Max/min-heap simulation | $O(n\log n)$ | Static input (sort once) |
| Merge $K$ sorted streams / lists | Min-heap frontier ($\le K$ heads) | $O(N\log K)$ | Only 2 lists (2-pointer $O(N)$) |
| Online running **median** | Max-heap `lo` + min-heap `hi` | $O(\log n)$ / $O(1)$ | Static array (`nth_element` $O(n)$) |

## Binary Heap Structure & C++ Comparators

### Complete Binary Tree Array Indexing

Because a complete binary tree has no gaps, simple integer math maps any node index `i` (0-indexed) directly to its neighbors without pointers.

| Relation | 0-Indexed Formula | Example (`i = 1`, value `5`) |
| :--- | :--- | :--- |
| **Parent** | `(i - 1) / 2` | `0` (value `2`) |
| **Left Child** | `2 * i + 1` | `3` (value `9`) |
| **Right Child** | `2 * i + 2` | `4` (value `6`) |
| **Last Non-Leaf** | `n / 2 - 1` | `2` (for `n = 6`) |

<figure class="diagram-figure diagram-wide">
<svg width="780" height="232" viewBox="0 0 780 232" class="diagram-svg" role="img" aria-label="Min-heap complete binary tree mapped to 0-indexed array [2,5,3,9,6,7] with parent/left/right formulas">
  <line x1="176" y1="46" x2="104" y2="108" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="176" y1="46" x2="248" y2="108" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="104" y1="108" x2="60" y2="174" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="104" y1="108" x2="148" y2="174" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <line x1="248" y1="108" x2="210" y2="174" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <circle cx="176" cy="46" r="19" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="176" y="52" font-weight="600" fill="var(--text-primary)">2</text>
    <text x="216" y="42" fill="var(--accent-color)">[0]</text>
    <circle cx="104" cy="108" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="104" y="114" fill="var(--text-primary)">5</text>
    <text x="64" y="104" fill="var(--text-tertiary)">[1]</text>
    <circle cx="248" cy="108" r="19" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="248" y="114" fill="var(--text-primary)">3</text>
    <text x="288" y="104" fill="var(--text-tertiary)">[2]</text>
    <circle cx="60" cy="174" r="18" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="60" y="180" fill="var(--text-primary)">9</text>
    <text x="60" y="212" fill="var(--text-tertiary)">[3]</text>
    <circle cx="148" cy="174" r="18" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="148" y="180" fill="var(--text-primary)">6</text>
    <text x="148" y="212" fill="var(--text-tertiary)">[4]</text>
    <circle cx="210" cy="174" r="18" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="210" y="180" fill="var(--text-primary)">7</text>
    <text x="210" y="212" fill="var(--text-tertiary)">[5]</text>
  </g>
  <text x="360" y="44" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">0-Indexed Array Storage</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="360" y="62" width="58" height="38" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="389" y="87" font-weight="600" fill="var(--text-primary)">2</text>
    <text x="389" y="120" fill="var(--accent-color)">0</text>
    <rect x="424" y="62" width="58" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="453" y="87" fill="var(--text-primary)">5</text>
    <text x="453" y="120" fill="var(--text-tertiary)">1</text>
    <rect x="488" y="62" width="58" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="517" y="87" fill="var(--text-primary)">3</text>
    <text x="517" y="120" fill="var(--text-tertiary)">2</text>
    <rect x="552" y="62" width="58" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="581" y="87" fill="var(--text-primary)">9</text>
    <text x="581" y="120" fill="var(--text-tertiary)">3</text>
    <rect x="616" y="62" width="58" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="645" y="87" fill="var(--text-primary)">6</text>
    <text x="645" y="120" fill="var(--text-tertiary)">4</text>
    <rect x="680" y="62" width="58" height="38" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="709" y="87" fill="var(--text-primary)">7</text>
    <text x="709" y="120" fill="var(--text-tertiary)">5</text>
  </g>
  <rect x="360" y="140" width="380" height="68" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="380" y="166" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">parent(i) = (i - 1) / 2</text>
  <text x="380" y="192" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">left=2*i+1   right=2*i+2</text>
</svg>
<figcaption>A complete binary tree packs into an array with zero pointers: index 1 (5) has children 3 (9) and 4 (6).</figcaption>
</figure>

<div class="viz-widget" data-viz="heap-sift"></div>

### C++ Priority Queue Comparator Trap

`std::priority_queue` uses the **opposite** comparator meaning from `std::sort`: `cmp(a, b) == true` means **`a` sinks below `b`** (lower priority).

| Heap Type | Declaration | Top Element |
| :--- | :--- | :--- |
| **Max-Heap (default)** | `priority_queue<int>` | Largest |
| **Min-Heap** | `priority_queue<int, vector<int>, greater<int>>` | Smallest |
| **Custom Min-Heap** | `cmp(a, b) { return a->val > b->val; }` | Smallest `val` |

> [!IMPORTANT]
> **Opposite Heap Rule:** Guard the **$K$ largest** items with a **min-heap** (smallest sits at `top()` ready for eviction); guard the **$K$ smallest** items with a **max-heap**.

### Why Bottom-Up Heapify Runs in O(n)

Calling `siftDown` from `n / 2 - 1` down to `0` beats inserting $n$ elements one by one ($O(n\log n)$) because most nodes sit near the bottom and barely move. Half the nodes are leaves (`0` swaps), a quarter sit 1 level up (`<= 1` swap), and an eighth sit 2 levels up (`<= 2` swaps):

$$\sum_{h=0}^{\lfloor \log_2 n \rfloor} \frac{n}{2^{h+1}} \cdot O(h) = O(n) \sum_{h=0}^{\infty} \frac{h}{2^{h+1}} = O(n)$$

## Core Heap Patterns & Implementations

### Bounded Min-Heap for Kth Largest

Push every value into a min-heap capped at size `k`. Whenever size exceeds `k`, evict the minimum — leaving the `k` largest values inside, with the `k`-th largest at `top()`.

Trace on `[3, 2, 1, 5, 6, 4], k = 2`:

| `x` | Action | Evicted | Min-Heap (`top` = threshold) |
| :---: | :--- | :---: | :--- |
| `3` | push `3` | — | `[3]` |
| `2` | push `2` | — | `[2, 3]` |
| `1` | push `1` | pop `1` | `[2, 3]` |
| `5` | push `5` | pop `2` | `[3, 5]` |
| `6` | push `6` | pop `3` | `[5, 6]` |
| `4` | push `4` | pop `4` | **`[5, 6]` → top `5`** |

```cpp
int findKthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minH;
    for (int x : nums) {
        minH.push(x);
        if (static_cast<int>(minH.size()) > k) minH.pop(); // evict smallest
    }
    return minH.top();                          // k-th largest sits at root
}
```

**Code walkthrough:**
- **Evict on overflow:** Keeping heap size at `k` ensures every push/pop costs only $O(\log k)$ instead of $O(\log n)$.
- **Complexity:** $O(n\log k)$ time · $O(k)$ space. *(Quickselect in [Ch 6](chapter-6.md#quickselect) solves static arrays in $O(n)$ average.)*

*Practice:* [215. Kth Largest Element in an Array](../solutions/lc-0215.md) · [973. K Closest Points to Origin](../solutions/lc-0973.md) · [1046. Last Stone Weight](../solutions/lc-1046.md)

### K-Way Merge Frontier

Keep at most one active head per sorted list inside a min-heap of size $\le k$. Popping the global minimum immediately reveals the next node from that same list to push in.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="225" viewBox="0 0 780 225" class="diagram-svg" role="img" aria-label="Merge k Sorted Lists min-heap frontier holding one current head from each of k=3 sorted lists">
  <defs>
    <marker id="ch15-mk-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch15-mk-dim" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--text-tertiary)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="16" y="48" fill="var(--text-tertiary)">L1:</text>
    <rect x="54" y="24" width="46" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="77" y="47" text-anchor="middle" font-weight="600" fill="var(--text-primary)">1</text>
    <line x1="102" y1="41" x2="122" y2="41" stroke="var(--text-tertiary)" stroke-width="1.3" marker-end="url(#ch15-mk-dim)"/>
    <rect x="126" y="24" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="149" y="47" text-anchor="middle" fill="var(--text-secondary)">4</text>
    <line x1="174" y1="41" x2="194" y2="41" stroke="var(--text-tertiary)" stroke-width="1.3" marker-end="url(#ch15-mk-dim)"/>
    <rect x="198" y="24" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="221" y="47" text-anchor="middle" fill="var(--text-secondary)">5</text>
    <text x="16" y="106" fill="var(--text-tertiary)">L2:</text>
    <rect x="54" y="82" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="77" y="105" text-anchor="middle" font-weight="600" fill="var(--text-primary)">1</text>
    <line x1="102" y1="99" x2="122" y2="99" stroke="var(--text-tertiary)" stroke-width="1.3" marker-end="url(#ch15-mk-dim)"/>
    <rect x="126" y="82" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="149" y="105" text-anchor="middle" fill="var(--text-secondary)">3</text>
    <line x1="174" y1="99" x2="194" y2="99" stroke="var(--text-tertiary)" stroke-width="1.3" marker-end="url(#ch15-mk-dim)"/>
    <rect x="198" y="82" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="221" y="105" text-anchor="middle" fill="var(--text-secondary)">4</text>
    <text x="16" y="164" fill="var(--text-tertiary)">L3:</text>
    <rect x="54" y="140" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="77" y="163" text-anchor="middle" font-weight="600" fill="var(--text-primary)">2</text>
    <line x1="102" y1="157" x2="122" y2="157" stroke="var(--text-tertiary)" stroke-width="1.3" marker-end="url(#ch15-mk-dim)"/>
    <rect x="126" y="140" width="46" height="34" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="149" y="163" text-anchor="middle" fill="var(--text-secondary)">6</text>
  </g>
  <path d="M 250 41 C 288 41, 294 86, 328 92" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch15-mk-arr)"/>
  <path d="M 250 99 L 328 99" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch15-mk-arr)"/>
  <path d="M 250 157 C 288 157, 294 112, 328 106" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch15-mk-arr)"/>
  <rect x="334" y="28" width="212" height="142" rx="8" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="440" y="56" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">Min-Heap (size ≤ k)</text>
  <rect x="364" y="72" width="152" height="32" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)"/>
  <text x="440" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">top: 1 (L1)</text>
  <text x="440" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1 (L2) · 2 (L3)</text>
  <text x="440" y="154" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">pop min, push next</text>
  <line x1="552" y1="99" x2="588" y2="99" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch15-mk-arr)"/>
  <rect x="594" y="66" width="172" height="66" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="680" y="92" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Merged Output</text>
  <text x="680" y="118" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">1 → 1 → 2 → ...</text>
  <text x="390" y="208" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Each of N nodes enters and leaves the heap once → O(N log k) time, O(k) space.</text>
</svg>
<figcaption>The heap tracks only the k-element frontier of unmerged list heads.</figcaption>
</figure>

| Popped | Pushed Next | Heap Frontier | Merged Tail |
| :---: | :---: | :--- | :--- |
| `1 (L1)` | `4 (L1)` | `{1(L2), 2(L3), 4(L1)}` | `1` |
| `1 (L2)` | `3 (L2)` | `{2(L3), 3(L2), 4(L1)}` | `1 → 1` |
| `2 (L3)` | `6 (L3)` | `{3(L2), 4(L1), 6(L3)}` | `1 → 1 → 2` |

```cpp
ListNode* mergeKLists(vector<ListNode*>& lists) {
    auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; }; // min-heap
    priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
    for (ListNode* h : lists) if (h) pq.push(h);

    ListNode dummy(0), *tail = &dummy;
    while (!pq.empty()) {
        ListNode* node = pq.top(); pq.pop();
        tail->next = node;
        tail = node;
        if (node->next) pq.push(node->next);    // refill frontier
    }
    return dummy.next;
}
```

**Code walkthrough:**
- **Null guards:** Checking `if (h)` and `if (node->next)` stops the comparator from dereferencing `nullptr`.
- **Complexity:** $O(N\log k)$ time · $O(k)$ heap space.

*Practice:* [23. Merge k Sorted Lists](../solutions/lc-0023.md)

### Two-Heap Streaming Median

Split the stream into `lo` (max-heap, lower half) and `hi` (min-heap, upper half), maintaining `lo.top() <= hi.top()` and `|lo| == |hi|` or `|lo| == |hi| + 1`.

<figure class="diagram-figure diagram-wide">
<svg width="780" height="198" viewBox="0 0 780 198" class="diagram-svg" role="img" aria-label="Two-heap streaming median: max-heap lo holds lower half, min-heap hi holds upper half, meeting at the median">
  <rect x="24" y="28" width="320" height="96" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="184" y="54" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">lo: Max-Heap (lower)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="44" y="70" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="73" y="94" fill="var(--text-secondary)">1</text>
    <rect x="114" y="70" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="143" y="94" fill="var(--text-secondary)">2</text>
    <rect x="184" y="70" width="140" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="254" y="94" font-weight="600" fill="var(--text-primary)">top = 3</text>
  </g>
  <line x1="390" y1="18" x2="390" y2="132" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="390" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="700" fill="var(--accent-color)">≤</text>
  <rect x="436" y="28" width="320" height="96" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="596" y="54" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">hi: Min-Heap (upper)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="456" y="70" width="140" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="526" y="94" font-weight="600" fill="var(--text-primary)">top = 5</text>
    <rect x="608" y="70" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="637" y="94" fill="var(--text-secondary)">8</text>
    <rect x="678" y="70" width="58" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="707" y="94" fill="var(--text-secondary)">9</text>
  </g>
  <text x="390" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">lo.top() ≤ hi.top()  AND  |lo| == |hi| or |lo| == |hi| + 1</text>
  <text x="390" y="182" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Odd → lo.top() · Even → (lo.top() + hi.top()) / 2.0</text>
</svg>
<figcaption>Both heaps meet at the median. Routing new items through lo → hi and rebalancing preserves both invariants.</figcaption>
</figure>

| Insert | `lo` (max-heap) | `hi` (min-heap) | `findMedian()` |
| :---: | :--- | :--- | :---: |
| `1` | `{1}` | `{}` | `1.0` |
| `2` | `{1}` | `{2}` | `1.5` |
| `3` | `{2, 1}` | `{3}` | `2.0` |

```cpp
class MedianFinder {
    priority_queue<int> lo;
    priority_queue<int, vector<int>, greater<int>> hi;
public:
    void addNum(int num) {
        lo.push(num);
        hi.push(lo.top()); lo.pop();            // enforce lo.top() <= hi.top()
        if (hi.size() > lo.size()) {            // keep |lo| >= |hi|
            lo.push(hi.top()); hi.pop();
        }
    }
    double findMedian() {
        if (lo.size() > hi.size()) return lo.top();
        return (static_cast<double>(lo.top()) + hi.top()) / 2.0;
    }
};
```

**Code walkthrough:**
- **Bounce `lo → hi`:** Guarantees every item in `lo` stays $\le$ every item in `hi` with zero comparison branches.
- **Overflow-free average:** Casting to `double` before adding avoids `int` overflow and `.5` truncation.
- **Complexity:** `addNum` $O(\log n)$ · `findMedian` $O(1)$ · $O(n)$ space.

*Practice:* [295. Find Median from Data Stream](../solutions/lc-0295.md)

### In-Place Heap Sort

Build a max-heap in $O(n)$ via bottom-up `siftDown`, then repeatedly swap the root `a[0]` to the back and shrink `heapSize`. *(See full sorting comparison in [Chapter 6: Heap Sort](chapter-6.md#heap-sort).)*

<div class="viz-widget" data-viz="sorting" data-mode="heap"></div>

| Phase | Step | Array | Active Heap |
| :--- | :--- | :--- | :---: |
| Build | `siftDown(0)` | `[10, 5, 3, 4, 1]` | `5` |
| Extract | swap `0↔4`, sift `0` | `[5, 4, 3, 1, 10]` | `4` |
| Extract | swap `0↔3`, sift `0` | `[4, 1, 3, 5, 10]` | `3` |

```cpp
void siftDown(vector<int>& a, int i, int heapSize) {
    while (true) {
        int largest = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < heapSize && a[l] > a[largest]) largest = l;
        if (r < heapSize && a[r] > a[largest]) largest = r;
        if (largest == i) break;
        swap(a[i], a[largest]);
        i = largest;
    }
}

void heapSort(vector<int>& a) {
    int n = static_cast<int>(a.size());
    for (int i = n / 2 - 1; i >= 0; --i) siftDown(a, i, n); // O(n) buildHeap
    for (int end = n - 1; end > 0; --end) {
        swap(a[0], a[end]);                     // lock max at index end
        siftDown(a, 0, end);                    // O(log n) restore
    }
}
```

**Code walkthrough:**
- **Shrinking `heapSize`:** Passing `end` (not `n`) keeps already-sorted tail elements untouched during restoration.
- **Complexity:** $\Theta(n\log n)$ all cases · $O(1)$ space · Unstable.

## Priority Updates & Indexed Priority Queue

C++ `std::priority_queue` has no `decrease-key` or arbitrary erase operation.

| Strategy | Update Cost | Memory | When to Use |
| :--- | :--- | :---: | :--- |
| **Lazy Deletion** | Push `{newVal, id}`, skip stale pops | $O(\text{updates})$ | Dijkstra (Ch 18), streaming median |
| **Indexed PQ (IPQ)** | Maintain `pos[id]`, call `siftUp(pos[id])` | $O(n)$ strict | Memory-bound graphs needing exact erase |

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Reversed `priority_queue` comparator | `cmp(a, b) == true` sinks `a` below `b` | Use `a->val > b->val` for min-heap |
| Max-heap for Top-$K$ largest | Evicts largest items instead of protecting them | Use opposite heap (min-heap) |
| Pushing `nullptr` into heap | Comparator dereferences null | Guard `if (h)` and `if (node->next)` |
| Computing `sqrt(x*x + y*y)` for distance | Precision loss + extra work | Compare `1LL*x*x + 1LL*y*y` |
| `(lo.top() + hi.top()) / 2` integer math | Truncates `.5` and can overflow `int` | Cast to `double` before adding |

## Key Takeaways

1. **Opposite heap for Top-$K$:** min-heap guards $K$ largest; max-heap guards $K$ smallest.
2. **Frontier size $K$, not $N$:** merging $K$ sorted lists runs in $O(N\log K)$.
3. **Bounce `lo → hi`:** keeps both median-heap invariants airtight without extra branches.
4. **Bottom-up heapify is $O(n)$:** half the nodes are leaves doing zero work.

## Problems in This Pattern

- [1046. Last Stone Weight](../solutions/lc-1046.md)
- [215. Kth Largest Element in an Array](../solutions/lc-0215.md)
- [973. K Closest Points to Origin](../solutions/lc-0973.md)
- [23. Merge k Sorted Lists](../solutions/lc-0023.md)
- [295. Find Median from Data Stream](../solutions/lc-0295.md)
