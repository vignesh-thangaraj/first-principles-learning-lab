# Why can two linear scans take different times?

> **[▶ Play the 3-Module Interactive Animated Lab (GitHub Pages)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/lab/)** ([HTML source](lab/index.html))

![D01 Animated Explainer](assets/explainer.svg)

## 1. Fundamental Problem & Constraints

A CPU adds values in registers, tiny working locations inside the processor. Getting the next value there may take longer than adding it. A packed scan and a linked walk each visit n values, so both take linear work. A claim like “20× faster” needs a machine, a workload and measurements.

A call frame holds the information needed to resume a caller. Picture a frame holding a reference to heap storage. Returning removes the frame, but another reference can keep the data alive. JavaScript engines can optimize this picture. An Int32Array specifies packed four-byte elements, while separate objects give no placement guarantee.

## 2. Core Invariants & Specification

Start on a line boundary. In the [sandbox](lab/index.html), 64 bytes divided by four gives 16 slots per line. For 64 adjacent reads, four cold fills leave 60 L1 hits. At stride 16 each read crosses a line. The same 64 reads now require a larger address range.

The model charges 4 cycles for L1, 14 for L2 and 180 for RAM. The packed average is (60 × 4 + 4 × 180) / 64 = 15 cycles. Scattered nodes cycling through 16 lines miss the four-line L1 every time, yet after 16 fills L2 can serve all 48 remaining reads.

## 3. Architecture & Data Flow

```mermaid
flowchart LR
  A[demo/demo.js] --> B[src/index.js]
  B --> C[src/stride.js]
  B --> D[src/chase.js]
  B --> E[src/pair.js]
  C --> F[Sum, reads, elapsed ms]
  D --> F
  E --> G[Indices or null]
```

## 4. Built-From-Scratch Boundaries & Trade-offs

Real CPUs may check a larger L3 cache before RAM. Virtual pages map program addresses to physical memory. A missing resident page may require much slower SSD access. A cache miss alone does not imply disk activity.

The model omits these layers. Predictable addresses let hardware fetch ahead. A link can delay discovery of the next address until the current load completes. Repacking helps only if later savings cover the copy.

## 5. Code Walkthrough

[Stride](src/stride.js) steps through a fixed buffer. [Chase](src/chase.js) reads the next reference from each node. The [demo](demo/demo.js) builds both inputs before timing. Both full walks returned 131072 reads and a sum of 8589869056 during verification. The sparse walk read only 8192 values. Compare time per read across repeated warmed runs. Compilation, garbage collection and object sizes also affect results.

[Pair](src/pair.js) uses ascending order. If the extreme sum falls short, every smaller partner for the left value also falls short. If it overshoots, even the smallest partner is too large for the right value. Each move removes one candidate position, giving at most n − 1 comparisons for nonempty input.

## 6. Edge Cases & Failure Modes

A zero stride would stall. A cycle would never reach null. The [tests](tests/day.test.js) require range errors and allow exactly the last budgeted read. Two equal values may form a pair, but one position cannot play both roles. Exhaustive search checks small sorted inputs including negatives.

## 7. Primary References & Further Exploration

- [Drepper, What Every Programmer Should Know About Memory](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf) discusses cache behavior and traversal experiments in sections 3 and 6.
- [ECMAScript typed arrays](https://tc39.es/ecma262/#sec-typedarray-objects) defines element representations.

Try linked stride 4. Explain why visiting just four lines changes the result even though each address still depends on the previous node.
