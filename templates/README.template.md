# {{DAY}} · {{TITLE}}

> **Mode:** {{MODE_ICON}} `{{MODE}}` · **Week:** {{WEEK}} ({{WEEK_TITLE}}) · **Domain:** {{DOMAIN}} · **Difficulty:** {{DIFFICULTY}} · **Language:** {{LANGUAGE}} · **Repo Target:** `{{REPO_TARGET}}`

[![Open Input-Driven Interactive Explainer](https://img.shields.io/badge/▶_Open_Interactive_Input_Explainer-GitHub_Pages-2563eb?style=for-the-badge)](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/{{SLUG}}/explainer/)

![Animated Concept Explainer](assets/explainer.svg)

---

## 1. Why We Are Learning This

> **Core Question (Predict Before Reading, Revisit at the End):** *{{QUESTION}}*

- **Prerequisite Connection:** TODO: Replace with the prior mental model this builds on (or a 4-line recap if meeting it for the first time).
- **Curriculum Primitives Covered:** {{PRIMITIVES}}
- **Concrete Problem:** TODO: Replace with a concrete constraint-driven problem (label hypothetical incidents explicitly; cite primary sources for real production claims).

---

## 2. Where This Is Used in the Real World

| Production System / Domain | How It Uses This Principle | What Breaks Without It |
|---|---|---|
| Example System | Concrete production usage | Observable production failure mode |

- **Drawbacks & Costs:** TODO: Replace with concrete complexity, memory, operational, or latency costs.
- **When a Different Approach Wins:** TODO: Replace with a concrete scenario where an alternative design is preferable.

---

## 3. First-Principles Derivation & Core Invariants

1. **Expose the Naive Limitation:** TODO: Replace with a small concrete input showing exactly where the naive approach fails or gets expensive.
2. **Derive the Mechanism From the Constraint:** TODO: Replace with the core design choice, the property that must stay true, and where any analogy breaks down.
3. **Worked Trace Connected to Code:** TODO: Replace with starting state → key operations → resulting state connected directly to `learning/src/`.
4. **Quantify the Result:** TODO: Replace with explicit units, formula derivation, and a small worked calculation separating **guarantees**, **illustrative assumptions**, **estimates**, and **measurements**.

| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| Example invariant | Consequence if violated | `learning/src/` |

```mermaid
flowchart LR
  Constraint["Physical Constraint"] --> Core["learning/src/"] --> Verified["Verified Invariant"]
```

---

## 4. Try These 3 Custom Inputs in the Explainer

> **Simulation Spec:** {{SIMULATION_SPEC}}

Open the **[Live Input-Driven Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/{{SLUG}}/explainer/)** (or run **`npm run lab:viz`** locally to compare **Reference vs My Code** with first-divergence diagnostics):

### Experiment 1 — Typical Baseline
- **Input & Initial State:** TODO: Replace with small transparent input.
- **Change / Hold Constant:** Baseline configuration.
- **Predict first:** What happens next, and which state variable tells you why?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

TODO: Replace with exact reproducible output matching `learning/src/`.

</details>
- **Follow-up:** TODO: Replace with a 1-change follow-up prompt.

### Experiment 2 — Worst Case (Stressed Metric)
- **Input & Initial State:** TODO: Replace with input stressing a specific assumption or resource limit.
- **Change / Hold Constant:** Name the single variable changed and the conditions held constant.
- **Predict first:** Where does the first failure or bottleneck appear?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

TODO: Replace with exact reproducible output and explanation.

</details>
- **Follow-up:** TODO: Replace with a follow-up prompt.

### Experiment 3 — Edge Case / Boundary
- **Input & Initial State:** TODO: Replace with boundary-crossing input exposing a misconception.
- **Change / Hold Constant:** Name the single boundary crossed and conditions held constant.
- **Predict first:** What changes as soon as we cross this boundary?
<details>
<summary>Reveal expected observation &amp; reasoning</summary>

TODO: Replace with exact reproducible trace and the bug it catches.

</details>
- **Follow-up:** TODO: Replace with a follow-up prompt.

---

## 5. Study Code Walkthrough (`learning/`)

1. **[`learning/src/`](learning/src/)** — Modular zero-shortcut reference implementation (1 file = 1 concept).
2. **[`learning/demo/`](learning/demo/)** — Runnable CLI demo (`npm run demo`).
3. **[`learning/tests/`](learning/tests/)** — Deterministic unit, boundary, and failure tests (`npm test`).

| Required Concept (`primitives`) | Where Taught / Modeled | How Verified |
|---|---|---|
| TODO: Replace with each primitive row | `README.md` / `explainer/index.html` / `learning/src/` | `npm test` / `npm run lab:test` |

---

## 6. Hands-On Practice, Edge Cases, Misconceptions & References (`lab/`)

- **Practice Arena:** Read **[`lab/PRACTICE.md`](lab/PRACTICE.md)** (`{{PRACTICE_SPEC}}`), implement [`lab/starter/`](lab/starter/) without peeking, turn **`npm run lab:test`** green, then run **`npm run lab:viz`** to inspect **Compare Gap** live!
- **Morning Coding Track:** {{CODING_TRACK}}
- **Common Misconceptions (Predict → Counterexample):**
  1. **Misconception 1:** TODO: Replace with plausible misconception → exact counterexample → corrected invariant.
  2. **Misconception 2:** TODO: Replace with plausible misconception → exact counterexample → corrected invariant.
  3. **Misconception 3:** TODO: Replace with plausible misconception → exact counterexample → corrected invariant.
- **Unfamiliar Transfer Prompt:** TODO: Replace with a changed constraint or new setting the learner can reason through without copying the worked example.
- **Edge Cases Proven by Tests:** TODO: Replace with concrete boundary and failure modes verified by tests.
- **Course Continuity (What This Prepares You For):** TODO: Replace with the specific upcoming day/topic that reuses this skill (link only to files that exist).
- **Self-Assessment Check (Keep Separate From Test Results):** Can you *Recognize*, *Explain*, *Predict*, *Build and debug*, and *Transfer* today's mechanism? Record your level in the explainer's local self-assessment panel.
- **Primary References:** Cite canonical RFCs, papers, specifications, or engine docs.
