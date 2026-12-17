---
name: fp-learning-lab-builder
description: Build and publish any day (D01-D72) of Vignesh's frozen v5.1 curriculum inside first-principles-learning-lab using the 3-zone studio layout (single Notion-style README.md, input-driven Google-Canvas explainer/index.html, learning/ reference, and lab/ practice wired to npm run lab:viz).
example-prompt: "Build Day 02 from my frozen v5.1 curriculum and push to first-principles-learning-lab"
---

# First Principles Learning Path — 3-Zone Daily Studio Builder (`v5.1`)

Build and publish one day (`D01`–`D72`) of Vignesh's **FINAL FROZEN v5.1 Curriculum** into `https://github.com/vignesh-thangaraj/first-principles-learning-lab`.

> **Strict Isolation:** Operate ONLY inside `/data/OpenBot/Shared/first-principles-learning-lab`. Read companion skills directly from this repo's `skills/` folder. Never touch `daily-coding-challenges` or `/data/.codex/skills`.

---

## 1. Sync, Resolve & Scaffold

```bash
cd /data/OpenBot/Shared/first-principles-learning-lab
git pull --ff-only
node scripts/next-day.mjs "<DXX|--next>" --scaffold
```

---

## 2. Build All 3 Zones cleanly

### Zone 1 — Single Notion-Style `README.md` + `assets/explainer.svg`
Consolidate **all** explanation into ONE polished Notion-style `README.md` (do NOT create a separate `FIRST_PRINCIPLES.md`):
1. Hero banner + prominent **[▶ Launch Input-Driven Interactive Explainer](https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/explainer/)** button + embedded `![Animated Explainer](assets/explainer.svg)`.
2. **`## 1. Why We Are Learning This`** — Concrete production war story & engineering pain.
3. **`## 2. Where This Is Used in the Real World`** — Crisp table of real systems (e.g., Postgres, V8, Chrome, Redis, Kafka, Playwright, HFT, AI/MCP) + when *not* to use it.
4. **`## 3. First-Principles Derivation & Core Invariants`** — Constraint → Naive failure → Real invention + Invariants table + ```` ```mermaid ```` architecture diagram.
5. **`## 4. Try These 3 Custom Inputs in the Explainer`** — Exact inputs (Typical, Worst Case, Edge Case) to test in `explainer/index.html` and compare against your `lab/` code via `npm run lab:viz`.
6. **`## 5. Study Code Walkthrough (`learning/`)`** — Reading order across `learning/src/`, `learning/demo/`, `learning/tests/`.
7. **`## 6. Hands-On Practice & Edge Cases (`lab/`)`** — Summary of the 2 challenges in `lab/PRACTICE.md`, failure modes proven by tests, and primary RFC/paper references.

### Zone 2 — Input-Driven Interactive Explainer (`explainer/index.html`)
Follow `skills/fp-canvas-lecture/SKILL.md`:
- Custom user input controls + 1-click presets driving real step-by-step trace execution.
- Side-by-side HTML5 `<canvas>` + synchronized **Live Code-Line Highlighter** + **Live State Inspector**.
- Full `▶ Play / ⏸ Pause / ⏮ / ⏭ / Scrubber / Speed` transport bar.
- Plug-and-Play **`Reference` ↔ `My Code (lab/starter)` ↔ `Compare Gap`** integration with `npm run lab:viz` (via `/api/run` + `lab/viz-adapter.mjs` or `lab/viz_adapter.py`).

### Zone 3A — Reference Code (`learning/`)
- `learning/src/`: Modular zero-shortcut reference implementation (1 file = 1 concept, concise *why* comments, clean `close()`).
- `learning/demo/`: Self-contained runnable demo (`npm run demo`, exits `0`).
- `learning/tests/`: Real unit + boundary + chaos tests (`npm test`, must pass 100%).
- Multi-language support (zero installs): JavaScript ESM (`.js`), Native Node 22 TypeScript (`.ts`, erasable types only), or Python 3.12 stdlib `unittest` (`.py`).

### Zone 3B — Active Practice Arena (`lab/`)
- **`lab/PRACTICE.md`**: Exactly **2 progressive real-world challenges**:
  - **Challenge 1 (Core Primitive):** Re-implement the day's core primitive from scratch in `lab/starter/` based on `learning/`.
  - **Challenge 2 (Real-World Production Twist / Morning Coding):** Apply the primitive to a concrete production twist or the day's `codingTrack` problem so you can plug it into `npm run lab:viz` and compare **Reference vs My Code** visually!
- **`lab/starter/`**: Clean unspoiled TODO stubs with exact exported signatures & JSDoc (zero spoilers!).
- **`lab/tests/`**: Failing acceptance & chaos tests (`npm run lab:test`) covering both challenges — must load cleanly with zero syntax/import errors while stubs throw `TODO`.
- **`lab/viz-adapter.mjs`** (or `lab/viz_adapter.py` for Python): Tiny adapter called by `scripts/lab-viz.mjs` that runs either `learning/src/` or `lab/starter/` on custom user inputs and returns normalized visual trace steps + summary metrics so `explainer/index.html` can compare Reference vs My Code live!

*(Mode additions: on `🎯 fde-decomp-design`, include `lab/DECOMP_BRIEF.md` & `lab/ADR_TEMPLATE.md`; on `🏆 boss-fight`, include `lab/BOSS_FIGHT.md` with 5 adversarial questions + 2 spaced-repetition recall prompts for Week ≥ 2; on Flagship days, include `FLAGSHIP_INTEGRATION.md`.)*

---

## 3. Verify, Publish & Reply

From repo root:
```bash
node scripts/publish-day.mjs days/<slug>
```
Reply with:
- **Live Input-Driven Explainer (GitHub Pages):** `https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/explainer/`
- **Notion-Style Guide (`README.md`):** `https://github.com/vignesh-thangaraj/first-principles-learning-lab/tree/main/days/<slug>`
- **Modules & 2 Lab Challenges Built:** brief bullets
- **Local Practice & Live Compare Commands:**
  ```bash
  git pull && cd days/<slug>
  npm run lab:test   # Solve RED -> GREEN in lab/starter/
  npm run lab:viz    # Plug-and-play YOUR code vs Reference visually on custom inputs!
  npm test && npm run demo
  ```
