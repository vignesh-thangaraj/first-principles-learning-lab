# Day 01 worked example — CPU caches

[Back to the course generation guide](README.md) · [Current Day 01 lesson](../../days/d01-cpu-cache-memory/README.md)

This worked teaching plan is now implemented in the [Day 01 lesson](../../days/d01-cpu-cache-memory/README.md), [reference code](../../days/d01-cpu-cache-memory/learning/src/), [interactive explainer](../../days/d01-cpu-cache-memory/explainer/index.html), and [practice lab](../../days/d01-cpu-cache-memory/lab/PRACTICE.md). The numerical examples match the reference simulator directly.

## Coverage map

| Required topic | Learner action | Evidence to look for |
|---|---|---|
| Registers and CPU operations | Trace a sum from two loads through addition | The walkthrough shows register values before and after each operation and labels the instructions as illustrative |
| L1, L2, L3, RAM and SSD | Explain which layer can serve a request | The guide shows the hierarchy and identifies the layers omitted from the L1/L2/RAM simulator |
| Cache lines and spatial locality | Predict when the next integer crosses a line boundary | A byte diagram and a reproducible boundary trace agree |
| Array traversal and pointer chasing | Switch layouts and vary stride while holding reads constant | The simulator exposes both controls and updates miss rate and modeled cycles |
| Stack and heap | Predict which object remains reachable after a return | The trace shows what still references the object |
| Virtual memory | Translate a sample virtual address | A worked example separates the page number from the offset |
| Stride and pointer benchmarks | Implement and measure both traversals | Challenge 1 includes starter functions and tests for sums, read counts, invalid stride, and cycles in linked nodes |
| Big-O and Two Pointers I | Justify each discarded candidate and bound the comparisons | Challenge 2 tests duplicate values, distinct indices, empty inputs, and unreachable targets |

## How much does stride matter?

Assume an empty cache, an array starting at byte zero, 64-byte lines, and 4-byte integers. Each read costs 4 modeled cycles from L1, 14 from L2, or 180 from RAM. Hold the read count at 32 and use address `i × stride × 4` for read index `i`, starting at zero.

**Predict first.** At which stride does every read touch a new line? What happens to the number of reads?

<details>
<summary>Reveal the results and reasoning</summary>

| Stride in integers | L1 hits | RAM fetches | Modeled cycles |
|---:|---:|---:|---:|
| 1 | 30 | 2 | 480 |
| 2 | 28 | 4 | 832 |
| 4 | 24 | 8 | 1,536 |
| 8 | 16 | 16 | 2,944 |
| 16 | 0 | 32 | 5,760 |

One line holds `64 / 4 = 16` integers. At stride 1 the first read of each line fetches it, so the cost is `2 × 180 + 30 × 4 = 480` cycles. At stride 16 each read advances 64 bytes. All 32 reads fetch new lines.

The [reference simulator](../../days/d01-cpu-cache-memory/learning/src/cacheSim.js) gives a 12× difference in modeled cost. A real benchmark can produce a different ratio. Warm up the code, repeat trials, separate setup from traversal, verify equivalent work, and report dataset size and median time per read.

</details>

**Follow-up.** Start at byte 60 instead of zero. Predict how many lines the same 32 consecutive integers now occupy.

## Can an L1 miss avoid RAM?

Use a two-line L1, a twelve-line L2, and 64-byte lines. Enter `0, 64, 0, 128, 0, 64`. Pause before the fourth read and ask which line will leave L1. Then predict where the final read will be served.

<details>
<summary>Reveal the trace and the bug it can catch</summary>

| Read | Byte address | Served by | L1 line IDs, newest first |
|---:|---:|---|---|
| 1 | 0 | RAM | `[0]` |
| 2 | 64 | RAM | `[1, 0]` |
| 3 | 0 | L1 | `[0, 1]` |
| 4 | 128 | RAM | `[2, 0]` |
| 5 | 0 | L1 | `[0, 2]` |
| 6 | 64 | L2 | `[1, 0]` |

Read 3 refreshes line 0. Least recently used (LRU) eviction removes line 1 on read 4. A first-in, first-out implementation would remove line 0. This trace catches a missed recency update and shows how L2 can serve an L1 miss.

</details>

## When does the working set fit?

Repeat `0, 64, 128, 192, 256` twice with L2 fixed at twelve lines. Change only L1 capacity from four lines to five. Ask the learner to explain why the second pass changes from five L2 hits to five L1 hits.
