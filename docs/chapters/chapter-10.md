# Chapter 10: Linked List

> **Pattern 10 · 10 Problems · 6 Easy · 4 Medium**

Linked lists store nodes scattered across heap memory, connected by `next` (and optionally `prev`) pointers. You give up $O(1)$ random indexing in exchange for **$O(1)$ pointer rewiring**: inserting, deleting, splitting, and reversing chains without shifting elements.

## Core Intuition

Almost every singly, doubly, and circular linked list problem reduces to four building blocks:
1. **Dummy sentinel node(s):** eliminate special cases at `head` (and `tail` in doubly linked lists).
2. **3-pointer iterative reversal:** save `next`, flip `curr->next = prev`, shift `prev` and `curr` in $O(1)$ space.
3. **Fast & slow pointers:** advance `2x` vs `1x` speed to find midpoints, detect cycles, or locate cycle entry.
4. **Fixed-gap / track-switching pointers:** maintain an $n$-node gap or switch lists at `nullptr`.

---

## When to Use This Pattern

| Cue in the Problem | Approach | When NOT to Use |
| :--- | :--- | :--- |
| Reverse entire list in place | **3-pointer iterative reversal** (`prev`, `curr`, `next`) | Prefer iterative ($O(1)$ space) over recursive ($O(n)$ stack) |
| Head itself may be deleted or built | **Dummy sentinel head** (`ListNode dummy(0, head)`) | Eliminates `if (!head)` branches cleanly |
| $O(1)$ deletion/promotion given node pointer | **Doubly Linked List** with dummy `head` & `tail` | Singly linked list cannot find `node->prev` in $O(1)$ |
| Ring buffer / round-robin wrap-around | **Circular Linked List** (`tail->next == head`) | Do not use `while (curr != nullptr)` (loops indefinitely) |
| Find **middle** node in one pass | **Fast & slow** (watch even-length convention) | Second vs first middle matters when splitting |
| Detect **cycle** or find **entry node** | **Floyd's algorithm** (meet $\rightarrow$ reset one to `head`) | Beats hash-set $O(n)$ space when $O(1)$ is required |
| Find **Y-intersection** of two lists | Switch tracks on `nullptr` (`a + c + b == b + c + a`) | Guarantees equal distance for disjoint lists too |
| Remove **$n$-th from end** in 1 pass | Dummy + **fixed gap of `n`** between `slow` and `fast` | Use when single pass is required |
| **Palindrome** or **reorder** `L0→Ln→L1→Ln-1` | **Middle $\rightarrow$ Sever $\rightarrow$ Reverse 2nd half $\rightarrow$ Zip** | Forgetting `slow->next = nullptr` creates a cycle |

---

## Deep Concepts

### 1. Singly, Doubly & Circular Linked List Basics

A linked list trades contiguous memory for dynamic pointer links. Knowing how all three variants work (and when an array beats them) is foundational:

| Feature | Dynamic Array (`vector`) | Singly Linked List | Doubly Linked List | Circular Linked List |
| :--- | :---: | :---: | :---: | :---: |
| **Index access `arr[i]`** | **$O(1)$** | $O(n)$ | $O(n)$ | $O(n)$ |
| **Insert / delete at head** | $O(n)$ (shift) | **$O(1)$** | **$O(1)$** | $O(1)$ with tail ptr |
| **Insert / delete at tail** | $O(1)$ amortized | $O(1)$ with tail ptr (delete $O(n)$) | **$O(1)$** | **$O(1)$** with tail ptr |
| **Insert / delete middle (given node)** | $O(n)$ (shift) | $O(1)$ after node (delete needs `prev`) | **$O(1)$** | $O(1)$ after node |
| **Memory per element** | 1 value (compact) | `val` + 1 ptr | `val` + 2 ptrs | `val` + 1 ptr |
| **CPU cache locality** | **Excellent** (contiguous) | Poor (heap-scattered) | Poor | Poor |

- **Singly Linked List (`ListNode`):** Each node holds `val` and `next` (terminated by `nullptr`).
  - *Insert at head ($O(1)$):* `node->next = head; head = node;`.
  - *Insert at tail ($O(n)$, or $O(1)$ with `tail`):* Walk until `curr->next == nullptr`, then set `curr->next = node;`.
  - *Insert at middle / after node `prev` ($O(1)$ once located):* Save `node->next = prev->next;` **first**, then link `prev->next = node;`.
  - *Delete node:* Because you cannot step backward, keep `prev` right before the target (`prev->next = prev->next->next;`). Stack-allocating `ListNode dummy(0, head);` as a sentinel before `head` removes empty-list and head-deletion special cases.
- **Doubly Linked List (`DNode`):** Each node holds `val`, `prev`, and `next`. Maintaining two dummy sentinels (`head` and `tail`, wired initially `head->next = tail; tail->prev = head`) guarantees every real node sits strictly between two non-null neighbors.
  - *Insert after node `p` (or at head):* Wire all 4 pointers cleanly (`node->next = p->next; node->prev = p; p->next->prev = node; p->next = node;`).
  - *Delete arbitrary node ($O(1)$ given pointer):* `node->prev->next = node->next; node->next->prev = node->prev;` with zero null checks. That $O(1)$ unlink-and-promote is the foundation of **LRU Cache** (Chapter 17).
- **Circular Linked List:** The final node's `next` points back to `head` (`tail->next = head`) instead of `nullptr`.
  - *Insert at head or tail ($O(1)$ with a `tail` pointer):* Because `tail->next` is always `head`, inserting after `tail` handles both ends in one step (`node->next = tail->next; tail->next = node;`, and advance `tail = node` if inserting at tail).
  - *Traversal:* Use a **`do { ... } while (curr != head);`** loop guarded by `if (!head)` up front, stopping after one full cycle. (A normal `while (curr != nullptr)` loops forever.)

### 2. Iterative vs. Recursive Reversal (`LC 206`)

Always save `next = curr->next` before overwriting `curr->next = prev`, then shift `prev = curr; curr = next;`.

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
<figcaption>Saving next before overwriting curr-&gt;next preserves the remainder of the list in O(n) time and O(1) space.</figcaption>
</figure>

Step through each in-place pointer reversal interactively:

<div class="viz-widget" data-viz="linked-list-reverse"></div>

### 3. Fast & Slow Pointers: Midpoint Choice & Floyd's Cycle Proof (`LC 876, 141, 142`)

On an even-length list `[1, 2, 3, 4]`:
- `while (fast && fast->next)`: stops with `slow` at `3` (second middle, LC 876).
- `while (fast->next && fast->next->next)`: stops with `slow` at `2` (first middle, ideal for splitting LC 143).

For **Floyd's Cycle Entry (`LC 142`)**, let $L$ = distance from `head` to `entry`, $k$ = distance from `entry` to `meet`, and $C$ = cycle length:

$$2(L + k) = L + k + mC \implies L = (m - 1)C + (C - k)$$

Resetting one pointer to `head` and stepping both by 1 makes them meet at `entry`.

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
<figcaption>Walking L steps from head and L steps from meet both land on the cycle entry node.</figcaption>
</figure>

Step through `slow` and `fast` colliding and locating the cycle entry:

<div class="viz-widget" data-viz="fast-slow-cycle"></div>

### 4. Intersection of Two Lists (`LC 160`) & Fixed-Gap Deletion (`LC 19`)

- **Y-Intersection (`LC 160`):** Redirect each pointer to the other list's head when it reaches `nullptr`. Both travel $a + c + b$ steps, meeting at the first shared node or simultaneously hitting `nullptr` if disjoint.
- **Remove Nth From End (`LC 19`):** Start `slow` and `fast` at `dummy`, advance `fast` by `n` steps, then step both together until `fast->next == nullptr`. Delete with `slow->next = slow->next->next;`.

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
<figcaption>Switching tracks at nullptr cancels any prefix length difference in O(m + n) time and O(1) space.</figcaption>
</figure>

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
<figcaption>Starting both pointers at dummy handles deleting the head node (n == length) cleanly.</figcaption>
</figure>

### 5. Composite Pattern: Palindrome (`LC 234`) & Reorder List (`LC 143`)

1. Find the middle with fast and slow.
2. Sever the first half (`slow->next = nullptr` for Reorder List).
3. Reverse the second half in place.
4. Compare values (`LC 234`) or interleave nodes alternately (`LC 143`).

---

## Templates (C++)

### Doubly Linked List & Circular Linked List Primitives

```cpp
struct DNode {
    int key, val;
    DNode *prev, *next;
    DNode(int k = 0, int v = 0) : key(k), val(v), prev(nullptr), next(nullptr) {}
};

// Doubly Linked List with sentinel head & tail: O(1) insert/remove
struct DoublyList {
    DNode *head, *tail;
    DoublyList() {
        head = new DNode();
        tail = new DNode();
        head->next = tail;
        tail->prev = head;
    }
    void pushFront(DNode* node) {
        node->next = head->next;
        node->prev = head;
        head->next->prev = node;
        head->next = node;
    }
    void unlink(DNode* node) {
        node->prev->next = node->next;
        node->next->prev = node->prev;
    }
};

// Circular Linked List: traversal & insert at tail: Time: O(n)
vector<int> traverseCircular(ListNode* head) {
    vector<int> vals;
    if (!head) return vals;
    ListNode* curr = head;
    do {
        vals.push_back(curr->val);
        curr = curr->next;
    } while (curr != head); // stop after one full loop
    return vals;
}
```

### Iterative Reverse (`LC 206`) & Merge Two Sorted Lists (`LC 21`)

```cpp
// LC 206: Time: O(n) | Space: O(1)
ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr != nullptr) {
        ListNode* next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

// LC 21: Time: O(m + n) | Space: O(1) extra
ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {
    ListNode dummy(0), *tail = &dummy;
    while (l1 && l2) {
        if (l1->val <= l2->val) { tail->next = l1; l1 = l1->next; }
        else { tail->next = l2; l2 = l2->next; }
        tail = tail->next;
    }
    tail->next = l1 ? l1 : l2;
    return dummy.next;
}
```

### Floyd's Cycle Entry (`LC 141, 142`), Y-Intersection (`LC 160`) & Reorder (`LC 143`)

```cpp
// LC 142: Time: O(n) | Space: O(1)
ListNode* detectCycle(ListNode* head) {
    ListNode *slow = head, *fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }
    return nullptr;
}

// LC 160: Time: O(m + n) | Space: O(1)
ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
    ListNode *a = headA, *b = headB;
    while (a != b) {
        a = a ? a->next : headB;
        b = b ? b->next : headA;
    }
    return a;
}

// LC 143: Time: O(n) | Space: O(1)
void reorderList(ListNode* head) {
    if (!head || !head->next) return;
    ListNode *slow = head, *fast = head;
    while (fast->next && fast->next->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode *second = reverseList(slow->next);
    slow->next = nullptr; // sever 1st half to prevent cycles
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

---

## Worked Walkthrough

Trace `removeNthFromEnd(1` $\rightarrow$ `2` $\rightarrow$ `3` $\rightarrow$ `4` $\rightarrow$ `5, n = 2)`:

| Step | `slow` | `fast` | Note |
| :--- | :--- | :--- | :--- |
| Init | `dummy` | `dummy` | Both start at sentinel |
| Advance `fast` $\times 2$ | `dummy` | `2` | Gap of `n = 2` locked in |
| Step 1 | `1` | `3` | `fast->next` (`4`) != null |
| Step 2 | `2` | `4` | `fast->next` (`5`) != null |
| Step 3 | **`3`** | **`5`** | `fast->next == null` $\rightarrow$ stop |
| Delete | `3->next = 5` | | Node `4` skipped $\rightarrow$ `1` $\rightarrow$ `2` $\rightarrow$ `3` $\rightarrow$ `5` |

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Dereferencing `fast->next->next` when `fast->next` is null | Segfault near list tail | Check `while (fast && fast->next)` |
| Overwriting `curr->next` before saving `next` | Loses remainder of list | First line: `ListNode* next = curr->next;` |
| Forgetting `slow->next = nullptr` in `Reorder List` | Creates a cycle | Always sever the first half before zipping |
| Dropping final carry in `Add Two Numbers` | `99 + 1` outputs `0` $\rightarrow$ `0` | Loop `while (l1 || l2 || carry)` |
| Switching on `a->next == nullptr` in `LC 160` | Infinite loop on disjoint lists | Switch on `a == nullptr` |
| Circular list loop using `curr != nullptr` | Never terminates | Use `do { ... } while (curr != head);` with `!head` guard |

---

## Key Takeaways

1. **Dummy sentinels eliminate head/tail special cases** in singly and doubly linked lists.
2. **Doubly linked lists give $O(1)$ unlink by node pointer** because `node->prev` is directly available.
3. **Check null safety before every `node->next->next`** and sever halves before zipping.

---

## Problems in This Pattern

- [206. Reverse Linked List](../solutions/lc-0206.md)
- [876. Middle of the Linked List](../solutions/lc-0876.md)
- [21. Merge Two Sorted Lists](../solutions/lc-0021.md)
- [141. Linked List Cycle](../solutions/lc-0141.md)
- [160. Intersection of Two Linked Lists](../solutions/lc-0160.md)
- [234. Palindrome Linked List](../solutions/lc-0234.md)
- [19. Remove Nth Node From End of List](../solutions/lc-0019.md)
- [2. Add Two Numbers](../solutions/lc-0002.md)
- [142. Linked List Cycle II](../solutions/lc-0142.md)
- [143. Reorder List](../solutions/lc-0143.md)
