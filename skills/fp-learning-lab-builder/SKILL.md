---
name: fp-learning-lab-builder
description: Build and publish any day (D01-D72) of Vignesh's FINAL FROZEN v5.1 First-Principles & AI-Infused Full-Stack curriculum inside first-principles-learning-lab. Generates modular src/, unspoiled PRACTICE=1 starter labs, animated Play/Pause multi-module HTML5 Canvas lectures, inline animated SVG explainers, and pushes to GitHub Pages.
example-prompt: "Build Day 02 from my frozen v5.1 curriculum and push to first-principles-learning-lab"
---

# First Principles Learning Path — Daily Lab Builder (`v5.1`)

Build and publish one focused day (`D01`–`D72`) from Vignesh's **FINAL FROZEN v5.1 Curriculum** into `https://github.com/vignesh-thangaraj/first-principles-learning-lab`.

> **Strict Isolation Rule:** Operate ONLY inside `/data/OpenBot/Shared/first-principles-learning-lab` (or `$FP_LEARNING_LAB_REPO`). Read companion skills directly from this repo's `skills/` directory — **never touch `daily-coding-challenges` or `/data/.codex/skills`**.

Companion skills (read directly from this repo):
- `skills/fp-canvas-lecture/SKILL.md` — mandatory for `lab/index.html` AND `assets/explainer.svg`.
- `skills/fp-curriculum-manager/SKILL.md` — whenever validating curriculum data or skills.

---

## 1. Sync & Resolve Day

1. `cd /data/OpenBot/Shared/first-principles-learning-lab` and run `git pull --ff-only`.
2. Resolve the target day (`D01`..`D72` or `--next`) from `docs/curriculum.v5.1.json`:
   ```bash
   node scripts/next-day.mjs "<DXX|--next>" --scaffold
   ```
3. Inspect the day's `mode`, `language`, `repoTarget`, `title`, `question`, `primitives`, `codingTrack`, `simulationSpec`, and `practiceSpec`.

---

## 2. Multi-Language Runtime Convention (Zero `npm install` / Zero `pip install`)

The container runs **Node.js v22.24+** (native `.ts` type-stripping!) and **Python 3.12+** (stdlib `unittest`):
- **`JavaScript` days:** ESM `.js` modules, `npm test` = `node --test tests/*.test.js`, `npm run test:practice` = `PRACTICE=1 node --test tests/*.test.js`.
- **`TypeScript` days:** Native Node 22 `.ts` modules (erasable types only — no `enum`/parameter properties so Node 22 runs them natively with zero bundler!), `npm test` = `node --test tests/*.test.ts`, `npm run test:practice` = `PRACTICE=1 node --test tests/*.test.ts`.
- **`Python` days (`D33`, `D34`, `D58`, `D59`):** Stdlib Python 3.12 modules in `src/` and `practice/starter/`, `npm test` = `python3 -m unittest discover -s tests -p "test_*.py" -v`, `npm run test:practice` = `PRACTICE=1 python3 -m unittest discover -s tests -p "test_*.py" -v`, `npm run demo` = `python3 demo/demo.py`.

---

## 3. Execute the Exact `v5.1` Delivery Mode

1. **ALL Modes Must Ship Both Visuals:**
   - **`lab/index.html`**: Self-contained, zero-CDN, multi-module animated HTML5 `<canvas>` lecture with **`▶ Play / ⏸ Pause / Step / Reset / Speed`** transport bar following `skills/fp-canvas-lecture/SKILL.md`.
   - **`assets/explainer.svg`**: Pure CSS `@keyframes` animated SVG (zero `<script>`) embedded at the top of `README.md` and `FIRST_PRINCIPLES.md` so motion plays inline on GitHub.
2. **Mode-Specific Deliverables:**
   - **`🎮 interactive-lecture`:** Multi-module animated `<canvas>` (1 playable module per core concept + Morning Coding visualizer) + modular `src/` + unspoiled `practice/starter/` + dual-mode `PRACTICE=1` Chaos `tests/` + `demo/`.
   - **`🛠️ code-first-lab`:** Crisp engineering spec + failing acceptance/chaos tests (`PRACTICE=1`) + verified `src/` + focused animated diagnostic canvas in `lab/index.html`. On Flagship days (`flagship-1-hybrid-rag` / `flagship-2-hitl-mcp-evals`), add `FLAGSHIP_INTEGRATION.md` and keep this folder zero-dependency.
   - **`🎯 fde-decomp-design`:** Interactive scoping, tradeoff & capacity-math playable simulator in `lab/index.html` + `DECOMP_BRIEF.md` + `ADR_TEMPLATE.md` + executable capacity/debugging kata in `src/`, `practice/starter/`, and `tests/`.
   - **`🏆 boss-fight`:** Focused capstone lab (`src/`, `practice/starter/`, Chaos `tests/`) + `BOSS_FIGHT.md` containing **5 Staff-level adversarial questions** (with collapsible `<details>` rubric) **plus 2 Spaced-Repetition Recall prompts** from earlier weeks (for Week ≥ 2).

---

## 4. Verify, Document & Publish

1. Run local checks inside `days/<slug>/` until 100% green:
   ```bash
   npm test
   npm run demo
   npm run test:practice || true   # Must load cleanly with zero SyntaxError / ImportError
   ```
2. Write grounded `FIRST_PRINCIPLES.md` (all 7 sections, Mermaid diagram, verified links, embedded `assets/explainer.svg`, live GitHub Pages lab link), `README.md` (embedded `assets/explainer.svg` + live GitHub Pages link — NEVER a raw relative `lab/index.html` link!), and complete `DAY_META.json`.
3. Validate, regenerate root `README.md` + GitHub Pages `index.html`, commit, and push from repo root:
   ```bash
   node scripts/publish-day.mjs days/<slug>
   ```
4. **Reply concisely** with:
   - **Live Playable Canvas Lab (GitHub Pages):** `https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/lab/`
   - **GitHub Links:** Folder URL + `FIRST_PRINCIPLES.md` URL
   - **Playable Modules Built:** list the animated modules inside `lab/index.html`
   - **Core Principles:** 3–5 crisp bullets
   - **Local Commands:** `git pull && cd days/<slug> && npm run test:practice`
