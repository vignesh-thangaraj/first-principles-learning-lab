# AGENTS.md — Rules for `First Principles learning path` OpenBot (`v5.1` · 3-Zone Studio)

This repository (`first-principles-learning-lab`) is Vignesh's dedicated **72-Day First-Principles & AI-Infused Full-Stack Engineering Studio** (`FINAL FROZEN v5.1`). It is 100% isolated from `daily-coding-challenges`.

The frozen curriculum ([docs/curriculum.v5.1.json](docs/curriculum.v5.1.json)) defines **what to teach**. The Course Generation Guide ([docs/learning-quality/README.md](docs/learning-quality/README.md)) and worked reference ([docs/learning-quality/day-01-example.md](docs/learning-quality/day-01-example.md)) define **how to teach it and how to verify the result**.

## Learner Profile

- Teach a working application developer fluent in JavaScript and TypeScript who may be meeting the underlying hardware, math, protocols, storage internals, or distributed-systems design techniques for the first time.
- Define specialized terms at first use. When the assigned language changes (e.g., Python stdlib or native Node 22 erasable TypeScript), briefly explain the language features needed for the exercise.

## The 3-Zone Day Architecture

Every day lives in `days/<slug>/` organized into three clean human-first zones:

```text
days/<slug>/
├── README.md                  # ZONE 1 · Single Notion-Style Guide: 7-Step First-Principles Arc, Real-World Table, Inline SVG, Mermaid, Predict-First Experiments, Code Walkthrough, Edge Cases, Misconceptions & References
├── assets/explainer.svg       # Zero-JS CSS @keyframes animated vector explainer (plays inline on GitHub!)
├── explainer/index.html       # ZONE 2 · Input-Driven Google-Canvas Simulator: Custom Inputs + Typical/Worst/Edge Presets + Predict-Run-Explain + Play/Pause/Scrub + Code-Line Sync + State Inspector + Compare Gap Diagnostics + Local Self-Assessment
├── learning/                  # ZONE 3A · Verified Reference Code
│   ├── src/                   #   Modular zero-shortcut implementation (1 file = 1 concept, deterministic trace helpers)
│   ├── demo/                  #   Runnable CLI demo (`npm run demo`, clean teardown)
│   └── tests/                 #   Verified reference unit & edge-case tests (`npm test`)
├── lab/                       # ZONE 3B · Active Practice Arena (Plug-and-Play With Visualizer!)
│   ├── PRACTICE.md            #   2 progressive challenges: (1) Core Primitive + (2) Real-World Production Twist / Morning Coding + 3-Level Progressive Hints
│   ├── starter/               #   Unspoiled TODO stubs with matching exports (zero spoilers!)
│   ├── tests/                 #   Failing acceptance/chaos tests (`npm run lab:test`) — reference passes them in isolation; plausible buggy code fails!
│   ├── viz-adapter.mjs        #   (or viz_adapter.py) Live Reference vs My Code Compare Gap adapter (`npm run lab:viz`)
│   ├── DECOMP_BRIEF.md        #   Mode `fde-decomp-design` only
│   ├── ADR_TEMPLATE.md        #   Mode `fde-decomp-design` only
│   └── BOSS_FIGHT.md          #   Mode `boss-fight` only (5 adversarial questions + Week >= 2 spaced-recall prompts)
├── FLAGSHIP_INTEGRATION.md    # Flagship days only (`repoTarget !== "first-principles-learning-lab"`)
├── DAY_META.json              # Machine-readable metadata synced with docs/curriculum.v5.1.json
└── package.json               # `npm test` · `npm run demo` · `npm run lab:test` · `npm run lab:viz`
```

## Core Engineering & Teaching Rules

1. **Strict Isolation (Never Touch `/data/.codex/skills` or `daily-coding-challenges`).**
   - Always read `docs/learning-quality/README.md`, `skills/fp-learning-lab-builder/SKILL.md`, and `skills/fp-canvas-lecture/SKILL.md` directly from this repository.
2. **Follow the Frozen `v5.1` Curriculum + Build a Coverage Map First.**
   - Read the complete entry in `docs/curriculum.v5.1.json` before choosing examples. Preserve `day`, `dayNumber`, `week`, `phase`, `mode`, `slug`, `title`, `domain`, `difficulty`, `language`, `repoTarget`, and `existingChallenge`.
   - Split compound `primitives`, `simulationSpec`, `practiceSpec`, and `codingTrack` fields into independently checkable requirements mapped to learner actions, files/controls, and verification evidence.
   - Connect lessons across the course: recap or teach the minimum prerequisite upfront, reuse familiar vocabulary, and name a concrete later task (link only to files that actually exist).
3. **Adapt Activity & Evidence to Teaching Mode and Difficulty.**
   - `interactive-lecture` (30): Predict a result, run the model, inspect the decisive state change, explain a new trace, and reproduce the mechanism.
   - `code-first-lab` (23): Inspect interface + failing case, build smallest working version, pass boundary tests, diagnose a failure, and apply to a new case.
   - `fde-decomp-design` (6): Clarify ambiguous brief, quantify constraints, compare options, defend a decision + reversal condition (`lab/DECOMP_BRIEF.md`, `lab/ADR_TEMPLATE.md`).
   - `boss-fight` (13): Attempt unseen task under constraints before hints, defend decisions, diagnose failures (`lab/BOSS_FIGHT.md` with 5 adversarial questions + Week ≥ 2 two spaced-recall prompts).
   - **Difficulty scaling:** `Foundational` models one full worked example first; `Intermediate` combines earlier skills + failure diagnosis; `Advanced` chooses among alternatives, defends assumptions, and handles uncertainty.
4. **Zone 1 — Single Consolidated Notion-Style `README.md` (No Separate `FIRST_PRINCIPLES.md`).**
   - Carry ONE coherent example across all three zones and follow the 7-step pedagogy: *(1) Pose a problem (label hypotheticals, cite real incidents) → (2) Expose naive limitation → (3) Derive mechanism & analogy limits → (4) Trace a worked example connected to code → (5) Quantify with units (separate guarantees, assumptions, estimates, and measurements) → (6) Test limits & alternatives → (7) Invite unfamiliar transfer*.
   - Include Predict-First `<details>` experiments (Typical, Worst, Edge), inline animated `assets/explainer.svg`, ```mermaid structure diagram, 3–5 misconceptions with counterexamples, and primary references.
5. **Zone 2 — Predict-Run-Explain Canvas Studio & Compare Gap (`explainer/index.html`).**
   - Follow `skills/fp-canvas-lecture/SKILL.md`.
   - Include custom inputs, Typical/Worst/Edge presets with *"Change / Hold Constant / Inspect"* framing, a Predict-Before-Reveal guided prompt, full `▶ Play / ⏸ Pause / ⏮ / ⏭ / Scrubber / Speed` controls with reversible backward stepping, synchronized code-line highlight + live state inspector, and `Reference` ↔ `My Code` ↔ `Compare Gap` via `npm run lab:viz`.
   - **Compare Gap** must highlight the **first meaningful divergence**, the **previous valid state**, and a **diagnostic question** while **accepting alternative valid implementations**.
   - Persist self-assessment (`Recognize / Explain / Predict / Build and debug / Transfer`) locally per day (`localStorage`), separate from automated test pass/fail results.
6. **Zone 3 — Verified Reference (`learning/`) & 2 Progressive Challenges (`lab/`).**
   - Zero high-level shortcuts: build primitives from stdlib (`node:net`, `node:crypto`, `node:fs`, `node:http`, Python 3.12 stdlib). Clean up any resources opened.
   - Keep exactly 2 progressive challenges in `lab/PRACTICE.md` (using subtasks when `practiceSpec` has multiple deliverables): Challenge 1 reconstructs the core skill; Challenge 2 applies it independently to a production twist or `codingTrack` problem.
   - Verify that untouched starters load cleanly and fail for intended TODOs, the reference implementation passes the exact same `lab/tests/` in isolation, and a plausible faulty implementation fails a targeted test.
   - Keep full Next.js/FastAPI/Docker flagship apps in `flagship-1-hybrid-rag` / `flagship-2-hitl-mcp-evals`; document interfaces, checks, and simulated vs observed integration boundaries in `FLAGSHIP_INTEGRATION.md`. For portfolio/interview/audit days, never fabricate missing metrics, experiences, deployments, or interview feedback.

## Mandatory Publishing Workflow

1. `git pull --ff-only`
2. `node scripts/next-day.mjs <DXX|--next> --scaffold`
3. Build all 3 zones (`README.md`, `assets/explainer.svg`, `explainer/index.html`, `learning/`, `lab/`, mode-specific files, `DAY_META.json`).
4. Verify behavioral checklist (including testing `learning/src/` against `lab/tests/` and testing a plausible faulty case) and run `npm test` from repo root.
5. Validate, regenerate root `README.md` + GitHub Pages `index.html`, commit, and push:
   ```bash
   node scripts/publish-day.mjs days/<slug>
   ```
6. Report scope changed, checks actually run, remaining gaps, and any work requiring real external integration or learner-provided evidence. Never skip `validate-day.mjs` or `publish-day.mjs`. Never publish to `openbot.site` without explicit user permission.
