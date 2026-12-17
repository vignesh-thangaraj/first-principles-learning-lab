# {{DAY}} · {{TITLE}}

> **Mode:** {{MODE_ICON}} `{{MODE}}` · **Domain:** {{DOMAIN}} · **Difficulty:** {{DIFFICULTY}} · **Language:** {{LANGUAGE}}

[![Open Input-Driven Interactive Explainer](https://img.shields.io/badge/▶_Open_Interactive_Input_Explainer-GitHub_Pages-2563eb?style=for-the-badge)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/{{SLUG}}/explainer/)

![Animated Concept Explainer](assets/explainer.svg)

---

## 1. Why We Are Learning This

> **Core Question:** *{{QUESTION}}*

TODO: Replace with a crisp production war story showing why ignoring this first principle breaks real systems.

## 2. Where This Is Used in the Real World

| Production System / Domain | How It Uses This Principle | What Breaks Without It |
|---|---|---|
| Example System | Concrete production usage | Real-world failure mode |

**When NOT to use / over-optimize:** Explain the pragmatic senior-engineer boundary.

## 3. First-Principles Derivation & Core Invariants

Derive the mechanism step-by-step: *Physical Constraint → Naive Attempt → Failure → Real Invention*.

| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| Example invariant | Consequence if violated | `learning/src/` |

```mermaid
flowchart LR
  Constraint["Physical Constraint"] --> Core["learning/src/"] --> Verified["Verified Invariant"]
```

## 4. Try These 3 Custom Inputs in the Explainer

Open the **[Live Input-Driven Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/{{SLUG}}/explainer/)** (or run `npm run lab:viz` locally to compare **Reference vs My Code**):
1. **Typical Input:** ...
2. **Worst-Case Chaos Input:** ...
3. **Edge-Case Input:** ...

## 5. Study Code Walkthrough (`learning/`)

1. **[`learning/src/`](learning/src/)** — Modular zero-shortcut reference implementation.
2. **[`learning/demo/`](learning/demo/)** — Runnable CLI demonstration (`npm run demo`).
3. **[`learning/tests/`](learning/tests/)** — Verified unit & edge-case tests (`npm test`).

## 6. Hands-On Practice, Edge Cases & References (`lab/`)

- **Your 2 Practice Challenges:** Read **[`lab/PRACTICE.md`](lab/PRACTICE.md)**, implement [`lab/starter/`](lab/starter/), turn **`npm run lab:test`** green, then run **`npm run lab:viz`** to plug your code into the Canvas and inspect any behavioral/performance gap vs Reference!
- **Morning Coding Track:** {{CODING_TRACK}}
- **Edge Cases & Failure Modes:**
  1. Failure Mode 1 → prevented by `learning/src/` → proven by tests.
- **Primary References:** Cite canonical RFCs, papers, or engine docs.
