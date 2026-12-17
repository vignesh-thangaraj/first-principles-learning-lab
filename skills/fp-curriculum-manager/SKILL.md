---
name: fp-curriculum-manager
description: Safely validate, evolve, and version the first-principles-learning-lab curriculum data (docs/curriculum.v5.1.json), course generation guide (docs/learning-quality/README.md), and isolated OpenBot skills while protecting the FINAL FROZEN v5.1 lock.
example-prompt: "Validate docs/curriculum.v5.1.json, docs/learning-quality/README.md, and all skills in first-principles-learning-lab"
---

# First-Principles Curriculum & Skill Manager

Use this skill whenever validating, enriching, or versioning `docs/curriculum.v5.1.json`, `docs/CURRICULUM_V5.1_FROZEN.md`, `docs/learning-quality/README.md`, or the skills under `skills/*/` inside `first-principles-learning-lab`.

## 1. Strict Freeze Protection

`docs/CURRICULUM_V5.1_FROZEN.md` and `docs/curriculum.v5.1.json` are **FINAL FROZEN (`v5.1`)**.
- Never add, remove, or reorder days unless the user explicitly authorizes a version bump (e.g., `v5.2`).
- Non-breaking metadata enrichments (`simulationSpec`, `practiceSpec`, `tags`) are permitted while preserving all 72 day IDs, titles, and mode counts (`30` interactive lectures, `23` code-first labs, `6` FDE decomp/design, `13` boss fights).

## 2. Course Generation Standard & Skill Hygiene

- `docs/learning-quality/README.md` is the canonical pedagogical & verification standard paired with the frozen `v5.1` curriculum. Any course-wide teaching change must trace cleanly across `AGENTS.md`, `AGENT_SETUP.md`, `skills/fp-*`, `templates/`, `scripts/next-day.mjs`, `scripts/lab-viz.mjs`, `scripts/validate-day.mjs`, `scripts/validate-repo.mjs`, and `scripts/tests/`.
- Every `skills/<name>/SKILL.md` MUST maintain:
  - YAML frontmatter with `name` (matches folder, ≤ 80 chars), `description` (20–500 chars), optional `example-prompt` (≤ 1,000 chars).
  - Zero secrets, tokens, `.env` references, symlinks, archives, or local host paths.
  - Strictly non-colliding skill names (`fp-*` prefix) so they never conflict with `daily-coding-challenge`.

## 3. Mandatory Verification

Run from repo root before any commit or push:
```bash
npm test
```
This runs `validate-repo.mjs`, `scripts/tests/scripts.test.mjs` (piloting all 4 modes, all 3 languages, flagship integration, and portfolio/audit scaffolding), `validate-day.mjs --all`, and `update-portal.mjs --check`.
