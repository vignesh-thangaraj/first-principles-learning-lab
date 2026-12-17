# Flagship Integration Guide — {{DAY}} (`{{REPO_TARGET}}`)

> **Target Flagship Repository:** `{{REPO_TARGET}}`
> **Studio Primitive:** {{DAY}} · {{TITLE}} (`{{LANGUAGE}}` · {{DIFFICULTY}})

Keep the full Next.js / FastAPI / Docker / Postgres / MCP flagship application inside `{{REPO_TARGET}}`. This studio day isolates and proves the underlying first-principles mechanism locally first.

## 1. Interface Contract

- **Exported Studio Module (`learning/src/`):** Document the exact function/class/schema contract verified locally.
- **Target Integration Boundary (`{{REPO_TARGET}}`):** Document the exact service, route, worker, SQL migration, or UI component that consumes this mechanism.

## 2. Setup & Integration Steps in `{{REPO_TARGET}}`

1. TODO: Replace with concrete module wiring / migration / config steps in `{{REPO_TARGET}}`.
2. TODO: Replace with environment variables, schema updates, or Docker/service dependencies required.

## 3. Local Simulation vs Observed Real Integration

| Check | Scope | Status | Evidence Needed |
|---|---|---|---|
| Studio unit, boundary & Compare Gap tests (`npm test`, `npm run lab:test`) | Local studio simulation | Verified locally | Automated test output in `days/{{SLUG}}/` |
| End-to-end integration inside `{{REPO_TARGET}}` | Real flagship repo | **Pending real integration** | Observed command output, trace/screenshot, or CI run in `{{REPO_TARGET}}` |

> **Evidence Rule:** Never claim an external flagship deployment, database migration, or live API call succeeded unless it was actually executed and observed in `{{REPO_TARGET}}`.
