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

test("scaffold -> validateDay rejects raw placeholders, passes completed day, and updates portal", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D01", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);

  // Raw scaffold should fail validation due to TODO placeholders
  const rawRes = validateDay(dayDir, { skipTests: true, skipDemo: true });
  assert.equal(rawRes.ok, false);

  // Complete a clean minimal fixture
  const metaPath = path.join(dayDir, "DAY_META.json");
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  meta.summary = "Demonstrates CPU cache-line spatial locality versus pointer-chasing latency from first principles.";
  meta.corePrinciples = ["CPU cache lines", "Spatial locality", "Stack vs Heap"];
  meta.fromScratchPrimitives = ["Stride benchmark", "Contiguous buffer scan"];
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2));

  fs.writeFileSync(
    path.join(dayDir, "src", "index.js"),
    `export function sumStride(arr, stride = 1) { let s = 0; for (let i = 0; i < arr.length; i += stride) s += arr[i]; return s; }\n`,
  );
  fs.writeFileSync(
    path.join(dayDir, "practice", "starter", "index.js"),
    `export function sumStride() { throw new Error("TODO: implement sumStride"); }\n`,
  );
  fs.writeFileSync(
    path.join(dayDir, "tests", "day.test.js"),
    `import test from "node:test";
import assert from "node:assert/strict";
const TARGET = process.env.PRACTICE === "1" ? "../practice/starter" : "../src";
const { sumStride } = await import(\`\${TARGET}/index.js\`);
test("computes strided sum", () => { assert.equal(sumStride([1, 2, 3, 4], 2), 4); });
`,
  );
  fs.writeFileSync(path.join(dayDir, "demo", "demo.js"), `console.log("D01 demo OK");\n`);

  const longFp = `# First Principles: D01 — CPU, Cache Lines, Stack & Heap

## 1. Fundamental Problem & Constraints
${"Modern CPUs execute instructions in sub-nanosecond cycles while DRAM access takes ~60-100ns. ".repeat(10)}

## 2. Core Invariants & Specification
| Invariant | Why It Must Hold | Where Enforced |
|---|---|---|
| Contiguous stride hits L1 cache lines | Pointer chasing stalls CPU pipeline | \`src/index.js\` |

## 3. Architecture & Data Flow
\`\`\`mermaid
flowchart LR
  CPU["CPU Registers"] --> L1["L1 Cache (64B lines)"] --> RAM["Main Memory"]
\`\`\`

## 4. Built-From-Scratch Boundaries & Trade-offs
${"Pure standard JS typed/contiguous arrays compared against scattered references. ".repeat(6)}

## 5. Code Walkthrough
1. [\`src/index.js\`](src/index.js)
2. [\`practice/starter/index.js\`](practice/starter/index.js)
3. [\`tests/day.test.js\`](tests/day.test.js)
4. [\`lab/index.html\`](lab/index.html)

## 6. Edge Cases & Failure Modes
1. Stride larger than cache line (64 bytes) defeats hardware prefetcher.

## 7. Primary References & Further Exploration
- Ulrich Drepper, *What Every Programmer Should Know About Memory*.
`;
  fs.writeFileSync(path.join(dayDir, "FIRST_PRINCIPLES.md"), longFp);

  const okRes = validateDay(dayDir);
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  // Injecting a CDN link into lab/index.html must fail validation
  const labPath = path.join(dayDir, "lab", "index.html");
  const origLab = fs.readFileSync(labPath, "utf8");
  fs.writeFileSync(labPath, origLab.replace("</head>", '<script src="https://cdn.example.com/lib.js"></script></head>'));
  const cdnFail = validateDay(dayDir, { skipTests: true, skipDemo: true });
  assert.equal(cdnFail.ok, false);
  fs.writeFileSync(labPath, origLab);

  // Portal regeneration updates README.md and index.html cleanly
  const pRes = updatePortal({ repoRoot: tmp });
  assert.equal(pRes.changed, true);
  assert.equal(pRes.publishedCount, 1);
  assert.equal(updatePortal({ repoRoot: tmp, checkOnly: true }).changed, false);
  assert.ok(fs.readFileSync(path.join(tmp, "index.html"), "utf8").includes("days/d01-cpu-cache-memory/lab/index.html"));
});
