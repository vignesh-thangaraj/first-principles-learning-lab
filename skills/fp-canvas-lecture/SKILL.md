---
name: fp-canvas-lecture
description: Design and build self-contained, zero-CDN HTML5 Canvas and SVG gamified interactive lectures (lab/index.html) for the first-principles-learning-lab 72-day v5.1 curriculum. Use whenever generating or refining a day's visual simulation.
example-prompt: "Build the zero-CDN HTML5 Canvas lab/index.html for D08 (UDP & TCP Reliability + AIMD Congestion Control)"
---

# First-Principles HTML5 Canvas Lecture Craft

Build self-contained, breakable HTML5 `<canvas>` + SVG interactive lectures (`lab/index.html`) that let a senior engineer **break an invariant with chaos sliders, observe the failure visually, and derive the real fix**.

## 1. Hard Technical Rules

1. **Single Self-Contained File (`lab/index.html`):** Inline `<style>` and `<script>` only — works offline via `open lab/index.html`, on GitHub Pages, and inside `openbot.site`.
2. **Zero External CDNs:** Never include external `<script src="http...">`, `<link href="http...">`, or remote fonts. Use semantic CSS custom properties with a Light/Dark theme toggle (`data-theme="dark" | "light"`).
3. **HiDPI Canvas Scaling:** Always scale `<canvas>` backing stores by `window.devicePixelRatio` and redraw cleanly on `resize` and theme switches.
4. **Responsive & Legible:** Clean from `360px` mobile/tablet up to `1200px` desktop. Minimum `12px` font size everywhere (including inside `<canvas>` and `<svg>`).
5. **Local Progress Persistence:** Save prediction choices, quiz answers, and blank-sheet notes to `localStorage` under `fp_lab_<DAY>`.

## 2. Mandatory 5-Stage Gamified Structure (`🎮` Interactive Lectures)

1. **Stage 1 — "Bet Your Intuition" (Prediction Gate):** Present a broken scenario *before* explaining the theory. Lock a 1-click prediction first; show **"Intuition Verified"** or **"Myth Busted"** with a sharp 2-line explanation.
2. **Stage 2 — Breakable Chaos Sandbox (`<canvas>` / `<svg>`):** Include **at least 2 interactive chaos/parameter controls** (sliders, fault buttons, toggles) that visibly degrade live metrics (miss %, packet drop %, FPS, VRAM GB, stale reads), plus an **"Apply First-Principles Fix"** toggle that shows the exact invariant recovering. Never build passive animations.
3. **Stage 3 — 3-Question Invariant Micro-Quiz:** 3 *"What breaks if we remove X?"* checks with instant explanations.
4. **Stage 4 — Morning Coding Invariant Bridge:** Highlight the brute-force redundancy for the day's `codingTrack` and link directly to `npm run test:practice`.
5. **Stage 5 — Blank-Sheet Boss Prompt:** Distraction-free 4–6 line textarea for from-memory derivation + **"Copy Boss Answer"** button.

## 3. Five Visual Archetypes

- **A. Invisible Physics & Protocols** (CPU Cache, Threads, Event Loop, IP/DNS, TCP, HTTP/WS, TLS 1.3, Docker, Raft): `<canvas>` wire/memory/state machine + chaos sliders.
- **B. Visual Engines & Reactivity** (Browser Paint/GPU, V8 Shapes/GC, React Fiber, Angular Signals, Virtualization): `16.6ms` frame-budget bar + Signal DAG / Fiber tree stepper.
- **C. Storage & Databases** (WAL, B+ Trees, LSM, Indexes, MVCC, Deadlocks, Outbox, Kafka): 8KB page-split tree, append-only disk segments, or dual-transaction `T1`/`T2` timeline interleaver.
- **D. AI & Agentic Systems** (Tokens, SSE, Hybrid RAG/HNSW, MCP, KV-Cache, HITL Agents, Evals): BM25/Vector RRF tuner, KV-cache VRAM cliff chart, prompt-injection attack trace, or `p^N` reliability curve.
- **E. FDE Decomp & Design** (Week 11): VP vs CISO tradeoff matrix + interactive QPS/bandwidth/VRAM capacity estimator.
