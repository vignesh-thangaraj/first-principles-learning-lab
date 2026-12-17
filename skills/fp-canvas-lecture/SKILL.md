---
name: fp-canvas-lecture
description: Build input-driven, Google-Canvas-style zero-CDN HTML5 Canvas explainers (explainer/index.html) with custom user inputs, deterministic step traces, Play/Pause/Scrubber/Speed controls, live synchronized code-line highlighting, Reference-vs-My-Code Compare Gap mode, and inline animated SVG explainers (assets/explainer.svg).
example-prompt: "Build the input-driven Google-Canvas explainer/index.html and assets/explainer.svg for D08 (TCP Reliability & AIMD)"
---

# Input-Driven Google-Canvas Explainer & Inline SVG Craft

Build **input-driven, deterministic interactive explainers** (`explainer/index.html`) where Vignesh types **his own custom input** (e.g., an array + target, memory address trace, plaintext + secrets, keys to insert into a B+ Tree, server nodes), watches **the real algorithm or protocol execute step-by-step on Canvas with live code-line highlighting & variable state**, and can **plug in his own `lab/starter/` code via `npm run lab:viz` to compare Reference vs My Code side-by-side and spot every gap!**

---

## 1. Two Synchronized Visual Deliverables Per Day

1. **`explainer/index.html`** — Zero-CDN, single-file HTML5 `<canvas>` studio hosted on GitHub Pages AND connectable locally to `npm run lab:viz` for live `Reference` vs `My Code` comparison.
2. **`assets/explainer.svg`** — Zero-`<script>`, pure CSS `@keyframes` animated SVG (3–15 KB, dark card `#0f172a`) looping smoothly inline inside GitHub `README.md`.

---

## 2. Mandatory Anatomy of `explainer/index.html` (Google Canvas / Visualgo Style)

Every `explainer/index.html` MUST include:

1. **Custom Input Bar + 1-Click Presets (Top of Every Module):**
   - Editable `<input>` / `<textarea>` controls where the learner types **their own custom input** (comma-separated numbers/addresses, target value, message text, graph edges, cache capacity, node list, etc.) + a **`Run Input`** button!
   - 3 one-click preset buttons (**Typical**, **Worst Case**, **Edge Case**) so experimentation takes 1 click.
2. **Plug-and-Play Engine Mode Switcher (`Reference` ↔ `My Code` ↔ `Compare Gap`):**
   - Works out-of-the-box on **GitHub Pages** using the built-in deterministic reference engine.
   - Automatically checks `GET /api/capabilities` when opened via `npm run lab:viz` — unlocking **`My Code (lab/starter)`** and **`Compare Gap (Reference vs My Code)`** live against the user's actual edited files in `lab/starter/`!
   - Displays a clear **Gap Analysis Banner** in Compare mode showing exact metric/step/output differences (e.g., *Reference: 4 checks, found `[1, 4]` vs My Code: 28 checks or wrong index*).
3. **Split Visual Workspace (Canvas + Synchronized Code & State Panel):**
   - **Left (`<canvas>` with HiDPI `devicePixelRatio` scaling):** Renders YOUR exact custom input dynamically — moving pointers, cache-line hits/misses, recursion/backtracking tree branches, stack frames + heap pointers, packet hops, or B+ Tree splits.
   - **Right — Live Executing Code Highlighter:** Shows the clean 8–14 line core algorithm/protocol with the **exact line executing on the current frame highlighted**!
   - **Right — Live State Inspector:** Crisp key-value table of live variables (`low`, `mid`, `high`, `l1Cache`, `cycles`, `missRate`, `depth`, etc.) updated on every single step.
4. **Full Animation Transport Bar:**
   - **`▶ Play / ⏸ Pause`** (`requestAnimationFrame` or clean timed step loop), **`⏮ Step Back`**, **`⏭ Step Forward`**, **`↻ Replay`**, **Timeline Scrubber `<input type="range">`**, and **`Speed` (`0.5x`, `1x`, `2x`)**.
   - **Live Narrator Bar:** 1–2 plain-English sentences explaining *why* this step happened on the learner's exact input.
5. **Multi-Module Tabs (1 Input-Driven Module Per Core Concept + Morning Coding Algorithm):**
   - Never cram 3 concepts into one box and **never trap the playground behind `<main hidden>`**.
6. **Learning Reinforcement Below the Playground:**
   - 3-choice **Prediction Bet**, 3-question **Invariant Micro-Quiz**, **Progressive 3-Level Hint Drawer** for `lab/starter/` (so you can unstick yourself without peeking at `learning/src/`!), and **Blank-Sheet Boss Prompt** persisted in `localStorage` (`fp_lab_<DAY>`).

---

## 3. Hard Technical Constraints

- Zero external `<script>`, `<link>`, `<img>`, or `@import` CDN URLs (plain `<a href="https://github.com/...">` links are fine).
- Clean Light / Dark theme toggle (`data-theme="dark" | "light"`), responsive from `360px` to `1200px`, minimum `12px` text inside `<canvas>` and `<svg>`.
- Inline `<script>` MUST parse cleanly under Node `vm.Script`.
