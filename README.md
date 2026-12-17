# First-Principles Learning Lab (72-Day `v5.1` Blueprint)

An interactive, self-growing **72-Day First-Principles & AI-Infused Full-Stack Engineering Lab** built on demand by the **`First Principles learning path`** OpenBot agent.

- **Live 72-Day Fog-of-War Portal (GitHub Pages):** https://vignesh-thangaraj.github.io/first-principles-learning-lab/
- **Frozen Master Syllabus:** [`docs/CURRICULUM_V5.1_FROZEN.md`](docs/CURRICULUM_V5.1_FROZEN.md) · [`docs/curriculum.v5.1.json`](docs/curriculum.v5.1.json)
- **Bot Setup Guide:** [`AGENT_SETUP.md`](AGENT_SETUP.md)

Every day lives in its own zero-dependency folder under `days/` with:
- **`lab/index.html`** — Self-contained, zero-CDN HTML5 `<canvas>` / SVG gamified interactive lecture (Prediction Gate → Breakable Chaos Sandbox → Micro-Quizzes → DSA Bridge → Blank-Sheet Boss Prompt)
- **`practice/starter/`** — Unspoiled TODO stubs for you to solve from RED → GREEN via `npm run test:practice`
- **`src/`** — Modular verified reference implementation built from low-level primitives (1 file = 1 core concept)
- **`tests/`** — Shared dual-mode `PRACTICE=1` Chaos test suite (`node:test`)
- **`FIRST_PRINCIPLES.md`** & **`demo/demo.js`** — Deep 7-section study guide + runnable CLI demonstration

---

## 72-Day Progress Index

<!-- DAY_STATS_START -->
**Published Days:** 1 / 72 · **Interactive Canvas Labs:** 1 · **Last Updated:** 2026-12-17
<!-- DAY_STATS_END -->

<!-- DAY_INDEX_START -->
| Day | Mode | Topic | Domain | Lang | Interactive Lab & Docs |
|---|---|---|---|---|---|
| **D01** | 🎮 `interactive-lecture` | CPU, Cache Lines, Stack & Heap | OS & Runtime | JavaScript | [▶ Play Lab](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/lab/) · [Principles](days/d01-cpu-cache-memory/FIRST_PRINCIPLES.md) · [Code](days/d01-cpu-cache-memory/) |
<!-- DAY_INDEX_END -->

---

## Daily Study Workflow (Zero Spoilers)

Requires **Node.js 18+** (Node 22 recommended; zero `npm install` needed):

```bash
git pull
cd days/d01-cpu-cache-memory
open lab/index.html        # 1. Play the breakable HTML5 Canvas simulation first
npm run test:practice      # 2. Code inside practice/starter/ until every Chaos Test turns GREEN
npm test && npm run demo   # 3. Compare with reference src/ & read FIRST_PRINCIPLES.md
```

## Repository Commands

```bash
npm test                   # Validate curriculum, skills, scripts, all published days, and portal freshness
npm run portal             # Regenerate README.md index and GitHub Pages index.html portal
node scripts/next-day.mjs D01 --scaffold
node scripts/validate-day.mjs days/d01-cpu-cache-memory
node scripts/publish-day.mjs days/d01-cpu-cache-memory
```
