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

const REPO_ROOT = getRepoRoot();

function makeTempRepo() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fp-lab-test-"));
  fs.cpSync(path.join(REPO_ROOT, "docs"), path.join(tmp, "docs"), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, "templates"), path.join(tmp, "templates"), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, "README.md"), path.join(tmp, "README.md"));
  fs.mkdirSync(path.join(tmp, "days"), { recursive: true });
  return tmp;
}

function fillValidDocs(dayDir, dayId, title) {
  const metaPath = path.join(dayDir, "DAY_META.json");
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  meta.summary = `Demonstrates ${title} from first principles with live animated visuals and chaos tests.`;
  meta.corePrinciples = ["Physical constraint", "Core invariant", "Verified recovery"];
  meta.fromScratchPrimitives = ["Zero-dependency core module"];
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2));

  const longFp = `# First Principles: ${dayId} — ${title}

![Animated Explainer](assets/explainer.svg)

## 1. Fundamental Problem & Constraints
${"Modern systems derive their guarantees directly from hardware, wire, and storage physics. ".repeat(10)}

## 2. Core Invariants & Specification
| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| Core invariant | Prevents silent failure | \`src/\` |

## 3. Architecture & Data Flow
\`\`\`mermaid
flowchart LR
  Constraint["Constraint"] --> Core["src/"] --> Output["Verified"]
\`\`\`

## 4. Built-From-Scratch Boundaries & Trade-offs
${"Implemented using standard library primitives with zero external dependencies. ".repeat(6)}

## 5. Code Walkthrough
1. [\`src/\`](src/)
2. [\`practice/starter/\`](practice/starter/)
3. [\`tests/\`](tests/)
4. [\`lab/index.html\`](lab/index.html)

## 6. Edge Cases & Failure Modes
1. Boundary inputs and chaos injection verified by automated tests.

## 7. Primary References & Further Exploration
- Canonical RFCs and engineering literature.
`;
  fs.writeFileSync(path.join(dayDir, "FIRST_PRINCIPLES.md"), longFp);
}

test("validateRepo passes on frozen v5.1 curriculum and isolated fp-* skills", () => {
  const res = validateRepo(REPO_ROOT);
  assert.equal(res.ok, true, res.errors.join("\n"));
  assert.equal(res.modeCounts["interactive-lecture"], 30);
  assert.equal(res.modeCounts["code-first-lab"], 23);
  assert.equal(res.modeCounts["fde-decomp-design"], 6);
  assert.equal(res.modeCounts["boss-fight"], 13);
});

test("normalizeDayId handles D01, 1, Day 14 and rejects out-of-range", () => {
  assert.equal(normalizeDayId("D01"), "D01");
  assert.equal(normalizeDayId("1"), "D01");
  assert.equal(normalizeDayId("Day 14"), "D14");
  assert.equal(normalizeDayId("D73"), null);
  assert.equal(normalizeDayId("0"), null);
});

test("validateDay enforces Play/Pause animations, valid inline JS, SVG explainer, and updates GitHub Pages links", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D01", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  fillValidDocs(dayDir, entry.day, entry.title);

  fs.writeFileSync(path.join(dayDir, "src", "index.js"), `export function solve(n) { return n * 2; }\n`);
  fs.writeFileSync(path.join(dayDir, "practice", "starter", "index.js"), `export function solve() { throw new Error("TODO"); }\n`);
  fs.writeFileSync(
    path.join(dayDir, "tests", "day.test.js"),
    `import test from "node:test"; import assert from "node:assert/strict";
const TARGET = process.env.PRACTICE === "1" ? "../practice/starter" : "../src";
const { solve } = await import(\`\${TARGET}/index.js\`);
test("doubles", () => assert.equal(solve(3), 6));
`,
  );
  fs.writeFileSync(path.join(dayDir, "demo", "demo.js"), `console.log("D01 demo OK");\n`);

  const okRes = validateDay(dayDir);
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  // Rejects <main hidden> trapping
  const labPath = path.join(dayDir, "lab", "index.html");
  const origLab = fs.readFileSync(labPath, "utf8");
  fs.writeFileSync(labPath, origLab.replace('<main class="wrap">', '<main hidden class="wrap">'));
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true }).ok, false);

  // Rejects broken inline <script> syntax
  fs.writeFileSync(labPath, origLab.replace("render();", "render(;;;"));
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true }).ok, false);

  // Rejects missing Play/Pause controls
  fs.writeFileSync(labPath, origLab.replaceAll("Play", "Go").replaceAll("Pause", "Stop"));
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true }).ok, false);
  fs.writeFileSync(labPath, origLab);

  // Rejects <script> inside assets/explainer.svg
  const svgPath = path.join(dayDir, "assets", "explainer.svg");
  const origSvg = fs.readFileSync(svgPath, "utf8");
  fs.writeFileSync(svgPath, origSvg.replace("</svg>", "<script>alert(1)</script></svg>"));
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true }).ok, false);
  fs.writeFileSync(svgPath, origSvg);

  // Portal links README.md to live GitHub Pages URL (not raw .html source)
  const pRes = updatePortal({ repoRoot: tmp });
  assert.equal(pRes.changed, true);
  assert.ok(fs.readFileSync(path.join(tmp, "README.md"), "utf8").includes("https://vignesh-thangaraj.github.io/first-principles-learning-lab/days/d01-cpu-cache-memory/lab/"));
});

test("supports native Python stdlib unittest days (D33) end-to-end", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D33", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  fillValidDocs(dayDir, entry.day, entry.title);

  fs.writeFileSync(path.join(dayDir, "src", "core.py"), `def solve(value: int) -> int:\n    return value + 1\n`);
  fs.writeFileSync(path.join(dayDir, "demo", "demo.py"), `print("D33 Python demo OK")\n`);

  const pyRes = validateDay(dayDir);
  assert.equal(pyRes.ok, true, pyRes.errors.join("\n"));
});
