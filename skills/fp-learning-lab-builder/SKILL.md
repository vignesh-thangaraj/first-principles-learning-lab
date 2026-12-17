---
name: fp-learning-lab-builder
description: Build and publish any day (D01-D72) of Vignesh's FINAL FROZEN v5.1 First-Principles & AI-Infused Full-Stack curriculum inside first-principles-learning-lab. Generates zero-shortcut src/, unspoiled PRACTICE=1 starter labs, zero-CDN HTML5 Canvas interactive lectures (lab/index.html), FIRST_PRINCIPLES.md guides, updates the GitHub Pages portal, and pushes to GitHub.
example-prompt: "Build Day 01 from my frozen v5.1 curriculum and push to first-principles-learning-lab"
---

# First Principles Learning Path — Daily Lab Builder (`v5.1`)

Build and publish one focused day (`D01`–`D72`) from Vignesh's **FINAL FROZEN v5.1 Curriculum** into `https://github.com/vignesh-thangaraj/first-principles-learning-lab`.

> **Isolation Rule:** Operate strictly inside `/data/OpenBot/Shared/first-principles-learning-lab` (or `$FP_LEARNING_LAB_REPO`). Never touch `daily-coding-challenges`.

Companion skills:
- **`skills/fp-canvas-lecture/SKILL.md`** — mandatory whenever building `lab/index.html`.
- **`skills/fp-curriculum-manager/SKILL.md`** — whenever validating or updating curriculum data / skills.

---

## 1. Sync Repository

1. `cd /data/OpenBot/Shared/first-principles-learning-lab` (or `$FP_LEARNING_LAB_REPO`).
2. Pull latest cleanly:
   ```bash
   git pull --ff-only
   ```

---

## 2. Resolve the Day From `docs/curriculum.v5.1.json`

1. If the user names a day (`"Build Day 01"`, `"D14"`, `"day 8"`), look up that exact `DXX` entry in `docs/curriculum.v5.1.json`.
2. If the user says `"Build next day"` or gives no number, run `node scripts/next-day.mjs --next --print` to pick the lowest unbuilt day from `D01` to `D72`.
3. Extract: `day`, `week`, `phase`, `mode`, `slug`, `domain`, `difficulty`, `language`, `repoTarget`, `title`, `question`, `primitives`, `codingTrack`, `simulationSpec`, `practiceSpec`.

---

## 3. Allocate & Scaffold the Day Folder

```bash
node scripts/next-day.mjs "<DXX>" --scaffold
```
This creates `days/<slug>/` (e.g., `days/d01-cpu-cache-memory/`) pre-seeded with `DAY_META.json`, `package.json`, starter templates, and `lab/index.html` boilerplate.

---

## 4. Build According to the Exact `v5.1` Delivery Mode

### Mode A — `interactive-lecture` (`🎮` · 30 Physics & Internals Days)
1. **`lab/index.html` (Mandatory):** Follow `skills/fp-canvas-lecture/SKILL.md` to implement `simulationSpec` as a zero-CDN, 5-stage playable HTML5 `<canvas>` / SVG lecture (Prediction Gate → Breakable Chaos Sandbox w/ ≥2 controls → 3-Question Micro-Quiz → Morning Coding Redundancy Bridge → Blank-Sheet Boss Prompt).
2. **`src/` (Verified Reference):** Modular, zero-shortcut implementation (1 file = 1 concept, concise *why* comments, clean `close()` cleanup).
3. **`practice/starter/` (Unspoiled Active Arena):** Exact same filenames and exported signatures as `src/` with JSDoc contracts and `throw new Error("TODO: implement <fn>")` bodies — **zero solution spoilers**.
4. **`tests/` (Dual-Mode `PRACTICE=1` Chaos Suite):** Follow `templates/PRACTICE_TEST_PATTERN.md` using `node:test` + `node:assert/strict`. Default `npm test` imports `../src/`; `npm run test:practice` (`PRACTICE=1`) imports `../practice/starter/`.
5. **`demo/demo.js`:** Self-contained CLI demonstration exiting cleanly with code `0`.

### Mode B — `code-first-lab` (`🛠️` · 23 Shipping & Integration Days)
1. Focus on crisp specs, failing acceptance & chaos tests, and clean modular code in `src/`, `practice/starter/`, `tests/` (`PRACTICE=1`), and `demo/demo.js`.
2. Add a lean diagnostic visualizer in `lab/index.html` matching `simulationSpec`, plus `LAB_BRIEF.md` if extra setup steps (Docker Postgres, Python `uv`) apply.
3. If `repoTarget` is `flagship-1-hybrid-rag` or `flagship-2-hitl-mcp-evals`, keep `days/<slug>/` focused on the zero-dependency core primitive + visualizer and add `FLAGSHIP_INTEGRATION.md` showing how to wire it into the standalone flagship repo.

### Mode C — `fde-decomp-design` (`🎯` · 6 Customer Decomposition & Design Days)
1. Build an interactive **Scoping, Tradeoff & Capacity Math Sandbox** in `lab/index.html` (VP vs CISO constraints, QPS/bandwidth/VRAM calculators, MVP vs v2 toggles).
2. Write **`DECOMP_BRIEF.md`** (ambiguous customer brief, stakeholder conflicts, discovery checklist) and **`ADR_TEMPLATE.md`** (blank 1-page Architecture Decision Record).
3. Implement an executable capacity/bottleneck estimator or live debugging kata in `src/`, `practice/starter/`, `tests/` (`PRACTICE=1`), and `demo/demo.js`.

### Mode D — `boss-fight` (`🏆` · 13 Capstone & Full-Loop Days)
1. Build the focused 3.5-hour capstone lab (`src/`, `practice/starter/`, adversarial `PRACTICE=1` Chaos `tests/`, `demo/demo.js`).
2. Add **`BOSS_FIGHT.md`** with 5 Staff-level adversarial *"What breaks if..."* questions and a collapsible `<details>` grading rubric.
3. Build a clean `lab/index.html` Boss Verification Dashboard visualizing the capstone invariants.

---

## 5. Self-Heal & Verify Locally Before Writing Final Docs

Run inside `days/<slug>/`:
```bash
npm test                       # Must pass 100% against src/
npm run demo                   # Must exit 0 cleanly
npm run test:practice || true  # Must load cleanly (expected TODO assertion failures, ZERO syntax/import crashes)
```

---

## 6. Write Grounded Study Docs

Only after tests & demo pass:
1. **`FIRST_PRINCIPLES.md`** — All 7 required numbered sections (`## 1.` to `## 7.`), ≥1200 chars, at least one ```` ```mermaid ```` diagram mapping actual `src/` files, verified relative links, and primary RFC/paper references.
2. **`README.md`** — Crisp mental model, how to launch `lab/index.html`, how to practice blind with `npm run test:practice`, and how to inspect `src/` after turning all tests green.
3. **`DAY_META.json`** — Complete `summary`, `corePrinciples` (2–6), `fromScratchPrimitives`, `forbiddenShortcuts`, and `entryPoints` matching `templates/DAY_META.schema.json`.

---

## 7. Validate, Regenerate Portal & Push to `main`

From repo root:
```bash
node scripts/publish-day.mjs days/<slug>
```
This automatically runs `validate-day.mjs`, updates root `README.md` + GitHub Pages `index.html` Fog-of-War Portal via `update-portal.mjs`, commits, and pushes directly to `origin main`.

> **OpenBot Site Hosting Rule:** Only call `openbot.publish_site` / `openbot.replace_site` for `lab/index.html` if the user explicitly asks for an `openbot.site` preview.

---

## 8. Concise Reply Contract

Reply with:
- **Day & Mode:** e.g., `D01 · 🎮 Interactive Lecture`
- **Live Canvas Lab (GitHub Pages):** `https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/<slug>/lab/`
- **GitHub Links:** Folder URL + `FIRST_PRINCIPLES.md` URL
- **Core Principles Built:** 3–5 crisp bullets
- **Local Practice Commands:**
  ```bash
  git pull && cd days/<slug>
  open lab/index.html        # 1. Play the Canvas simulation first
  npm run test:practice      # 2. Solve RED -> GREEN in practice/starter/ without peeking at src/
  npm test && npm run demo   # 3. Compare against reference src/ after green
  ```
