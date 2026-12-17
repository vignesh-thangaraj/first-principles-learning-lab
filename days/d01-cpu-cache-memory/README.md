# D01 · CPU, Cache Lines, Stack & Heap

> **Mode:** 🎮 `interactive-lecture` · **Week:** 1 (Execution Physics: CPU, Memory, OS & Async Runtimes) · **Domain:** OS & Runtime · **Difficulty:** Foundational · **Language:** JavaScript · **Repo Target:** `first-principles-learning-lab`

[![Open Input-Driven Interactive Explainer](https://img.shields.io/badge/▶_Open_Interactive_Input_Explainer-GitHub_Pages-2563eb?style=for-the-badge)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/explainer/)

![D01 Animated Concept Explainer](assets/explainer.svg)

---

## 1. Why We Are Learning This

> **Core Question (Predict Before Reading, Revisit at the End):** *Why is scanning a contiguous array up to 10–20× faster than following pointers when both perform the exact same number of reads ($O(n)$)?*

- **Prerequisite Connection:** You already write JavaScript/TypeScript arrays, objects, and functions every day. Today we remove the black box underneath those abstractions: **registers**, **L1/L2/L3 caches**, **main RAM vs SSD**, **Call Stack vs Heap**, and **Virtual Memory**. No prior hardware background is required — every term is defined at first use.
- **Concrete Problem:** Suppose a capital-markets analytics service sums 65,536 order prices stored in two ways: (A) a packed `Int32Array`, or (B) a linked list of heap objects (`{ value, next }`). Both do exactly 65,536 additions ($O(n)$). Yet in production, Big-O hides a ~45× hardware latency cliff: adding two numbers in CPU **registers** takes less than **0.5 nanoseconds**, while fetching a single uncached line from **main RAM (DRAM)** takes roughly **60–100 nanoseconds (~180 CPU cycles)** (see Ulrich Drepper, *What Every Programmer Should Know About Memory*). Walking scattered heap pointers forces the CPU to wait on RAM before it even knows the *next* memory address.

---

## 2. Where This Is Used in the Real World

| Production System / Domain | How It Uses This Principle | What Breaks Without It |
|---|---|---|
| **V8 / Node.js (`Int32Array`, Packed Elements)** | Stores uniform numbers contiguously in linear memory so JIT loops stay inside L1 cache and vector registers. | Mixing holes or mixed types forces heap-boxed dictionary elements, multiplying cache misses and GC stalls. |
| **PostgreSQL & InnoDB (8 KiB / 16 KiB Pages)** | Packs adjacent rows and B+ Tree keys into contiguous pages to maximize spatial locality per I/O. | Random pointer jumps across disk/RAM pages turn 2 ms index scans into 200 ms stalls. |
| **DuckDB / Apache Parquet (Columnar Analytics)** | Stores one column contiguously so `SUM(price)` streams straight through L1/L2 hardware prefetchers. | Row-oriented scans pull unused columns into precious 64-byte cache lines. |
| **Redis (`listpack` / `ziplist`)** | Packs small hashes and lists into a single contiguous byte buffer instead of pointer-linked nodes. | Linked nodes waste 16+ bytes/node on pointers and thrash CPU caches. |
| **Capital Markets Order Books & Game ECS** | Keeps price levels and entity arrays flat in contiguous memory for predictable tail latency. | Heap pointer chasing introduces unpredictable cache stalls and GC pauses during market bursts. |

- **Drawbacks & Costs:** Contiguous arrays are expensive to insert into or delete from the *middle* ($O(n)$ element shifts) and require reallocation when capacity grows.
- **When a Different Approach Wins:** Don't convert ordinary CRUD API payloads into raw `Int32Array` buffers! Prefer clarity for cold code paths, or use pointer-based structures (lists/trees/maps) when frequent arbitrary mid-structure splices or variable-size graphs dominate over hot sequential scans — and always measure before optimizing.

---

## 3. First-Principles Derivation & Core Invariants

### Step 1 — Registers & Illustrative CPU Execution
A CPU cannot add values directly in RAM. It loads operands into tiny, ultra-fast on-chip storage slots called **registers**, executes an instruction, and stores the result.

*(Illustrative pseudo-assembly trace for `total = prices[0] + prices[1]` where `prices[0] = 12` and `prices[1] = 16`:)*

| Step | Illustrative Instruction | Register State Before | Register State After |
|---:|---|---|---|
| 1 | `LOAD R1, [addr 0]` | `R1=?, R2=?, R3=?` | `R1=12, R2=?, R3=?` |
| 2 | `LOAD R2, [addr 4]` | `R1=12, R2=?, R3=?` | `R1=12, R2=16, R3=?` |
| 3 | `ADD  R3, R1, R2` | `R1=12, R2=16, R3=?` | `R1=12, R2=16, R3=28` |

### Step 2 — Full Memory Hierarchy (and What Our Simulator Models)
Because fast SRAM transistors cost far more chip area and power than dense DRAM or NAND flash, computers use a **latency/capacity pyramid**:

| Storage Tier | Typical Size | Illustrative Latency | Modeled in Our Simulator? |
|---|---|---|---|
| **CPU Registers** | ~hundreds of bytes | ~1 cycle (< 0.5 ns) | Shown conceptually in walkthrough |
| **L1 Data Cache** | 32–64 KiB / core | **4 cycles** (~1 ns) | **Yes** (`cost = 4`, configurable line slots) |
| **L2 Cache** | 256 KiB–2 MiB / core | **14 cycles** (~4 ns) | **Yes** (`cost = 14`, configurable line slots) |
| **L3 Shared Cache** | 8–64 MiB (shared) | ~40 cycles (~12 ns) | *Omitted deliberately* to keep L1/L2 cliffs transparent |
| **Main RAM (DRAM)** | 16–128 GiB | **180 cycles** (~60–100 ns) | **Yes** (`cost = 180`) |
| **NVMe SSD** | 512 GiB–4 TiB | ~50,000–150,000 ns (~0.1 ms) | *Omitted deliberately* (revisited in D31 Disk & WAL) |

### Step 3 — 64-Byte Cache Lines & Spatial Locality
- **Naive Limitation:** Fetching 1 single 4-byte integer from RAM every time would stall the CPU for ~180 cycles on every single read.
- **Hardware Invention:** RAM transfers fixed **64-byte cache lines** (`16` contiguous 4-byte integers). Byte address `addr` belongs to cache line `lineId = Math.floor(addr / 64)`:
  ```text
  Line #0: [ bytes 0..63   ] -> holds 16 contiguous 4-byte ints (indices 0..15)
  Line #1: [ bytes 64..127 ] -> holds 16 contiguous 4-byte ints (indices 16..31)
  ```
  Reading byte `0` pays 180 cycles once, pulling bytes `0..63` into L1 so the next 15 reads (`4, 8, ..., 60`) become 4-cycle L1 hits (**spatial locality**)!
- **Where the Analogy Breaks Down:** Think of a cache line like carrying an entire 16-item tray from the warehouse instead of 1 apple — *except* real CPUs also run **hardware prefetchers** that speculatively fetch Line `#k+1` before you ask when addresses advance at a constant stride, whereas pointer chasing (`node = node.next`) creates a strict data dependency that defeats prefetching.

### Step 4 — Quantifying Stride Cost (Guarantees vs Assumptions vs Measurements)
**Illustrative Simulator Assumptions:** Empty L1/L2 cache, array starting at byte `0`, 64-byte lines, 4-byte integers, **32 reads held constant**, address `i × stride × 4` (`i = 0..31`), modeled latencies `L1 = 4`, `L2 = 14`, `RAM = 180` cycles (implemented in [`learning/src/cacheSim.js`](learning/src/cacheSim.js)).

**Predict first.** At which integer stride does *every* read touch a brand-new cache line? Does the total number of reads change?

<details>
<summary>Reveal modeled stride table &amp; calculation</summary>

| Stride (ints) | Byte Step | L1 Hits | RAM Fetches | Modeled Cycles |
|---:|---:|---:|---:|---:|
| 1 | 4 B | 30 | 2 | **480** (`2×180 + 30×4`) |
| 2 | 8 B | 28 | 4 | **832** (`4×180 + 28×4`) |
| 4 | 16 B | 24 | 8 | **1,536** (`8×180 + 24×4`) |
| 8 | 32 B | 16 | 16 | **2,944** (`16×180 + 16×4`) |
| 16 | 64 B | 0 | 32 | **5,760** (`32×180 + 0×4`) |

- Because one 64-byte line holds `64 / 4 = 16` integers, **stride 16** advances 64 bytes per read — every single one of the 32 reads misses cache!
- **Modeled vs Measured Distinction:** The simulator guarantees a **12×** ratio (`5,760 / 480`) under its fixed 4/14/180 model. A *real* Node.js benchmark ([`learning/demo/demo.js`](learning/demo/demo.js)) can report a different ratio depending on hardware L3 size, prefetcher behavior, and V8 JIT; to measure honestly, warm up the JIT, run repeated trials, exclude setup time, verify identical read counts and sums, and report dataset size + median ns/read.

</details>

- **Follow-up:** Start the exact same 32 consecutive `stride = 1` integers at **byte 60** instead of byte `0`. How many cache lines do they occupy now? *(Answer: 3 lines — byte `60..63` on Line 0, `64..127` on Line 1, `128..187` on Line 2 — verified in [`learning/tests/learning.test.js`](learning/tests/learning.test.js)!)*

### Step 5 — Call Stack vs Heap & Virtual Memory Basics
- **Call Stack vs Heap:** Function call frames push and pop contiguously (LIFO) on the **Call Stack** in $O(1)$ by bumping one stack pointer register (keeping active frames hot in L1). Dynamic objects live at arbitrary addresses on the **Heap**; popping a Stack frame frees only the frame — a Heap object remains alive as long as *any* root or closure still references it (garbage collection reclaims unreachable objects later).
- **Virtual Memory (Address Translation Worked Example):** Processes never use raw physical RAM addresses directly; the OS gives each process a private **virtual address space** split into fixed-size **pages** (typically `4 KiB = 4,096` bytes). The CPU's MMU (cached by the **TLB**) translates every virtual address by splitting it into **Virtual Page Number (`VPN`)** and **Page Offset**:
  - Sample virtual address: `0x00003A4C` (decimal `14,924`), page size `4,096` bytes (`0x1000`):
    - `VPN = Math.floor(14924 / 4096) = 3` (upper hex digit `0x3`)
    - `Offset = 14924 % 4096 = 2,636` (`0xA4C`) — stays unchanged inside the page!
    - Look up `VPN 3` in the Page Table → suppose it maps to Physical Frame Number `PFN = 11` (`0xB`).
    - `Physical Address = 11 × 4096 + 2636 = 47,692` (`0x0000BA4C`).
  - Verified in [`translateVirtualAddress`](learning/src/stride.js) and interactive in **Module 2** of the explainer!

### Step 6 — Algorithmic Consequence: Two Pointers I (`O(n^2)` → `O(n)`)
Even on a cache-friendly sorted price array, nested loops check up to $n(n-1)/2$ pairs. Placing `left = 0` and `right = n - 1` exploits monotonicity: if `prices[left] + prices[right] < target`, pairing `left` with *any* smaller index is even smaller, so advancing `left += 1` discards an entire impossible row in 1 comparison — bounding work to at most `n - 1` checks!

| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| `lineId = Math.floor(addr / 64)` | Adjacent bytes in the same 64 B line share 1 DRAM fetch | [`learning/src/cacheSim.js`](learning/src/cacheSim.js) |
| LRU refresh on **every** hit & miss | Prevents hot lines from being prematurely evicted (catches FIFO bugs) | [`learning/src/cacheSim.js`](learning/src/cacheSim.js) |
| Valid stride (`> 0`) & linked cycle guard | Zero stride or cyclic links would infinite-loop | [`learning/src/stride.js`](learning/src/stride.js) |
| `addr = VPN × pageSize + offset` | Offset is preserved verbatim across virtual→physical page translation | [`learning/src/stride.js`](learning/src/stride.js) |
| Distinct indices (`left < right`) on sorted array | Monotonicity proves discarded pairs can never match | [`learning/src/orderMatch.js`](learning/src/orderMatch.js) |

```mermaid
flowchart LR
  VA["Virtual Address\n(VPN + Offset)"] --> MMU["Page Table / TLB\n(translateVirtualAddress)"]
  MMU --> PA["Physical Address\n(Line = addr / 64)"]
  PA --> Cache["L1 (4c) -> L2 (14c) -> RAM (180c)\n(simulateCacheTrace)"]
  Layout["Array Stride vs Heap Walk\n(scanStrided / walkLinked)"] --> Cache
  Match["Sorted Order Book\n(findOrderPair O(n))"] --> Viz["explainer/index.html\n(Predict-Run-Explain + Compare Gap)"]
  Cache --> Viz
```

---

## 4. Try These 3 Custom Inputs in the Explainer

Open the **[Live Input-Driven Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/explainer/)** — or run **`npm run lab:viz`** locally to plug in your `lab/starter/` code and inspect **Compare Gap** first-divergence diagnostics!

### Experiment 1 — Typical vs Worst: Stride & Pointer Chasing (Module 1)
- **Input & Initial State:** Layout = `Contiguous Array`, `Reads = 32`, `Base = 0`, `L1 = 4`, `L2 = 12`.
- **Change / Hold Constant:** Vary **only** `Stride` (`1 → 16`) or switch `Layout` (`Contiguous Array → Pointer-Chasing Linked Nodes`) while holding `Reads = 32` constant.
- **Predict first:** At `stride = 1` vs `stride = 16` (or Linked Nodes), how many RAM fetches occur and what happens to total modeled cycles?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

`stride = 1` produces **30 L1 hits, 2 RAM fetches, 480 cycles** (6.3% L1 miss). Switching to `stride = 16` or `Pointer-Chasing Linked Nodes` drops L1 hits to **0**, forces **32 RAM fetches**, and spikes cost to **5,760 cycles** (100% miss — 12× slower in modeled cycles).

</details>
- **Follow-up:** Keep `stride = 1` and change `Base` from `0` to `60`. Predict how many RAM fetches occur now.

### Experiment 2 — Worst Case / Boundary: When Does the Working Set Fit? (Module 1)
- **Input & Initial State:** Custom trace `0, 64, 128, 192, 256, 0, 64, 128, 192, 256` (5 distinct lines repeated twice), `L2 = 12`.
- **Change / Hold Constant:** Change **only** `L1 Lines` from `4` to `5` while holding the address sequence and `L2 = 12` constant.
- **Predict first:** Why does the second pass of the exact same 5 addresses flip from 5 L2 hits to 5 L1 hits?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

With `L1 = 4`, the 5th line (`256`) evicts Line `#0` right before the second pass needs it — causing a domino of 5 consecutive L1 misses (**0 L1 hits, 5 L2 hits**). Raising `L1` by just 1 slot (`L1 = 5`) fits the entire 5-line working set inside L1, flipping the second pass to **5 L1 hits and 0 L2 hits**!

</details>
- **Follow-up:** What happens if you keep `L1 = 4` and shrink `L2` from `12` down to `4`?

### Experiment 3 — Edge Case: Can an L1 Miss Avoid RAM (and Catch a FIFO Bug)? (Module 1)
- **Input & Initial State:** Custom trace `0, 64, 0, 128, 0, 64` with `L1 = 2`, `L2 = 12`, 64-byte lines.
- **Change / Hold Constant:** Pause right before Read #4 (`128`) and inspect `L1` order.
- **Predict first:** Which line leaves L1 on Read #4, and which tier serves the final Read #6 (`64`)?
<details>
<summary>Reveal exact trace &amp; the FIFO bug it catches</summary>

| Read | Byte Address | Served By | L1 Line IDs (newest first) |
|---:|---:|---|---|
| 1 | 0 | RAM | `[0]` |
| 2 | 64 | RAM | `[1, 0]` |
| 3 | 0 | **L1** | `[0, 1]` *(Line 0 refreshed!)* |
| 4 | 128 | RAM | `[2, 0]` *(evicts Line 1)* |
| 5 | 0 | **L1** | `[0, 2]` |
| 6 | 64 | **L2** | `[1, 0]` *(rescued by L2!)* |

Read #3 refreshes Line `#0`, so LRU evicts Line `#1` on Read #4. A buggy FIFO implementation evicts Line `#0` instead — failing Read #5 (`L2` instead of `L1`)! Use **Compare Gap** in `npm run lab:viz` to catch this immediately.

</details>
- **Follow-up:** Test **Module 3 (Two Pointers)** on `2, 5, 8, 12, 16, 23, 38, 56` with Target `28` (4 checks vs 28 brute-force worst case), Target `29` (crossing proof), and `[1, 4, 4, 9, 15]` Target `8` (distinct duplicate indices `[1, 2]`).

---

## 5. Study Code Walkthrough (`learning/`)

1. **[`learning/src/cacheSim.js`](learning/src/cacheSim.js)** — `generateAccessTrace` (array stride vs scattered linked layout) and `simulateCacheTrace` (deterministic L1/L2/RAM LRU simulator).
2. **[`learning/src/stride.js`](learning/src/stride.js)** — `scanStrided`, `walkLinked` (with cycle guard), and `translateVirtualAddress` (VPN + offset page table translator).
3. **[`learning/src/orderMatch.js`](learning/src/orderMatch.js)** — $O(n)$ Two-Pointer sorted order-book pair matcher emitting step traces.
4. **[`learning/demo/demo.js`](learning/demo/demo.js)** — Reproducible stride table, `0, 64, 0, 128, 0, 64` trace, Virtual Address translation, and warmed-up median Node.js benchmark (`npm run demo`).
5. **[`learning/tests/learning.test.js`](learning/tests/learning.test.js)** — Deterministic reference unit & boundary suite (`npm test`).

| Required Concept (`primitives` / `codingTrack`) | Where Taught & Modeled | How Verified |
|---|---|---|
| Registers & CPU operations | Section 3 Step 1 illustrative register trace | Worked walkthrough & review check |
| L1, L2, L3, RAM & SSD hierarchy | Section 3 Step 2 hierarchy table + simulator scope note | Module 1 simulator + Section 3 |
| 64-byte cache lines & spatial locality | Section 3 Steps 3–4 + Module 1 (`cacheSim.js`) | `npm test` (stride table + byte-60 test) |
| Contiguous array vs pointer chasing | Module 1 layout/stride toggle + `stride.js` + `demo.js` | `npm test` & `npm run lab:test` (Challenge 1A) |
| Call Stack frames vs Heap reachability | Section 3 Step 5 + Module 2 interactive Stack/Heap canvas | Module 2 closure retention prediction |
| Virtual Memory basics (VPN + Offset) | Section 3 Step 5 + `translateVirtualAddress` + Module 2 translator | `npm test` (page hit & page fault tests) |
| Big-O intuition & Two Pointers I | Section 3 Step 6 + Module 3 + `orderMatch.js` | `npm test` & `npm run lab:test` (Challenge 2) |

---

## 6. Hands-On Practice, Edge Cases, Misconceptions & References (`lab/`)

- **Start Practicing (No Spoilers):** Read **[`lab/PRACTICE.md`](lab/PRACTICE.md)** for **Challenge 1** (Subtask 1A: `scanStrided` + `walkLinked` in [`lab/starter/stride.js`](lab/starter/stride.js); Subtask 1B: LRU `simulateCacheTrace` in [`lab/starter/cacheSim.js`](lab/starter/cacheSim.js)) and **Challenge 2** ($O(n)$ `findOrderPair` in [`lab/starter/orderMatch.js`](lab/starter/orderMatch.js)). Turn **`npm run lab:test`** green, then launch **`npm run lab:viz`** to inspect **Compare Gap**!
- **Morning Coding Track:** CPU-op Big-O intuition + Contiguous Array vs Linked List + Two Pointers I.
- **4 Common Misconceptions (Predict → Counterexample):**
  1. *"Same Big-O means same runtime."* → **Counterexample:** 32 reads at stride 1 (`480` modeled cycles) vs stride 16 (`5,760` modeled cycles) are both $O(n)$ with identical read counts yet differ by 12× in cache cost.
  2. *"Popping a function from the Call Stack immediately frees every object it created."* → **Counterexample:** In Module 2 with closure retention ON, popping the Stack frame leaves the Heap object reachable and alive in RAM.
  3. *"Any cache eviction queue works like LRU as long as it evicts the oldest inserted item."* → **Counterexample:** On `0, 64, 0, 128, 0, 64` (`L1 = 2`), FIFO evicts Line `#0` on Read #4 even though Read #3 just touched it; LRU refreshes Line `#0` and evicts Line `#1`.
  4. *"Two Pointers works on any numeric array."* → **Counterexample:** On unsorted `[4, 9, 1]` with target `13`, `4 + 1 = 5 < 13` advances `left` past `4`, permanently losing the valid pair `(4, 9)`.
- **Unfamiliar Transfer Prompt:** Suppose you process a `4096 × 4096` row-major `Int32Array` matrix column-by-column instead of row-by-row. Predict the cache-line behavior on each inner step, compute the byte stride (`4096 × 4 = 16,384` bytes = 256 cache lines!), and explain what happens to TLB/L1 locality. *(Also see the second transfer prompt in [`lab/PRACTICE.md`](lab/PRACTICE.md).)*
- **Edge Cases Proven by Tests:** Negative byte addresses, `l1Cap <= 0`, `l2Cap < l1Cap`, unaligned base offset `60`, zero/negative/fractional stride, non-`Int32Array` buffer, cyclic linked lists, unmapped virtual pages (page faults), duplicate order prices (`[4, 4]`), distinct-index guard (`[4, 10]` target `8`), empty/single-element arrays, and unreachable targets.
- **Course Continuity (What This Prepares You For):** Next up on **D02** (Processes, Threads & Race Conditions), you will see how OS context switches flush caches/TLBs and why per-thread stacks are isolated while shared Heap memory creates race conditions; later on **D25** (V8 Internals) and **D31–D32** (Disk Page Cache & Postgres 8 KiB B+ Tree Pages), this exact locality physics scales straight to engines and databases.
- **Self-Assessment (Separate From Automated Tests):** Rate your mastery across *Recognize / Explain / Predict / Build and debug / Transfer* in the explainer's local self-assessment panel.
- **Primary References:**
  - Ulrich Drepper, [*What Every Programmer Should Know About Memory*](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf) (Sections 3, 4 & 6)
  - Remzi & Andrea Arpaci-Dusseau, [*Operating Systems: Three Easy Pieces — Paging Introduction*](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf)
  - [ECMAScript TypedArray Specification](https://tc39.es/ecma262/#sec-typedarray-objects)
