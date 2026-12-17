---
name: fp-canvas-lecture
description: Design and build self-contained, zero-CDN animated HTML5 Canvas playable lectures (lab/index.html) with Play/Pause/Step/Speed controls for every core concept module, plus an inline CSS-animated SVG explainer (assets/explainer.svg) that animates directly inside GitHub Markdown.
example-prompt: "Build the multi-module animated HTML5 Canvas lab/index.html and assets/explainer.svg for D08 (UDP & TCP Reliability + AIMD Congestion Control)"
---

# First-Principles Animated HTML5 Canvas & Inline SVG Lecture Craft

Build visually rich, **animated, playable** interactive lectures so Vignesh can watch every concept come alive (like an interactive GIF he can **Play, Pause, Step, Speed-adjust, and Break with Chaos Knobs**) — both on **GitHub Pages** (`lab/index.html`) and **inline inside GitHub Markdown** (`assets/explainer.svg`).

---

## 1. Hard Technical & UX Rules

1. **Two Synchronized Visual Deliverables Per Day:**
   - **`lab/index.html`** — Full interactive, multi-module HTML5 `<canvas>` playable lecture (single self-contained file, zero external CDNs, inline `<style>` + `<script>`).
   - **`assets/explainer.svg`** — Lightweight (3–15 KB), zero-`<script>`, pure CSS `@keyframes` animated SVG looping smoothly inline inside `README.md` and `FIRST_PRINCIPLES.md` on GitHub!
2. **Mandatory Animation Transport Bar on EVERY Visual Module:**
   - Every visual module inside `lab/index.html` MUST include:
     - **`▶ Play / ⏸ Pause`** button driving a real `requestAnimationFrame` or timed animation loop (moving packets, glowing CPU-to-RAM fetch pulses, growing stack frames, sliding two-pointer arrows, splitting B+ Tree pages, etc.).
     - **`⏮ Step Back`**, **`⏭ Step Forward`**, and **`↻ Replay`** controls.
     - **`Speed` selector** (`0.5x`, `1x`, `2x`).
     - **Live Narrator Caption** synced to the current animation step explaining *what physically happens on screen right now*.
3. **One Playable Visual Module Per Core Concept (Never Cramp a Whole Day Into One Static Box):**
   - Inspect the day's title, `primitives`, and `codingTrack`.
   - Create dedicated switchable **Module Tabs** (or stacked playable decks) so **every major concept** gets its own animated `<canvas>` visual:
     - Example (`D01`): **Module 1** = Animated CPU → L1 → L2 → RAM Cache-Line Fetch · **Module 2** = Animated Call Stack Frames vs Heap Pointer Indirection · **Module 3** = Animated Two-Pointers Scan vs Brute-Force Redundancy.
4. **Never Trap the Playground Behind `<main hidden>`:**
   - Place Stage 1 (*"Bet Your Intuition"*) cleanly at the top, and keep the animated modules **immediately accessible** (never hide the entire page with `<main hidden>` — let the user either lock their prediction first or click straight into any module).
5. **Breakable Chaos Knobs + "Apply First-Principles Fix":**
   - Include **at least 2 interactive chaos/parameter controls** per primary module (e.g., Stride, Packet Loss %, Mallory MITM toggle, Concurrent Threads, Context Length) plus an **"Apply First-Principles Fix"** toggle that visibly turns failing metrics green during live playback.
6. **HiDPI, Responsive, Theme-Aware & Zero External CDNs:**
   - Never use `http://` or `https://` `<script>` or `<link>` tags.
   - Always scale `<canvas>` by `window.devicePixelRatio` and redraw on resize and Light/Dark theme toggle.
   - Minimum font size `12px` everywhere (including `<canvas>` and `<svg>`).
   - Persist quiz answers & Blank-Sheet Boss notes in `localStorage` (`fp_lab_<DAY>`).

---

## 2. Standard Layout of `lab/index.html`

1. **Header:** Day badge (`D01 / 72`), title, core first-principles question, Light/Dark toggle, and quick link back to GitHub docs.
2. **Stage 1 — Bet Your Intuition:** 3–4 sharp prediction choices (never trivial 2-choice fillers) awarding **"Intuition Verified"** or **"Myth Busted"** with a concise physics explanation.
3. **Stage 2 — Interactive Animated Module Deck (Multi-Module Tabs + Play/Pause/Step/Speed):**
   - Module 1..N covering every primary concept in the day + live animated `<canvas>` + chaos sliders + live telemetry metrics + step narrator caption.
   - Dedicated **Morning Coding Visualizer Module** showing brute-force wasted work in red vs the optimal invariant moving live in green.
4. **Stage 3 — 3-Question Invariant Micro-Quiz:** 3–4 options each (*"What breaks if we remove X?"*) with instant explanations.
5. **Stage 4 — Active Coding Arena Bridge:** Direct commands to solve `practice/starter/` (`npm run test:practice`) without peeking at `src/`.
6. **Stage 5 — Blank-Sheet Boss Prompt:** 4–6 line from-memory derivation textarea + Copy button.

---

## 3. Inline GitHub Animated SVG Rules (`assets/explainer.svg`)

- Pure SVG + inline `<style>` with `@keyframes` (NO `<script>`, NO external URLs — GitHub strips scripts and blocks external refs inside `<img>`!).
- Clear dark-friendly card frame (`viewBox="0 0 820 300"`, explicit background `#0f172a` so it looks crisp in both GitHub Light and Dark themes!).
- Smooth infinite 6–10 second loop visualizing the day's core physical contrast (e.g., *Naive Failing vs First-Principles Fixed* side-by-side with moving pulses/packets/pointers and crisp labels ≥ 12px).
