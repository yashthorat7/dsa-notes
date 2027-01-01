# Chapter 17: Design & Trie

> **Pattern 17 · 5 Problems · 5 Medium**

Design problems invert the usual static-input prompt: you build a stateful data structure whose public methods must all satisfy strict time bounds — typically **$O(1)$ per operation** or **$O(L)$ per string**.

This chapter pairs earlier tools (linked lists, hash maps, dynamic arrays, trees, and backtracking) using direct handles so **two complementary structures** achieve guarantees neither can reach alone.

## Core Intuition

Identify the two conflicting operations, pick **Structure A** to make Operation 1 fast, **Structure B** to make Operation 2 fast, and store direct pointers/indices/iterators linking them so both stay synchronized in **$O(1)$**.

## Data-Structure Composition Matrix

| Operation Goal | Structure A | Structure B | Handle Stored | Ops |
| :--- | :--- | :--- | :--- | :--- |
| Deep-clone cyclic/random links | Original list | Interleaved clones | `orig->next == copy` | $O(n)$ / $O(1)$ |
| Cache with recency eviction | `unordered_map` | Doubly Linked List | `key -> list::iterator` | $O(1)$ |
| Set with uniform `getRandom` | `vector<int>` | `unordered_map` | `val -> vector index` | $O(1)$ |
| Cache with frequency eviction | `keyMap` + `minFreq` | `freq -> DLL` map | `key -> {val, freq, it}` | $O(1)$ |
| Prefix & dictionary queries | 26-ary Trie node | `isEnd` flag | `child[c - 'a']` ptr | $O(L)$ |

### Trie vs. Hash Map Trade-Offs

| Metric | Hash Map (`unordered_set`) | Standard Trie (`child[26]`) |
| :--- | :--- | :--- |
| **Exact word lookup** | $O(L)$ avg ($O(N \cdot L)$ worst) | **$O(L)$ worst-case** |
| **Prefix check (`startsWith`)** | $O(N \cdot L)$ scan | **$O(L)$** |
| **Wildcard / autocomplete** | Inefficient | **Natural DFS walk** |
| **Memory usage** | Compact (strings once) | High (`26` ptrs per node) |
| **Hash collisions** | Possible | **Zero** |

## Concept Guides & Implementations

### 1. Three-Pass Interleave Cloning

> **Level: Core**

When nodes carry arbitrary `random` pointers (forward, backward, self, or `nullptr`), a single-pass copy cannot link targets that do not yet exist. Placing each clone directly after its original replaces an $O(n)$ hash map with a single `.next` lookup.

<figure class="diagram-figure">
<svg width="680" viewBox="0 0 680 264" class="diagram-svg" role="img" aria-label="Three-pass interleave technique for cloning a list with random pointers">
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
<figcaption>Placing each clone right after its original eliminates the need for an orig → copy hash map.</figcaption>
</figure>

| Pass | Action | Chain State |
| :---: | :--- | :--- |
| 1 | Insert clone right after each original | `A -> A' -> B -> B' -> null` |
| 2 | Wire `cur->next->random = cur->random->next` | `A'->random = B'` |
| 3 | Restore `cur->next` and extract clones | `orig: A -> B`, `copy: A' -> B'` |

```cpp
// Time: O(n) | Space: O(1) extra (excluding cloned nodes)
Node* copyRandomList(Node* head) {
    if (!head) return nullptr;
    for (Node* cur = head; cur; ) {               // Pass 1: weave clones
        Node* copy = new Node(cur->val);
        copy->next = cur->next;
        cur->next = copy;
        cur = copy->next;
    }
    for (Node* cur = head; cur; cur = cur->next->next) { // Pass 2: wire random
        if (cur->random) cur->next->random = cur->random->next;
    }
    Node dummy(0), *tail = &dummy;
    for (Node* cur = head; cur; ) {               // Pass 3: split lists
        Node* copy = cur->next;
        cur->next = copy->next;
        tail->next = copy;
        tail = copy;
        cur = cur->next;
    }
    return dummy.next;
}
```

- **Code walkthrough:** Guard `if (cur->random)` in Pass 2 before dereferencing `cur->random->next`. Pass 3 restores every original `next` link before returning `dummy.next`.
- **Practice:** [138. Copy List with Random Pointer](../solutions/lc-0138.md)

### 2. Least Recently Used (LRU) Cache

> **Level: Core**

An **LRU Cache** supports `get(key)` and `put(key, value)` in **$O(1)$**, promoting accessed items to **MRU (front)** and evicting **LRU (back)** when full. Pairing `unordered_map<key, list::iterator>` with `std::list<pair<int,int>>` keeps every operation $O(1)$.

> **Iterator Invalidation Guarantee:** Unlike `vector` or `deque`, `std::list::splice` only rewires internal `prev`/`next` node pointers — **no node is copied, freed, or reallocated**, so **every iterator stored inside `unordered_map` remains valid forever** until that node is explicitly erased on eviction.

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
<figcaption>Each list node stores {key, val} so eviction can erase dq.back().first from the hash map in O(1).</figcaption>
</figure>

<div class="viz-widget" data-viz="lru-cache"></div>

| Op (`cap=2`) | List (`MRU -> LRU`) | Output | Note |
| :--- | :--- | :---: | :--- |
| `put(1,1)` | `[(1,1)]` | — | Push front |
| `put(2,2)` | `[(2,2),(1,1)]` | — | `2` newest |
| `get(1)` | `[(1,1),(2,2)]` | `1` | `splice` key `1` to front |
| `put(3,3)` | `[(3,3),(1,1)]` | — | Evict `(2,2)`, erase `2` from map |
| `put(1,99)` | `[(1,99),(3,3)]` | — | Update in place, **no eviction** |

```cpp
// get / put: O(1) | Space: O(capacity)
class LRUCache {
    int cap;
    list<pair<int, int>> dq;                      // {key, val}: front = MRU
    unordered_map<int, list<pair<int, int>>::iterator> mp;
public:
    LRUCache(int capacity) : cap(capacity) {}
    int get(int key) {
        auto it = mp.find(key);
        if (it == mp.end()) return -1;
        dq.splice(dq.begin(), dq, it->second);    // O(1), preserves iterators
        return it->second->second;
    }
    void put(int key, int value) {
        auto it = mp.find(key);
        if (it != mp.end()) {                     // update existing -> no evict
            it->second->second = value;
            dq.splice(dq.begin(), dq, it->second);
            return;
        }
        if ((int)dq.size() == cap) {
            mp.erase(dq.back().first);            // erase BEFORE pop_back!
            dq.pop_back();
        }
        dq.emplace_front(key, value);
        mp[key] = dq.begin();
    }
};
```

- **Code walkthrough:** Always check `mp.find(key)` first inside `put` so overwriting an existing key at full capacity promotes it without wrongly evicting the tail. Always call `mp.erase(dq.back().first)` *before* `dq.pop_back()`.
- **Practice:** [146. LRU Cache](../solutions/lc-0146.md)

### 3. Swap-with-Last Dynamic Set

> **Level: Core**

Pairing a contiguous `vector<int>` (for $O(1)$ uniform `getRandom()`) with an `unordered_map<int, int>` storing each value's index enables $O(1)$ deletion by overwriting the victim slot with `arr.back()` and popping the tail.

<figure class="diagram-figure">
<svg width="700" viewBox="0 0 700 208" class="diagram-svg" role="img" aria-label="Swap-with-last O(1) vector deletion diagram">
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
  <text x="350" y="194" text-anchor="middle" fill="var(--text-tertiary)" font-family="'Reddit Sans', sans-serif" font-size="15">Update arr[idx] &amp; mp[last] before erasing val</text>
</svg>
<figcaption>Updating mp[last] before erasing val handles removing the last (or only) element automatically.</figcaption>
</figure>

| Step | Action (`remove(20)`) | `arr` | `mp` |
| :---: | :--- | :--- | :--- |
| 0 | Start | `[10, 20, 30, 40]` | `10:0, 20:1, 30:2, 40:3` |
| 1 | `arr[1] = 40; mp[40] = 1;` | `[10, 40, 30, 40]` | `10:0, 20:1, 30:2, 40:1` |
| 2 | `arr.pop_back(); mp.erase(20);` | `[10, 40, 30]` | `10:0, 40:1, 30:2` |

```cpp
// insert / remove / getRandom: O(1) avg | Space: O(n)
class RandomizedSet {
    vector<int> arr;
    unordered_map<int, int> mp;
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
        int idx = it->second, last = arr.back();
        arr[idx] = last;
        mp[last] = idx;                           // update BEFORE erase
        arr.pop_back();
        mp.erase(it);                             // safe even if val == last
        return true;
    }
    int getRandom() { return arr[rand() % arr.size()]; }
};
```

- **Code walkthrough:** Calling `mp[last] = idx` before `mp.erase(it)` prevents accidentally re-inserting `val` when `val == last`. (Note: `mp.erase(it)` uses the iterator found earlier — if you erased by value after `mp[last] = idx`, it works identically.)
- **Practice:** [380. Insert Delete GetRandom O(1)](../solutions/lc-0380.md)

### 4. Prefix Tree (Trie) & Wildcard Backtracking

> **Level: Core** (Wildcard DFS: `Intermediate`)

A **Trie** shares common prefixes along root-to-node paths so `insert`, `search`, and `startsWith` all run in **$O(L)$** regardless of dictionary size $N$. Wildcard `.` simply branches DFS over all non-null children.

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
<figcaption>isEnd separates complete words ("do") from bare prefixes ("ca").</figcaption>
</figure>

<div class="viz-widget" data-viz="trie-insert"></div>

| Query (after inserting `"cat", "car", "do", "dog"`) | Path | Result |
| :--- | :--- | :---: |
| `startsWith("ca")` | `root -> c -> a` (non-null) | `true` |
| `search("ca")` | `a->isEnd == false` | `false` |
| `search("do")` | `o->isEnd == true` | `true` |
| `searchWildcard(".ar")` | try all children -> `c -> a -> r*` | `true` |

```cpp
// insert / search / startsWith: O(L) | Space: O(total chars * 26)
class Trie {
    struct Node {
        Node* child[26] = {};                     // MUST zero-initialize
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
    bool search(const string& word) const { Node* n = findNode(word); return n && n->isEnd; }
    bool startsWith(const string& prefix) const { return findNode(prefix) != nullptr; }
    bool searchWildcard(const string& word) const { return dfsWild(word, 0, root); }
};
```

- **Code walkthrough:** Zero-initializing `child[26] = {}` is mandatory in C++; without it, unallocated slots hold garbage pointers and crash immediately.
- **Practice:** [208. Implement Trie](../solutions/lc-0208.md), [211. Design Add and Search Words](../solutions/lc-0211.md)

### 5. Least Frequently Used (LFU) Cache

> **Level: Intermediate**

**LFU** evicts the key with the **lowest access frequency**, breaking ties by **LRU**. Layer `freq -> list<int>` buckets and a single `minFreq` integer on top of LRU for **$O(1)$** `get` and `put`:

- **On hit (`touch`):** move key from `freqList[f]` to front of `freqList[f + 1]`. If `f == minFreq` and bucket `f` becomes empty, increment `minFreq`.
- **On eviction:** pop `freqList[minFreq].back()` and delete it from `keyMap`. On fresh insert, reset `minFreq = 1`.
- **Practice:** LC 460 (*LFU Cache*)

### 6. Bitwise Trie (Maximum XOR Pair)

> **Level: Advanced**

Store non-negative integers bit-by-bit from **MSB (`30`) down to LSB (`0`)** in a binary Trie (`Node* child[2] = {}`). To maximize `num ^ y`, greedily follow the **opposite bit** `want = bit ^ 1` whenever that branch exists — setting bit `b` in the answer in **$O(31) = O(1)$** per query.

| Bit `b` | `num` bit (`5 = 101`) | `want = bit ^ 1` | Branch Exists? | Answer Bit |
| :---: | :---: | :---: | :---: | :---: |
| `2` | `1` | `0` | Yes (from `2 = 010`) | `1` (`+4`) |
| `1` | `0` | `1` | Yes | `1` (`+2`) |
| `0` | `1` | `0` | Yes | `1` (`+1`) → **`7`** |

```cpp
// insert / maxXorWith: O(31) = O(1) | Total: O(n) | Space: O(n * 31)
class BitTrie {
    struct Node { Node* child[2] = {}; };
    Node* root = new Node();
public:
    void insert(int num) {
        Node* cur = root;
        for (int b = 30; b >= 0; --b) {
            int bit = (num >> b) & 1;
            if (!cur->child[bit]) cur->child[bit] = new Node();
            cur = cur->child[bit];
        }
    }
    int maxXorWith(int num) const {
        Node* cur = root;
        int best = 0;
        for (int b = 30; b >= 0; --b) {
            int bit = (num >> b) & 1, want = bit ^ 1;
            if (cur->child[want]) { best |= (1 << b); cur = cur->child[want]; }
            else cur = cur->child[bit];
        }
        return best;
    }
};
```

- **Code walkthrough:** Because a higher bit $2^b$ always outweighs all lower bits combined ($2^b > 2^b - 1$), greedy MSB-to-LSB selection is provably optimal.
- **Practice:** LC 421 (*Maximum XOR of Two Numbers in an Array*)

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Updating existing LRU key without promoting | Leaves stale recency or wrongly evicts | Check `mp.find` first: overwrite, `splice`, `return` |
| `dq.pop_back()` before `mp.erase(...)` | Reads freed memory / wrong key | Erase `dq.back().first` from `mp` first |
| Erasing `val` before `mp[last] = idx` | Breaks removing last/only element | Overwrite & update `mp[last]`, then erase |
| Returning `true` for prefix in `Trie::search` | `"app"` falsely matches `"apple"` | Require `n && n->isEnd` |
| Uninitialized `Node* child[26]` | Garbage pointers segfault | Always write `Node* child[26] = {};` |

## Key Takeaways

1. **Compose complementary structures with handles** (`HashMap + DLL`, `HashMap + vector`) whenever one container cannot hit $O(1)$ alone.
2. **Respect cleanup ordering:** erase before `pop_back` in LRU; update `mp[last]` before erase in `RandomizedSet`.
3. **Share prefixes for $O(L)$ queries:** Tries eliminate hash collisions and enable wildcard / bitwise greedy search.

## Problems in This Pattern

- [138. Copy List with Random Pointer](../solutions/lc-0138.md)
- [146. LRU Cache](../solutions/lc-0146.md)
- [380. Insert Delete GetRandom O(1)](../solutions/lc-0380.md)
- [208. Implement Trie (Prefix Tree)](../solutions/lc-0208.md) ⭐
- [211. Design Add and Search Words Data Structure](../solutions/lc-0211.md) ⭐
