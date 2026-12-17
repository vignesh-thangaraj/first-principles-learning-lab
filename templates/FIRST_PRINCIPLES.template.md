# First Principles: {{DAY}} — {{TITLE}}

> **[▶ Play the Interactive Animated Lab (GitHub Pages)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/{{SLUG}}/lab/)** · Start from the physical/engineering constraint, derive the invariants, then trace how `src/` enforces them.

![Animated First-Principles Explainer](assets/explainer.svg)

## 1. Fundamental Problem & Constraints

TODO: Replace with the physical/hardware/network/storage constraint that forced this mechanism to exist and why the naive approach breaks.

## 2. Core Invariants & Specification

| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| Example invariant | Consequence if violated | `src/` |

## 3. Architecture & Data Flow

```mermaid
flowchart LR
  Input["Input / Constraint"] --> Core["src/"]
  Core --> Output["Verified Output"]
```

## 4. Built-From-Scratch Boundaries & Trade-offs

- **Built directly from low-level primitives:** TODO: Replace with primitives.
- **Standard library foundations used:** e.g., `node:net`, `node:crypto`, `node:fs`, Python stdlib.
- **Deliberate simplifications vs. production systems:** ...
- **Key trade-offs:** ...

## 5. Code Walkthrough

1. **[`src/`](src/)** — Modular reference implementation.
2. **[`practice/starter/`](practice/starter/)** — Unspoiled practice stubs (`npm run test:practice`).
3. **[`tests/`](tests/)** — Dual-mode `PRACTICE=1` unit and chaos tests.
4. **[Live Animated Canvas Lab](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/{{SLUG}}/lab/)** ([source](lab/index.html)) — Zero-CDN interactive multi-module Play/Pause simulation.

## 6. Edge Cases & Failure Modes

1. **Failure Mode 1:** What breaks → how `src/` prevents it → which test proves it.

## 7. Primary References & Further Exploration

- **Primary specs / RFCs / papers:** Cite canonical sources.
- **Experiments:** Break one invariant in `practice/starter/` and observe the Chaos Test failure.
