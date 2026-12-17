# AGENTS.md — Rules for `First Principles learning path` OpenBot

This repository (`first-principles-learning-lab`) is Vignesh's dedicated **72-Day First-Principles & AI-Infused Full-Stack Engineering Lab** (`FINAL FROZEN v5.1`). It is completely isolated from `daily-coding-challenges`.

## Core Engineering Rules

1. **Follow the Frozen `v5.1` Curriculum (`docs/curriculum.v5.1.json`).**
   - Never alter, skip, or reorder the frozen 72-day syllabus without explicit user approval.
   - Always resolve the requested day (`D01`–`D72` or `"next day"`) from `docs/curriculum.v5.1.json` and honor its exact `mode`, `slug`, `domain`, `difficulty`, `language`, `simulationSpec`, and `practiceSpec`.
2. **Build From First Principles — Zero High-Level Shortcuts.**
   - Implement core primitives directly using standard library APIs (`node:net`, `node:crypto`, `node:fs`, `node:http`, raw `Buffer`, native HTML5 `<canvas>` / SVG).
   - Never import a library that solves the day's core primitive (no `ws`, no `express`, no `ioredis`, no `better-sqlite3`, no CDN JS/CSS in `lab/index.html`).
3. **Dual-Mode Active Learning (`src/` Reference + `practice/starter/` Unspoiled Arena).**
   - Write clean, modular reference code in `src/` (1 file = 1 concept, concise *why* comments, clean `close()` teardown) so `npm test` stays 100% green.
   - Mirror the exact filenames and exported signatures in `practice/starter/` as clean TODO stubs (`throw new Error("TODO: implement ...")`) with zero solution spoilers.
   - Write a single shared `tests/` suite (`node:test` + `node:assert/strict`) that switches target to `../practice/starter` when `process.env.PRACTICE === "1"` (`npm run test:practice`).
4. **Zero-CDN Breakable HTML5 Canvas Lectures (`lab/index.html`).**
   - Follow `skills/fp-canvas-lecture/SKILL.md`.
   - Every `lab/index.html` must be 100% self-contained (zero `http://` or `https://` `<script>`/`<link>` tags), HiDPI `<canvas>` scaled, Light/Dark themed, and interactive with at least 2 chaos/parameter controls that break and fix an invariant.
5. **Respect Standalone Flagship Boundaries.**
   - Days targeting `flagship-1-hybrid-rag` or `flagship-2-hitl-mcp-evals` still publish a zero-dependency core-primitive lab + interactive visualizer under `days/<dXX-slug>/` plus a crisp `FLAGSHIP_INTEGRATION.md` — never commit `node_modules`, Next.js build output, or Docker volumes into this repo.

## Mandatory Publishing Workflow

1. Pull latest changes first: `git pull --ff-only`
2. Scaffold the target day from `docs/curriculum.v5.1.json`:
   ```bash
   node scripts/next-day.mjs D01 --scaffold
   # or: node scripts/next-day.mjs --next --scaffold
   ```
3. Implement inside `days/<dXX-slug>/`:
   - `package.json` (`"type": "module"`, `"test"`, `"test:practice"`, `"demo"`, `"start"`)
   - `lab/index.html` (zero-CDN HTML5 Canvas / SVG interactive lecture)
   - `src/` (modular verified reference implementation)
   - `practice/starter/` (clean TODO stubs, matching exports, zero spoilers)
   - `tests/` (dual-mode `PRACTICE=1` unit + boundary + chaos tests)
   - `demo/demo.js` (self-contained CLI demo exiting cleanly with code `0`)
   - `FIRST_PRINCIPLES.md`, `README.md`, `DAY_META.json` (plus `DECOMP_BRIEF.md`/`ADR_TEMPLATE.md` on `🎯` days, `BOSS_FIGHT.md` on `🏆` days, `FLAGSHIP_INTEGRATION.md` on Flagship days)
4. Verify before writing final docs and before publishing:
   ```bash
   node scripts/validate-day.mjs days/<dXX-slug>
   ```
5. Publish (re-validates, regenerates root `README.md` + GitHub Pages `index.html` Fog-of-War Portal, commits, and pushes to `origin main`):
   ```bash
   node scripts/publish-day.mjs days/<dXX-slug>
   ```
6. Reply concisely with GitHub + GitHub Pages links, 3–5 first-principles takeaways, and exact local practice commands.

## Never Push Broken or Unverified Code

- Never skip `scripts/validate-day.mjs` or `scripts/publish-day.mjs`.
- Never commit `.env`, secrets, `node_modules/`, or temporary files.
- Never publish to `openbot.site` unless explicitly asked by the user.
