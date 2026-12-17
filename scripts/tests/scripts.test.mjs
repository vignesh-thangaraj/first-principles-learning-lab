import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getRepoRoot } from "../lib/utils.mjs";
import { validateRepo } from "../validate-repo.mjs";
import { normalizeDayId, resolveDayEntry, scaffoldDay } from "../next-day.mjs";
import { validateDay } from "../validate-day.mjs";
import { updatePortal } from "../update-portal.mjs";
import { runVizAdapter } from "../lab-viz.mjs";

const REPO_ROOT = getRepoRoot();

function makeTempRepo() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fp-studio-test-"));
  fs.cpSync(path.join(REPO_ROOT, "docs"), path.join(tmp, "docs"), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, "templates"), path.join(tmp, "templates"), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, "README.md"), path.join(tmp, "README.md"));
  fs.mkdirSync(path.join(tmp, "days"), { recursive: true });
  return tmp;
}

function fillValidSingleDoc(dayDir, dayId, title) {
  const metaPath = path.join(dayDir, "DAY_META.json");
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  meta.summary = `3-zone first-principles studio for ${title} with input-driven visualization and Compare Gap lab.`;
  meta.corePrinciples = ["Physical constraint", "Core invariant", "Real-world tradeoff"];
  meta.fromScratchPrimitives = ["Zero-dependency core module"];
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2));

  const readme = `# ${dayId} · ${title}

![Animated Explainer](assets/explainer.svg)

## 1. Why We Are Learning This
${"Production latency spikes happen when abstractions ignore hardware, network, and storage physics. ".repeat(10)}

## 2. Where This Is Used in the Real World
| Production System | How It Uses This | What Breaks Without It |
|---|---|---|
| Postgres & V8 | Packed memory layouts | Severe latency stalls |

## 3. First-Principles Derivation & Core Invariants
${"Deriving from hardware constraints exposes the exact invariant required. ".repeat(8)}

\`\`\`mermaid
flowchart LR
  Constraint["Physical Constraint"] --> Core["learning/src/"] --> Verified["Verified Invariant"]
\`\`\`

## 4. Try These 3 Custom Inputs in the Explainer
1. Typical: \`1, 2, 3\`
2. Worst Case: \`99, 77, 55\`
3. Edge Case: \`42\`

## 5. Study Code Walkthrough (\`learning/\`)
1. [\`learning/src/\`](learning/src/)
2. [\`learning/demo/\`](learning/demo/)
3. [\`learning/tests/\`](learning/tests/)

## 6. Hands-On Practice, Edge Cases & References (\`lab/\`)
- See [\`lab/PRACTICE.md\`](lab/PRACTICE.md) and run \`npm run lab:viz\` to compare Reference vs My Code.
`;
  fs.writeFileSync(path.join(dayDir, "README.md"), readme);
}

test("validateRepo passes on frozen v5.1 curriculum, isolated fp-* skills, and 3-zone templates", () => {
  const res = validateRepo(REPO_ROOT);
  assert.equal(res.ok, true, res.errors.join("\n"));
  assert.equal(res.modeCounts["interactive-lecture"], 30);
});

test("normalizeDayId handles D01, 1, Day 14 and rejects out-of-range", () => {
  assert.equal(normalizeDayId("D01"), "D01");
  assert.equal(normalizeDayId("1"), "D01");
  assert.equal(normalizeDayId("Day 14"), "D14");
  assert.equal(normalizeDayId("D73"), null);
});

test("3-zone scaffold -> validateDay enforces Play/Pause, custom input, JS syntax, SVG, and live lab-viz Compare Gap", async (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D01", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  fillValidSingleDoc(dayDir, entry.day, entry.title);

  fs.writeFileSync(path.join(dayDir, "learning", "src", "index.js"), `export function solve(items) { return items.reduce((a, b) => a + b, 0); }\n`);
  fs.writeFileSync(path.join(dayDir, "learning", "tests", "learning.test.js"), `import test from "node:test"; import assert from "node:assert/strict"; import { solve } from "../src/index.js"; test("sums", () => assert.equal(solve([1, 2, 3]), 6));\n`);
  fs.writeFileSync(path.join(dayDir, "learning", "demo", "demo.js"), `console.log("demo ok");\n`);

  const okRes = validateDay(dayDir);
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  // Test live lab-viz adapter comparing Reference vs buggy My Code!
  fs.writeFileSync(path.join(dayDir, "lab", "starter", "index.js"), `export function solve(items) { return items.length; }\n`);
  const cmp = await runVizAdapter(dayDir, { input: "10, 20, 30", engine: "compare" });
  assert.equal(cmp.reference.summary.result, 60);
  assert.equal(cmp.lab.summary.result, 3);
  assert.match(cmp.gapSummary, /Gap detected/i);

  // Rejects broken JS syntax in explainer/index.html
  const expPath = path.join(dayDir, "explainer", "index.html");
  const orig = fs.readFileSync(expPath, "utf8");
  fs.writeFileSync(expPath, orig.replace("runInput();", "runInput(;;;"));
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true }).ok, false);
  fs.writeFileSync(expPath, orig);

  // Portal links README.md to GitHub Pages explainer/ URL
  updatePortal({ repoRoot: tmp });
  assert.ok(fs.readFileSync(path.join(tmp, "README.md"), "utf8").includes("days/d01-cpu-cache-memory/explainer/"));
});

test("supports Python 3-zone day (D33) including Python viz_adapter Compare Gap", async (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D33", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  fillValidSingleDoc(dayDir, entry.day, entry.title);

  fs.writeFileSync(path.join(dayDir, "learning", "src", "core.py"), `def solve(items):\n    return sum(items)\n`);
  const okRes = validateDay(dayDir);
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  fs.writeFileSync(path.join(dayDir, "lab", "starter", "core.py"), `def solve(items):\n    return sum(items)\n`);
  const cmp = await runVizAdapter(dayDir, { input: "2, 4, 6", engine: "compare" });
  assert.equal(cmp.reference.summary.result, 12);
  assert.equal(cmp.lab.summary.result, 12);
  assert.match(cmp.gapSummary, /Exact match/i);
});
