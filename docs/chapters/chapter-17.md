# Chapter 17: Design & Trie

> **Pattern 17 · 5 Problems · 5 Medium**

Most problems give you a static input and ask for one value. **Design** problems invert that setup: you build a stateful data structure whose public methods must all satisfy strict time bounds, typically **$O(1)$ per operation** or **$O(L)$ per word**.

This chapter combines tools from linked lists (Chapter 10), hash maps (Chapter 3), dynamic arrays (Chapter 1), trees (Chapter 14), and backtracking (Chapter 13), showing how **pairing two simple structures with cross-references** achieves guarantees neither can reach alone.

## Core Intuition

Picture a library:
- A **bookshelf** maintains physical arrival order (easy to inspect oldest or newest at either end), but searching by title takes linear time.
- A **card catalog** locates any title in $O(1)$, but cannot tell you which book was opened least recently.

Put direct **iterators/pointers** inside the card catalog pointing onto the shelf, and lookup, promotion, and eviction all run in **$O(1)$**. Every $O(1)$ data structure design problem relies on this composition idea:

> *Identify the two conflicting operations. Pick Structure A to make Operation 1 fast, Structure B to make Operation 2 fast, and store handles connecting them so both stay synchronized.*

For dictionaries of strings, a **Trie (Prefix Tree)** applies structural sharing: instead of hashing whole words independently, shared prefixes share tree paths so lookup depends only on **query length $L$**, never on dictionary size $N$.

---

## When to Use This Pattern

| Requirement / Cue | Composed Design | Why Each Piece Is Needed | When NOT to Use |
|---|---|---|---|
| Deep-copy linked list with arbitrary `random` pointers | HashMap `old` $\rightarrow$ `new`, or **$O(1)$ interleave** | Preserves arbitrary forward/backward pointer topology | Standard singly linked list (1-pass copy suffices) |
| Key-value cache with `get`/`put` and **LRU eviction** in $O(1)$ | HashMap + **Doubly Linked List** | Map finds nodes in $O(1)$; DLL relinks/evicts in $O(1)$ | No eviction or FIFO order (queue + map suffices) |
| `insert`, `remove`, uniform **`getRandom`** in $O(1)$ | `vector` + **index HashMap** | Vector supports $O(1)$ random index; map enables swap-with-last removal | Duplicates allowed (map value $\rightarrow$ set of indices) |
| Dictionary supporting `insert`, `search`, **`startsWith`** | **Trie** (26-child nodes + `isEnd`) | Prefix sharing gives $O(L)$ independent of word count $N$ | Exact lookups only (`unordered_set` is simpler) |
| Dictionary supporting **wildcard `.`** queries | **Trie** + DFS backtracking | Exact letters take 1 edge; `.` branches only over active children | General regex (`*`, `+`) $\rightarrow$ NFA/DP matching |

---

## Deep Concepts

### 1. Pointer-Preserving Cloning (LC 138: Copy List with Random Pointer)

Every node holds `next` plus a `random` pointer targeting any node (forward, backward, self, or `nullptr`). A single-pass copy cannot set `random` when the target clone does not yet exist.

**Approach A: Hash Map ($O(n)$ extra space):**
- Pass 1: allocate each clone and record `mp[orig] = copy`.
- Pass 2: wire `mp[cur]->next = mp[cur->next]` and `mp[cur]->random = mp[cur->random]`.

**Approach B: Interleave / Weave ($O(1)$ extra space):**
Instead of storing `orig` $\rightarrow$ `copy` in a hash map, place each clone immediately *after* its original node so `orig->next` **is** its clone:
1. **Weave:** Insert `copy` right between `cur` and `cur->next`: `A` $\rightarrow$ `A'` $\rightarrow$ `B` $\rightarrow$ `B'`.
2. **Wire `random`:** Whenever `cur->random != nullptr`, `cur->random->next` is guaranteed to be the clone of `cur->random`. Assign `cur->next->random = cur->random->next`.
3. **Unweave:** Restore original `next` links while detaching clones into the result list.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 264" class="diagram-svg" role="img" aria-label="Three-pass interleave technique for Copy List with Random Pointer">
  <defs>
    <marker id="ch17-wv-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch17-wv-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="20" y="42" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">1. Weave</text>
  <rect x="134" y="20" width="64" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="166" y="42" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">A</text>
  <rect x="242" y="20" width="64" height="34" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="274" y="42" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">A'</text>
  <rect x="350" y="20" width="64" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="382" y="42" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">B</text>
  <rect x="458" y="20" width="64" height="34" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="490" y="42" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">B'</text>
  <text x="572" y="42" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">null</text>
  <line x1="198" y1="37" x2="236" y2="37" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch17-wv-arr)"/>
  <line x1="306" y1="37" x2="344" y2="37" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch17-wv-arr)"/>
  <line x1="414" y1="37" x2="452" y2="37" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch17-wv-arr)"/>
  <line x1="522" y1="37" x2="560" y2="37" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch17-wv-arr)"/>
  <text x="20" y="128" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">2. Wire</text>
  <path d="M 166 105 Q 274 68 382 105" fill="none" stroke="var(--text-secondary)" stroke-width="1.4" stroke-opacity="0.7" marker-end="url(#ch17-wv-arr)"/>
  <text x="274" y="83" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">A.random = B</text>
  <path d="M 274 143 Q 382 178 490 143" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch17-wv-acc)"/>
  <text x="382" y="177" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">A'.random = B'</text>
  <rect x="134" y="106" width="64" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="166" y="128" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">A</text>
  <rect x="242" y="106" width="64" height="34" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="274" y="128" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">A'</text>
  <rect x="350" y="106" width="64" height="34" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="382" y="128" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">B</text>
  <rect x="458" y="106" width="64" height="34" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="490" y="128" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">B'</text>
  <line x1="198" y1="123" x2="236" y2="123" stroke="var(--text-secondary)" stroke-width="1.4" marker-end="url(#ch17-wv-arr)"/>
  <line x1="306" y1="123" x2="344" y2="123" stroke="var(--text-secondary)" stroke-width="1.4" marker-end="url(#ch17-wv-arr)"/>
  <line x1="414" y1="123" x2="452" y2="123" stroke="var(--text-secondary)" stroke-width="1.4" marker-end="url(#ch17-wv-arr)"/>
  <text x="20" y="228" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">3. Split</text>
  <text x="134" y="212" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">orig:</text>
  <rect x="192" y="192" width="54" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="219" y="211" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">A</text>
  <line x1="246" y1="206" x2="284" y2="206" stroke="var(--text-secondary)" stroke-width="1.4" marker-end="url(#ch17-wv-arr)"/>
  <rect x="290" y="192" width="54" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="317" y="211" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">B</text>
  <text x="134" y="248" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15">copy:</text>
  <rect x="192" y="228" width="54" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="219" y="247" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">A'</text>
  <line x1="246" y1="242" x2="284" y2="242" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch17-wv-acc)"/>
  <rect x="290" y="228" width="54" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
  <text x="317" y="247" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">B'</text>
  <text x="372" y="229" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Original intact · O(n) time, O(1) space</text>
</svg>
<figcaption>LC 138 interleave trick: placing each clone directly after its original replaces the hash map with a single .next dereference.</figcaption>
</figure>

### 2. Hash Map + Doubly Linked List (LC 146: LRU Cache)

An **LRU (Least Recently Used) Cache** holds up to `capacity` key-value pairs. Every `get(key)` and `put(key, value)` counts as *using* that key, promoting it to **most recently used (MRU)**. Inserting a new key at full capacity evicts the **least recently used (LRU)** key, all in **$O(1)$**.

A **doubly** linked list is required because unlinking an interior node found by the hash map needs `prev` as well as `next` (`node->prev->next = node->next`). In C++, `std::list` gives a doubly linked list where `dq.splice(dq.begin(), dq, it)` relinks any node to the front in **$O(1)$ without reallocating or invalidating iterators**.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 218" class="diagram-svg" role="img" aria-label="LRU Cache architecture combining HashMap with Doubly Linked List">
  <defs>
    <marker id="ch17-lru-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
    <marker id="ch17-lru-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="150" y="28" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">HashMap (key → list iterator)</text>
  <rect x="148" y="40" width="126" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="211" y="63" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">3 → iter</text>
  <rect x="288" y="40" width="126" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="351" y="63" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1 → iter</text>
  <rect x="428" y="40" width="126" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
  <text x="491" y="63" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2 → iter</text>
  <line x1="211" y1="76" x2="211" y2="128" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch17-lru-acc)"/>
  <line x1="351" y1="76" x2="351" y2="128" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch17-lru-arr)"/>
  <line x1="491" y1="76" x2="491" y2="128" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch17-lru-arr)"/>
  <rect x="22" y="134" width="76" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="60" y="159" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">HEAD</text>
  <rect x="156" y="134" width="110" height="40" rx="6" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="211" y="159" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">(3, 30)</text>
  <rect x="296" y="134" width="110" height="40" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="351" y="159" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">(1, 10)</text>
  <rect x="436" y="134" width="110" height="40" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="491" y="159" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">(2, 20)</text>
  <rect x="582" y="134" width="76" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="620" y="159" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">TAIL</text>
  <text x="127" y="159" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">⇄</text>
  <text x="281" y="159" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">⇄</text>
  <text x="421" y="159" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">⇄</text>
  <text x="564" y="159" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">⇄</text>
  <text x="211" y="200" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">MRU (front)</text>
  <text x="491" y="200" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="15">LRU (evict back)</text>
</svg>
<figcaption>LRU Cache: the hash map jumps straight to any list node in O(1), while the doubly linked list promotes hits to the front and evicts from the back in O(1).</figcaption>
</figure>

Step through `get`/`put` promotions and tail evictions interactively:

<div class="viz-widget" data-viz="lru-cache"></div>

**Why store `{key, val}` in each list node?** On eviction, we pop `dq.back()`. We need `dq.back().first` (the key) to delete the evicted entry from the hash map in $O(1)$.

### 3. Dynamic Array + Index Map (LC 380: Insert Delete GetRandom O(1))

A hash set cannot select a uniformly random element in $O(1)$, while a `vector` shifts elements in $O(n)$ when deleting from the middle. Because set order does not matter, delete `val` at `idx = mp[val]` by **swapping with the tail**:
1. Copy `last = arr.back()` into `arr[idx]`.
2. Update `mp[last] = idx`.
3. Call `arr.pop_back()` and `mp.erase(val)`.

Updating `arr[idx]` and `mp[last]` **before** erasing `val` handles `val == last` cleanly with zero special cases.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 208" class="diagram-svg" role="img" aria-label="RandomizedSet swap-with-last O(1) deletion diagram">
  <defs>
    <marker id="ch17-rs-acc" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent-color)"/>
    </marker>
    <marker id="ch17-rs-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--text-secondary)"/>
    </marker>
  </defs>
  <text x="155" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">Before remove(20)</text>
  <path d="M 248 70 Q 186 34 124 70" fill="none" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch17-rs-acc)"/>
  <text x="186" y="48" text-anchor="middle" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600">move back()</text>
  <rect x="32" y="76" width="56" height="38" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="60" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">10</text>
  <rect x="96" y="76" width="56" height="38" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.5"/>
  <text x="124" y="100" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">20</text>
  <rect x="160" y="76" width="56" height="38" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="188" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">30</text>
  <rect x="224" y="76" width="56" height="38" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="252" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">40</text>
  <text x="60" y="132" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <text x="124" y="132" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <text x="188" y="132" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <text x="252" y="132" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">3</text>
  <text x="156" y="162" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">mp: 10→0, 20→1, 30→2, 40→3</text>
  <line x1="306" y1="95" x2="358" y2="95" stroke="var(--text-secondary)" stroke-width="1.8" marker-end="url(#ch17-rs-arr)"/>
  <text x="526" y="26" text-anchor="middle" fill="var(--text-secondary)" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600">After pop_back &amp; erase(20)</text>
  <rect x="394" y="76" width="56" height="38" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="422" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">10</text>
  <rect x="458" y="76" width="56" height="38" rx="5" fill="var(--accent-color)" fill-opacity="0.18" stroke="var(--accent-color)" stroke-width="1.5"/>
  <text x="486" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">40</text>
  <rect x="522" y="76" width="56" height="38" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)" stroke-width="1.4"/>
  <text x="550" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">30</text>
  <rect x="586" y="76" width="76" height="38" rx="5" fill="none" stroke="var(--border-color)" stroke-width="1.2"/>
  <text x="624" y="100" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">popped</text>
  <text x="422" y="132" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">0</text>
  <text x="486" y="132" text-anchor="middle" fill="var(--accent-color)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">1</text>
  <text x="550" y="132" text-anchor="middle" fill="var(--text-tertiary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">2</text>
  <text x="526" y="162" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">mp: 10→0, 40→1, 30→2</text>
  <text x="350" y="194" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Write arr[idx] and mp[last] before erasing val (handles val == last automatically)</text>
</svg>
<figcaption>Swap-with-last turns O(n) vector deletion into O(1) while keeping all remaining elements packed contiguously for uniform getRandom().</figcaption>
</figure>

### 4. Trie / Prefix Tree (LC 208: Implement Trie)

A **Trie** stores strings in a prefix tree where edges correspond to characters and every node marks `isEnd` if the root-to-node prefix is a complete inserted word:
- **`insert(word)`:** Walk from `root`, allocating missing child nodes, then mark the final node `isEnd = true`.
- **`startsWith(prefix)`:** Walk the prefix; return `true` if the path stays non-null.
- **`search(word)`:** Same walk, **plus** require `node->isEnd == true`. After inserting `"dog"`, `startsWith("do")` is `true` while `search("do")` is `false`.

All three operations run in $O(L)$ where $L$ is the query string length, independent of how many words are stored. For lowercase English letters, `Node* child[26] = {}` avoids hashing overhead; for larger alphabets, use `unordered_map<char, Node*>`.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 246" class="diagram-svg" role="img" aria-label="Trie prefix tree containing cat, car, do, and dog">
  <line x1="340" y1="36" x2="220" y2="92" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="340" y1="36" x2="460" y2="92" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="220" y1="92" x2="220" y2="148" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="220" y1="148" x2="152" y2="208" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="220" y1="148" x2="288" y2="208" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="460" y1="92" x2="460" y2="148" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <line x1="460" y1="148" x2="460" y2="208" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <rect x="304" y="18" width="72" height="34" rx="17" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="340" y="40" text-anchor="middle" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">root</text>
  <circle cx="220" cy="92" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="220" y="98" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">c</text>
  <circle cx="220" cy="148" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="220" y="154" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">a</text>
  <circle cx="152" cy="208" r="21" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="2"/>
  <text x="152" y="214" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">t*</text>
  <circle cx="288" cy="208" r="21" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="2"/>
  <text x="288" y="214" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">r*</text>
  <circle cx="460" cy="92" r="20" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <text x="460" y="98" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">d</text>
  <circle cx="460" cy="148" r="21" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="2"/>
  <text x="460" y="154" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">o*</text>
  <circle cx="460" cy="208" r="21" fill="var(--accent-color)" fill-opacity="0.22" stroke="var(--accent-color)" stroke-width="2"/>
  <text x="460" y="214" text-anchor="middle" fill="var(--text-primary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700">g*</text>
  <text x="494" y="154" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15">isEnd ("do")</text>
  <text x="494" y="214" fill="var(--accent-color)" font-family="'Reddit Sans', sans-serif" font-size="15">isEnd ("dog")</text>
  <text x="118" y="214" text-anchor="end" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">"cat"</text>
  <text x="322" y="214" fill="var(--text-secondary)" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">"car"</text>
  <text x="20" y="38" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Accent * = isEnd (word)</text>
  <text x="20" y="60" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Prefix "ca" stored once</text>
</svg>
<figcaption>Trie after inserting "cat", "car", "do", and "dog": words share prefix nodes, and isEnd separates valid words from mere prefixes.</figcaption>
</figure>

Step through character-by-character Trie insertion and prefix lookup:

<div class="viz-widget" data-viz="trie-insert"></div>

### 5. Wildcard DFS Backtracking on a Trie (LC 211: Add and Search Words)

When queries include wildcard `.` matching any single character (such as `".ad"`), a simple loop cannot branch. Run DFS from `(idx, node)`:
- Base case `idx == word.size()`: return `node->isEnd`.
- Exact character `c != '.'`: follow `node->child[c - 'a']` directly.
- Wildcard `c == '.'`: iterate all 26 children; if `node->child[k]` is non-null and `dfs(idx + 1, node->child[k])` returns `true`, short-circuit `true`.

Known characters prune non-matching branches immediately, while an all-dot query explores at most all existing trie nodes up to depth $L$.

---

## Templates (C++)

### Copy List with Random Pointer: O(1) Space Weave (LC 138)

```cpp
// Time: O(n) | Space: O(1) extra (excluding cloned nodes)
Node* copyRandomList(Node* head) {
    if (!head) return nullptr;
    // Pass 1: weave each clone right after its original
    for (Node* cur = head; cur; ) {
        Node* copy = new Node(cur->val);
        copy->next = cur->next;
        cur->next = copy;
        cur = copy->next;
    }
    // Pass 2: wire random pointers via adjacent clone node
    for (Node* cur = head; cur; cur = cur->next->next) {
        if (cur->random)
            cur->next->random = cur->random->next;
    }
    // Pass 3: separate original and cloned lists
    Node dummy(0);
    Node* tail = &dummy;
    for (Node* cur = head; cur; ) {
        Node* copy = cur->next;
        cur->next = copy->next;     // restore original link
        tail->next = copy;          // append clone to copy list
        tail = copy;
        cur = cur->next;
    }
    return dummy.next;
}
```

### LRU Cache: `std::list` + `unordered_map` (LC 146)

```cpp
// get / put: O(1) | Space: O(capacity)
class LRUCache {
    int cap;
    list<pair<int, int>> dq; // {key, val}: front = MRU, back = LRU
    unordered_map<int, list<pair<int, int>>::iterator> mp;
public:
    LRUCache(int capacity) : cap(capacity) {}

    int get(int key) {
        auto it = mp.find(key);
        if (it == mp.end()) return -1;
        dq.splice(dq.begin(), dq, it->second); // move to front in O(1)
        return it->second->second;
    }

    void put(int key, int value) {
        auto it = mp.find(key);
        if (it != mp.end()) {                  // update existing key → NO eviction
            it->second->second = value;
            dq.splice(dq.begin(), dq, it->second);
            return;
        }
        if ((int)dq.size() == cap) {           // erase from map BEFORE pop_back
            mp.erase(dq.back().first);
            dq.pop_back();
        }
        dq.emplace_front(key, value);
        mp[key] = dq.begin();
    }
};
```

### Insert Delete GetRandom O(1) (LC 380)

```cpp
// insert / remove / getRandom: O(1) average | Space: O(n)
class RandomizedSet {
    vector<int> arr;
    unordered_map<int, int> mp; // val → index in arr
public:
    bool insert(int val) {
        if (mp.count(val)) return false;
        mp[val] = (int)arr.size();
        arr.push_back(val);
        return true;
    }

    bool remove(int val) {
        auto it = mp.find(val);
        if (it == mp.end()) return false;
        int idx = it->second;
        int last = arr.back();
        arr[idx] = last;   // overwrite target with last element
        mp[last] = idx;    // update moved element's index BEFORE erasing val
        arr.pop_back();
        mp.erase(it);      // safe even when val == last
        return true;
    }

    int getRandom() {
        return arr[rand() % arr.size()];
    }
};
```

### Standard Trie + Wildcard Search (LC 208 & LC 211)

```cpp
// insert / search / startsWith: O(L) | Space: O(total chars * 26)
class Trie {
    struct Node {
        Node* child[26] = {}; // MUST zero-initialize
        bool isEnd = false;
    };
    Node* root = new Node();

    Node* findNode(const string& s) const {
        Node* cur = root;
        for (char c : s) {
            int i = c - 'a';
            if (!cur->child[i]) return nullptr;
            cur = cur->child[i];
        }
        return cur;
    }

    bool dfsWild(const string& w, int idx, Node* node) const {
        if (!node) return false;
        if (idx == (int)w.size()) return node->isEnd;
        if (w[idx] != '.') return dfsWild(w, idx + 1, node->child[w[idx] - 'a']);
        for (Node* nxt : node->child)
            if (nxt && dfsWild(w, idx + 1, nxt)) return true;
        return false;
    }
public:
    void insert(const string& word) {
        Node* cur = root;
        for (char c : word) {
            int i = c - 'a';
            if (!cur->child[i]) cur->child[i] = new Node();
            cur = cur->child[i];
        }
        cur->isEnd = true;
    }
    bool search(const string& word) const {
        Node* n = findNode(word);
        return n && n->isEnd; // complete word, not just prefix
    }
    bool startsWith(const string& prefix) const {
        return findNode(prefix) != nullptr;
    }
    bool searchWildcard(const string& word) const { // LC 211
        return dfsWild(word, 0, root);
    }
};
```

---

## Worked Walkthrough

Trace **LRUCache (`capacity = 2`)** step by step:

| Operation | Hash Map keys | Doubly Linked List (`MRU` $\rightarrow$ `LRU`) | Output | Why |
|---|---|---|---|---|
| `put(1, 1)` | `{1}` | `[(1,1)]` | nil | Insert at front (MRU) |
| `put(2, 2)` | `{1, 2}` | `[(2,2), (1,1)]` | nil | `2` is now newest |
| `get(1)` | `{1, 2}` | `[(1,1), (2,2)]` | `1` | Hit: `splice` key `1` to MRU |
| `put(3, 3)` | `{1, 3}` | `[(3,3), (1,1)]` | nil | Full: evict back `(2,2)`, insert `3` |
| `get(2)` | `{1, 3}` | `[(3,3), (1,1)]` | `-1` | Key `2` was evicted |
| `put(1, 99)` | `{1, 3}` | `[(1,99), (3,3)]` | nil | Update existing: move `1` to MRU, **no eviction** |

---

## Edge Cases & Pitfalls

| Pitfall / Variation | Why It Breaks | Clean Fix |
|---|---|---|
| Updating existing key in `LRUCache::put` without promoting (or evicting) | Leaves recency stale or wrongly evicts when capacity is full | Handle existing key first: overwrite value, `splice` to front, `return` |
| Calling `dq.pop_back()` before `mp.erase(dq.back().first)` | Reads freed memory / wrong key | Read `dq.back().first` and erase from `mp` **before** `pop_back()` |
| Failing on `val == arr.back()` in `RandomizedSet::remove` | Erasing `val` before updating `mp[last]` breaks single-element removal | Write `arr[idx] = last; mp[last] = idx;` **then** `mp.erase(val)` |
| Returning `true` for a prefix in `Trie::search` | `"app"` falsely matches when only `"apple"` was inserted | `startsWith` checks `n != nullptr`; `search` checks `n && n->isEnd` |
| Uninitialized `Node* child[26]` in C++ | Garbage pointers cause immediate segfaults | Always write `Node* child[26] = {};` |
| `cur->random == nullptr` in LC 138 weave | Dereferencing `cur->random->next` crashes | Guard with `if (cur->random)` in Pass 2 |
| Variation: **LFU Cache** (Least Frequently Used) | Needs frequency buckets alongside recency | Map `freq` $\rightarrow$ DLL + track `minFreq` |

---

## Key Takeaways

1. **Compose complementary containers:** pair two structures with direct handles (`HashMap + DLL`, `HashMap + vector`) whenever one structure alone cannot hit $O(1)$ for every operation.
2. **Eliminate edge cases structurally:** dummy head/tail sentinels simplify DLL links, and interleaving replaces an entire hash map in LC 138.
3. **Respect cleanup ordering:** in `LRU`, erase from the map *before* `pop_back()`; in `RandomizedSet`, update `mp[last]` *before* erasing `val`.
4. **Tries trade node memory for $O(L)$ prefix speed:** shared prefixes keep query time independent of dictionary size $N$.

---

## Problems in This Pattern

- [138. Copy List with Random Pointer](../solutions/lc-0138.md)
- [146. LRU Cache](../solutions/lc-0146.md)
- [380. Insert Delete GetRandom O(1)](../solutions/lc-0380.md)
- [208. Implement Trie (Prefix Tree)](../solutions/lc-0208.md)
- [211. Design Add and Search Words Data Structure](../solutions/lc-0211.md)
