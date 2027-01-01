# Chapter 11: Stack & Queue

> **Pattern 11 · 5 Problems · 2 Easy · 3 Medium**

A **stack** enforces **Last-In, First-Out (LIFO)** access at one end, matching call stacks, brackets, and expression parsing.

Its linear siblings (**Queue**, **Circular Queue**, and **Deque**) handle **FIFO** and **double-ended** access in $O(1)$ time.

## Core Intuition

Linear sequence adapters differ only in which ends support $O(1)$ operations:

| Structure | Rule | Core $O(1)$ Operations | Backing Storage |
| :--- | :--- | :--- | :--- |
| **Stack** | LIFO (one end) | `push`, `pop`, `top` | Contiguous `vector` / `deque` |
| **Queue** | FIFO (back in, front out) | `push`, `pop`, `front` | Linked list / segmented `deque` |
| **Circular Queue** | Fixed-capacity FIFO ring | `enQueue`, `deQueue`, `Front`, `Rear` | Fixed array + `(idx + 1) % cap` |
| **Deque** | Double-ended | `push_front`, `push_back`, `pop_front`, `pop_back` | Ring buffer / `std::deque` |

Think of a **stack** as a pile of plates (only the top moves), a **queue** as a coffee-shop line (first in, first served), a **ring buffer** as a revolving sushi belt, and a **deque** as a train car with doors at both ends.

Whenever a problem asks you to **"resolve the most recent unfinished item first, then resume the outer context,"** a stack processes every character once in $O(n)$ instead of repeatedly rescanning nested layers in $O(n^2)$.

---

## When to Use This Pattern

| Problem Cue | Approach | When NOT to Use |
| :--- | :--- | :--- |
| Matching pairs like `()`, `{}`, `[]`, or tags | Push expected closers; verify match with `st.top()` | Single bracket type (`balance` integer uses $O(1)$ space) |
| Arbitrary nesting (`k[str]`, nested paths) | Save `(prevStr, count)` on `[`, restore on `]` | Flat delimiters with no nesting (`split` suffices) |
| Postfix expression evaluation (RPN) | Push operands; on operator pop `b` then `a`, push `a op b` | Standard infix with precedence (needs two stacks / shunting-yard) |
| Running aggregate synced to push/pop (`Min Stack`) | Store `{val, minSoFar}` pairs so `pop` restores prior min | Arbitrary middle deletions ($\rightarrow$ `multiset` / heap) |
| Fixed-capacity FIFO stream without reallocations | **Circular Queue (Ring Buffer)** `(head + 1) % cap` | Unbounded dynamic queue (`std::queue`) |
| Building FIFO queue from LIFO stacks | Lazy transfer `in` $\rightarrow$ `out` only when `out` is empty | When `std::queue` is allowed directly |
| "Next greater/smaller element" or sliding max | **Monotonic Stack** (Ch 12) / **Monotonic Deque** (Ch 20) | Unordered global extrema |

---

## Deep Concepts

### 1. Stack, Queue, Circular Ring Buffer & Deque Fundamentals

> **Level: Core**

Four linear structures trade flexibility for predictable $O(1)$ end access:

| Structure | Backing | Growth / Cap | Random Access? | Negative Wrap |
| :--- | :--- | :--- | :---: | :--- |
| **Stack** | `vector` / `deque` | Dynamic | No (top only) | N/A |
| **Queue** | `deque` / linked list | Dynamic | No (front/back) | N/A |
| **Circular Queue** | Fixed array `buf(cap)` | Fixed `cap` | Via offset | `(i - 1 + cap) % cap` |
| **Deque** | Chunked array / ring | Dynamic | $O(1)$ (`dq[i]`) | `(i - 1 + cap) % cap` |

- **Why naive array queues fail:** Removing from index `0` shifts $n - 1$ elements left ($O(n)$), and advancing `head` without wrap wastes leading slots.
- **Explicit `count`:** Tracking `count` separates **empty (`0`)** from **full (`cap`)** without wasting a sentinel slot.
- **Negative modulo trap:** In C++, `-1 % 5 == -1`. Always step backward around a ring with **`(idx - 1 + cap) % cap`**.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 264" class="diagram-svg" role="img" aria-label="Comparison of Stack LIFO, Queue FIFO, Circular Queue ring buffer, and Deque double-ended access">
  <defs>
    <marker id="ch11-lin-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch11-lin-sec" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--text-secondary)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <rect x="14" y="16" width="174" height="232" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="101" y="42" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Stack (LIFO)</text>
  <text x="101" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">one open end</text>
  <line x1="65" y1="202" x2="137" y2="202" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="65" y1="108" x2="65" y2="202" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="137" y1="108" x2="137" y2="202" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="73" y="168" width="56" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="101" y="188" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">1</text>
  <rect x="73" y="136" width="56" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="101" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2</text>
  <rect x="73" y="104" width="56" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="101" y="124" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">3</text>
  <line x1="88" y1="74" x2="88" y2="98" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch11-lin-acc)"/>
  <line x1="114" y1="100" x2="114" y2="76" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch11-lin-sec)"/>
  <text x="101" y="228" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">push / pop top</text>
  <rect x="206" y="16" width="174" height="232" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="293" y="42" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Queue (FIFO)</text>
  <text x="293" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">in back, out front</text>
  <rect x="226" y="128" width="42" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <rect x="272" y="128" width="42" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <rect x="318" y="128" width="42" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="247" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">1</text>
  <text x="293" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2</text>
  <text x="339" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">3</text>
  <text x="247" y="114" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">pop</text>
  <text x="339" y="114" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">push</text>
  <line x1="266" y1="184" x2="226" y2="184" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch11-lin-acc)"/>
  <line x1="360" y1="184" x2="320" y2="184" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch11-lin-sec)"/>
  <text x="293" y="228" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">front → back</text>
  <rect x="398" y="16" width="174" height="232" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="485" y="42" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Circular Queue</text>
  <text x="485" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">fixed ring buffer</text>
  <rect x="462" y="78" width="46" height="32" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="485" y="100" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">H:0</text>
  <rect x="514" y="122" width="46" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="537" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">1</text>
  <rect x="462" y="166" width="46" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
  <text x="485" y="188" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">T:2</text>
  <rect x="410" y="122" width="46" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="433" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">3</text>
  <path d="M 510 94 Q 536 96 537 118" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-lin-acc)"/>
  <path d="M 537 156 Q 536 178 512 182" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-lin-acc)"/>
  <path d="M 460 182 Q 436 178 433 158" fill="none" stroke="var(--text-secondary)" stroke-width="1.4" marker-end="url(#ch11-lin-sec)"/>
  <path d="M 433 120 Q 436 96 458 94" fill="none" stroke="var(--text-secondary)" stroke-width="1.4" marker-end="url(#ch11-lin-sec)"/>
  <text x="485" y="228" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">(i + 1) % cap</text>
  <rect x="590" y="16" width="176" height="232" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="678" y="42" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Deque</text>
  <text x="678" y="64" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">both ends open</text>
  <rect x="611" y="128" width="42" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <rect x="657" y="128" width="42" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <rect x="703" y="128" width="42" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="632" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">1</text>
  <text x="678" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2</text>
  <text x="724" y="152" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">3</text>
  <text x="632" y="106" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">front</text>
  <text x="724" y="106" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--accent-color)">back</text>
  <line x1="600" y1="184" x2="646" y2="184" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch11-lin-acc)"/>
  <line x1="756" y1="184" x2="710" y2="184" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch11-lin-acc)"/>
  <text x="678" y="228" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">O(1) both ends</text>
</svg>
<figcaption>All four linear adapters deliver O(1) operations by restricting access to the top, opposite ends, a modular ring, or both ends.</figcaption>
</figure>

**Stack (LIFO)** — last plate placed on top is the first plate you pick up:

<div class="viz-widget" data-viz="stack-queue" data-mode="stack"></div>

**Queue (FIFO)** — first person into the line is the first person served:

<div class="viz-widget" data-viz="stack-queue" data-mode="queue"></div>

**Circular Queue (Ring Buffer)** — when the tail hits the end of the array, wrap right back to index `0` like a conveyor belt:

<div class="viz-widget" data-viz="stack-queue" data-mode="circular"></div>

**Deque (Double-Ended Queue)** — doors open at both front and back in $O(1)$:

<div class="viz-widget" data-viz="stack-queue" data-mode="deque"></div>

### 2. LIFO Matching & Nesting Order

> **Level: Core**

A bracket string is valid iff counts balance **and** nesting order matches (`([)]` balances counts but breaks nesting). Push the **expected closing bracket** (`')'`, `'}'`, `']'`); on a closer, verify `st.top() == c` and pop.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 225" class="diagram-svg" role="img" aria-label="LIFO stack trace matching valid parentheses ({[]}) step by step">
  <defs>
    <marker id="ch11-stk-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--text-tertiary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Input: "({[]})": Most Recently Opened Closes First</text>
  <text x="70" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">push '('</text>
  <line x1="34" y1="178" x2="106" y2="178" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="34" y1="74" x2="34" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="106" y1="74" x2="106" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="42" y="144" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="70" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">(</text>
  <line x1="112" y1="60" x2="132" y2="60" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch11-stk-arr)"/>
  <text x="196" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">push '{'</text>
  <line x1="160" y1="178" x2="232" y2="178" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="160" y1="74" x2="160" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="232" y1="74" x2="232" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="168" y="144" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="196" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">(</text>
  <rect x="168" y="110" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="196" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">{</text>
  <line x1="238" y1="60" x2="258" y2="60" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch11-stk-arr)"/>
  <text x="322" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">push '['</text>
  <line x1="286" y1="178" x2="358" y2="178" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="286" y1="74" x2="286" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="358" y1="74" x2="358" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="294" y="144" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="322" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">(</text>
  <rect x="294" y="110" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="322" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">{</text>
  <rect x="294" y="76" width="56" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="322" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">[</text>
  <text x="322" y="204" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">peak = 3</text>
  <line x1="364" y1="60" x2="384" y2="60" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch11-stk-arr)"/>
  <text x="448" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">']' pop</text>
  <line x1="412" y1="178" x2="484" y2="178" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="412" y1="74" x2="412" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="484" y1="74" x2="484" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="420" y="144" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="448" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">(</text>
  <rect x="420" y="110" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="448" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">{</text>
  <rect x="420" y="76" width="56" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="448" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">[</text>
  <line x1="490" y1="60" x2="510" y2="60" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch11-stk-arr)"/>
  <text x="574" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">'}' pop</text>
  <line x1="538" y1="178" x2="610" y2="178" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="538" y1="74" x2="538" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="610" y1="74" x2="610" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="546" y="144" width="56" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="574" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">(</text>
  <rect x="546" y="110" width="56" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="574" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">{</text>
  <line x1="616" y1="60" x2="636" y2="60" stroke="var(--text-tertiary)" stroke-width="1.4" marker-end="url(#ch11-stk-arr)"/>
  <text x="700" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">')' pop</text>
  <line x1="664" y1="178" x2="736" y2="178" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="664" y1="74" x2="664" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="736" y1="74" x2="736" y2="178" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="672" y="144" width="56" height="28" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
  <text x="700" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">(</text>
  <text x="700" y="204" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">empty → valid</text>
</svg>
<figcaption>Each opening bracket pushes onto the stack; each closing bracket must match and pop the top. Ending empty confirms validity.</figcaption>
</figure>

### 3. Queue Using Two Stacks & Amortized O(1)

> **Level: Core**

Reversing twice turns LIFO into FIFO. Push new items onto `in`. Only when `out` is empty, pour all items from `in` into `out`. Because every element is pushed onto `in` once, moved to `out` at most once, and popped from `out` at most once, total work over $m$ operations is $\le 4m$, giving **amortized $O(1)$** per operation.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 225" class="diagram-svg" role="img" aria-label="Pouring in stack [1,2,3] into out stack reverses order to [3,2,1] for FIFO dequeue">
  <defs>
    <marker id="ch11-q-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch11-q-out" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--text-primary)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="118" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">1. Enqueue 1, 2, 3</text>
  <text x="118" y="46" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">in (top = 3)</text>
  <line x1="60" y1="168" x2="176" y2="168" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="60" y1="60" x2="60" y2="168" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="176" y1="60" x2="176" y2="168" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="68" y="132" width="100" height="30" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="118" y="153" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">1 (oldest)</text>
  <rect x="68" y="96" width="100" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="118" y="117" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2</text>
  <rect x="68" y="60" width="100" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="118" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">3 (top)</text>
  <path d="M 192 78 C 254 34, 316 34, 378 78" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch11-q-arr)"/>
  <text x="285" y="34" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">pour only when out empty</text>
  <text x="285" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">pop 3 → push 3</text>
  <text x="285" y="128" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">pop 2 → push 2</text>
  <text x="285" y="150" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">pop 1 → push 1</text>
  <text x="452" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">2. Dequeue</text>
  <text x="452" y="46" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">out (top = 1)</text>
  <line x1="394" y1="168" x2="510" y2="168" stroke="var(--border-color-hover)" stroke-width="2"/>
  <line x1="394" y1="60" x2="394" y2="168" stroke="var(--border-color)" stroke-width="1.2"/>
  <line x1="510" y1="60" x2="510" y2="168" stroke="var(--border-color)" stroke-width="1.2"/>
  <rect x="402" y="132" width="100" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="452" y="153" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">3</text>
  <rect x="402" y="96" width="100" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
  <text x="452" y="117" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">2</text>
  <rect x="402" y="60" width="100" height="30" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="452" y="81" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">1 (top)</text>
  <line x1="518" y1="75" x2="582" y2="75" stroke="var(--text-primary)" stroke-width="1.6" marker-end="url(#ch11-q-out)"/>
  <text x="652" y="72" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">pop() → 1</text>
  <text x="652" y="94" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">FIFO order</text>
  <text x="370" y="206" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Each element moves in → out at most once (≤ 3n stack ops across n ops).</text>
</svg>
<figcaption>Lazy transfer (pour only when out is empty) preserves FIFO order and gives amortized O(1) time.</figcaption>
</figure>

### 4. Auxiliary Stack State, Postfix Evaluation & Nested Decoding

> **Level: Core**

- **Min Stack:** Store `{val, minSoFar}` pairs on one stack (or a secondary `minSt` pushing when `val <= minSt.top()`). Popping automatically restores the previous minimum in $O(1)$.
- **RPN Evaluation:** Pop the **right** operand `b` first, then the **left** operand `a`, and push `a op b` (crucial for `-` and `/`).
- **Decode String:** On `'['`, push `{curStr, curNum}` onto the stack and reset both; on `']'`, pop `{prevStr, k}` and set `curStr = prevStr + repeat(curStr, k)`.

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 218" class="diagram-svg" role="img" aria-label="Decode String stack frames for 3[a2[c]] saving prevStr and count at brackets">
  <defs>
    <marker id="ch11-dec-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Tracing "3[a2[c]]": Save (prevStr, k) on '[', Stitch on ']'</text>
  <rect x="14" y="44" width="166" height="92" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="97" y="68" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">see '3['</text>
  <text x="97" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">push ("", 3)</text>
  <text x="97" y="120" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">cur = ""</text>
  <text x="97" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">st:[("",3)]</text>
  <line x1="184" y1="90" x2="202" y2="90" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-dec-arr)"/>
  <rect x="206" y="44" width="174" height="92" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="293" y="68" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">see 'a2['</text>
  <text x="293" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">push ("a", 2)</text>
  <text x="293" y="120" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">cur = ""</text>
  <text x="293" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">+[("a",2)]</text>
  <line x1="384" y1="90" x2="402" y2="90" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-dec-arr)"/>
  <rect x="406" y="44" width="172" height="92" rx="6" fill="var(--accent-color)" fill-opacity="0.12" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="492" y="68" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">see 'c]'</text>
  <text x="492" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">pop ("a", 2)</text>
  <text x="492" y="120" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">"a" + 2*"c"</text>
  <text x="492" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">cur = "acc"</text>
  <line x1="582" y1="90" x2="600" y2="90" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-dec-arr)"/>
  <rect x="604" y="44" width="162" height="92" rx="6" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="685" y="68" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">see ']'</text>
  <text x="685" y="94" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">pop ("", 3)</text>
  <text x="685" y="120" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">"" + 3*"acc"</text>
  <text x="685" y="164" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">"accaccacc"</text>
  <text x="390" y="202" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Each stack frame acts like a paused recursive call while the inner substring evaluates.</text>
</svg>
<figcaption>Explicitly stacking (prevStr, repeatCount) mirrors the call stack in one left-to-right pass.</figcaption>
</figure>

### 5. Expression Evaluation: Infix, Postfix & Prefix Intuition

> **Level: Intermediate**

Arithmetic expressions come in three notations that differ in where each operator sits relative to its operands:

| Notation | Example | Evaluation Order | Needs Parentheses? | How to Evaluate |
| :--- | :--- | :--- | :---: | :--- |
| **Infix** | `(3 + 4) * 5` | Operator **between** operands; uses precedence | Yes | Shunting-Yard (operator stack) or two stacks |
| **Postfix (RPN)** | `3 4 + 5 *` | Operator **after** operands | No | Single operand stack, left $\rightarrow$ right |
| **Prefix (Polish)** | `* + 3 4 5` | Operator **before** operands | No | Single operand stack, right $\rightarrow$ left (pop `a`, then `b`) |

- **Why Postfix/Prefix are effortless:** Precedence is baked into token order. Postfix scans L $\rightarrow$ R (pop `b`, then `a`); Prefix scans R $\rightarrow$ L (pop `a`, then `b`).
- **Precedence & Associativity Rules (Shunting-Yard):**

| Operator | Precedence | Associativity | Pop Top While... |
| :---: | :---: | :---: | :--- |
| `+`, `-` | `1` | Left | `prec(top) >= prec(op)` |
| `*`, `/` | `2` | Left | `prec(top) >= prec(op)` |
| `^` | `3` | **Right** | `prec(top) > prec(op)` (strict!) |
| `(` / `)` | Barrier | — | Push `(`, flush until `(` on `)` |

<figure class="diagram-figure diagram-wide">
<svg width="780" viewBox="0 0 780 198" class="diagram-svg" role="img" aria-label="Shunting-yard conversion of 3 + 4 * 2 into postfix 3 4 2 * + using operator precedence stack">
  <defs>
    <marker id="ch11-shunt-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="390" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Shunting-Yard: "3 + 4 * 2" → Postfix "3 4 2 * +"</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" text-anchor="middle">
    <rect x="20" y="44" width="142" height="106" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="91" y="68" font-weight="600" fill="var(--accent-color)">read 3, +</text>
    <text x="91" y="96" fill="var(--text-secondary)">op: [ + ]</text>
    <text x="91" y="126" fill="var(--text-primary)">out: 3</text>
    <line x1="166" y1="97" x2="188" y2="97" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-shunt-arr)"/>
    <rect x="192" y="44" width="166" height="106" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="275" y="68" font-weight="600" fill="var(--accent-color)">read 4, *</text>
    <text x="275" y="96" fill="var(--text-secondary)">op: [ +, * ]</text>
    <text x="275" y="126" fill="var(--text-primary)">out: 3 4</text>
    <line x1="362" y1="97" x2="384" y2="97" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-shunt-arr)"/>
    <rect x="388" y="44" width="162" height="106" rx="6" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.4"/>
    <text x="469" y="68" font-weight="600" fill="var(--text-primary)">read 2</text>
    <text x="469" y="96" fill="var(--text-secondary)">op: [ +, * ]</text>
    <text x="469" y="126" fill="var(--text-primary)">out: 3 4 2</text>
    <line x1="554" y1="97" x2="576" y2="97" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch11-shunt-arr)"/>
    <rect x="580" y="44" width="180" height="106" rx="6" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="670" y="68" font-weight="600" fill="var(--text-primary)">flush stack</text>
    <text x="670" y="96" fill="var(--text-secondary)">pop * then +</text>
    <text x="670" y="126" font-weight="600" fill="var(--accent-color)">3 4 2 * +</text>
  </g>
  <text x="390" y="178" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">Because prec(*) &gt; prec(+), '*' waits on top of '+' instead of popping it early.</text>
</svg>
<figcaption>An operator stack delays lower-precedence operators until higher-precedence operations emit, eliminating parentheses in O(n).</figcaption>
</figure>

## Templates (C++)

### Circular Queue (Ring Buffer)

Fixed-capacity FIFO buffer using modular wraparound `(idx + 1) % cap` and an explicit `count` so empty (`0`) and full (`cap`) never collide.

| Op | `buf` (`cap = 3`) | `head` | `tail` | `count` | Return |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `enQueue(1, 2, 3)` | `[1, 2, 3]` | `0` | `0` (wrapped) | `3` | `true` |
| `deQueue()` | `[1, 2, 3]` | `1` | `0` | `2` | `true` |
| `enQueue(4)` | **`[4, 2, 3]`** | `1` | `1` | `3` | `true` |
| `rear()` | `buf[(1-1+3)%3]` | `1` | `1` | `3` | **`4`** |

```cpp
// Fixed-capacity Ring Buffer: all ops O(1) | Space: O(cap)
class CircularQueue {
    vector<int> buf;
    int head = 0, tail = 0, count = 0, cap;
public:
    CircularQueue(int k) : buf(k), cap(k) {}
    bool enQueue(int val) {
        if (count == cap) return false;
        buf[tail] = val;
        tail = (tail + 1) % cap;
        ++count;
        return true;
    }
    bool deQueue() {
        if (count == 0) return false;
        head = (head + 1) % cap;
        --count;
        return true;
    }
    int front() const { return count == 0 ? -1 : buf[head]; }
    int rear()  const { return count == 0 ? -1 : buf[(tail - 1 + cap) % cap]; }
    bool isEmpty() const { return count == 0; }
    bool isFull()  const { return count == cap; }
};
```

**Code Walkthrough:**
- **Explicit `count`:** Avoids reserving an empty sentinel slot; `count == 0` is empty and `count == cap` is full.
- **Negative wrap guard:** `(tail - 1 + cap) % cap` returns `cap - 1` when `tail == 0` instead of `-1`.
- **Complexity & pitfall:** All operations $O(1)$ time, $O(cap)$ space; forgetting `count == cap` silently overwrites live data.

### STL Linear Adapters (`stack`, `queue`, `deque`)

Quick usage pattern for C++ standard adapters — every end operation runs in **$O(1)$** (amortized for `vector`-backed `stack`).

| Call | Container State | Front / Top | Back |
| :--- | :--- | :---: | :---: |
| `st.push(1); st.pop();` | `[]` | — | — |
| `dq.push_front(1);` | `[1]` | `1` | `1` |
| `dq.push_back(2);` | `[1, 2]` | `1` | `2` |
| `dq.pop_front(); dq.pop_back();` | `[]` | — | — |

```cpp
void linearAdaptersDemo() {
    stack<int> st;   st.push(1); st.pop();
    queue<int> q;    q.push(1);  q.pop();
    deque<int> dq;   dq.push_front(1); dq.push_back(2);
    dq.pop_front();  dq.pop_back();
}
```

**Code Walkthrough:**
- **Pop returns `void`:** Always read `st.top()` / `q.front()` *before* calling `pop()`.
- **Chunked `std::deque`:** Grows at both ends without copying existing elements, unlike `vector::insert(begin(), x)` ($O(n)$).

### Expected-Closer Bracket Matching

Push the **expected closing bracket** on every opener so each closer verifies one exact equality against `st.top()`.

| `c` | Action | Stack (bottom → top) |
| :---: | :--- | :--- |
| `'('` | Push `')'` | `[')']` |
| `'{'` | Push `'}'` | `[')', '}']` |
| `'}'` | Matches top → pop | `[')']` |
| `')'` | Matches top → pop | **`[]` → `true`** |

```cpp
// Time: O(n) | Space: O(n)
bool isValid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '{') st.push('}');
        else if (c == '[') st.push(']');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}
```

**Code Walkthrough:**
- **Empty guard before `top()`:** Rejects leading closers like `")("` safely without UB.
- **Final `st.empty()`:** Rejects unclosed openers like `"((("`.
- **Complexity:** $O(n)$ time, $O(n)$ space.

**Practice:**
- [20. Valid Parentheses](../solutions/lc-0020.md)

### Nested String Decoding

Save `{prevStr, repeatCount}` on `'['` and expand `prev + repeat(cur, k)` on `']'`, mirroring recursive call frames iteratively.

| Char(s) | `num` | `cur` | Stack (top rightmost) |
| :---: | :---: | :--- | :--- |
| `"3["` | `0` | `""` | `[("", 3)]` |
| `"a2["` | `0` | `""` | `[("", 3), ("a", 2)]` |
| `"c]"` | `0` | `"acc"` | `[("", 3)]` |
| `"]"` | `0` | **`"accaccacc"`** | `[]` |

```cpp
// Time: O(output length) | Space: O(output length)
string decodeString(const string& s) {
    stack<pair<string, int>> st;
    string cur;
    int num = 0;
    for (char c : s) {
        if (isdigit(static_cast<unsigned char>(c))) {
            num = num * 10 + (c - '0');
        } else if (c == '[') {
            st.push({cur, num});
            cur.clear();
            num = 0;
        } else if (c == ']') {
            auto [prev, k] = st.top(); st.pop();
            string expanded;
            expanded.reserve(cur.size() * k);
            while (k--) expanded += cur;
            cur = prev + expanded;
        } else {
            cur += c;
        }
    }
    return cur;
}
```

**Code Walkthrough:**
- **Multi-digit parser:** `num = num * 10 + (c - '0')` handles counts like `"12[a]"`, not just single digits.
- **`expanded.reserve(...)`:** Prevents repeated reallocations while duplicating `cur` `k` times.
- **Complexity & pitfall:** $O(\text{output length})$ time/space; forgetting `num = 0` on `'['` corrupts nested multipliers.

**Practice:**
- [394. Decode String](../solutions/lc-0394.md)

### Queue Using Two Stacks

Push into `in`; lazily pour `in` $\rightarrow$ `out` **only when `out` is empty** so every element moves at most once.

| Op | `in` (top right) | `out` (top right) | Output |
| :--- | :--- | :--- | :---: |
| `push(1, 2)` | `[1, 2]` | `[]` | — |
| `pop()` (`shift`) | `[]` | `[2]` | **`1`** |
| `push(3)` | `[3]` | `[2]` | — |
| `pop()` (no shift) | `[3]` | `[]` | **`2`** |

```cpp
// push: O(1) | pop/peek: amortized O(1) | Space: O(n)
class MyQueue {
    stack<int> in, out;
    void shift() {
        if (!out.empty()) return;
        while (!in.empty()) {
            out.push(in.top());
            in.pop();
        }
    }
public:
    void push(int x) { in.push(x); }
    int pop()  { shift(); int v = out.top(); out.pop(); return v; }
    int peek() { shift(); return out.top(); }
    bool empty() { return in.empty() && out.empty(); }
};
```

**Code Walkthrough:**
- **`if (!out.empty()) return;`:** Critical invariant — pouring into a non-empty `out` destroys FIFO order and breaks amortized $O(1)$.
- **Amortized proof:** Every element sees at most 1 push to `in`, 1 pop/push transfer, and 1 pop from `out` ($\le 4m$ ops over $m$ calls).

**Practice:**
- [232. Implement Queue using Stacks](../solutions/lc-0232.md)

### Running-Minimum Stack

Store `{val, minSoFar}` pairs directly on the stack so every `pop()` restores the previous minimum in **$O(1)$**.

| Op | Stack `{val, min}` (top right) | `getMin()` |
| :--- | :--- | :---: |
| `push(5)` | `[(5,5)]` | `5` |
| `push(3)` | `[(5,5), (3,3)]` | `3` |
| `push(7)` | `[(5,5), (3,3), (7,3)]` | `3` |
| `pop()` | `[(5,5), (3,3)]` | `3` |

```cpp
// all ops O(1) | Space: O(n)
class MinStack {
    stack<pair<int, int>> st;
public:
    void push(int val) {
        int mn = st.empty() ? val : min(val, st.top().second);
        st.push({val, mn});
    }
    void pop()   { st.pop(); }
    int top()    { return st.top().first; }
    int getMin() { return st.top().second; }
};
```

**Code Walkthrough:**
- **Snapshot invariant:** Each frame remembers the minimum across everything at or below it, eliminating duplicate-min bugs on `pop()`.
- **Complexity & trade-off:** $O(1)$ worst-case per op, $O(n)$ space (using a second `minSt` saves memory on increasing sequences if pushing `<=`).

**Practice:**
- [155. Min Stack](../solutions/lc-0155.md)

### Postfix (RPN) Evaluation

Push numbers onto a `long long` stack; on each operator pop **right operand `b` first**, then **left operand `a`**, and push `a op b`.

| Token | Action | Stack (bottom → top) |
| :---: | :--- | :--- |
| `"4"`, `"13"`, `"5"` | Push operands | `[4, 13, 5]` |
| `"/"` | Pop `b=5`, `a=13` → push `13/5=2` | `[4, 2]` |
| `"+"` | Pop `b=2`, `a=4` → push `4+2=6` | **`[6]`** |

```cpp
// Time: O(n) | Space: O(n)
int evalRPN(const vector<string>& tokens) {
    stack<long long> st;
    for (const string& tok : tokens) {
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            long long b = st.top(); st.pop();      // right operand FIRST
            long long a = st.top(); st.pop();      // left operand SECOND
            if (tok == "+")      st.push(a + b);
            else if (tok == "-") st.push(a - b);
            else if (tok == "*") st.push(a * b);
            else                 st.push(a / b);   // truncates toward 0 in C++
        } else {
            st.push(stoll(tok));
        }
    }
    return static_cast<int>(st.top());
}
```

**Code Walkthrough:**
- **Operand order:** For `-` and `/`, popping `b` first ensures `a - b` and `a / b` match input order.
- **`long long` stack:** Prevents overflow on intermediate multiplications before a final division.
- **Complexity:** $O(n)$ time, $O(n)$ space.

**Practice:**
- [150. Evaluate Reverse Polish Notation](../solutions/lc-0150.md)

### Infix-to-Postfix Conversion (Shunting-Yard)

Convert parenthesized infix expressions to parenthesis-free postfix using an operator precedence stack (`>` for right-associative `^`, `>=` for `+ - * /`).

| Token | Action | `ops` Stack | `out` |
| :---: | :--- | :--- | :--- |
| `3` | Emit operand | `[]` | `"3"` |
| `+` | Push `+` | `['+']` | `"3"` |
| `4` | Emit operand | `['+']` | `"34"` |
| `*` | `prec('*') > prec('+')` → push | `['+', '*']` | `"34"` |
| `2` | Emit operand | `['+', '*']` | `"342"` |
| EOF | Flush stack | `[]` | **`"342*+"`** |

```cpp
// Single-digit infix -> postfix | Time: O(n) | Space: O(n)
int prec(char op) {
    if (op == '+' || op == '-') return 1;
    if (op == '*' || op == '/') return 2;
    if (op == '^')              return 3;
    return 0;
}

string infixToPostfix(const string& s) {
    stack<char> ops;
    string out;
    for (char c : s) {
        if (isspace(static_cast<unsigned char>(c))) continue;
        if (isalnum(static_cast<unsigned char>(c))) {
            out += c;
        } else if (c == '(') {
            ops.push(c);
        } else if (c == ')') {
            while (!ops.empty() && ops.top() != '(') { out += ops.top(); ops.pop(); }
            if (!ops.empty()) ops.pop();           // discard '('
        } else {
            while (!ops.empty() && ops.top() != '(' &&
                   (prec(ops.top()) > prec(c) || (prec(ops.top()) == prec(c) && c != '^'))) {
                out += ops.top(); ops.pop();
            }
            ops.push(c);
        }
    }
    while (!ops.empty()) { out += ops.top(); ops.pop(); }
    return out;
}
```

**Code Walkthrough:**
- **Associativity check:** `c != '^'` pops equal-precedence left-associative ops (`+ - * /`), while keeping right-associative `^` stacked (`2^3^2` → `232^^`).
- **Parenthesis barrier:** Stopping at `'('` prevents inner expressions from flushing outer operators prematurely.
- **Complexity:** $O(n)$ time, $O(n)$ space; feed output directly into `evalRPN` to evaluate arbitrary infix strings.

---

## Worked Walkthrough

Trace RPN evaluation (`LC 150`) on `tokens = ["4", "13", "5", "/", "+"]`:

| Step | Token | Action | Stack (bottom $\rightarrow$ top) |
| :---: | :---: | :--- | :--- |
| 1 | `"4"` | Number $\rightarrow$ push `4` | `[4]` |
| 2 | `"13"` | Number $\rightarrow$ push `13` | `[4, 13]` |
| 3 | `"5"` | Number $\rightarrow$ push `5` | `[4, 13, 5]` |
| 4 | `"/"` | Pop `b = 5` (right), then `a = 13` (left); push `13 / 5 = 2` | `[4, 2]` |
| 5 | `"+"` | Pop `b = 2` (right), then `a = 4` (left); push `4 + 2 = 6` | `[6]` |

Result: `6`.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Safe Fix |
| :--- | :--- | :--- |
| Calling `st.top()` / `st.pop()` on an empty stack | Undefined behavior / crash | Guard with `if (st.empty())` first |
| Returning `true` after bracket loop without checking `st.empty()` | Unclosed openers like `"((("` pass | Return `st.empty()` |
| Swapping RPN operands (`b - a` instead of `a - b`) | Non-commutative `-` and `/` get wrong sign/quotient | Pop `b` (right) **first**, then `a` (left) |
| Assuming single-digit repeat counts in `Decode String` | Breaks on `"10[a]"` | Accumulate `num = num * 10 + (c - '0')` |
| Pouring `in` $\rightarrow$ `out` when `out` is non-empty | Breaks FIFO order and degrades `pop()` to $O(n)$ | Add `if (!out.empty()) return;` in `shift()` |
| Negative wrap in Circular Queue `rear()` | `(tail - 1) % cap` is `-1` when `tail == 0` | Use `(tail - 1 + cap) % cap` |
| Pushing only `<` in separate `minSt` | Popping duplicate min erases it prematurely | Use `val <= minSt.top()` |
| Popping right-associative `^` on equal precedence in Shunting-Yard | `2^3^2` evaluates as `(2^3)^2` instead of `2^(3^2)` | Use `>` for `^`, `>=` for left-associative `+ - * /` |
| Intermediate `int` overflow in RPN | Products before final division may exceed 32-bit `int` | Store operands in `stack<long long>` |

---

## Key Takeaways

1. **Stack = paused outer context:** finish the newest inner item first, then resume the outer frame.
2. **Circular Queue avoids shifting:** modular indexing `(idx + 1) % cap` + `count` gives true $O(1)$ ring-buffer FIFO.
3. **Pop right before left:** in binary operator evaluation, the stack top is the right operand `b`.
4. **Lazy transfer makes FIFO from LIFO:** pouring `in` $\rightarrow$ `out` only when `out` is empty yields amortized $O(1)$.
5. **Shunting-yard eliminates precedence bugs:** delay lower-precedence operators on a stack to turn infix into parenthesis-free postfix in $O(n)$.

---

## Problems in This Pattern

- [20. Valid Parentheses](../solutions/lc-0020.md) ⭐
- [232. Implement Queue using Stacks](../solutions/lc-0232.md)
- [155. Min Stack](../solutions/lc-0155.md)
- [150. Evaluate Reverse Polish Notation](../solutions/lc-0150.md)
- [394. Decode String](../solutions/lc-0394.md)
