# D01 Hands-On Practice Lab — CPU, Cache Lines, Stack & Heap

> **Mode:** 🎮 `interactive-lecture` · **Difficulty:** Foundational · **Language:** JavaScript · **Repo Target:** `first-principles-learning-lab`
>
> Implement both challenges inside `lab/starter/` **without peeking at `learning/src/`**.
>
> 1. Run **`npm run lab:test`** — untouched starter tests start **RED** for the intended TODOs.
> 2. Implement Challenge 1 (Subtasks 1A & 1B) and Challenge 2 until every test turns **GREEN**.
> 3. Run **`npm run lab:viz`**, open `http://127.0.0.1:4173`, feed custom inputs, and switch Engine to **`My Code`** or **`Compare Gap`** to inspect first-divergence diagnostics side-by-side against the Reference!

**Curriculum Practice Spec:** Implement contiguous stride-benchmark & pointer-chasing benchmark + Two Pointers I starter with failing boundary tests.

---

## Challenge 1 — Reconstruct the Core Memory Primitives (2 Subtasks)

### Subtask 1A — Stride & Pointer-Chasing Traversal Benchmarks (`lab/starter/stride.js`)
- **Starter File:** [`lab/starter/stride.js`](starter/stride.js)
- **Contracts:**
  - `scanStrided(buffer, stride = 1)` → `{ sum, reads, elapsedMs }`
  - `walkLinked(head, maxReads = 1_000_000)` → `{ sum, reads, elapsedMs }`
- **Acceptance Criteria:**
  1. `scanStrided` requires `buffer instanceof Int32Array` (else `TypeError`) and positive integer `stride > 0` (else `RangeError`).
  2. Returns accurate `sum` and exact `reads` count across any valid stride.
  3. `walkLinked` traverses `curr.next` nodes, validates `maxReads >= 0` integer, and throws `RangeError` if a cycle or length exceeds `maxReads`.
- **Verification:** `npm run lab:test` (Subtask 1A tests) and compare your benchmark methodology against [`learning/demo/demo.js`](../learning/demo/demo.js).

### Subtask 1B — Deterministic L1/L2/RAM LRU Cache-Line Simulator (`lab/starter/cacheSim.js`)
- **Starter File:** [`lab/starter/cacheSim.js`](starter/cacheSim.js)
- **Contract:** `simulateCacheTrace(addresses, { lineBytes = 64, l1Cap = 4, l2Cap = 12 })` → `{ steps, summary }`
- **Acceptance Criteria:**
  1. Map byte address `addr` to its cache line via `lineId = Math.floor(addr / lineBytes)`.
  2. Charge `4` cycles on L1 hit, `14` cycles on L2 hit, and `180` cycles on DRAM fetch.
  3. Update **both** L1 and L2 in **Least Recently Used (LRU)** order (newest at index `0`, evict from the tail when capacity is exceeded) — including refreshing recency on an L1 HIT!
  4. Validate inputs (`addresses` array of non-negative finite numbers; positive integers `lineBytes`, `l1Cap`; `l2Cap >= l1Cap`).
- **Visualize Your Gap (`npm run lab:viz`):** Open **Module 1** → click **`Edge: L1=2 FIFO vs LRU Trap`** (`0, 64, 0, 128, 0, 64`, `L1=2`, `L2=12`) → switch to **Compare Gap**. If you accidentally wrote FIFO instead of LRU, Compare Gap pinpoints the exact step where `l1` recency diverges!

---

## Challenge 2 — Apply Independently: $O(n)$ Capital Markets Order-Book Pair Matcher

- **Focus (`codingTrack`):** CPU-op Big-O intuition + Contiguous Array vs Linked List + Two Pointers I
- **Starter File:** [`lab/starter/orderMatch.js`](starter/orderMatch.js)
- **Contract:** `findOrderPair(sortedPrices, target)` → `{ pair: [left, right] | null, checks, steps }`
- **Scenario:** Your matching engine receives an ascending sorted array of resting order prices and needs two distinct orders whose prices sum to `target`. Nested loops check up to $n(n-1)/2$ pairs; use the monotonic array invariant to eliminate impossible pairs in $O(n)$ checks.
- **Acceptance Criteria:**
  1. Never pair an element with itself (`left < right`).
  2. Handle duplicate values (`[4, 4]`, target `8` → `[0, 1]`), empty/single-element inputs (`[]` → `null`), negative values, and unreachable targets (`null`).
  3. Complete in at most `Math.max(0, sortedPrices.length - 1)` checks and emit each check into `steps` (`{ left, right, sum, found, checks }`).
  4. **Valid Alternatives Accepted:** When multiple distinct valid pairs exist (e.g., `[1, 2, 3, 4]` target `5` allows `[0, 3]` or `[1, 2]`), Compare Gap accepts any valid distinct pair found within the $O(n)$ check bound!

---

## Progressive Hints (Reveal One Level at a Time)

<details>
<summary>Hint Level 1 — Conceptual Question</summary>

1. **Subtask 1A (Cycles):** If a linked list loops back on itself, why can't a plain `while (curr !== null)` terminate, and what simple counter stops an infinite walk before checking `curr.value`?
2. **Subtask 1B (LRU):** On `0, 64, 0, 128, 0, 64` with `L1 = 2`, after Read #3 touches Line #0 again, which line is now the *least* recently used — Line #0 or Line #1?
3. **Challenge 2 (Two Pointers):** When `sortedPrices[left] + sortedPrices[right] < target`, why is it mathematically impossible for `sortedPrices[left]` to pair with *any* index smaller than `right`?

</details>

<details>
<summary>Hint Level 2 — Relevant Invariant</summary>

- **Cache Line Mapping:** `lineId = Math.floor(addr / lineBytes)` places bytes `0..63` on line `0`, `64..127` on line `1`, etc.
- **LRU Recency Invariant:** Every access (L1 hit, L2 hit, OR RAM fetch) moves `lineId` to index `0` (most-recently-used); if `cache.length > cap`, evict `cache.pop()` (tail).
- **Two-Pointer Elimination Invariant:** Because `sortedPrices` is non-decreasing, every iteration strictly shrinks the candidate interval `[left, right]` by 1 while preserving all still-possible pairs inside `[left, right]`.

</details>

<details>
<summary>Hint Level 3 — Partial Walkthrough</summary>

- **`stride.js`:** Validate `buffer instanceof Int32Array` and `Number.isInteger(stride) && stride > 0`; increment `i += stride` and count `reads += 1`. In `walkLinked`, check `if (reads >= maxReads) throw new RangeError(...)` *before* advancing `curr = curr.next ?? null`.
- **`cacheSim.js`:** Write one small helper `touchLRU(arr, lineId, cap)` that removes existing `lineId` (if present), unshifts it to index `0`, and pops the tail if `arr.length > cap`. Call it on both `l1` and `l2` after determining `tier` (`L1`, `L2`, or `RAM`).
- **`orderMatch.js`:** Start `left = 0`, `right = sortedPrices.length - 1`, loop `while (left < right)`, push `{ left, right, sum, found, checks }` each iteration, return immediately on match, else `left += 1` if `sum < target` or `right -= 1` if `sum > target`.

</details>

---

## Unfamiliar Transfer Challenge (No Hints)

1. **2D Matrix Layout Decision:** You have a `4096 × 4096` matrix of 4-byte integers stored row-major in a single flat `Int32Array`. A teammate writes a loop summing by *column* first (`for col ... for row ... matrix[row * 4096 + col]`). Predict what happens to cache line fetches per inner iteration compared to row-first traversal, and state the single change that fixes it.
2. **Unsorted Array Failure:** Suppose your order book API sends *unsorted* prices `[4, 9, 1]` with target `13`. Trace Two Pointers on it, show the exact step where it loses the valid pair `(4, 9)`, and state what condition makes sorting + Two Pointers worse than a single-pass HashMap (coming on D07).
