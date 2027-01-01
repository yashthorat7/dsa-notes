# Chapter 3: Hashing

> **Pattern 3 · 6 Problems · 3 Easy · 3 Medium**

Direct array indexing works when keys are integers `0..n-1` or lowercase letters `'a'..'z'`. **Hashing** extends $O(1)$ average lookup to arbitrary keys: giant integers, negatives, full strings, or custom signatures. Whenever a brute-force solution checks *"have I seen this before?"* inside an inner loop, a hash set or hash map drops $O(n^2)$ down to $O(n)$.

## Core Intuition

Searching an unsorted list of 10,000 names takes $O(n)$ per query — like flipping through a phonebook one page at a time. A **hash table** hands every name a deterministic seat number, so looking up `"Alice"` jumps straight to her bucket in **$O(1)$ average time**.

**Why brute force falls short:** Testing every pair `(i, j)` costs $O(n^2)$ ($\sim 10^{10}$ ops at $n = 10^5$, causing TLE). Trading $O(n)$ memory for a hash map buys instant lookup over everything seen so far.

---

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Membership tests or duplicate detection | `unordered_set` for $O(1)$ average insert/lookup | $O(1)$ space required and input can be sorted ($O(n \log n)$) |
| Two elements summing to `target` (unsorted) | One-pass `unordered_map<int, int>` (`value` $\rightarrow$ `index`) | Array is sorted ($\rightarrow$ Two Pointers in $O(1)$ space, Ch 5) |
| Group items sharing an equivalence property | Map a **canonical key** $\rightarrow$ `vector<Item>` | Keys are expensive to serialize |
| Top-$k$ most frequent elements | Frequency map + **bucket sort** ($O(n)$) or min-heap ($O(n \log k)$) | $k = n$ and full sorted output is required |
| Value strictly appears $> \lfloor n / 2 \rfloor$ times | **Boyer-Moore Voting** ($O(1)$ space) | Majority not guaranteed (unless you add a verify pass) |

---

## Deep Concepts

### 1. Under the Hood: Hash Functions, Collisions, Load Factor & Rehashing

> **Tier:** `Core` (Open Addressing & Custom Hash: `Intermediate`)

A hash table is a fixed-size array of **buckets** paired with a **hash function** that maps arbitrary keys to array indices:

1. **Hash Function Properties:** A good hash function is **deterministic** (same key always maps to the same hash), **fast** ($O(1)$ or $O(L)$ for a string of length $L$), **uniform** (spreads keys evenly across all buckets to avoid hot spots), and exhibits the **avalanche effect** (a tiny input change flips many output bits).
   - *Integer keys:* `bucket = ((key % M) + M) % M` (choosing a prime `M` helps avoid alignment with regular multiples like powers of 2).
   - *String keys (polynomial rolling hash):* `h = (h * 31 + ch) % M` (using a small prime base such as `31` or `131` so anagrams `"abc"` and `"cba"` hash differently).
2. **Load Factor ($\alpha = n / m$) & Rehashing:** With $n$ stored entries and $m$ buckets, $\alpha$ measures how full the table is. Once $\alpha$ exceeds a threshold (`~0.75` for open addressing, `~1.0` for chaining), the table allocates a new bucket array (typically **$2\times$ capacity**), **recomputes `hash(key) % newM` for every existing key**, and moves entries over. One rehash costs $O(n)$, but doubling capacity ensures rehashes happen rarely enough that insert remains **$O(1)$ amortized**.
3. **Collision Resolution:** When two distinct keys map to the same bucket index, there are two main families of fixes:
   - **Separate Chaining:** Each bucket holds a short linked list (or dynamic array) of all entries that land there. Simple to delete from, gracefully handles $\alpha > 1$, and degrades smoothly. Java's `HashMap` even converts a very long chain into a balanced tree for $O(\log n)$ worst-case lookup.
   - **Open Addressing (Linear Probing, Quadratic Probing, Double Hashing):** All entries live directly inside the bucket array. On collision at index `i`, **Linear Probing** checks `(i + 1) % m`, `(i + 2) % m`, and so on until an empty slot is found. It has great CPU cache locality, but causes **primary clustering** (long runs of occupied slots grow faster). **Quadratic Probing** steps by `i + 1², i + 2², ...` to reduce primary clustering, and **Double Hashing** uses a second hash `i + k * hash2(key)` for independent probe sequences.
   - **Deletions in Open Addressing (Tombstones):** You cannot simply mark a deleted slot as "empty", because that would cut off probe chains for keys stored further down. Instead, mark it with a special **DELETED (tombstone)** flag: searches step past tombstones, while future inserts can reuse them.

| Strategy | Probe Formula ($k = 0, 1, 2, \dots$) | Clustering | Cache Locality | Deletion | Max $\alpha$ | Worst Lookup |
| :--- | :--- | :---: | :---: | :--- | :---: | :---: |
| **Separate Chaining** | Linked list / vec at bucket `h` | None | Low (pointers) | Unlink node | Can exceed `1.0` | $O(n)$ ($O(\log n)$ treeified) |
| **Linear Probing** | `(h + k) % m` | **Primary** (long runs) | **High** (flat) | Tombstone | $< 0.75$ | $O(n)$ |
| **Quadratic Probing** | `(h + k²) % m` | Secondary only | Medium | Tombstone | $< 0.5$ | $O(n)$ |
| **Double Hashing** | `(h₁ + k · h₂) % m` | **Minimal** | Low–Medium | Tombstone | $< 0.75$ | $O(n)$ |

**Load Factor & Doubling Rehash Cost (`n` inserts into initial `m = 4`, trigger `α > 0.75`):**

| Insert # | `m` Before | `α = n / m` | Rehash? | Elements Copied |
| :---: | :---: | :---: | :---: | :---: |
| 1–3 | `4` | `0.25 → 0.75` | No | `0` |
| 4 | `4 → 8` | `1.00 > 0.75` | **Yes** | `3` |
| 7 | `8 → 16` | `0.88 > 0.75` | **Yes** | `6` |
| 13 | `16 → 32` | `0.81 > 0.75` | **Yes** | `12` |

Geometric copy sum $3 + 6 + 12 + \dots < 2n \implies$ **$O(1)$ amortized** insert cost.

4. **Worst-case caveat & anti-hash protection:** Adversarial inputs can force `unordered_map` collisions down to $O(n)$ per lookup. When you need guaranteed $O(\log n)$ worst-case or sorted keys, use `std::map` / `std::set`. In contests or custom keys like `pair<int,int>`, pass a custom hash functor combining a randomized seed with `splitmix64` (see template below).
5. **Distributed & probabilistic extensions (`Advanced`):** Beyond a single machine's hash table, **Consistent Hashing** places servers and keys on a hash ring so adding/removing a server remaps only $O(K/N)$ keys instead of rehashing everything. A **Bloom Filter** uses $k$ hash functions over a compact bit array to answer *"definitely NOT in set"* or *"maybe in set"* in $O(k)$ time and tiny memory (zero false negatives).

Step through **Separate Chaining** — colliding keys simply link onto the same bucket like clothes hung on one hook:

<div class="viz-widget" data-viz="hashing" data-mode="chaining"></div>

Step through **Linear Probing (Open Addressing)** — when your seat is taken, walk down the row to the next empty slot:

<div class="viz-widget" data-viz="hashing" data-mode="probing"></div>

<figure class="diagram-figure diagram-wide">
<svg width="760" viewBox="0 0 760 225" class="diagram-svg" role="img" aria-label="Hash table mapping keys through hash function mod 5 into buckets with collision chaining">
  <defs>
    <marker id="ch03-hash-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
    <marker id="ch03-chain-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-color-hover)"/>
    </marker>
  </defs>
  <text x="380" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Hash Table: key → hash(key) % 5 → Bucket (Chaining)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="20" y="54" width="96" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="20" y="108" width="96" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="20" y="162" width="96" height="36" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="68" y="78" text-anchor="middle" fill="var(--text-primary)">"eat"</text>
    <text x="68" y="132" text-anchor="middle" fill="var(--text-primary)">"tan"</text>
    <text x="68" y="186" text-anchor="middle" fill="var(--text-primary)">"bat"</text>
  </g>
  <rect x="164" y="84" width="126" height="84" rx="7" fill="var(--accent-color)" fill-opacity="0.14" stroke="var(--accent-color)" stroke-width="1.6"/>
  <text x="227" y="120" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">hash(key)</text>
  <text x="227" y="144" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">% 5</text>
  <line x1="116" y1="72" x2="160" y2="104" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch03-hash-arr)"/>
  <line x1="116" y1="126" x2="160" y2="126" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch03-hash-arr)"/>
  <line x1="116" y1="180" x2="160" y2="148" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch03-hash-arr)"/>
  <text x="372" y="48" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">buckets</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <rect x="340" y="56" width="64" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="88" width="64" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
    <rect x="340" y="120" width="64" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="340" y="152" width="64" height="28" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.5"/>
    <rect x="340" y="184" width="64" height="28" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="372" y="76" text-anchor="middle" fill="var(--text-tertiary)">[0]</text>
    <text x="372" y="108" text-anchor="middle" font-weight="700" fill="var(--accent-color)">[1]</text>
    <text x="372" y="140" text-anchor="middle" fill="var(--text-tertiary)">[2]</text>
    <text x="372" y="172" text-anchor="middle" font-weight="700" fill="var(--accent-color)">[3]</text>
    <text x="372" y="204" text-anchor="middle" fill="var(--text-tertiary)">[4]</text>
  </g>
  <path d="M 290 108 L 336 100" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch03-hash-arr)"/>
  <path d="M 290 128 L 336 104" fill="none" stroke="var(--text-secondary)" stroke-width="1.5" marker-end="url(#ch03-hash-arr)"/>
  <path d="M 290 144 L 336 166" fill="none" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch03-hash-arr)"/>
  <line x1="404" y1="102" x2="438" y2="102" stroke="var(--border-color-hover)" stroke-width="1.5" marker-end="url(#ch03-chain-arr)"/>
  <rect x="442" y="86" width="96" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="490" y="108" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">"eat"</text>
  <line x1="538" y1="102" x2="572" y2="102" stroke="var(--border-color-hover)" stroke-width="1.5" marker-end="url(#ch03-chain-arr)"/>
  <rect x="576" y="86" width="96" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="624" y="108" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">"tan"</text>
  <text x="556" y="72" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">collision chain (both at 1)</text>
  <line x1="404" y1="166" x2="438" y2="166" stroke="var(--border-color-hover)" stroke-width="1.5" marker-end="url(#ch03-chain-arr)"/>
  <rect x="442" y="150" width="96" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
  <text x="490" y="172" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-primary)">"bat"</text>
</svg>
<figcaption>A good hash function spreads keys evenly across buckets so each collision chain stays O(1) long on average.</figcaption>
</figure>

### 2. Membership & One-Pass Complement Lookup

> **Tier:** `Core`

- **Duplicate detection:** Walk `nums` inserting into `unordered_set<int> seen`. Writing `if (!seen.insert(x).second) return true;` checks and inserts in one hash lookup.
- **Complement pair sum:** Rewrite $a + b = \text{target}$ as: *"at `x`, have I already seen `need = target - x`?"* Store `seen[value] = index` left to right, and **check `need` before inserting `x`** so an element never pairs with itself (e.g., `nums = [3, 2, 4], target = 6`).

### 3. Canonical Key Design for Equivalence Grouping

> **Tier:** `Core`

To group items equivalent up to rearrangement, construct a **canonical key** shared by every member of the group:

> **Why it clicks:** Sorting `"eat"`, `"tea"`, and `"ate"` gives all three the same passport stamp (`"aet"`). To avoid $O(L \log L)$ sorting on huge words, build a `'#'`-delimited 26-count key in $O(L)$.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 198" class="diagram-svg" role="img" aria-label="Canonical key grouping collapsing eat, tea, and ate under key aet and tan under key ant">
  <defs>
    <marker id="ch03-can-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="ch03-can-sec" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--text-secondary)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Canonical Key Grouping: Same Signature, Same Bucket</text>
  <text x="86" y="48" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">input words</text>
  <text x="318" y="48" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">canonical key</text>
  <text x="580" y="48" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">hash map bucket</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <rect x="28" y="60" width="116" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="86" y="82" text-anchor="middle" fill="var(--text-primary)">"eat"</text>
    <rect x="28" y="100" width="116" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <text x="86" y="122" text-anchor="middle" fill="var(--text-primary)">"tea"</text>
    <rect x="28" y="148" width="116" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="86" y="170" text-anchor="middle" fill="var(--text-secondary)">"tan"</text>
    <rect x="242" y="76" width="152" height="40" rx="5" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.6"/>
    <text x="318" y="102" text-anchor="middle" font-weight="700" fill="var(--accent-color)">"aet"</text>
    <rect x="242" y="144" width="152" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="318" y="170" text-anchor="middle" fill="var(--text-primary)">"ant"</text>
    <rect x="462" y="76" width="236" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.5"/>
    <text x="580" y="102" text-anchor="middle" fill="var(--text-primary)">["eat", "tea"]</text>
    <rect x="462" y="144" width="236" height="40" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <text x="580" y="170" text-anchor="middle" fill="var(--text-primary)">["tan"]</text>
  </g>
  <line x1="146" y1="76" x2="236" y2="90" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch03-can-arr)"/>
  <line x1="146" y1="116" x2="236" y2="102" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch03-can-arr)"/>
  <line x1="146" y1="164" x2="236" y2="164" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch03-can-sec)"/>
  <line x1="396" y1="96" x2="456" y2="96" stroke="var(--accent-color)" stroke-width="1.6" marker-end="url(#ch03-can-arr)"/>
  <line x1="396" y1="164" x2="456" y2="164" stroke="var(--text-secondary)" stroke-width="1.6" marker-end="url(#ch03-can-sec)"/>
</svg>
<figcaption>Sorting each word (or serializing '#'-delimited counts) projects every anagram onto one unique hash map key.</figcaption>
</figure>

### 4. Top-K Frequent Selection: Sort, Heap & Buckets

> **Tier:** `Core`

Once you build `freq[val] = count`, there are three ways to extract the top `k`:

| Approach | Time | Space | Intuition |
| :--- | :---: | :---: | :--- |
| Sort unique entries by freq | $O(n \log n)$ | $O(n)$ | Baseline |
| Min-heap of size `k` | $O(n \log k)$ | $O(n)$ | Evict smallest freq whenever size $> k$; ideal when $k \ll n$ |
| **Frequency Bucket Sort** | **$O(n)$** | $O(n)$ | Frequencies live in `[1, n]`; index by frequency and scan down |

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 198" class="diagram-svg" role="img" aria-label="Frequency bucket sort for nums 1,1,1,2,2,3 and k equals 2">
  <defs>
    <marker id="ch03-bkt-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Frequency Buckets: nums = [1, 1, 1, 2, 2, 3], k = 2</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="72" y="56" text-anchor="middle" fill="var(--text-tertiary)">f=0</text>
    <text x="164" y="56" text-anchor="middle" fill="var(--text-secondary)">f=1</text>
    <text x="256" y="56" text-anchor="middle" font-weight="700" fill="var(--accent-color)">f=2</text>
    <text x="348" y="56" text-anchor="middle" font-weight="700" fill="var(--accent-color)">f=3</text>
    <text x="440" y="56" text-anchor="middle" fill="var(--text-tertiary)">f=4</text>
    <text x="532" y="56" text-anchor="middle" fill="var(--text-tertiary)">f=5</text>
    <text x="624" y="56" text-anchor="middle" fill="var(--text-tertiary)">f=6</text>
    <rect x="34" y="66" width="76" height="48" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="126" y="66" width="76" height="48" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="218" y="66" width="76" height="48" rx="5" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="310" y="66" width="76" height="48" rx="5" fill="var(--accent-color)" fill-opacity="0.24" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="402" y="66" width="76" height="48" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="494" y="66" width="76" height="48" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="586" y="66" width="76" height="48" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="72" y="96" text-anchor="middle" fill="var(--text-tertiary)">-</text>
    <text x="164" y="96" text-anchor="middle" font-weight="600" fill="var(--text-primary)">[3]</text>
    <text x="256" y="96" text-anchor="middle" font-weight="700" fill="var(--text-primary)">[2]</text>
    <text x="348" y="96" text-anchor="middle" font-weight="700" fill="var(--text-primary)">[1]</text>
    <text x="440" y="96" text-anchor="middle" fill="var(--text-tertiary)">-</text>
    <text x="532" y="96" text-anchor="middle" fill="var(--text-tertiary)">-</text>
    <text x="624" y="96" text-anchor="middle" fill="var(--text-tertiary)">-</text>
  </g>
  <line x1="624" y1="138" x2="238" y2="138" stroke="var(--accent-color)" stroke-width="1.8" marker-end="url(#ch03-bkt-arr)"/>
  <text x="350" y="172" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">scan right → left from f = n down to 1: pick 1 (f=3), pick 2 (f=2) → [1, 2]</text>
</svg>
<figcaption>Indexing buckets by frequency 0..n skips sorting altogether and collects the top k elements in O(n) total time.</figcaption>
</figure>

### 5. Boyer-Moore Majority Voting

> **Tier:** `Intermediate`

When a value is guaranteed to appear strictly more than $\lfloor n / 2 \rfloor$ times, **Boyer-Moore** finds it in **$O(n)$ time and $O(1)$ space**. Pair off every two **different** elements so they cancel each other out. Because the true majority owns more than half the array, at least one copy survives at the end:

- Keep `cand` (current leader) and `votes` (net uncancelled count).
- When `votes == 0`, adopt the current element as `cand`.
- Add `+1` if `x == cand`, else `-1`.

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 208" class="diagram-svg" role="img" aria-label="Boyer-Moore majority vote trace on 2, 2, 1, 1, 1, 2, 2">
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Boyer-Moore Cancellation: nums = [2, 2, 1, 1, 1, 2, 2]</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="20" y="64" fill="var(--text-tertiary)">x</text>
    <text x="20" y="106" fill="var(--text-secondary)">cand</text>
    <text x="20" y="150" fill="var(--text-secondary)">votes</text>
  </g>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600">
    <text x="134" y="64" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="214" y="64" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="294" y="64" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="374" y="64" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="454" y="64" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="534" y="64" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="614" y="64" text-anchor="middle" fill="var(--text-primary)">2</text>
    <rect x="102" y="80" width="64" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)"/>
    <rect x="182" y="80" width="64" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)"/>
    <rect x="262" y="80" width="64" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="342" y="80" width="64" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
    <rect x="422" y="80" width="64" height="36" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="502" y="80" width="64" height="36" rx="4" fill="var(--bg-primary)" stroke="var(--border-color-hover)"/>
    <rect x="582" y="80" width="64" height="36" rx="4" fill="var(--accent-color)" fill-opacity="0.28" stroke="var(--accent-color)" stroke-width="2"/>
    <text x="134" y="104" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="214" y="104" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="294" y="104" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="374" y="104" text-anchor="middle" fill="var(--text-tertiary)">2</text>
    <text x="454" y="104" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="534" y="104" text-anchor="middle" fill="var(--text-tertiary)">1</text>
    <text x="614" y="104" text-anchor="middle" font-weight="700" fill="var(--accent-color)">2</text>
    <text x="134" y="150" text-anchor="middle" fill="var(--accent-color)">1</text>
    <text x="214" y="150" text-anchor="middle" fill="var(--accent-color)">2</text>
    <text x="294" y="150" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="374" y="150" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="454" y="150" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="534" y="150" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <text x="614" y="150" text-anchor="middle" font-weight="700" fill="var(--accent-color)">1</text>
  </g>
  <text x="374" y="184" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">reset</text>
  <text x="534" y="184" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">reset</text>
  <text x="614" y="184" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">winner = 2</text>
</svg>
<figcaption>Every time votes hits 0, the processed prefix has paired off and canceled, so it can be safely discarded.</figcaption>
</figure>

*(If a majority is not guaranteed, add a second pass verifying `count(cand) > n / 2`.)*

---

## Templates (C++)

### One-Pass Complement Lookup

*Time: $O(n)$ · Space: $O(n)$*

Stores each value's index as it scans left-to-right, checking `target - nums[i]` *before* inserting:

| `i` | `nums[i]` | `need` | Found in `seen`? | `seen` After Step |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `3` | `3` | No | `{3: 0}` |
| `1` | `2` | `4` | No | `{3: 0, 2: 1}` |
| `2` | `4` | `2` | **Yes (`1`)** | Return **`{1, 2}`** |

```cpp
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;           // value → index
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        if (auto it = seen.find(need); it != seen.end()) {
            return {it->second, i};         // check BEFORE inserting
        }
        seen[nums[i]] = i;
    }
    return {};
}
```

**Code Walkthrough:**
- **Check-before-insert invariant:** Stops `nums[0] = 3` from matching itself when `target = 6`.
- **`seen.find(need)`:** Avoids `operator[]` accidentally inserting `{need, 0}` on misses.
- **Complexity & pitfall:** $O(n)$ avg time/space ($O(n^2)$ worst on adversarial hashes); overwrites duplicate keys with latest index safely since only one pair is needed.

### Frequency Bucket Top-K

*Time: $O(n)$ · Space: $O(n)$*

Indexes values by their exact occurrence count `[1..n]` and sweeps downward to collect `k` items without sorting:

| Phase | Data Structure | Example (`[1, 1, 1, 2, 2, 3], k = 2`) |
| :--- | :--- | :--- |
| 1. Count | `freq` map | `{1: 3, 2: 2, 3: 1}` |
| 2. Bucket | `buckets[count]` | `b[1]=[3], b[2]=[2], b[3]=[1]` |
| 3. Sweep | `f = n → 1` | Pick `1`, pick `2` → **`[1, 2]`** |

```cpp
vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    for (int x : nums) ++freq[x];

    int n = nums.size();
    vector<vector<int>> buckets(n + 1);     // max frequency is n
    for (auto& [val, count] : freq) {
        buckets[count].push_back(val);
    }

    vector<int> res;
    for (int f = n; f >= 1 && static_cast<int>(res.size()) < k; --f) {
        for (int val : buckets[f]) {
            res.push_back(val);
            if (static_cast<int>(res.size()) == k) break;
        }
    }
    return res;
}
```

**Code Walkthrough:**
- **Bounded domain:** No frequency can exceed `n`, so `buckets(n + 1)` replaces $O(n \log n)$ comparison sorting with $O(n)$ indexing.
- **Inner `break`:** Stops mid-bucket when tied frequencies would otherwise push more than `k` items.
- **Complexity & pitfall:** $O(n)$ time and space; if $k \ll n$ and memory is tight, prefer a min-heap of size $k$ ($O(n \log k)$ time).

### Boyer-Moore Majority Element

*Time: $O(n)$ · Space: $O(1)$*

Cancels distinct element pairs so any value occurring $> \lfloor n / 2 \rfloor$ times must survive at the end:

| `x` | `votes` Before | Action | `cand` After | `votes` After |
| :---: | :---: | :--- | :---: | :---: |
| `2` | `0` | Reset `cand = 2`, `+1` | `2` | `1` |
| `1` | `1` | Different → `-1` | `2` | `0` |
| `2` | `0` | Reset `cand = 2`, `+1` | **`2`** | **`1`** |

```cpp
int majorityElement(vector<int>& nums) {
    int cand = 0, votes = 0;
    for (int x : nums) {
        if (votes == 0) cand = x;           // previous prefix balanced out
        votes += (x == cand) ? 1 : -1;
    }
    return cand;
}
```

**Code Walkthrough:**
- **Cancellation invariant:** Whenever `votes == 0`, the processed prefix pairs off evenly and can be discarded without changing the majority of the remaining suffix.
- **Complexity & pitfall:** $O(n)$ time, $O(1)$ space; if a strict majority is **not guaranteed**, run a second pass verifying `count(cand) > n / 2`.

### Custom Hash Functor (Anti-Collision `splitmix64`)

*Time: $O(1)$ · Space: $O(1)$*

Salts integer keys with a runtime random seed to block adversarial hash-collision attacks on `unordered_map`:

```cpp
struct SplitMixHash {
    static uint64_t splitmix64(uint64_t x) {
        x += 0x9e3779b97f4a7c15ULL;
        x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
        x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
        return x ^ (x >> 31);
    }
    size_t operator()(uint64_t x) const {
        static const uint64_t FIXED_RANDOM =
            chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + FIXED_RANDOM);
    }
};
```

- **Usage:** `unordered_map<int, int, SplitMixHash> mp;`
- **Code Walkthrough:** `FIXED_RANDOM` seeds the hash once per run from `steady_clock`, defeating fixed anti-hash tests; the bit-mixing shifts and odd 64-bit multipliers avalanche every input bit in $O(1)$.

### Hashing `pair<int, int>` Keys (`PairHash`)

*Time: $O(1)$ · Space: $O(1)$*

Packs both 32-bit coordinates into one 64-bit integer and feeds it through `SplitMixHash`:

```cpp
struct PairHash {
    size_t operator()(const pair<int, int>& p) const {
        uint64_t combined = (static_cast<uint64_t>(static_cast<uint32_t>(p.first)) << 32)
                          | static_cast<uint32_t>(p.second);
        return SplitMixHash{}(combined);
    }
};
```

- **Usage:** `unordered_map<pair<int, int>, int, PairHash> mp;` — safe for negative coordinates via `uint32_t` cast.
- **Code Walkthrough:** Casting `p.second` to `uint32_t` before bitwise OR stops sign-extension from clobbering the upper 32 bits (`p.first`), then `SplitMixHash` scrambles the combined 64-bit key in $O(1)$.

---

## Worked Walkthrough

Trace `groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])` using the sorted-string canonical key:

| Word | Canonical Key (`sort`) | Group Contents After Insert |
| :--- | :---: | :--- |
| `"eat"` | `"aet"` | `groups["aet"] = ["eat"]` |
| `"tea"` | `"aet"` | `groups["aet"] = ["eat", "tea"]` |
| `"tan"` | `"ant"` | `groups["ant"] = ["tan"]` |
| `"ate"` | `"aet"` | `groups["aet"] = ["eat", "tea", "ate"]` |
| `"nat"` | `"ant"` | `groups["ant"] = ["tan", "nat"]` |
| `"bat"` | `"abt"` | `groups["abt"] = ["bat"]` |

**Result:** `[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]`. For very long strings (length $L$), swap `sort` for a `'#'`-delimited 26-count key to drop key creation from $O(L \log L)$ to $O(L)$.

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Checking existence via `if (mp[key])` | Silently **inserts** a default `0` entry into the map | Always use `mp.find(key) != mp.end()` or `mp.count(key)` |
| Inserting before lookup in `Two Sum` | Allows `nums[i]` to pair with itself when `2 * x == target` | Look up `target - nums[i]` **first**, then store `seen[nums[i]] = i` |
| Missing delimiter in count-based anagram key | `"1"+"1"` collides with `"11"` | Prefix every count with `'#'` (e.g., `"#1#0#12..."`) |
| Using Boyer-Moore without a guaranteed majority | Returns an arbitrary surviving non-majority candidate | Add a 2nd pass verifying `count(cand) > n / 2` |
| Assuming `unordered_map` keeps insertion order | Iteration follows hash buckets, not insertion order | Store order separately or use `std::map` |
| Duplicate frequencies in `Top K` bucket sort | Taking an entire bucket can overshoot `k` items | Stop immediately when `res.size() == k` |

---

## Key Takeaways

1. **Trade space for lookups:** Whenever an inner loop searches for a previous value or complement, hash it for $O(1)$ average access.
2. **Never self-pair:** Query the map *before* recording the current element.
3. **Design collision-free canonical keys:** Sorted strings are concise; delimited count keys run in $O(L)$ per word.
4. **Exploit bounded ranges:** Frequency bucket sort beats $O(n \log n)$ sorting whenever counts live in `[1, n]`.

---

## Problems in This Pattern

- [217. Contains Duplicate](../solutions/lc-0217.md) ⭐
- [1. Two Sum](../solutions/lc-0001.md) ⭐
- [169. Majority Element](../solutions/lc-0169.md)
- [49. Group Anagrams](../solutions/lc-0049.md) ⭐
- [347. Top K Frequent Elements](../solutions/lc-0347.md) ⭐
- [36. Valid Sudoku](../solutions/lc-0036.md) *(coming soon)*
