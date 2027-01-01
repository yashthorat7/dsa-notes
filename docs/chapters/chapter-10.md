# Chapter 10: Linked List

> **Pattern 10 · 10 Problems · 6 Easy · 4 Medium**

Linked lists store nodes scattered across heap memory connected by `next` (and optionally `prev`) pointers. You trade $O(1)$ random access for **$O(1)$ pointer rewiring** — inserting, deleting, splitting, and reversing chains without shifting elements.

## Core Intuition

Nearly every linked list problem combines four primitives:

1. **Dummy sentinel node(s):** erase head/tail null checks completely.
2. **3-pointer reversal:** save `next`, flip `curr->next = prev`, slide `prev` and `curr`.
3. **Fast & slow pointers:** advance `2x` vs `1x` to locate midpoints, cycles, or cycle entries.
4. **Fixed-gap / track-switching pointers:** maintain an `n`-node gap or swap lists at `nullptr`.

### Pointer Safety Checklist

- **Always null-check before chaining:** guard `fast && fast->next` before reading `fast->next->next`.
- **Save `next` before rewiring:** overwriting `curr->next` first drops the remainder of the list forever.
- **Sever halves before zipping:** forgetting `slow->next = nullptr` turns split-and-interleave into a cycle.
- **Use stack-allocated `ListNode dummy(0, head)`:** eliminates empty-list and head-deletion branches with zero heap allocation.
- **Free removed nodes in manual C++:** remember `delete victim;` in production code to prevent memory leaks.

## List Variant Trade-Offs

| Feature | Dynamic Array (`vector`) | Singly List | Doubly List | Circular List |
| :--- | :---: | :---: | :---: | :---: |
| **Index access `arr[i]`** | **$O(1)$** | $O(n)$ | $O(n)$ | $O(n)$ |
| **Insert / delete head** | $O(n)$ | **$O(1)$** | **$O(1)$** | $O(1)$ w/ tail ptr |
| **Delete given node pointer** | $O(n)$ | Needs `prev` | **$O(1)$** | Needs `prev` |
| **Cache locality** | **Excellent** | Poor | Poor | Poor |

## Concept Guides & Implementations

### 1. Doubly-Linked Sentinels & Circular Traversal

> **Tier:** `Core`

A **doubly linked list** with two dummy sentinels (`head` and `tail`, wired initially `head->next = tail; tail->prev = head`) guarantees every real node sits strictly between two non-null neighbors — giving branchless **$O(1)$** insert and unlink (the backbone of LRU Cache, [Chapter 17](chapter-17.md)).

| Operation | Pointer Steps (order matters) | Null Checks Needed? |
| :--- | :--- | :---: |
| `pushFront(node)` | `node->next = head->next; node->prev = head; head->next->prev = node; head->next = node;` | **0** |
| `unlink(node)` | `node->prev->next = node->next; node->next->prev = node->prev;` | **0** |

```cpp
// O(1) insert/unlink with zero null branches
struct DNode {
    int key, val;
    DNode *prev, *next;
    DNode(int k = 0, int v = 0) : key(k), val(v), prev(nullptr), next(nullptr) {}
};

struct DoublyList {
    DNode *head, *tail;
    DoublyList() {
        head = new DNode();
        tail = new DNode();
        head->next = tail;
        tail->prev = head;
    }
    void pushFront(DNode* node) {
        node->next = head->next;                  // link node outward FIRST
        node->prev = head;
        head->next->prev = node;                  // then update neighbors
        head->next = node;
    }
    void unlink(DNode* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }
};
```

- **Code walkthrough:** Wiring `node->next` and `node->prev` *before* mutating `head->next` preserves the pointer to the old first node.
- **Circular variant:** When `tail->next == head`, never write `while (curr != nullptr)` — guard `if (!head)` and loop with `do { ... curr = curr->next; } while (curr != head);`.

### 2. Three-Pointer Iterative Reversal

> **Tier:** `Core`

Reverse a singly linked list in **$O(n)$ time and $O(1)$ space** by flipping one edge per step while preserving the unvisited suffix in `next`.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 202" class="diagram-svg" role="img" aria-label="Three-pointer iterative linked list reversal showing save next, flip arrow, and shift">
  <defs>
    <marker id="ch10-rv-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch10-rv-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="16" y="54" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-secondary)">Before:</text>
  <text x="136" y="24" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">prev</text>
  <text x="136" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">null</text>
  <text x="260" y="24" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">curr</text>
  <rect x="226" y="34" width="68" height="36" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="260" y="58" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">1</text>
  <text x="394" y="24" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">next (saved)</text>
  <rect x="360" y="34" width="68" height="36" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="394" y="58" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">2</text>
  <rect x="494" y="34" width="68" height="36" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="528" y="58" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">3</text>
  <text x="646" y="58" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">null</text>
  <line x1="294" y1="52" x2="354" y2="52" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-rv-arr)"/>
  <line x1="428" y1="52" x2="488" y2="52" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-rv-arr)"/>
  <line x1="562" y1="52" x2="616" y2="52" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-rv-arr)"/>
  <line x1="16" y1="86" x2="720" y2="86" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="370" y="108" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">1) next = curr-&gt;next   2) curr-&gt;next = prev   3) prev = curr; curr = next;</text>
  <text x="16" y="154" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">After:</text>
  <text x="136" y="154" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">null</text>
  <rect x="226" y="130" width="68" height="36" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="260" y="154" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">1</text>
  <text x="260" y="188" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">prev</text>
  <rect x="360" y="130" width="68" height="36" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="394" y="154" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">2</text>
  <text x="394" y="188" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">curr</text>
  <rect x="494" y="130" width="68" height="36" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="528" y="154" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">3</text>
  <text x="646" y="154" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">null</text>
  <line x1="226" y1="148" x2="164" y2="148" stroke="var(--accent-color)" stroke-width="2" marker-end="url(#ch10-rv-acc)"/>
  <line x1="428" y1="148" x2="488" y2="148" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-rv-arr)"/>
  <line x1="562" y1="148" x2="616" y2="148" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-rv-arr)"/>
</svg>
<figcaption>Save next before overwriting curr-&gt;next so the remaining chain is never orphaned.</figcaption>
</figure>

<div class="viz-widget" data-viz="linked-list-reverse"></div>

| Step | `prev` | `curr` | `next` | Reversed Prefix |
| :---: | :---: | :---: | :---: | :--- |
| 0 | `null` | `1` | — | `null` |
| 1 | `1` | `2` | `2` | `1 -> null` |
| 2 | `2` | `3` | `3` | `2 -> 1 -> null` |
| 3 | **`3`** | `null` | `null` | **`3 -> 2 -> 1 -> null`** |

```cpp
// Time: O(n) | Space: O(1)
ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr != nullptr) {
        ListNode* next = curr->next;              // 1. save unvisited suffix
        curr->next = prev;                        // 2. reverse current link
        prev = curr;                              // 3. advance both pointers
        curr = next;
    }
    return prev;                                  // new head
}
```

- **Code walkthrough:** Loop exits when `curr == nullptr`, leaving `prev` pointing to the old tail (the new head). Preferred over recursion ($O(n)$ call stack).
- **Practice:** [206. Reverse Linked List](../solutions/lc-0206.md)

### 3. Dummy-Sentinel Sorted List Merge

> **Tier:** `Core`

A stack-allocated `ListNode dummy(0)` lets a single `tail` pointer splice nodes from two sorted chains without special-casing which list supplies the first node.

| Step | `l1` | `l2` | Attached to `tail` | Merged Result |
| :---: | :---: | :---: | :---: | :--- |
| 1 | `1` | `1` | `l1(1)` | `1` |
| 2 | `3` | `1` | `l2(1)` | `1 -> 1` |
| 3 | `3` | `4` | `l1(3)` | `1 -> 1 -> 3` |
| Done | `null` | `4` | splice `l2(4)` | **`1 -> 1 -> 3 -> 4`** |

```cpp
// Time: O(m + n) | Space: O(1) extra
ListNode* mergeTwoSorted(ListNode* l1, ListNode* l2) {
    ListNode dummy(0), *tail = &dummy;            // stack sentinel (no heap leak)
    while (l1 && l2) {
        if (l1->val <= l2->val) { tail->next = l1; l1 = l1->next; }
        else                    { tail->next = l2; l2 = l2->next; }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;                    // attach remaining sorted tail
    return dummy.next;
}
```

- **Code walkthrough:** Because `<=` prefers `l1` on ties, the merge is **stable**. Splicing `l1 ? l1 : l2` attaches the leftover chain in $O(1)$ without looping.
- **Practice:** [21. Merge Two Sorted Lists](../solutions/lc-0021.md)

### 4. Fast & Slow Pointers: Tortoise-and-Hare Cycle Proof

> **Tier:** `Core`

Advancing `fast` 2 steps per 1 step of `slow` solves both midpoint finding and cycle detection:

- **Even-length midpoint (`[1, 2, 3, 4]`):**
  - `while (fast && fast->next)` stops at `3` (second middle).
  - `while (fast->next && fast->next->next)` stops at `2` (first middle, ideal for splitting in half).
- **Step-by-step Cycle Entry Proof:** Let $L$ = `head -> entry`, $k$ = `entry -> meet`, and $C$ = cycle length. When they collide, `fast` has traveled exactly twice as far as `slow`:
  1. $d(\text{slow}) = L + k$
  2. $d(\text{fast}) = L + k + mC$ (for some integer $m \ge 1$ full laps)
  3. Since $d(\text{fast}) = 2 \cdot d(\text{slow})$, we have $2(L + k) = L + k + mC$
  4. Simplifying: $L + k = mC \implies L = (m - 1)C + (C - k)$
  5. Therefore walking $L$ steps from `head` and walking $L$ steps from `meet` **both land on `entry` simultaneously!**

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 220" class="diagram-svg" role="img" aria-label="Floyd cycle detection lasso diagram showing distances L, k, and C minus k">
  <defs>
    <marker id="ch10-fl-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch10-fl-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <circle cx="62" cy="110" r="24" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="62" y="116" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">head</text>
  <line x1="86" y1="110" x2="262" y2="110" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch10-fl-arr)"/>
  <text x="174" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">L</text>
  <circle cx="364" cy="110" r="70" fill="none" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <path d="M 298 86 A 70 70 0 0 1 430 86" fill="none" stroke="var(--accent-color)" stroke-width="2.4" marker-end="url(#ch10-fl-acc)"/>
  <text x="364" y="26" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">k (entry → meet)</text>
  <circle cx="294" cy="110" r="26" fill="var(--accent-color)" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="294" y="116" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--bg-primary)">entry</text>
  <circle cx="434" cy="110" r="25" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="434" y="116" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">meet</text>
  <text x="364" y="204" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">C - k (meet → entry)</text>
  <rect x="492" y="54" width="228" height="110" rx="8" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="606" y="80" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">Proof</text>
  <text x="606" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2(L+k) = L+k+mC</text>
  <text x="606" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">L + k = mC</text>
  <text x="606" y="150" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">L ≡ C - k (mod C)</text>
</svg>
<figcaption>Resetting slow to head and stepping both by 1 guarantees meeting at entry.</figcaption>
</figure>

<div class="viz-widget" data-viz="fast-slow-cycle"></div>

```cpp
// Returns cycle entry node or nullptr | Time: O(n) | Space: O(1)
ListNode* findCycleEntry(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {                  // guard fast->next->next
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;                          // Phase 2: walk L steps
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }
    return nullptr;
}
```

- **Code walkthrough:** Phase 1 terminates in at most $L + C$ steps because `fast` closes the gap inside the cycle by `1` node per iteration.
- **Practice:** [876. Middle of the Linked List](../solutions/lc-0876.md), [141. Linked List Cycle](../solutions/lc-0141.md), [142. Linked List Cycle II](../solutions/lc-0142.md)

### 5. Track-Switching Y-Intersection & Fixed-Gap Deletion

> **Tier:** `Core`

Redirecting pointer `a` to `headB` at `nullptr` (and `b` to `headA`) equalizes any prefix difference without counting lengths first: both pointers traverse **`a + c + b`** nodes.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 185" class="diagram-svg" role="img" aria-label="Two-pointer Y-intersection diagram showing equalized path lengths a + c + b and b + c + a">
  <defs>
    <marker id="ch10-in-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
  </defs>
  <text x="36" y="42" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">A:</text>
  <rect x="70" y="20" width="124" height="32" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="132" y="42" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">len a (2)</text>
  <line x1="194" y1="36" x2="278" y2="62" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-in-arr)"/>
  <text x="36" y="102" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">B:</text>
  <rect x="70" y="80" width="166" height="32" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="153" y="102" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">len b (3)</text>
  <line x1="236" y1="96" x2="278" y2="76" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch10-in-arr)"/>
  <rect x="284" y="52" width="184" height="34" rx="5" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="376" y="75" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">shared tail c (2)</text>
  <circle cx="284" cy="69" r="5" fill="var(--accent-color)"/>
  <text x="484" y="75" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">→ null</text>
  <rect x="36" y="124" width="668" height="48" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="370" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">pA: [a(2)] + [c(2)] + [b(3)] = 7 steps</text>
  <text x="370" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">pB: [b(3)] + [c(2)] + [a(2)] = 7 steps → meet</text>
</svg>
<figcaption>Switching on nullptr (not ->next == nullptr) lets disjoint lists terminate simultaneously at nullptr.</figcaption>
</figure>

```cpp
// Y-Intersection: Time: O(m + n) | Space: O(1)
ListNode* findIntersection(ListNode* headA, ListNode* headB) {
    ListNode *a = headA, *b = headB;
    while (a != b) {
        a = a ? a->next : headB;                  // switch AT nullptr
        b = b ? b->next : headA;
    }
    return a;                                     // shared node or nullptr
}
```

- **Code walkthrough:** If the lists do **not** intersect (`c = 0`), both reach `nullptr` after `a + b` steps so `a == b == nullptr` ends the loop cleanly.

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 165" class="diagram-svg" role="img" aria-label="Remove Nth node from end using dummy head and fixed gap of n=2">
  <defs>
    <marker id="ch10-gp-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch10-gp-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Remove n = 2 from End: Stop When fast-&gt;next == null</text>
  <rect x="20" y="68" width="76" height="38" rx="6" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="58" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">dummy</text>
  <line x1="96" y1="87" x2="122" y2="87" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch10-gp-arr)"/>
  <rect x="126" y="68" width="56" height="38" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="154" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">1</text>
  <line x1="182" y1="87" x2="208" y2="87" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch10-gp-arr)"/>
  <rect x="212" y="68" width="56" height="38" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="240" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">2</text>
  <line x1="268" y1="87" x2="294" y2="87" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch10-gp-arr)"/>
  <rect x="298" y="68" width="56" height="38" rx="6" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="326" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--text-primary)">3</text>
  <text x="326" y="132" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">slow</text>
  <rect x="386" y="68" width="56" height="38" rx="6" fill="var(--bg-primary)" stroke="var(--text-tertiary)" stroke-width="1.4"/>
  <text x="414" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">4</text>
  <text x="414" y="132" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">delete</text>
  <rect x="474" y="68" width="56" height="38" rx="6" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
  <text x="502" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--text-primary)">5</text>
  <text x="502" y="132" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">fast</text>
  <line x1="530" y1="87" x2="564" y2="87" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch10-gp-arr)"/>
  <text x="596" y="93" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">null</text>
  <path d="M 326 66 Q 414 34 500 65" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch10-gp-acc)"/>
  <text x="414" y="44" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">slow-&gt;next = slow-&gt;next-&gt;next</text>
  <text x="684" y="93" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">gap = 2</text>
</svg>
<figcaption>Starting both pointers at dummy handles deleting head (n == length) cleanly.</figcaption>
</figure>

| Step | `slow` | `fast` | Note |
| :---: | :---: | :---: | :--- |
| Init | `dummy` | `dummy` | Both start at sentinel |
| Advance ×2 | `dummy` | `2` | Gap `n = 2` locked in |
| Loop 1 | `1` | `3` | `fast->next` (`4`) non-null |
| Loop 2 | `2` | `4` | `fast->next` (`5`) non-null |
| Stop | **`3`** | **`5`** | `fast->next == null` $\rightarrow$ skip `4` |

- **Practice:** [160. Intersection of Two Linked Lists](../solutions/lc-0160.md), [19. Remove Nth Node From End](../solutions/lc-0019.md)

### 6. Composite Split-Reverse-Zip Pattern

> **Tier:** `Core`

Many medium linked-list problems simply chain three primitives: **find first middle $\rightarrow$ sever `slow->next = nullptr` & reverse second half $\rightarrow$ compare or interleave**.

| Step | `first` Half | `second` Half (reversed) | Action |
| :---: | :--- | :--- | :--- |
| Split | `1 -> 2 -> null` | `4 -> 3 -> null` | `slow->next = nullptr` stops cycles |
| Zip 1 | `2` | `3` | `1 -> 4 -> 2` |
| Zip 2 | `null` | `null` | **`1 -> 4 -> 2 -> 3`** |

```cpp
// Time: O(n) | Space: O(1)
void reorderList(ListNode* head) {
    if (!head || !head->next) return;
    ListNode *slow = head, *fast = head;
    while (fast->next && fast->next->next) {      // first middle
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode *second = reverseList(slow->next);
    slow->next = nullptr;                         // sever 1st half!
    ListNode *first = head;
    while (second) {
        ListNode *t1 = first->next, *t2 = second->next;
        first->next = second;
        second->next = t1;
        first = t1;
        second = t2;
    }
}
```

- **Code walkthrough:** Saving both `t1 = first->next` and `t2 = second->next` before rewiring ensures neither half is orphaned during alternating splicing.
- **Practice:** [234. Palindrome Linked List](../solutions/lc-0234.md), [143. Reorder List](../solutions/lc-0143.md)

### 7. Advanced Pointer Patterns Overview

> **Tier:** `Intermediate`

- **Bottom-Up / Top-Down Merge Sort (`LC 148`):** Quicksort requires random access; **Merge Sort** only rewires pointers in **$O(n \log n)$** worst-case ($O(1)$ extra space iteratively).
- **Random-Pointer Clone (`LC 138`):** Splice each clone `node'` right after `node`, wire `node'->random = node->random->next`, then unweave in $O(1)$ extra space ([Chapter 17](chapter-17.md)).
- **Reverse Nodes in k-Group (`LC 25`, `Hard`):** Probe ahead `k` nodes before reversing; keep `groupPrev` to stitch each reversed block back into the main chain.

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Reading `fast->next->next` without guarding `fast->next` | Segfault at tail | Check `while (fast && fast->next)` |
| Overwriting `curr->next` before saving `next` | Loses remainder of list | Save `next = curr->next;` first |
| Omitting `slow->next = nullptr` before zipping | Forms a cycle | Always sever the first half |
| Switching on `a->next == nullptr` in intersection | Infinite loop on disjoint lists | Switch on `a == nullptr` |
| Circular loop using `curr != nullptr` | Never terminates | Use `do { ... } while (curr != head);` |
| Dropping final carry when adding two digit lists | `99 + 1` outputs `0 -> 0` | Loop `while (l1 || l2 || carry)` |

## Key Takeaways

1. **Dummy sentinels erase edge cases** at `head` and `tail` in both singly and doubly linked lists.
2. **Prove before coding:** Floyd's `L ≡ C - k (mod C)` and `a + c + b == b + c + a` make $O(1)$-space solutions airtight.
3. **Never lose your next link:** save `next` before rewiring, sever halves before zipping, and guard `fast->next`.

## Problems in This Pattern

- [206. Reverse Linked List](../solutions/lc-0206.md) ⭐
- [876. Middle of the Linked List](../solutions/lc-0876.md)
- [21. Merge Two Sorted Lists](../solutions/lc-0021.md) ⭐
- [141. Linked List Cycle](../solutions/lc-0141.md) ⭐
- [160. Intersection of Two Linked Lists](../solutions/lc-0160.md)
- [234. Palindrome Linked List](../solutions/lc-0234.md)
- [19. Remove Nth Node From End of List](../solutions/lc-0019.md) ⭐
- [2. Add Two Numbers](../solutions/lc-0002.md)
- [142. Linked List Cycle II](../solutions/lc-0142.md)
- [143. Reorder List](../solutions/lc-0143.md) ⭐
