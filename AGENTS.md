# AGENTS.md — Rules for `First Principles learning path` OpenBot (`v5.1` · 3-Zone Studio)

This repository (`first-principles-learning-lab`) is Vignesh's dedicated **72-Day First-Principles & AI-Infused Full-Stack Engineering Studio** (`FINAL FROZEN v5.1`). It is 100% isolated from `daily-coding-challenges`.

## The 3-Zone Day Architecture

Every day lives in `days/<slug>/` organized into three clean human-first zones:

```text
days/<slug>/
├── README.md                  # ZONE 1 · Single Notion-Style Doc: Why We Learn This, Real-World Examples, Inline SVG, First-Principles Derivation, Invariants, Mermaid, Walkthrough, Edge Cases & References
├── assets/explainer.svg       # Zero-JS CSS @keyframes animated vector explainer (plays inline on GitHub!)
├── explainer/index.html       # ZONE 2 · Input-Driven Google-Canvas-Style Simulator (custom input + presets + Play/Pause/Scrub + live code-line highlight + live state inspector + Reference vs My Code Compare!)
├── learning/                  # ZONE 3A · Verified Reference Code
│   ├── src/                   #   Modular zero-shortcut implementation (1 file = 1 concept)
│   ├── demo/                  #   Runnable CLI demo (`npm run demo`)
│   └── tests/                 #   Verified reference unit & edge-case tests (`npm test`)
├── lab/                       # ZONE 3B · Active Practice Arena (Plug-and-Play With Visualizer!)
│   ├── PRACTICE.md            #   2 real-world challenges: (1) Core Primitive + (2) Production Twist / Morning Coding
│   ├── starter/               #   Unspoiled TODO stubs with matching exports (zero spoilers!)
│   └── tests/                 #   Failing Chaos/Acceptance tests (`npm run lab:test`) -> turn GREEN!
├── DAY_META.json              # Machine-readable metadata for root README & GitHub Pages portal
└── package.json               # `npm test` · `npm run demo` · `npm run lab:test` · `npm run lab:viz`
```

## Core Engineering Rules

1. **Strict Isolation (Never Touch `/data/.codex/skills` or `daily-coding-challenges`).**
   - Always read `skills/fp-learning-lab-builder/SKILL.md` and `skills/fp-canvas-lecture/SKILL.md` directly from this repository.
2. **Follow the Frozen `v5.1` Curriculum (`docs/curriculum.v5.1.json`).**
   - Honor each day's exact `mode`, `slug`, `domain`, `difficulty`, `language` (`JavaScript`, native Node 22 `TypeScript`, or stdlib `Python`), `simulationSpec`, and `practiceSpec`.
3. **Single Consolidated Notion-Style `README.md` (No Separate `FIRST_PRINCIPLES.md`).**
   - Put *Why We Are Learning This*, *Real-World Applications & Production War Stories*, *Inline Animated SVG*, *Live GitHub Pages Play Badge*, *First-Principles Derivation & Invariants*, *Mermaid Architecture*, *Try-These-3-Inputs Guide*, *Code Walkthrough*, *Edge Cases*, and *Primary References* into one cohesive `README.md`.
4. **Input-Driven Google-Canvas Explainer + Plug-and-Play Comparison (`explainer/index.html`).**
   - Follow `skills/fp-canvas-lecture/SKILL.md`.
   - Accept **custom user inputs** (plus 1-click presets: Typical / Worst / Edge), execute a real deterministic trace, highlight executing code lines in sync with `<canvas>` motion, inspect live variables, include `▶ Play / ⏸ Pause / ⏮ / ⏭ / Scrubber / Speed`, and support the **`Reference` ↔ `My Code (lab/starter)` ↔ `Compare Gap`** bridge via `npm run lab:viz`!
5. **Two Progressive Real-World Practice Challenges (`lab/PRACTICE.md`).**
   - Challenge 1: Rebuild the core primitive from `learning/src/` without peeking.
   - Challenge 2: A real-world production twist or the day's Morning Coding Track problem connected back to the visualizer.
6. **Zero High-Level Shortcuts & Standalone Flagship Boundaries.**
   - Build primitives from stdlib (`node:net`, `node:crypto`, `node:fs`, `node:http`, Python stdlib). Keep full Next.js/FastAPI/Docker apps in `flagship-1-hybrid-rag` / `flagship-2-hitl-mcp-evals` and document wiring in `FLAGSHIP_INTEGRATION.md`.

## Mandatory Publishing Workflow

1. `git pull --ff-only`
2. `node scripts/next-day.mjs <DXX|--next> --scaffold`
3. Build all 3 zones (`README.md`, `assets/explainer.svg`, `explainer/index.html`, `learning/`, `lab/`, `DAY_META.json`).
4. Validate, regenerate root `README.md` + GitHub Pages `index.html`, commit, and push:
   ```bash
   node scripts/publish-day.mjs days/<slug>
   ```
5. Never skip `validate-day.mjs` or `publish-day.mjs`. Never publish to `openbot.site` without explicit user permission.
