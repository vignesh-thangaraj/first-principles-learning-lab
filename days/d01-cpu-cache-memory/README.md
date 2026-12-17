# D01 · CPU, Cache Lines, Stack & Heap

> **Mode:** 🎮 `interactive-lecture` · **Domain:** OS & Runtime · **Difficulty:** Foundational · **Language:** JavaScript

[![Open Input-Driven Interactive Explainer](https://img.shields.io/badge/▶_Open_Interactive_Input_Explainer-GitHub_Pages-2563eb?style=for-the-badge)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/explainer/)

![D01 Animated Concept Explainer](assets/explainer.svg)

---

## 1. Why We Are Learning This

> **Core Question:** *Why can scanning a contiguous array run 10–20x faster than walking a linked list when both are $O(n)$?*

In production, Big-O notation hides a 45× hardware cliff. A modern CPU executes an integer addition in **< 0.5 nanoseconds**, while fetching a single cache line from main RAM takes **~60–100 nanoseconds (~180 CPU cycles)**. When your code walks scattered Heap objects (`node.next`), the CPU cannot know the next address until the current RAM read returns — leaving the processor stalled >90% of the time.

Understanding how **64-byte cache lines**, **contiguous LIFO Stack frames**, and **scattered GC-managed Heap pointers** behave physically lets you explain why TypedArrays beat object arrays in V8, why Postgres packs rows into 8KB pages, and why data layout often matters more than clever micro-optimizations.

---

## 2. Where This Is Used in the Real World

| Production System / Domain | How It Uses This Principle | What Breaks Without It |
|---|---|---|
| **V8 / Node.js (`Int32Array`, Packed Elements)** | Stores uniform numbers contiguously in linear memory so JIT loops hit L1 cache and SIMD registers. | Mixing holes/types forces dictionary/heap-boxed elements, multiplying GC & cache-miss latency. |
| **PostgreSQL & InnoDB (8KB / 16KB Pages)** | Packs adjacent rows & B+ Tree index keys into contiguous pages to maximize spatial locality per I/O. | Random pointer jumps across disk/RAM pages turn 2ms index scans into 200ms stalls. |
| **DuckDB / Apache Parquet (Columnar Analytics)** | Stores a single column contiguously so `SUM(price)` streams straight through L1/L2 prefetchers. | Row-oriented scans pull unused columns into precious 64-byte cache lines. |
| **Redis (`listpack` / `ziplist`)** | Packs small hashes/lists into one contiguous byte buffer instead of linked pointers to save RAM & CPU cycles. | Classic pointer-heavy linked lists waste 16+ bytes/node on pointers and thrash CPU caches. |
| **Capital Markets Order Books & Game ECS** | Keeps price levels & entity components in flat contiguous arrays for deterministic microsecond p99 latency. | Heap pointer chasing introduces unpredictable GC pauses and cache stalls during market bursts. |

**When NOT to over-optimize:** Don't rewrite ordinary CRUD API handlers into raw `Int32Array` buffers! Optimize data layout on **hot loops, large in-memory datasets, streaming parsers, search indexes, and high-frequency UI/trading ticks** — always measure first.

---

## 3. First-Principles Derivation & Core Invariants

1. **Physical Constraint:** RAM latency (~180 cycles) is ~45× slower than L1 cache (4 cycles). Fetching 1 byte at a time would starve the CPU.
2. **Hardware Invention:** RAM transfers fixed **64-byte cache lines** (16 contiguous 4-byte integers). Reading address `0` pulls bytes `0..63` into L1 for free — so addresses `4, 8, 12, …, 60` become instant 4-cycle L1 hits!
3. **Stack vs Heap:** Local function frames push/pop contiguously on the **Call Stack** (1 CPU instruction + hot in L1). Dynamic objects live at scattered addresses on the **Heap**; popping a Stack frame frees only the frame — a Heap object survives as long as any closure/pointer reaches it.
4. **Algorithmic Consequence (Two Pointers):** Even on a cache-friendly sorted array, nested loops waste $O(n^2)$ comparisons. Using monotonicity (`left = 0`, `right = n - 1`), one comparison eliminates an entire row/column of impossible pairs in $O(n)$.

| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| `lineId = Math.floor(addr / 64)` | Adjacent bytes in the same 64B line share 1 RAM fetch | [`learning/src/cacheSim.js`](learning/src/cacheSim.js) |
| LRU ordering on every hit & miss | Evicting the oldest unused line protects hot working sets | [`learning/src/cacheSim.js`](learning/src/cacheSim.js) |
| Cycle & stride validation | Zero stride or cyclic links would infinite-loop | [`learning/src/stride.js`](learning/src/stride.js) |
| Distinct indices (`left < right`) | One order cannot match with itself; monotonicity guarantees completeness | [`learning/src/orderMatch.js`](learning/src/orderMatch.js) |

```mermaid
flowchart LR
  Input["Byte Address / Sorted Orders"] --> Cache["learning/src/cacheSim.js\n(L1 -> L2 -> RAM LRU)"]
  Input --> Bench["learning/src/stride.js\n(Int32Array vs Heap Walk)"]
  Input --> Match["learning/src/orderMatch.js\n(O(n) Two Pointers)"]
  Cache --> Viz["explainer/index.html\n(Input-Driven Canvas + Compare Gap)"]
  Match --> Viz
```

---

## 4. Try These 3 Custom Inputs in the Explainer

Open the **[Live Input-Driven Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/explainer/)** — or run **`npm run lab:viz`** locally to plug in your own `lab/starter/` code and inspect **Compare Gap** live:

1. **Typical (Packed Spatial Locality — Module 1):** `0, 4, 8, 12, 16, 20, 24, 28, 64, 68, 72, 76` with L1 = `4` → watch only 2 RAM stalls and **83.3% L1 hits**.
2. **Worst-Case L1 Thrashing (Module 1):** `0, 64, 128, 192, 256, 0, 64, 128, 192, 256` with L1 = `4` → watch a 5-line working set thrash a 4-line L1 (**100% L1 miss**), yet get rescued by L2!
3. **Sorted Order-Book Match (Module 3):** Prices `2, 5, 8, 12, 16, 23, 38, 56`, Target `28` → compare Two Pointers (`4` checks) vs Brute Force (`28` worst-case checks), then try an unreachable target `29` to watch the crossing proof!

---

## 5. Study Code Walkthrough (`learning/`)

1. **[`learning/src/cacheSim.js`](learning/src/cacheSim.js)** — Deterministic L1/L2/RAM LRU cache-line trace engine.
2. **[`learning/src/stride.js`](learning/src/stride.js)** — Real Node.js `Int32Array` contiguous scan vs scattered Heap linked-node walk.
3. **[`learning/src/orderMatch.js`](learning/src/orderMatch.js)** — $O(n)$ Two-Pointer sorted order-book pair matcher emitting visualization traces.
4. **[`learning/demo/demo.js`](learning/demo/demo.js)** — Runnable CLI benchmark (`npm run demo`).
5. **[`learning/tests/learning.test.js`](learning/tests/learning.test.js)** — Reference unit & edge-case suite (`npm test`).

---

## 6. Hands-On Practice, Edge Cases & References (`lab/`)

- **Start Practicing (No Spoilers):** Read **[`lab/PRACTICE.md`](lab/PRACTICE.md)** for your 2 challenges (**Challenge 1:** LRU Cache-Line Simulator · **Challenge 2:** $O(n)$ Order-Book Pair Matcher), code inside [`lab/starter/`](lab/starter/), turn **`npm run lab:test`** green, then launch **`npm run lab:viz`** to run **Reference vs My Code Compare Gap** on your own custom inputs!
- **Edge Cases Proven by Tests:** Negative byte offsets, invalid `l1Cap`/`l2Cap`, zero stride, cyclic linked lists, empty arrays, duplicate price elements (`[4, 4]`, target `8`), and non-existent target sums.
- **Primary References:**
  - Ulrich Drepper, [*What Every Programmer Should Know About Memory*](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf) (Sections 3 & 6)
  - [ECMAScript TypedArray Specification](https://tc39.es/ecma262/#sec-typedarray-objects)
