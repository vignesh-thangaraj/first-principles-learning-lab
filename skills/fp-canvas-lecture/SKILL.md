---
name: fp-canvas-lecture
description: Build Predict-Run-Explain, input-driven zero-CDN HTML5 Canvas explainers (explainer/index.html) with Typical/Worst/Edge presets, reversible Play/Pause/Scrubber playback, live code-line & state sync, Compare Gap first-divergence diagnostics, local self-assessment, and animated assets/explainer.svg.
example-prompt: "Build the Predict-Run-Explain Google-Canvas explainer/index.html and assets/explainer.svg for D08 (TCP Reliability & AIMD)"
---

# Input-Driven Predict-Run-Explain Canvas Studio & Inline SVG Craft

Build **input-driven, deterministic interactive explainers** (`explainer/index.html`) paired with **`docs/learning-quality/README.md`** so Vignesh can **predict first, run custom inputs, inspect decisive state transitions with live code-line sync, scrub backward cleanly, and plug in his own `lab/starter/` code via `npm run lab:viz` to diagnose exact gaps against the Reference!**

---

## 1. Two Synchronized Visual Deliverables Per Day

1. **`explainer/index.html`** — Zero-CDN, single-file HTML5 `<canvas>` studio hosted on GitHub Pages AND connectable locally to `npm run lab:viz` for live `Reference` ↔ `My Code` ↔ `Compare Gap` execution.
2. **`assets/explainer.svg`** — Zero-`<script>`, pure CSS `@keyframes` animated SVG (3–15 KB, dark card `#0f172a`) depicting a **change over time** smoothly inline inside GitHub `README.md`.

---

## 2. Mandatory Anatomy of `explainer/index.html`

Every `explainer/index.html` MUST include:

1. **Custom Input Bar + Typical / Worst / Edge Presets:**
   - Editable `<input>` / `<select>` controls exposing EVERY behavior required by the day's `simulationSpec` (e.g., layout toggle + stride + base offset + cache capacity, time quantum, packet loss pattern, sorted array + target, stakeholder latency budget) + a **`Run Input`** button.
   - Exactly **3+ distinct presets** answering distinct questions:
     - **Typical:** Small, transparent baseline — *"What happens next, and which state tells you why?"*
     - **Worst Case:** Stresses a specific assumption or resource limit (explicitly naming the stressed metric) — *"Where does the first failure or bottleneck appear?"*
     - **Edge Case:** Crosses a boundary or exposes a misconception — *"What changes when we move just across this boundary?"*
   - Use deterministic seeds or repeatable fixtures whenever the simulation models randomness or timing.

2. **Predict-Before-Reveal Guided Experiment Bar:**
   - Let the learner freely explore custom inputs OR click a guided preset that displays **Variable Changed / Held Constant / What to Inspect**, asks for a short **prediction before revealing**, and evaluates the prediction against the actual trace outcome with a concrete explanation and follow-up question.

3. **Plug-and-Play Engine Switcher (`Reference` ↔ `My Code` ↔ `Compare Gap`):**
   - Works out-of-the-box on **GitHub Pages** using the built-in deterministic reference engine (matching `learning/src/` validation, transitions, and outputs identically).
   - Auto-detects `GET /api/capabilities` when opened via `npm run lab:viz` — unlocking **`My Code (lab/starter)`** and **`Compare Gap`**.
   - **Structured Compare Gap Diagnostics Card:**
     - Runs equivalent inputs on both `learning/src/` and `lab/starter/`.
     - Checks required outputs and invariants — **accepting valid alternative implementations** (e.g., another valid index pair or equivalent design meeting stated constraints).
     - On divergence, clearly reports:
       1. **First Meaningful Divergence** (step number, expected vs actual state/output)
       2. **Previous Valid State** (the last step where both agreed)
       3. **Diagnostic Question** (guiding the learner to discover the root cause without leaking the code)

4. **Split Visual Workspace (Canvas + Synchronized Code & State Panel):**
   - **Left (`<canvas>` with HiDPI `devicePixelRatio` scaling):** Dynamically renders the learner's exact custom input and state transitions.
   - **Right — Live Executing Code Highlighter:** Shows the clean 8–14 line core algorithm/protocol with the exact executing line highlighted in sync with the active frame.
   - **Right — Live State Inspector:** Key-value table of live variables updated identically when stepping forward, stepping backward, or scrubbing.

5. **Reversible Animation Transport Bar:**
   - **`▶ Play / ⏸ Pause`** (`requestAnimationFrame` or clean interval loop), **`⏮ Step Back`**, **`⏭ Step Forward`**, **`↻ Replay`**, **Timeline Scrubber `<input type="range">`**, step counter, and **`Speed` (`0.5x`, `1x`, `2x`)**.
   - **Reversibility Rule:** Stepping backward or scrubbing to any index MUST leave the canvas, highlighted code line, state inspector, and narrator 100% consistent with that step — never rely on un-rewound mutable globals.

6. **Multi-Module Tabs (Never Trap Behind `<main hidden>`):**
   - Give each core concept and Morning Coding algorithm its own clean tab. Never gate the playground behind `<main hidden>`.

7. **Assessment, Misconceptions, Progressive Hints & Local Self-Assessment:**
   - **Misconception / Invariant Checks:** 3–5 interactive checks (recall, prediction, diagnosis, or calculation) where choosing an option reveals the counterexample and reasoning.
   - **3-Level Progressive Hint Drawer (`<details>`):** Level 1 Conceptual Question → Level 2 Relevant Invariant → Level 3 Partial Walkthrough (no full solution spoilers!).
   - **Blank-Sheet Reconstruction:** Textarea + Copy button persisted per day (`fp_explainer_<DAY>`).
   - **5-Tier Self-Assessment Rubric** (`Recognize` / `Explain` / `Predict` / `Build and debug` / `Transfer`) saved locally in `localStorage` (`fp_self_assess_<DAY>`), explicitly labeled as **self-assessment separate from automated `npm run lab:test` results**.

---

## 3. Hard Technical Constraints

- Zero external `<script>`, `<link>`, `<img>`, or `@import` CDN URLs (plain `<a href="https://github.com/...">` links are fine).
- Clean Light / Dark theme toggle (`data-theme="dark" | "light"`), responsive from `360px` to `1200px`, minimum `12px` text inside `<canvas>` and `<svg>`.
- Inline `<script>` MUST parse cleanly under Node `vm.Script`.
