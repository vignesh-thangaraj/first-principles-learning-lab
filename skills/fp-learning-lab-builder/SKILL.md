---
name: fp-learning-lab-builder
description: Build and publish any day (D01-D72) of Vignesh's frozen v5.1 curriculum inside first-principles-learning-lab using docs/learning-quality/README.md and the 3-zone studio layout (Notion-style guide, Predict-Run-Explain Canvas studio, learning/ reference, and lab/ practice wired to npm run lab:viz).
example-prompt: "Build Day 02 from my frozen v5.1 curriculum and push to first-principles-learning-lab"
---

# First Principles Learning Path — 3-Zone Daily Studio Builder (`v5.1`)

Build and publish one day (`D01`–`D72`) of Vignesh's **FINAL FROZEN v5.1 Curriculum** into `https://github.com/vignesh-thangaraj/first-principles-learning-lab`, following **`docs/learning-quality/README.md`** (and **`docs/learning-quality/day-01-example.md`** as the worked reference).

> **Strict Isolation:** Operate ONLY inside `/data/OpenBot/Shared/first-principles-learning-lab`. Read `AGENTS.md`, `docs/learning-quality/README.md`, and companion skills directly from this repo. Never touch `daily-coding-challenges` or `/data/.codex/skills`.

---

## 0. Read the Full Entry & Build a Coverage Map First

Before writing any code or prose:
1. Run `git pull --ff-only` and inspect the complete curriculum entry via `node scripts/next-day.mjs "<DXX|--next>"`.
2. Preserve exact fields: `day`, `dayNumber`, `week`, `phase`, `mode`, `slug`, `title`, `domain`, `difficulty`, `language`, `repoTarget`, and `existingChallenge`.
3. Split compound `primitives`, `simulationSpec`, `practiceSpec`, and `codingTrack` requirements into a concrete coverage map (`Requirement | Learner action | File or control | Input or scenario | Expected observation | Verification`) so ZERO topics get dropped.
4. Connect across the course:
   - **Before:** Name the prerequisite concept (or teach the minimum needed with a short worked example if it has not appeared yet).
   - **During:** Define specialized terms at first use; when switching to Python or native Node 22 TypeScript, explain the language constructs needed.
   - **After:** Name a concrete later day/task that reuses this skill (link ONLY to files that actually exist in the repo).

---

## 1. Scaffold the Day

```bash
cd /data/OpenBot/Shared/first-principles-learning-lab
node scripts/next-day.mjs "<DXX|--next>" --scaffold
```

---

## 2. Adapt to Teaching Mode, Difficulty & Repo Target

Every mode keeps the 3 zones, but the **mode** governs what leads and what counts as evidence:

| Mode | Lead Activity | Required Additional Files | Evidence of Learning |
|---|---|---|---|
| `interactive-lecture` | Predict a result → run model → inspect decisive state change | Guided Typical/Worst/Edge experiments + custom inputs | Explain a new trace & reproduce the mechanism |
| `code-first-lab` | Examine interface + failing case → build smallest working version | Runnable demo + diagnostic failure exercise | Pass boundary tests, explain a failure, apply to new case |
| `fde-decomp-design` | Clarify ambiguous brief → quantify constraints → compare options | **`lab/DECOMP_BRIEF.md`** and **`lab/ADR_TEMPLATE.md`** | Defend decision using assumptions, estimates, risks & reversal condition |
| `boss-fight` | Attempt unseen task under constraints before viewing hints | **`lab/BOSS_FIGHT.md`** (5 adversarial questions + from Week ≥ 2, two spaced-recall prompts) | Demonstrate result, defend decisions & diagnose a failure |

- **Difficulty Scaling:**
  - `Foundational`: Model one full worked example end-to-end before independent work.
  - `Intermediate`: Require combining earlier skills and diagnosing a failure.
  - `Advanced`: Require choosing among viable alternatives, defending assumptions, and handling uncertainty.
- **Flagship Work (`repoTarget !== "first-principles-learning-lab"`):**
  - Complete **`FLAGSHIP_INTEGRATION.md`** specifying interface contract, setup steps, verification checks, and expected evidence inside the assigned flagship repo (`flagship-1-hybrid-rag` or `flagship-2-hitl-mcp-evals`). Keep full applications in the flagship repo and explicitly distinguish locally simulated behavior from observed real integration results.
- **Portfolio, Interview & Audit Days (e.g., `D24`, `D67`–`D72`):**
  - Use explicit worksheets, timed scenarios, or scoring rubrics. Ground claims strictly in existing artifacts; leave missing metrics, deployments, experiences, or interview feedback clearly marked for the learner to supply, noting what evidence closes each gap.

---

## 3. Build All 3 Zones Cohesively (Carry ONE Core Example Throughout)

### Zone 1 — Single Notion-Style `README.md` + `assets/explainer.svg`
Consolidate **all** explanation into ONE cohesive `README.md` (do NOT create a separate `FIRST_PRINCIPLES.md`), following the 7-step teaching sequence:
1. Hero banner + **[▶ Launch Input-Driven Interactive Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/explainer/)** button + inline animated `![Animated Concept Explainer](assets/explainer.svg)` (showing change over time).
2. **`## 1. Why We Are Learning This`** — Pose a concrete constraint-driven problem (label hypothetical incidents; cite primary sources for real production claims), identify prerequisites, and pose the day's `question` as a prediction the learner revisits at the end.
3. **`## 2. Where This Is Used in the Real World`** — Real-world systems table (usage + failure mode), explicit drawbacks, and a concrete case where a different approach is preferable.
4. **`## 3. First-Principles Derivation & Core Invariants`** — Expose naive limitation on a small input → derive mechanism from the constraint (state where any analogy breaks down) → trace one concrete worked example step-by-step connected to `learning/src/` → quantify with explicit units (separating guarantees, illustrative assumptions, estimates, and measurements) → invariants table + ```` ```mermaid ```` structure/dependency diagram.
5. **`## 4. Try These 3 Custom Inputs in the Explainer`** — Predict-First experiments using `<details>` reveals for **Typical**, **Worst Case**, and **Edge Case** (recording input, initial state, variable changed, conditions held constant, expected observation, explanation, and a follow-up question) + live `npm run lab:viz` instructions.
6. **`## 5. Study Code Walkthrough (`learning/`)`** — Reading order across `learning/src/`, `learning/demo/`, `learning/tests/` + coverage mapping to all named `primitives`.
7. **`## 6. Hands-On Practice, Edge Cases, Misconceptions & References (`lab/`)`** — Summary of the 2 challenges in `lab/PRACTICE.md`, **3–5 plausible misconceptions** (prediction + counterexample), an **unfamiliar transfer prompt**, failure modes proven by tests, forward course connection (linking only existing files), and primary references.

### Zone 2 — Predict-Run-Explain Canvas Studio (`explainer/index.html`)
Follow `skills/fp-canvas-lecture/SKILL.md`:
- Every required behavior in `simulationSpec` maps to a visible input/control.
- Guided **Predict-Before-Reveal** prompt + 1-click **Typical / Worst / Edge** presets + free custom input.
- Side-by-side HTML5 `<canvas>` + synchronized **Live Code-Line Highlighter** + **Live State Inspector** + consistent reversible backward stepping & scrubbing.
- Plug-and-Play **`Reference` ↔ `My Code (lab/starter)` ↔ `Compare Gap`** via `npm run lab:viz`, showing **first meaningful divergence**, **previous valid state**, and a **diagnostic question**, while accepting alternative valid implementations.
- Assessment & retention panel: misconception/invariant checks + 3-level progressive hints + Blank-Sheet reconstruction + **5-tier local self-assessment** (`Recognize / Explain / Predict / Build and debug / Transfer`) persisted in `localStorage` separately from automated test results.

### Zone 3A — Verified Reference (`learning/`)
- `learning/src/`: Modular zero-shortcut reference (1 file = 1 concept, concise *why* comments, clean resource teardown).
- `learning/demo/`: Self-contained runnable CLI demo (`npm run demo`, exits `0`, prints reproducible measurements/traces).
- `learning/tests/`: Deterministic unit + boundary + failure tests (`npm test`, 100% pass).
- Assigned runtime only (zero installs): JavaScript ESM (`.js`), Native Node 22 TypeScript (`.ts`, erasable types only), or Python 3.12 stdlib `unittest` (`.py`).

### Zone 3B — Active Practice Arena (`lab/`)
- **`lab/PRACTICE.md`**: Exactly **2 progressive challenges** (use subtasks when `practiceSpec` lists multiple deliverables):
  - **Challenge 1 (Reconstruct the Core Skill):** Interface, expected behavior, examples, constraints, and verification check.
  - **Challenge 2 (Apply Independently):** Production twist or assigned `codingTrack` problem requiring justification, failure handling, and trade-offs.
  - Include **3-level progressive hints** (Level 1 conceptual question → Level 2 relevant invariant → Level 3 partial walkthrough) and an **unfamiliar transfer prompt**.
- **`lab/starter/`**: Unspoiled TODO stubs matching reference exports (zero spoilers!).
- **`lab/tests/`**: Failing acceptance & boundary tests (`npm run lab:test`). Verify behaviorally before publishing:
  1. Untouched starters load cleanly and fail for the intended TODOs.
  2. The reference implementation in `learning/src/` passes the exact same `lab/tests/` in isolation.
  3. At least one plausible faulty implementation fails a targeted test.
- **`lab/viz-adapter.mjs`** (or `lab/viz_adapter.py`): Runs equivalent inputs on `learning/src/` and `lab/starter/`, checks invariants, accepts alternative valid solutions, and surfaces first meaningful divergence + previous valid state + diagnostic question. *(Import leaf `lab/starter/<file>.js?t=${Date.now()}` modules directly rather than a barrel `index.js` so edits hot-reload immediately without restarting `npm run lab:viz`!)*

---

## 4. Verify, Publish & Report

Run from repo root:
```bash
npm test
node scripts/publish-day.mjs days/<slug>
```

Reply concisely with:
- **Scope Changed:** day built (or shared generator files updated vs existing days updated)
- **Live Input-Driven Explainer (GitHub Pages):** `https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/explainer/`
- **Notion-Style Guide (`README.md`):** `https://github.com/vignesh-thangaraj/first-principles-learning-lab/tree/main/days/<slug>`
- **Coverage Summary:** modules, presets, and 2 lab challenges (+ mode-specific deliverables) mapped from `curriculum.v5.1.json`
- **Checks Actually Run:** `npm test`, `npm run demo`, `npm run lab:test`, reference-against-lab-tests check, faulty-implementation check, and `publish-day.mjs`
- **Remaining Gaps / External Evidence:** anything requiring a real flagship integration, live deployment, or learner-supplied evidence
- **Local Practice & Compare Commands:** `git pull && cd days/<slug>`, `npm run lab:test`, `npm run lab:viz`, `npm test`, `npm run demo`
