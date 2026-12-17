# First-Principles Learning Lab (72-Day `v5.1` Studio)

An interactive, self-growing **72-Day First-Principles & AI-Infused Full-Stack Engineering Studio** built on demand by the **`First Principles learning path`** OpenBot agent.

- **Live 72-Day Fog-of-War Portal (GitHub Pages):** https://vignesh-thangaraj.github.io/first-principles-learning-lab/
- **Frozen Master Syllabus:** [`docs/CURRICULUM_V5.1_FROZEN.md`](docs/CURRICULUM_V5.1_FROZEN.md) · [`docs/curriculum.v5.1.json`](docs/curriculum.v5.1.json)
- **Bot Setup Guide:** [`AGENT_SETUP.md`](AGENT_SETUP.md)

Every day under `days/<slug>/` is organized into **3 clean learning zones**:
1. **Why We Are Learning This (`README.md` + `assets/explainer.svg`)** — Single Notion-style handbook covering production war stories, real-world system applications, inline animated SVG, first-principles derivation, invariants, and walkthroughs.
2. **Input-Driven Google-Canvas Explainer (`explainer/index.html`)** — Type your own custom inputs, watch deterministic step-by-step Canvas motion synced with live code-line highlighting & variable state, and compare **Reference vs Your Code** side-by-side!
3. **Study & Active Lab (`learning/` + `lab/`)** — Read verified zero-shortcut code (`learning/`), then implement 2 real-world challenges (`lab/PRACTICE.md` + `lab/starter/`), turn `npm run lab:test` green, and run `npm run lab:viz` to plug your own code straight into the visualizer!

---

## 72-Day Progress Index

<!-- DAY_STATS_START -->
**Published Days:** 2 / 72 · **Interactive Explainers:** 2 · **Last Updated:** 2026-12-17
<!-- DAY_STATS_END -->

<!-- DAY_INDEX_START -->
| Day | Mode | Topic | Domain | Difficulty · Lang | Studio Links |
|---|---|---|---|---|---|
| **D01** | 🎮 `interactive-lecture` | CPU, Cache Lines, Stack & Heap | OS & Runtime | Foundational · JavaScript | [▶ Play Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/explainer/) · [Why & Guide](days/d01-cpu-cache-memory/README.md) · [Learning](days/d01-cpu-cache-memory/learning/) · [Lab](days/d01-cpu-cache-memory/lab/PRACTICE.md) |
| **D02** | 🎮 `interactive-lecture` | Processes, Threads, Context Switching & Race Conditions | Concurrency | Foundational · JavaScript | [▶ Play Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d02-processes-threads-races/explainer/) · [Why & Guide](days/d02-processes-threads-races/README.md) · [Learning](days/d02-processes-threads-races/learning/) · [Lab](days/d02-processes-threads-races/lab/PRACTICE.md) |
<!-- DAY_INDEX_END -->

---

## Daily Studio Workflow (Zero Spoilers)

Requires **Node.js 22+** (plus Python 3.12 for the 4 Python days; zero `npm install` needed):

```bash
git pull
cd days/d01-cpu-cache-memory
npm run lab:viz    # 1. Play with custom inputs in Reference mode, then plug in YOUR lab/starter/ code & Compare Gap!
npm run lab:test   # 2. Solve Challenge 1 (Core Primitive) & Challenge 2 (Production Twist) RED -> GREEN
npm test && npm run demo  # 3. Verify & compare against learning/src/
```
