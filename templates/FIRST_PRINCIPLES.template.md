# First Principles: {{DAY}} — {{TITLE}}

> Start from the physical/engineering constraint, derive the non-negotiable invariants, then inspect how each module in `src/` enforces them.

## 1. Fundamental Problem & Constraints

TODO: Replace with the physical/hardware/network/storage constraint that forced this mechanism to exist and why the naive approach breaks.

## 2. Core Invariants & Specification

| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| Example invariant | Consequence if violated | `src/index.js` |

## 3. Architecture & Data Flow

```mermaid
flowchart LR
  Input["Input / Constraint"] --> Core["src/index.js"]
  Core --> Output["Verified Output"]
```

## 4. Built-From-Scratch Boundaries & Trade-offs

- **Built directly from low-level primitives:** TODO: Replace with primitives.
- **Standard library foundations used:** e.g., `node:net`, `node:crypto`, `node:fs`.
- **Deliberate simplifications vs. production systems:** ...
- **Key trade-offs:** ...

## 5. Code Walkthrough

1. **[`src/index.js`](src/index.js)** — Core primitive implementation.
2. **[`practice/starter/index.js`](practice/starter/index.js)** — Unspoiled practice stub.
3. **[`tests/day.test.js`](tests/day.test.js)** — Dual-mode `PRACTICE=1` unit and chaos tests.
4. **[`lab/index.html`](lab/index.html)** — Zero-CDN interactive HTML5 Canvas simulation.

## 6. Edge Cases & Failure Modes

1. **Failure Mode 1:** What breaks → how `src/` prevents it → which test proves it.

## 7. Primary References & Further Exploration

- **Primary specs / RFCs / papers:** Cite canonical sources.
- **Experiments:** Break one invariant in `practice/starter/` and observe the Chaos Test failure.
