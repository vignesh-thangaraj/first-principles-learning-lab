# D01 Hands-On Practice Lab — CPU, Cache Lines, Stack & Heap

> Implement both challenges inside `lab/starter/` **without peeking at `learning/src/`**.
>
> 1. Run **`npm run lab:test`** — all tests start **RED**.
> 2. Implement Challenge 1 and Challenge 2 until every test turns **GREEN**.
> 3. Run **`npm run lab:viz`**, open the local URL in your browser, type your own custom inputs, and switch the Engine toggle to **`My Code`** or **`Compare Gap`** — you will literally watch YOUR implementation animate on the Canvas side-by-side against the Reference!

---

## Challenge 1 — Core Primitive: Build the LRU CPU Cache-Line Simulator

- **Starter File:** [`lab/starter/cacheSim.js`](starter/cacheSim.js)
- **Contract:** `simulateCacheTrace(addresses, { lineBytes = 64, l1Cap = 4, l2Cap = 12 })`
- **What You Must Enforce:**
  1. Map each byte address `addr` to its 64-byte cache line: `lineId = Math.floor(addr / lineBytes)`.
  2. Check L1 first (`4` cycles, `tier = "L1"`), then L2 (`14` cycles, `tier = "L2"`), else fetch from DRAM (`180` cycles, `tier = "RAM"`).
  3. Update **both** L1 and L2 using **Least Recently Used (LRU)** order (most recently touched at index `0`, evict from the tail when capacity is exceeded).
  4. Validate inputs (`addresses` array of non-negative numbers; positive `lineBytes` and `l1Cap`; `l2Cap >= l1Cap`).
  5. Return `{ steps, summary }` where `summary` contains `{ reads, l1Hits, l2Hits, ramFetches, totalCycles, avgCycles, l1MissRate }`.
- **Visualize Your Gap:** In `npm run lab:viz` → **Module 1** → click **Preset: L1 Thrashing** (`0, 64, 128, 192, 256, 0, 64`) → switch to **Compare Gap**. If you forget to refresh LRU order on a hit, watch your `l1Hits` drop compared to Reference!

---

## Challenge 2 — Real-World Production Twist: $O(n)$ Capital Markets Order-Book Pair Matcher

- **Starter File:** [`lab/starter/orderMatch.js`](starter/orderMatch.js)
- **Contract:** `findOrderPair(sortedPrices, target)`
- **Scenario:** Your Capital Markets matching engine receives an ascending sorted array of resting order prices (`sortedPrices`) and needs two distinct orders whose prices sum exactly to `target`. A naive nested loop checks $O(n^2)$ pairs and blows up p99 latency under load.
- **What You Must Enforce:**
  1. Start `left = 0`, `right = sortedPrices.length - 1`.
  2. Never reuse the same index twice (`left < right`).
  3. Record each comparison in `steps.push({ left, right, sum, found, execLine, checks, caption })` so the visualizer can play back **your exact pointer moves**!
  4. Return `{ pair: [left, right] | null, checks, steps }` using at most `n - 1` checks.
- **Visualize Your Gap:** In `npm run lab:viz` → **Module 3** → type your own sorted array + target (e.g., `2, 5, 8, 12, 16, 23, 38, 56` and `28`) → switch to **Compare Gap** to compare your pointer path and check count against Reference!
