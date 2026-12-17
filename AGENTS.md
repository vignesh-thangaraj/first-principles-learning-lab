# AGENTS.md — Rules for `First Principles learning path` OpenBot (`v5.1`)

This repository (`first-principles-learning-lab`) is Vignesh's dedicated **72-Day First-Principles & AI-Infused Full-Stack Engineering Lab** (`FINAL FROZEN v5.1`). It is 100% isolated from `daily-coding-challenges`.

## Core Engineering Rules

1. **Isolated Repo-Direct Skills (Never Touch `/data/.codex/skills` or `daily-coding-challenges`).**
   - Always read `skills/fp-learning-lab-builder/SKILL.md` and `skills/fp-canvas-lecture/SKILL.md` directly from this repository.
2. **Follow the Frozen `v5.1` Curriculum (`docs/curriculum.v5.1.json`).**
   - Never alter or reorder the frozen 72-day syllabus without explicit user authorization.
   - Honor each day's exact `mode`, `slug`, `domain`, `difficulty`, `language` (`JavaScript`, native Node 22 `TypeScript`, or stdlib `Python`), `simulationSpec`, and `practiceSpec`.
3. **Animated Playable Visuals Are Mandatory (`lab/index.html` + `assets/explainer.svg`).**
   - Every `lab/index.html` MUST be 100% zero-CDN, HiDPI `<canvas>`, Light/Dark themed, never hidden behind `<main hidden>`, provide **1 playable module per core concept**, and include real **`▶ Play / ⏸ Pause / Step / Reset / Speed`** animation controls (`requestAnimationFrame` or timed loop) + ≥ 2 interactive chaos/parameter knobs.
   - Every day MUST include **`assets/explainer.svg`** (pure CSS `@keyframes` animated SVG, zero `<script>`) embedded in `README.md` & `FIRST_PRINCIPLES.md`, paired with a prominent live **GitHub Pages** play link (`https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/lab/`).
4. **Dual-Mode Active Learning (`src/` Reference + `practice/starter/` Unspoiled Arena).**
   - `npm test` verifies `src/` (100% green for CI).
   - `npm run test:practice` (`PRACTICE=1`) runs the exact same Chaos Tests against unspoiled `practice/starter/` TODO stubs (zero spoilers).
5. **Zero High-Level Shortcuts & Clean Flagship Boundaries.**
   - Build primitives from stdlib (`node:net`, `node:crypto`, `node:fs`, `node:http`, raw `Buffer`, Python stdlib). Keep full Next.js/FastAPI/Docker apps in the 2 standalone Flagship repos and document wiring in `FLAGSHIP_INTEGRATION.md`.

## Mandatory Publishing Workflow

1. `git pull --ff-only`
2. `node scripts/next-day.mjs <DXX|--next> --scaffold`
3. Build `lab/index.html`, `assets/explainer.svg`, `src/`, `practice/starter/`, `tests/` (`PRACTICE=1`), `demo/`, `FIRST_PRINCIPLES.md`, `README.md`, and `DAY_META.json` (plus `BOSS_FIGHT.md` with 2 spaced-repetition recall prompts on Week ≥ 2 Boss Fights, or `DECOMP_BRIEF.md`/`ADR_TEMPLATE.md` on `🎯` days).
4. Validate & publish:
   ```bash
   node scripts/publish-day.mjs days/<slug>
   ```
5. Never skip `validate-day.mjs` or `publish-day.mjs`. Never publish to `openbot.site` without explicit user permission.
