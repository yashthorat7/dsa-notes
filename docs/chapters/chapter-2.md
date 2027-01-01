# Chapter 2: Strings

> **Pattern 2 · 9 Problems · 6 Easy · 3 Medium**

In C++, `std::string` is a mutable, contiguous array of `char` values. Most string interview problems reduce to three lightweight habits: scanning inward from both ends, indexing a 26-slot ASCII table, or comparing characters column by column across words.

## Core Intuition

Characters are small integers under the hood. In ASCII, `'a'` is `97`, `'z'` is `122`, and `'0'..'9'` sit consecutively at `48..57`. Subtracting `'a'` maps any lowercase letter straight onto an array index `0..25`, giving instant hash-map-like lookups with zero heap allocation and strong cache locality.

**Why brute force falls short:** Nested loops comparing strings for anagrams cost $O(n^2)$, filtering into a brand-new string to test a palindrome wastes $O(n)$ memory, and building a string with `res = res + ch` inside a loop reallocates on every step, turning $O(n)$ into $O(n^2)$. Use `res.push_back(ch)` or modify in place instead.

---

## When to Use This Pattern

| Problem Cue | Best Approach | When NOT to Use |
| :--- | :--- | :--- |
| Reverse a string or check symmetry in $O(1)$ space | Opposite-end pointers `l = 0, r = n - 1` | Checking many substrings for palindromes (use expand-from-center / DP) |
| Input has punctuation, spaces, or mixed case | Skip non-alnum with inner `while`, compare `tolower` | When exact whitespace or case matters |
| Counts/anagrams over lowercase `'a'..'z'` | Fixed `int freq[26] = {}` array | Unicode or arbitrary bytes ($\rightarrow$ `unordered_map<char, int>`) |
| Find first unique / non-repeating character | Two passes: fill `freq[26]`, then scan `s` left to right | Never scan `freq[]` for pass 2 (loses string order) |
| Shared prefix across a list of words | Vertical column scan (or sort first vs last) | Repeated prefix queries on thousands of words ($\rightarrow$ Trie, Ch 17) |

---

## Deep Concepts

### 1. Character Codes, Mutability & Small String Optimization (SSO)

> **Tier:** `Core`

In C++, `std::string` is a **mutable**, contiguous byte buffer (unlike immutable strings in Java/Python/JS). Two internal details matter for interviews:

| Concept | Behavior | Why It Matters |
| :--- | :--- | :--- |
| **Mutability & Concatenation** | `s.push_back(c)` / `s += c` is $O(1)$ amortized; `s = s + c` reallocates & copies | `s = s + c` inside a loop turns $O(n)$ into **$O(n^2)$** |
| **SSO (Small String Opt.)** | Strings up to ~15–22 bytes live inline inside the `std::string` object | Zero heap allocation for short keys/tokens |
| **Safe `<cctype>`** | Cast to `unsigned char` before `isalnum` / `tolower` | Negative signed `char` bytes are UB |
| **Size underflow** | `s.size()` returns unsigned `size_t` | Guard `s.empty()` before `s.size() - 1` |

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 168" class="diagram-svg" role="img" aria-label="ASCII mapping from lowercase letters a through z at codes 97 through 122 to direct array indices 0 through 25">
  <defs>
    <marker id="ch02-asc-arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--accent-color)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">ASCII Offset Trick: Direct O(1) Array Indexing</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="20" y="64" fill="var(--text-tertiary)">char</text>
    <text x="20" y="100" fill="var(--text-secondary)">ASCII</text>
    <text x="20" y="142" font-weight="700" fill="var(--accent-color)">c - 'a'</text>
    <rect x="108" y="42" width="76" height="32" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="192" y="42" width="76" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="276" y="42" width="76" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="360" y="42" width="76" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="444" y="42" width="76" height="32" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="546" y="42" width="84" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="638" y="42" width="84" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <text x="146" y="64" text-anchor="middle" font-weight="600" fill="var(--text-primary)">'a'</text>
    <text x="230" y="64" text-anchor="middle" fill="var(--text-primary)">'b'</text>
    <text x="314" y="64" text-anchor="middle" fill="var(--text-primary)">'c'</text>
    <text x="398" y="64" text-anchor="middle" fill="var(--text-tertiary)">...</text>
    <text x="482" y="64" text-anchor="middle" font-weight="600" fill="var(--text-primary)">'z'</text>
    <text x="588" y="64" text-anchor="middle" fill="var(--text-secondary)">'0'</text>
    <text x="680" y="64" text-anchor="middle" fill="var(--text-secondary)">'9'</text>
    <text x="146" y="100" text-anchor="middle" fill="var(--text-secondary)">97</text>
    <text x="230" y="100" text-anchor="middle" fill="var(--text-secondary)">98</text>
    <text x="314" y="100" text-anchor="middle" fill="var(--text-secondary)">99</text>
    <text x="398" y="100" text-anchor="middle" fill="var(--text-tertiary)">...</text>
    <text x="482" y="100" text-anchor="middle" fill="var(--text-secondary)">122</text>
    <text x="588" y="100" text-anchor="middle" fill="var(--text-tertiary)">48</text>
    <text x="680" y="100" text-anchor="middle" fill="var(--text-tertiary)">57</text>
    <line x1="146" y1="106" x2="146" y2="119" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch02-asc-arr)"/>
    <line x1="230" y1="106" x2="230" y2="119" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch02-asc-arr)"/>
    <line x1="314" y1="106" x2="314" y2="119" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch02-asc-arr)"/>
    <line x1="482" y1="106" x2="482" y2="119" stroke="var(--accent-color)" stroke-width="1.5" marker-end="url(#ch02-asc-arr)"/>
    <rect x="108" y="122" width="76" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="192" y="122" width="76" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="276" y="122" width="76" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color-hover)"/>
    <rect x="360" y="122" width="76" height="30" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <rect x="444" y="122" width="76" height="30" rx="4" fill="var(--bg-secondary)" stroke="var(--accent-color)" stroke-width="1.4"/>
    <text x="146" y="142" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="230" y="142" text-anchor="middle" fill="var(--text-primary)">1</text>
    <text x="314" y="142" text-anchor="middle" fill="var(--text-primary)">2</text>
    <text x="398" y="142" text-anchor="middle" fill="var(--text-tertiary)">...</text>
    <text x="482" y="142" text-anchor="middle" font-weight="700" fill="var(--accent-color)">25</text>
    <text x="634" y="142" text-anchor="middle" font-family="'Reddit Sans', sans-serif" fill="var(--text-tertiary)">c - '0' gives 0..9</text>
  </g>
</svg>
<figcaption>Subtracting 'a' maps lowercase English letters onto freq[0..25] with zero heap allocation; subtracting '0' maps digits onto 0..9.</figcaption>
</figure>

### 2. Opposite-End Pointers: Reversal & Filtered Palindromes

> **Tier:** `Core`

To reverse a string in place (`344. Reverse String`), start `l = 0` and `r = n - 1`, calling `swap(s[l++], s[r--])` while `l < r` in $O(n)$ time and $O(1)$ space.

For **Valid Palindrome (`125`)**, keep the same opposite-end pointers and **skip non-alphanumeric characters on the fly** using inner `while` loops. Always re-check `l < r` inside each inner loop so a string of pure punctuation (like `".,!"`) never walks out of bounds.

*(Follow-up tip: To find the **longest palindromic substring** in $O(n^2)$ time / $O(1)$ space, **expand around every center** — both odd `(i, i)` and even `(i, i + 1)` centers. **Manacher's algorithm** (`Advanced`) improves this to $O(n)$ by mirroring radii across the rightmost palindrome boundary.)*

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 205" class="diagram-svg" role="img" aria-label="Filtered palindrome pointers skipping punctuation on string A, b: a!">
  <defs>
    <marker id="ch02-pal-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-color)"/>
    </marker>
  </defs>
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Filtered Palindrome: Skip Non-Alnum, Compare Lowercase</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">
    <rect x="44" y="64" width="68" height="44" rx="5" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="120" y="64" width="68" height="44" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="196" y="64" width="68" height="44" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="272" y="64" width="68" height="44" rx="5" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="348" y="64" width="68" height="44" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="424" y="64" width="68" height="44" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <rect x="500" y="64" width="68" height="44" rx="5" fill="var(--accent-color)" fill-opacity="0.2" stroke="var(--accent-color)" stroke-width="1.8"/>
    <rect x="576" y="64" width="68" height="44" rx="5" fill="var(--bg-primary)" stroke="var(--border-color)" stroke-width="1.2"/>
    <text x="78" y="92" text-anchor="middle" fill="var(--text-primary)">A</text>
    <text x="154" y="92" text-anchor="middle" fill="var(--text-tertiary)">,</text>
    <text x="230" y="92" text-anchor="middle" fill="var(--text-tertiary)">_</text>
    <text x="306" y="92" text-anchor="middle" fill="var(--text-primary)">b</text>
    <text x="382" y="92" text-anchor="middle" fill="var(--text-tertiary)">:</text>
    <text x="458" y="92" text-anchor="middle" fill="var(--text-tertiary)">_</text>
    <text x="534" y="92" text-anchor="middle" fill="var(--text-primary)">a</text>
    <text x="610" y="92" text-anchor="middle" fill="var(--text-tertiary)">!</text>
  </g>
  <text x="78" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">l=0</text>
  <text x="534" y="54" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="700" fill="var(--accent-color)">r=6</text>
  <text x="610" y="54" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">skip</text>
  <text x="192" y="130" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">skip ',' &amp; space</text>
  <text x="420" y="130" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-tertiary)">skip ':' &amp; space</text>
  <path d="M 78 120 C 78 168, 534 168, 534 120" fill="none" stroke="var(--accent-color)" stroke-width="1.6" marker-start="url(#ch02-pal-arr)" marker-end="url(#ch02-pal-arr)"/>
  <text x="306" y="188" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">'a' == 'a' match → advance inward until l &gt;= r (O(1) space)</text>
</svg>
<figcaption>Inner while loops skip non-alphanumeric characters; case is normalized only during comparison.</figcaption>
</figure>

### 3. Fixed Frequency Array vs. Hash Map

> **Tier:** `Core`

When two strings are **anagrams** (`242. Valid Anagram`), they contain the exact same multiset of characters. Sorting both costs $O(n \log n)$ and works for any alphabet. For lowercase English `'a'..'z'`, a single `int freq[26] = {};` balance sheet runs in **$O(n)$ time and $O(1)$ space**:

- First verify `s.size() == t.size()`.
- In one loop, do `++freq[s[i] - 'a']` and `--freq[t[i] - 'a']`.
- Check that every slot ended at `0`.

If Unicode characters are allowed, swap `int freq[26]` for `unordered_map<char, int>` (or `char32_t`).

**Anagram Signature Strategies:**

| Strategy | Time per String ($L$) | Space | Notes |
| :--- | :---: | :---: | :--- |
| **Sorted string** | $O(L \log L)$ | $O(L)$ | Works for any alphabet; simplest code |
| **Delimited count key (`#1#0#...`)** | **$O(L)$** | $O(1)$ (26 counts) | Best for lowercase `'a'..'z'`; delimiter stops `1+1` vs `11` collision |
| **Frequency balance array** | **$O(L)$** | $O(1)$ | Best for pairwise check (`+s[i]`, `-t[i]`, verify all `0`) |
| **Prime product hash** | $O(L)$ | $O(1)$ | **Risky:** overflows 64-bit `int` quickly on long strings |

<figure class="diagram-figure diagram-wide">
<svg width="700" viewBox="0 0 700 220" class="diagram-svg" role="img" aria-label="Anagram frequency balance table for listen and silent returning all zeros">
  <text x="350" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Balance Sheet for s = "listen" (+1) vs t = "silent" (-1)</text>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15">
    <text x="20" y="64" fill="var(--text-tertiary)">letter</text>
    <text x="20" y="102" fill="var(--text-secondary)">+ s</text>
    <text x="20" y="140" fill="var(--text-secondary)">- t</text>
    <text x="20" y="186" font-weight="700" fill="var(--accent-color)">final</text>
    <text x="150" y="64" text-anchor="middle" font-weight="700" fill="var(--text-primary)">'e'</text>
    <text x="226" y="64" text-anchor="middle" font-weight="700" fill="var(--text-primary)">'i'</text>
    <text x="302" y="64" text-anchor="middle" font-weight="700" fill="var(--text-primary)">'l'</text>
    <text x="378" y="64" text-anchor="middle" font-weight="700" fill="var(--text-primary)">'n'</text>
    <text x="454" y="64" text-anchor="middle" font-weight="700" fill="var(--text-primary)">'s'</text>
    <text x="530" y="64" text-anchor="middle" font-weight="700" fill="var(--text-primary)">'t'</text>
    <text x="622" y="64" text-anchor="middle" fill="var(--text-tertiary)">others</text>
    <rect x="116" y="78" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="192" y="78" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="268" y="78" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="344" y="78" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="420" y="78" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="496" y="78" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="576" y="78" width="92" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="150" y="100" text-anchor="middle" fill="var(--text-primary)">+1</text>
    <text x="226" y="100" text-anchor="middle" fill="var(--text-primary)">+1</text>
    <text x="302" y="100" text-anchor="middle" fill="var(--text-primary)">+1</text>
    <text x="378" y="100" text-anchor="middle" fill="var(--text-primary)">+1</text>
    <text x="454" y="100" text-anchor="middle" fill="var(--text-primary)">+1</text>
    <text x="530" y="100" text-anchor="middle" fill="var(--text-primary)">+1</text>
    <text x="622" y="100" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <rect x="116" y="116" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="192" y="116" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="268" y="116" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="344" y="116" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="420" y="116" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="496" y="116" width="68" height="32" rx="4" fill="var(--bg-secondary)" stroke="var(--border-color)"/>
    <rect x="576" y="116" width="92" height="32" rx="4" fill="var(--bg-primary)" stroke="var(--border-color)"/>
    <text x="150" y="138" text-anchor="middle" fill="var(--text-secondary)">-1</text>
    <text x="226" y="138" text-anchor="middle" fill="var(--text-secondary)">-1</text>
    <text x="302" y="138" text-anchor="middle" fill="var(--text-secondary)">-1</text>
    <text x="378" y="138" text-anchor="middle" fill="var(--text-secondary)">-1</text>
    <text x="454" y="138" text-anchor="middle" fill="var(--text-secondary)">-1</text>
    <text x="530" y="138" text-anchor="middle" fill="var(--text-secondary)">-1</text>
    <text x="622" y="138" text-anchor="middle" fill="var(--text-tertiary)">0</text>
    <line x1="112" y1="154" x2="672" y2="154" stroke="var(--border-color-hover)" stroke-width="1.4"/>
    <rect x="116" y="162" width="68" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="192" y="162" width="68" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="268" y="162" width="68" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="344" y="162" width="68" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="420" y="162" width="68" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="496" y="162" width="68" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.16" stroke="var(--accent-color)" stroke-width="1.4"/>
    <rect x="576" y="162" width="92" height="34" rx="4" fill="var(--accent-color)" fill-opacity="0.1" stroke="var(--accent-color)" stroke-width="1.2"/>
    <text x="150" y="185" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="226" y="185" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="302" y="185" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="378" y="185" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="454" y="185" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="530" y="185" text-anchor="middle" font-weight="700" fill="var(--accent-color)">0</text>
    <text x="622" y="185" text-anchor="middle" fill="var(--accent-color)">0</text>
  </g>
</svg>
<figcaption>All 26 slots sum back to zero: anagram equivalence in one linear pass and O(1) fixed space.</figcaption>
</figure>

The same `freq[26]` table solves **First Unique Character (`387`)** in two passes: pass 1 counts every letter; pass 2 walks **`s`** from `0` to `n - 1` and returns the first index `i` where `freq[s[i] - 'a'] == 1`.

### 4. Longest Common Prefix: Three Ways to Compare

> **Tier:** `Core`

Given an array of strings `strs` with total character count $S$:

| Strategy | How It Works | Time | Space | When It Shines |
| :--- | :--- | :---: | :---: | :--- |
| **Vertical Scanning** | Compare column `i` across every string; stop on mismatch or end | $O(S)$ | $O(1)$ | Short common prefix or one short string (early exit) |
| **Horizontal Scanning** | Start with `prefix = strs[0]`; shrink against each `strs[i]` | $O(S)$ | $O(1)$ | Streaming one word at a time |
| **Sort & Compare Ends** | Sort `strs` lexicographically, compare `front()` and `back()` | $O(S \log n)$ | $O(1)$ | Concise code; sorting puts most divergent strings at the ends |

<figure class="diagram-figure diagram-wide">
<svg width="720" viewBox="0 0 720 212" class="diagram-svg" role="img" aria-label="Vertical column scan for Longest Common Prefix on flower, flow, flight">
  <text x="360" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Vertical Scanning: Stop at the First Mismatch Column</text>
  <rect x="132" y="42" width="128" height="118" rx="6" fill="var(--accent-color)" fill-opacity="0.1" stroke="var(--accent-color)" stroke-width="1.4"/>
  <rect x="266" y="42" width="62" height="118" rx="6" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.6"/>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-tertiary)">
    <text x="164" y="62" text-anchor="middle">c0</text>
    <text x="228" y="62" text-anchor="middle">c1</text>
    <text x="297" y="62" text-anchor="middle" font-weight="700" fill="var(--text-primary)">c2</text>
    <text x="362" y="62" text-anchor="middle">c3</text>
    <text x="424" y="62" text-anchor="middle">c4</text>
    <text x="486" y="62" text-anchor="middle">c5</text>
  </g>
  <g font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="600">
    <text x="24" y="92" font-size="15" fill="var(--text-secondary)">strs[0]</text>
    <text x="24" y="120" font-size="15" fill="var(--text-secondary)">strs[1]</text>
    <text x="24" y="148" font-size="15" fill="var(--text-secondary)">strs[2]</text>
    <text x="164" y="92" text-anchor="middle" fill="var(--accent-color)">f</text>
    <text x="228" y="92" text-anchor="middle" fill="var(--accent-color)">l</text>
    <text x="297" y="92" text-anchor="middle" fill="var(--text-primary)">o</text>
    <text x="362" y="92" text-anchor="middle" fill="var(--text-tertiary)">w</text>
    <text x="424" y="92" text-anchor="middle" fill="var(--text-tertiary)">e</text>
    <text x="486" y="92" text-anchor="middle" fill="var(--text-tertiary)">r</text>
    <text x="164" y="120" text-anchor="middle" fill="var(--accent-color)">f</text>
    <text x="228" y="120" text-anchor="middle" fill="var(--accent-color)">l</text>
    <text x="297" y="120" text-anchor="middle" fill="var(--text-primary)">o</text>
    <text x="362" y="120" text-anchor="middle" fill="var(--text-tertiary)">w</text>
    <text x="164" y="148" text-anchor="middle" fill="var(--accent-color)">f</text>
    <text x="228" y="148" text-anchor="middle" fill="var(--accent-color)">l</text>
    <text x="297" y="148" text-anchor="middle" font-weight="700" fill="var(--text-primary)">i</text>
    <text x="362" y="148" text-anchor="middle" fill="var(--text-tertiary)">g</text>
    <text x="424" y="148" text-anchor="middle" fill="var(--text-tertiary)">h</text>
    <text x="486" y="148" text-anchor="middle" fill="var(--text-tertiary)">t</text>
  </g>
  <text x="196" y="186" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--accent-color)">match → "fl"</text>
  <text x="430" y="186" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" fill="var(--text-secondary)">mismatch ('o' != 'i') at c2 → stop</text>
  <text x="615" y="106" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--text-primary)">substr(0, 2)</text>
  <text x="615" y="130" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="16" font-weight="700" fill="var(--accent-color)">= "fl"</text>
</svg>
<figcaption>Vertical scanning checks column 0, column 1, column 2 across all strings and returns immediately upon the first mismatch or string end.</figcaption>
</figure>

### 5. Lexicographical Order: Strings, Arrays & Permutations

> **Tier:** `Core`

**Lexicographical order** ("dictionary order") is the universal default comparison rule for strings, `vector<T>`, `pair`, `tuple`, and permutations across C++ and DSA. Given two sequences $A$ and $B$:

1. Scan from index `i = 0` onward until the **first position where `A[i] != B[i]`**. That pair decides the order (`A < B` iff `A[i] < B[i]`).
2. If **no mismatch** occurs before one sequence ends (one is a prefix of the other), the **shorter sequence comes first** (`"app" < "apple"`).
3. If both have the same length and all elements match, they are **equal**.

**ASCII Order Trap (Strings):** Characters compare by numeric ASCII code, **not** case-insensitive alphabet order:

```text
' ' (32)  <  '0'..'9' (48..57)  <  'A'..'Z' (65..90)  <  'a'..'z' (97..122)
```

So in standard C++ `<` comparison:
- `"Zebra" < "apple"` is **`true`** because `'Z' (90) < 'a' (97)`.
- `"10" < "2"` is **`true`** because `'1' (49) < '2' (50)` (strings compare character-by-character, **not** numerically!).
- `"cat" < "cater"` is **`true`** because `"cat"` is a strict prefix of `"cater"`.

<figure class="diagram-figure diagram-wide">
<svg width="740" viewBox="0 0 740 192" class="diagram-svg" role="img" aria-label="Lexicographical comparison examples: apple vs apply mismatch at index 4, app vs apple prefix rule, and Zebra vs apple ASCII rule">
  <text x="370" y="24" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="16" font-weight="600" fill="var(--text-primary)">Lexicographical Comparison: First Difference or Shorter Prefix Wins</text>
  <rect x="20" y="42" width="224" height="130" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="132" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">1. First Mismatch</text>
  <text x="132" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a p p l <tspan fill="var(--accent-color)" font-weight="700">e</tspan> (101)</text>
  <text x="132" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a p p l <tspan fill="var(--text-primary)" font-weight="700">y</tspan> (121)</text>
  <text x="132" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">"apple" &lt; "apply"</text>
  <rect x="258" y="42" width="224" height="130" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="370" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">2. Prefix Tie-Break</text>
  <text x="370" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">a p p <tspan fill="var(--text-tertiary)">(len 3)</tspan></text>
  <text x="370" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">a p p l e <tspan fill="var(--text-tertiary)">(len 5)</tspan></text>
  <text x="370" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">"app" &lt; "apple"</text>
  <rect x="496" y="42" width="224" height="130" rx="7" fill="var(--bg-secondary)" stroke="var(--border-color-hover)" stroke-width="1.3"/>
  <text x="608" y="66" text-anchor="middle" font-family="'Reddit Sans', sans-serif" font-size="15" font-weight="600" fill="var(--text-primary)">3. ASCII Code Order</text>
  <text x="608" y="96" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--accent-color)">'Z' = 90</text>
  <text x="608" y="122" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" fill="var(--text-secondary)">'a' = 97</text>
  <text x="608" y="156" text-anchor="middle" font-family="'JetBrains Mono', ui-monospace, monospace" font-size="15" font-weight="600" fill="var(--accent-color)">"Zebra" &lt; "apple"</text>
</svg>
<figcaption>Three rules decide every lexicographical comparison in C++: first mismatch, shorter prefix, and raw ASCII code order.</figcaption>
</figure>

**Beyond strings:**
- **Arrays / vectors:** `[1, 2, 9] < [1, 3, 0]` because index `1` differs first (`2 < 3`). Also `[1, 2] < [1, 2, 0]`.
- **Permutations:** All permutations of `[1, 2, 3]` in lexicographical order are `[1,2,3] < [1,3,2] < [2,1,3] < [2,3,1] < [3,1,2] < [3,2,1]`. See [Chapter 7 — Next Permutation](chapter-7.md#4-next-permutation-pivot-successor-reverse-lc-31) for stepping to the immediate next arrangement in $O(n)$.
- **Sorting strings/tuples & C++ helper:** `std::sort` on `vector<string>` or `vector<pair<int,int>>` uses lexicographical `<` automatically; see [Chapter 6](chapter-6.md) for custom comparators and stability. For arbitrary ranges, `<algorithm>` provides `std::lexicographical_compare(a.begin(), a.end(), b.begin(), b.end())`. *(Watch out: signed `char` bytes $\ge 128$ compare negative unless cast to `unsigned char`, though `std::string::operator<` already compares via `unsigned char`.)*

### 6. Linear-Time Pattern Matching Overview (KMP, Rabin-Karp, Z-Algo)

> **Tier:** `Advanced`

Searching for pattern `P` (length $m$) inside text `T` (length $n$) naively costs $O(n \cdot m)$ because every mismatch resets both pointers. Three classic algorithms avoid redundant re-comparisons and achieve **$O(n + m)$**:

| Algorithm | Core Idea | Time | Space | Best Use Case |
| :--- | :--- | :---: | :---: | :--- |
| **Naive** | Slide `P` by 1, compare left-to-right | $O(n \cdot m)$ | $O(1)$ | Tiny strings / short patterns |
| **KMP** | Precompute **LPS** (longest proper prefix = suffix) so text pointer `i` **never moves back** | **$O(n + m)$** worst | $O(m)$ | Guaranteed worst-case single pattern match |
| **Rabin-Karp** | Polynomial rolling hash on sliding window of size $m$ (verify exact match on hash hit) | $O(n + m)$ avg ($O(nm)$ worst) | $O(1)$ | Multiple patterns of same length, duplicate substrings |
| **Z-Algorithm** | Build `Z[i]` = LCP of `S` and `S[i..]` on `P + "#" + T` using a `[l, r]` Z-box | **$O(n + m)$** worst | $O(n + m)$ | Pattern match + prefix/border queries cleanly |

- **KMP LPS intuition:** At index `i` of `P`, `lps[i]` is the length of the longest proper prefix of `P[0..i]` that is also a suffix. On a mismatch `T[i] != P[j]`, instead of restarting `j = 0`, jump to `j = lps[j - 1]` because those `lps[j - 1]` characters are already known to match!
- **Rabin-Karp rolling hash:** Maintain $H = \sum c_k \cdot B^{m-1-k} \bmod M$. Sliding right drops the outgoing char (`H - T[i-m] * powB`), multiplies by base `B` (`131` or `256`), and adds `T[i]`, all mod prime `M` ($10^9 + 7$). **Collision note:** Distinct strings can share the same hash mod `M` (**spurious hit**), so always verify exact equality `text.compare(i, m, pat) == 0` (or use **double hashing** with two independent `(B, M)` pairs to make collisions astronomically rare).
- **Z-Algorithm intuition:** Keep the rightmost matched prefix interval `[l, r]` where `S[l..r] == S[0..r-l]`. When `i <= r`, initialize `Z[i] = min(r - i + 1, Z[i - l])` to reuse earlier comparisons, then extend naively past `r`. Any index in `P + "#" + T` with `Z[i] == m` is an exact match.

## Templates (C++)

### Filtered Palindrome Check

*Time: $O(n)$ · Space: $O(1)$*

Scans inward from both ends, skipping non-alphanumeric characters on the fly with zero extra copies:

| Step | `l` (`s[l]`) | `r` (`s[r]`) | Action |
| :---: | :---: | :---: | :--- |
| 1 | `0 ('A')` | `7 ('!')` | Inner loop skips `'!'` → `r = 6` |
| 2 | `0 ('A')` | `6 ('a')` | Compare `'a' == 'a'` → `l = 1, r = 5` |
| 3 | `3 ('b')` | `3 ('b')` | Skips `','`, `' '`, `':'` → `l >= r`, return **`true`** |

```cpp
bool isPalindrome(const string& s) {
    int l = 0, r = static_cast<int>(s.size()) - 1;
    while (l < r) {
        while (l < r && !isalnum(static_cast<unsigned char>(s[l]))) ++l;
        while (l < r && !isalnum(static_cast<unsigned char>(s[r]))) --r;
        if (tolower(static_cast<unsigned char>(s[l])) !=
            tolower(static_cast<unsigned char>(s[r]))) {
            return false;
        }
        ++l;
        --r;
    }
    return true;
}
```

**Code Walkthrough:**
- **Inner `l < r` guard:** Stops `"!!!"` from stepping past string bounds.
- **`unsigned char` cast:** Prevents UB in `<cctype>` for negative byte values.
- **Complexity & pitfall:** $O(n)$ time, $O(1)$ space; passing `s` by `const string&` avoids copying.

### Fixed-Alphabet Anagram Check

*Time: $O(n)$ · Space: $O(1)$ (26-element array)*

Balances increments from `s` against decrements from `t` in a single pass:

| `i` | `s[i]` (`+1`) | `t[i]` (`-1`) | Non-Zero Slots Remaining |
| :---: | :---: | :---: | :--- |
| 0 | `'a'` | `'c'` | `a:+1, c:-1` |
| 1 | `'b'` | `'b'` | `a:+1, c:-1` |
| 2 | `'c'` | `'a'` | **all `0` → `true`** |

```cpp
bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;   // fast length mismatch reject
    int freq[26] = {};                        // zero-initialized ledger
    for (size_t i = 0; i < s.size(); ++i) {
        ++freq[s[i] - 'a'];
        --freq[t[i] - 'a'];
    }
    for (int count : freq) {
        if (count != 0) return false;
    }
    return true;
}
```

**Code Walkthrough:**
- **Fast reject:** Differing lengths can never be anagrams, preventing out-of-bounds access on `t[i]`.
- **Single balance ledger:** Uses half the memory and one fewer pass than building two separate frequency tables.
- **Complexity & pitfall:** $O(n)$ time, $O(1)$ space; switch to `unordered_map<char, int>` if Unicode/uppercase is allowed.

### Vertical Scanning Longest Common Prefix

*Time: $O(S)$ · Space: $O(1)$*

Compares column `col` across every word and slices immediately at the first mismatch or shorter word end:

| `col` | `ch` (`strs[0][col]`) | `strs[1][col]` | `strs[2][col]` | Action |
| :---: | :---: | :---: | :---: | :--- |
| `0` | `'f'` | `'f'` | `'f'` | Continue |
| `1` | `'l'` | `'l'` | `'l'` | Continue |
| `2` | `'o'` | `'o'` | **`'i'`** | Return `"fl"` |

```cpp
string longestCommonPrefix(vector<string>& strs) {
    if (strs.empty()) return "";
    for (size_t col = 0; col < strs[0].size(); ++col) {
        char ch = strs[0][col];
        for (size_t row = 1; row < strs.size(); ++row) {
            if (col == strs[row].size() || strs[row][col] != ch) {
                return strs[0].substr(0, col);
            }
        }
    }
    return strs[0];                           // entire first string matched
}
```

**Code Walkthrough:**
- **Short-circuit order:** Checking `col == strs[row].size()` *before* `strs[row][col]` stops out-of-bounds reads on shorter words.
- **Early exit:** Stops at the length of the shortest common prefix rather than sorting all words.
- **Complexity & pitfall:** $O(S)$ total chars checked worst-case, $O(1)$ extra space; returning `strs[0]` handles identical strings.

### KMP Pattern Search (`Advanced`)

*Time: $O(n + m)$ · Space: $O(m)$*

Precomputes `lps[i]` (longest proper prefix of `pat[0..i]` that equals its suffix) so the text pointer `i` never moves backward:

```cpp
vector<int> kmpSearch(const string& text, const string& pat) {
    int n = static_cast<int>(text.size()), m = static_cast<int>(pat.size());
    if (m == 0 || m > n) return {};

    vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m; ) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }

    vector<int> hits;
    for (int i = 0, j = 0; i < n; ) {
        if (text[i] == pat[j]) {
            ++i; ++j;
            if (j == m) {
                hits.push_back(i - m);
                j = lps[j - 1];               // allow overlapping matches
            }
        } else if (j > 0) {
            j = lps[j - 1];
        } else {
            ++i;
        }
    }
    return hits;
}
```

- **Trace (`pat = "ababa"`):** `lps = [0, 0, 1, 2, 3]`; searching `"ababaababa"` returns **`[0, 2, 5, 7]`**.
- **Code Walkthrough:** `len` falls back through `lps[len - 1]` whenever characters diverge, so `i` advances monotonically in both loops ($O(n + m)$ worst-case). On full match (`j == m`), jumping to `lps[j - 1]` catches overlapping occurrences.

### Rabin-Karp Rolling Hash (`Advanced`)

*Time: $O(n + m)$ avg · $O(nm)$ worst · Space: $O(1)$*

Maintains a polynomial rolling hash over a sliding window of length `m`, verifying exact characters only when hashes match:

```cpp
vector<int> rabinKarpSearch(const string& text, const string& pat) {
    int n = static_cast<int>(text.size()), m = static_cast<int>(pat.size());
    if (m == 0 || m > n) return {};
    const long long B = 131, M = 1'000'000'007;

    long long powB = 1, pHash = 0, tHash = 0;
    for (int i = 0; i < m; ++i) {
        if (i > 0) powB = (powB * B) % M;
        pHash = (pHash * B + static_cast<unsigned char>(pat[i])) % M;
        tHash = (tHash * B + static_cast<unsigned char>(text[i])) % M;
    }

    vector<int> hits;
    for (int i = 0; i <= n - m; ++i) {
        if (tHash == pHash && text.compare(i, m, pat) == 0)
            hits.push_back(i);
        if (i + m < n) {
            long long out = (static_cast<unsigned char>(text[i]) * powB) % M;
            tHash = (tHash - out + M) % M;
            tHash = (tHash * B + static_cast<unsigned char>(text[i + m])) % M;
        }
    }
    return hits;
}
```

- **Trace (`powB`):** For `m = 3`, `powB = B²`, so sliding right subtracts `text[i] * B²`, shifts left (`* B`), and adds `text[i + 3]`.
- **Code Walkthrough:** Adding `+ M` before `% M` stops negative remainders after subtraction. Always verify `text.compare(i, m, pat) == 0` on hash equality to defeat **spurious collisions** (or pair two moduli for double hashing).

### Z-Algorithm (`Advanced`)

*Time: $O(n + m)$ · Space: $O(n + m)$*

Computes `z[i]` = length of the longest substring starting at `i` that matches a prefix of `s`, reusing the rightmost matched Z-box `[l, r]`:

```cpp
vector<int> zFunction(const string& s) {
    int n = static_cast<int>(s.size());
    vector<int> z(n, 0);
    for (int i = 1, l = 0, r = 0; i < n; ++i) {
        if (i <= r) z[i] = min(r - i + 1, z[i - l]);
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
        if (i + z[i] - 1 > r) {
            l = i;
            r = i + z[i] - 1;
        }
    }
    return z;
}
```

- **Trace (`"aba#ababa"`):** `z = [0, 0, 1, 0, 3, 0, 3, 0, 1]` — every `z[i] == 3` past `'#'` marks a match (`i - 4` = `0, 2`).
- **Code Walkthrough:** When `i` sits inside the active Z-box `[l, r]`, `z[i - l]` seeds known matching chars capped by remaining box width `r - i + 1`. Each character comparison inside the `while` either fails or pushes `r` strictly right, proving $O(n)$ total time.

---

## Worked Walkthrough

Trace `firstUniqChar("leetcode")`:

**Pass 1: Build Frequency Table**

| Char | `'l'` | `'e'` | `'t'` | `'c'` | `'o'` | `'d'` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Count | `1` | `3` | `1` | `1` | `1` | `1` |

**Pass 2: Scan Original String Left to Right**

| `i` | `s[i]` | `freq[s[i] - 'a']` | Action |
| :---: | :---: | :---: | :--- |
| `0` | `'l'` | `1` | **Return `0`** |

Pass 2 **must** scan `s` rather than `freq[0..25]`: `'c'` sits earlier alphabetically than `'l'`, so looping the table would return `'c'`'s index (`4`) instead of the first unique character in string order (`0`).

---

## Edge Cases & Pitfalls

| Pitfall / Edge Case | Why It Breaks | Clean Fix |
| :--- | :--- | :--- |
| Passing signed `char` to `isalnum` / `tolower` | Negative byte values trigger undefined behavior | Cast to `static_cast<unsigned char>(c)` |
| Iterating `freq[26]` in Pass 2 of First Unique | Returns alphabetically earliest, not first in string | Iterate `i = 0 .. s.size() - 1` |
| `res = res + ch` inside a loop | Allocates a full copy per step ($O(n^2)$) | Use `res.push_back(ch)` or modify in-place |
| Missing `l < r` inside palindrome skip loops | Pointers cross or step out of bounds on `"!!!"` | Repeat `l < r` in both inner `while` loops |
| `s.size() - 1` on empty string | Unsigned `size_t` wraps to $2^{64} - 1$ | Cast to `int` or guard `s.empty()` |
| Missing `col == strs[row].size()` in LCP | Reads past end of a shorter string | Check length **before** indexing `strs[row][col]` |

---

## Key Takeaways

1. **Lowercase letters are direct array indices:** `c - 'a'` maps `'a'..'z'` onto `int freq[26]` in $O(1)$ space.
2. **Filter on the fly:** Inner skip loops check palindromes in $O(1)$ extra memory with zero string copies.
3. **Pick the right LCP scan:** Vertical scanning exits early on short prefixes; sorting ends is concise when $O(S \log n)$ is acceptable.

---

## Problems in This Pattern

- [344. Reverse String](../solutions/lc-0344.md)
- [125. Valid Palindrome](../solutions/lc-0125.md) ⭐
- [387. First Unique Character in a String](../solutions/lc-0387.md)
- [242. Valid Anagram](../solutions/lc-0242.md) ⭐
- [14. Longest Common Prefix](../solutions/lc-0014.md)
- [28. Find the Index of the First Occurrence in a String](../solutions/lc-0028.md) *(coming soon)*
- [151. Reverse Words in a String](../solutions/lc-0151.md) *(coming soon)*
- [443. String Compression](../solutions/lc-0443.md) *(coming soon)*
- [8. String to Integer (atoi)](../solutions/lc-0008.md) *(coming soon)*
