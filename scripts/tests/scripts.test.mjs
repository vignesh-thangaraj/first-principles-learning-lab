import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getRepoRoot, runCommand } from "../lib/utils.mjs";
import { validateRepo } from "../validate-repo.mjs";
import { normalizeDayId, resolveDayEntry, scaffoldDay } from "../next-day.mjs";
import { validateDay } from "../validate-day.mjs";
import { updatePortal } from "../update-portal.mjs";
import { compareTraces, runVizAdapter } from "../lab-viz.mjs";

const REPO_ROOT = getRepoRoot();
const HAS_NATIVE_TS = Number(process.versions.node.split(".")[0]) >= 22;

function makeTempRepo() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fp-studio-test-"));
  fs.cpSync(path.join(REPO_ROOT, "docs"), path.join(tmp, "docs"), { recursive: true });
  fs.cpSync(path.join(REPO_ROOT, "templates"), path.join(tmp, "templates"), { recursive: true });
  fs.copyFileSync(path.join(REPO_ROOT, "README.md"), path.join(tmp, "README.md"));
  fs.mkdirSync(path.join(tmp, "days"), { recursive: true });
  return tmp;
}

function replaceTodos(filePath, replacements = []) {
  if (!fs.existsSync(filePath)) return;
  let txt = fs.readFileSync(filePath, "utf8");
  for (const [pattern, rep] of replacements) {
    txt = txt.replace(pattern, rep);
  }
  txt = txt.replace(/TODO:\s*Replace with[^\n]*/gi, "Concrete verified explanation grounded in the physical constraint and test assertions.");
  fs.writeFileSync(filePath, txt);
}

function finalizeScaffoldedFixture(dayDir, entry) {
  const metaPath = path.join(dayDir, "DAY_META.json");
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  meta.summary = `3-zone first-principles studio for ${entry.title} with Predict-Run-Explain canvas and Compare Gap lab.`;
  meta.corePrinciples = ["Physical constraint", "Core invariant", "Measured trade-off"];
  meta.fromScratchPrimitives = ["Zero-dependency reference module"];
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + "\n");

  replaceTodos(path.join(dayDir, "README.md"));
  replaceTodos(path.join(dayDir, "lab", "PRACTICE.md"));
  replaceTodos(path.join(dayDir, "lab", "DECOMP_BRIEF.md"));
  replaceTodos(path.join(dayDir, "lab", "ADR_TEMPLATE.md"));
  replaceTodos(path.join(dayDir, "lab", "BOSS_FIGHT.md"));
  replaceTodos(path.join(dayDir, "FLAGSHIP_INTEGRATION.md"));

  if (entry.language === "Python") {
    fs.writeFileSync(
      path.join(dayDir, "learning", "src", "core.py"),
      `def solve(items):\n    return sum(items)\n`,
    );
  } else {
    const ext = entry.language === "TypeScript" ? "ts" : "js";
    const sig = ext === "ts" ? "items: number[]): number" : "items)";
    fs.writeFileSync(
      path.join(dayDir, "learning", "src", `index.${ext}`),
      `export function solve(${sig} {\n  return items.reduce((a, b) => a + b, 0);\n}\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "learning", "tests", `learning.test.${ext}`),
      `import test from "node:test";\nimport assert from "node:assert/strict";\nimport { solve } from "../src/index.${ext}";\ntest("sums items", () => assert.equal(solve([1, 2, 3]), 6));\n`,
    );
  }
}

test("validateRepo passes on frozen v5.1 curriculum, learning-quality guide, isolated fp-* skills, and all 9 templates", () => {
  const res = validateRepo(REPO_ROOT);
  assert.equal(res.ok, true, res.errors.join("\n"));
  assert.equal(res.modeCounts["interactive-lecture"], 30);
  assert.equal(res.modeCounts["code-first-lab"], 23);
  assert.equal(res.modeCounts["fde-decomp-design"], 6);
  assert.equal(res.modeCounts["boss-fight"], 13);
});

test("normalizeDayId and --next resolution work cleanly", (t) => {
  assert.equal(normalizeDayId("D01"), "D01");
  assert.equal(normalizeDayId("1"), "D01");
  assert.equal(normalizeDayId("Day 14"), "D14");
  assert.equal(normalizeDayId("D73"), null);

  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  assert.equal(resolveDayEntry("--next", tmp).day, "D01");
  const d01 = resolveDayEntry("D01", tmp);
  scaffoldDay(d01, tmp);
  assert.equal(resolveDayEntry("--next", tmp).day, "D02");
});

test("Pilot 1 (JS interactive-lecture D01): preserves curriculum specs, validates, runs compareTraces diagnostics, and rejects broken fixtures", async (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D01", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);

  // Scaffold preserves primitives, simulationSpec, and practiceSpec explicitly
  const rawReadme = fs.readFileSync(path.join(dayDir, "README.md"), "utf8");
  assert.ok(rawReadme.includes(entry.primitives));
  assert.ok(rawReadme.includes(entry.simulationSpec));
  assert.ok(rawReadme.includes(entry.practiceSpec));

  // Unfinished scaffold with TODOs MUST fail validateDay
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true, repoRoot: tmp }).ok, false);

  finalizeScaffoldedFixture(dayDir, entry);
  const okRes = validateDay(dayDir, { repoRoot: tmp });
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  // Buggy starter triggers automatic compareTraces first-divergence diagnostics
  fs.writeFileSync(path.join(dayDir, "lab", "starter", "index.js"), `export function solve(items) { return items.length; }\n`);
  const cmp = await runVizAdapter(dayDir, { input: "10, 20, 30", engine: "compare" });
  assert.equal(cmp.diagnostics.status, "diverged");
  assert.equal(cmp.diagnostics.firstDivergence.stepIndex, 0);
  assert.ok(cmp.diagnostics.diagnosticQuestion.length > 10);

  // Rejects DAY_META curriculum parity drift
  const metaPath = path.join(dayDir, "DAY_META.json");
  const origMeta = fs.readFileSync(metaPath, "utf8");
  const drifted = JSON.parse(origMeta);
  drifted.difficulty = "Advanced";
  fs.writeFileSync(metaPath, JSON.stringify(drifted, null, 2));
  const driftRes = validateDay(dayDir, { skipTests: true, skipDemo: true, repoRoot: tmp });
  assert.equal(driftRes.ok, false);
  assert.ok(driftRes.errors.some((e) => /does not match frozen curriculum/i.test(e)));
  fs.writeFileSync(metaPath, origMeta);

  // Rejects broken JS syntax in explainer/index.html
  const expPath = path.join(dayDir, "explainer", "index.html");
  const origHtml = fs.readFileSync(expPath, "utf8");
  fs.writeFileSync(expPath, origHtml.replace("runInput();", "runInput(;;;"));
  assert.equal(validateDay(dayDir, { skipTests: true, skipDemo: true, repoRoot: tmp }).ok, false);
  fs.writeFileSync(expPath, origHtml);

  updatePortal({ repoRoot: tmp });
  assert.ok(fs.readFileSync(path.join(tmp, "README.md"), "utf8").includes("days/d01-cpu-cache-memory/explainer/"));
});

test("Pilot 2 (TypeScript code-first-lab D05): native Node 22 .ts execution and Compare Gap", async (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D05", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  finalizeScaffoldedFixture(dayDir, entry);

  const okRes = validateDay(dayDir, { skipTests: !HAS_NATIVE_TS, skipDemo: !HAS_NATIVE_TS, repoRoot: tmp });
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  if (HAS_NATIVE_TS) {
    fs.writeFileSync(path.join(dayDir, "lab", "starter", "index.ts"), `export function solve(items: number[]): number { return items.reduce((a, b) => a + b, 0); }\n`);
    const cmp = await runVizAdapter(dayDir, { input: "4, 6, 10", engine: "compare" });
    assert.equal(cmp.diagnostics.status, "exact-match");
  }
});

test("Pilot 3 (Python Flagship code-first-lab D33): enforces FLAGSHIP_INTEGRATION.md and Python viz_adapter Compare Gap", async (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D33", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  finalizeScaffoldedFixture(dayDir, entry);

  const okRes = validateDay(dayDir, { repoRoot: tmp });
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  // Removing FLAGSHIP_INTEGRATION.md MUST fail validation
  const flagshipPath = path.join(dayDir, "FLAGSHIP_INTEGRATION.md");
  const flagshipText = fs.readFileSync(flagshipPath, "utf8");
  fs.unlinkSync(flagshipPath);
  const missFlagship = validateDay(dayDir, { skipTests: true, skipDemo: true, repoRoot: tmp });
  assert.equal(missFlagship.ok, false);
  assert.ok(missFlagship.errors.some((e) => /FLAGSHIP_INTEGRATION\.md/.test(e)));
  fs.writeFileSync(flagshipPath, flagshipText);

  fs.writeFileSync(path.join(dayDir, "lab", "starter", "core.py"), `def solve(items):\n    return sum(items)\n`);
  const cmp = await runVizAdapter(dayDir, { input: "2, 4, 6", engine: "compare" });
  assert.equal(cmp.reference.summary.result, 12);
  assert.equal(cmp.lab.summary.result, 12);
  assert.equal(cmp.diagnostics.status, "exact-match");
});

test("Pilot 4 (FDE Decomp D61): enforces lab/DECOMP_BRIEF.md and lab/ADR_TEMPLATE.md", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D61", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  finalizeScaffoldedFixture(dayDir, entry);

  const okRes = validateDay(dayDir, { skipTests: !HAS_NATIVE_TS, skipDemo: !HAS_NATIVE_TS, repoRoot: tmp });
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));

  fs.unlinkSync(path.join(dayDir, "lab", "ADR_TEMPLATE.md"));
  const badRes = validateDay(dayDir, { skipTests: true, skipDemo: true, repoRoot: tmp });
  assert.equal(badRes.ok, false);
  assert.ok(badRes.errors.some((e) => /ADR_TEMPLATE\.md/.test(e)));
});

test("Pilot 5 (Boss Fight D06 Week 1 vs D12 Week 2): enforces 5 adversarial questions and Week >= 2 spaced recall", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const d06 = resolveDayEntry("D06", tmp);
  const res6 = scaffoldDay(d06, tmp);
  finalizeScaffoldedFixture(res6.dayDir, d06);
  const d06Val = validateDay(res6.dayDir, { skipTests: !HAS_NATIVE_TS, skipDemo: !HAS_NATIVE_TS, repoRoot: tmp });
  assert.equal(d06Val.ok, true, d06Val.errors.join("\n"));

  const d12 = resolveDayEntry("D12", tmp);
  const res12 = scaffoldDay(d12, tmp);
  finalizeScaffoldedFixture(res12.dayDir, d12);
  const d12Val = validateDay(res12.dayDir, { repoRoot: tmp });
  assert.equal(d12Val.ok, true, d12Val.errors.join("\n"));

  // Stripping spaced-repetition recall from Week 2 Boss Fight MUST fail validation
  const bfPath = path.join(res12.dayDir, "lab", "BOSS_FIGHT.md");
  const stripped = `# Boss Fight D12\n\n1. Q1 text here\n2. Q2 text here\n3. Q3 text here\n4. Q4 text here\n5. Q5 text here\n\n${"Detailed adversarial testing rubric. ".repeat(8)}\n`;
  fs.writeFileSync(bfPath, stripped);
  const noRecall = validateDay(res12.dayDir, { skipTests: true, skipDemo: true, repoRoot: tmp });
  assert.equal(noRecall.ok, false);
  assert.ok(noRecall.errors.some((e) => /spaced-repetition recall/i.test(e)));
});

test("Pilot 6 (Portfolio / Audit D67): scaffolds and validates cleanly", (t) => {
  const tmp = makeTempRepo();
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

  const entry = resolveDayEntry("D67", tmp);
  const { dayDir } = scaffoldDay(entry, tmp);
  finalizeScaffoldedFixture(dayDir, entry);
  const okRes = validateDay(dayDir, { skipTests: !HAS_NATIVE_TS, skipDemo: !HAS_NATIVE_TS, repoRoot: tmp });
  assert.equal(okRes.ok, true, okRes.errors.join("\n"));
});

test("compareTraces highlights first meaningful divergence, previous valid state, and accepts valid alternatives", () => {
  const ref = { steps: [{ step: 1, tier: "RAM", l1: [0] }, { step: 2, tier: "L1", l1: [0] }], summary: { totalCycles: 184 } };
  const bad = { steps: [{ step: 1, tier: "RAM", l1: [0] }, { step: 2, tier: "RAM", l1: [0] }], summary: { totalCycles: 360 } };
  const diag = compareTraces(ref, bad);
  assert.equal(diag.status, "diverged");
  assert.equal(diag.firstDivergence.stepIndex, 1);
  assert.deepEqual(diag.previousValidState, { step: 1, tier: "RAM", l1: [0] });

  const alt = compareTraces(
    { pair: [0, 3], checks: 1, steps: [] },
    { pair: [1, 2], checks: 2, steps: [] },
    { acceptAlternative: () => ({ accepted: true, exact: false, summary: "Valid distinct pair accepted!" }) },
  );
  assert.equal(alt.status, "valid-alternative");
});

test("Published Day 01 behavioral checks: reference passes lab tests, FIFO bug fails targeted test & triggers Compare Gap, valid alternative accepted", async (t) => {
  const d01Src = path.join(REPO_ROOT, "days", "d01-cpu-cache-memory");
  if (!fs.existsSync(d01Src)) return;

  // 1. Untouched starters fail npm run lab:test for intended TODOs
  const untouched = runCommand("npm", ["run", "lab:test"], { cwd: d01Src });
  assert.notEqual(untouched.status, 0, "Untouched Day 01 starters should start RED");

  // 2. Copy Day 01 into an isolated temp directory and verify learning/src passes lab/tests!
  const tmpDay = fs.mkdtempSync(path.join(os.tmpdir(), "fp-d01-behav-"));
  t.after(() => fs.rmSync(tmpDay, { recursive: true, force: true }));
  fs.cpSync(d01Src, tmpDay, { recursive: true });

  // Copy the 3 challenge reference files over lab/starter (preserving lab/starter/index.js)
  for (const fname of ["stride.js", "cacheSim.js", "orderMatch.js"]) {
    fs.copyFileSync(path.join(tmpDay, "learning", "src", fname), path.join(tmpDay, "lab", "starter", fname));
  }
  const refAgainstLab = runCommand("npm", ["run", "lab:test"], { cwd: tmpDay });
  assert.equal(refAgainstLab.status, 0, `Reference should pass lab/tests in isolation:\n${refAgainstLab.stdout}\n${refAgainstLab.stderr}`);

  // 3. Inject plausible FIFO cache bug (forgets to refresh L1 recency on hit) -> MUST fail lab/tests & surface first divergence!
  const fifoBug = `export function simulateCacheTrace(addresses, options = {}) {
  const lineBytes = options.lineBytes ?? 64, l1Cap = options.l1Cap ?? 4, l2Cap = options.l2Cap ?? 12;
  const l1 = [], l2 = [], steps = [];
  let totalCycles = 0, l1Hits = 0, l2Hits = 0, ramFetches = 0;
  for (let i = 0; i < addresses.length; i += 1) {
    const addr = addresses[i], lineId = Math.floor(addr / lineBytes);
    let tier = "RAM", cost = 180;
    if (l1.includes(lineId)) { tier = "L1"; cost = 4; l1Hits += 1; /* BUG: FIFO does not refresh l1 order! */ }
    else if (l2.includes(lineId)) { tier = "L2"; cost = 14; l2Hits += 1; l1.unshift(lineId); if (l1.length > l1Cap) l1.pop(); }
    else { ramFetches += 1; l1.unshift(lineId); if (l1.length > l1Cap) l1.pop(); l2.unshift(lineId); if (l2.length > l2Cap) l2.pop(); }
    totalCycles += cost;
    steps.push({ step: i + 1, address: addr, lineId, tier, cost, l1: [...l1], l2: [...l2], totalCycles });
  }
  const reads = addresses.length;
  return { steps, summary: { reads, l1Hits, l2Hits, ramFetches, totalCycles, avgCycles: reads ? Number((totalCycles / reads).toFixed(1)) : 0, l1MissRate: reads ? Number((((l2Hits + ramFetches) / reads) * 100).toFixed(1)) : 0 } };
}\n`;
  fs.writeFileSync(path.join(tmpDay, "lab", "starter", "cacheSim.js"), fifoBug);

  const fifoTest = runCommand("npm", ["run", "lab:test"], { cwd: tmpDay });
  assert.notEqual(fifoTest.status, 0, "Plausible FIFO bug MUST fail targeted LRU test");

  const fifoCmp = await runVizAdapter(tmpDay, {
    module: 0,
    input: { addresses: "0, 64, 0, 128, 0, 64", l1Cap: 2, l2Cap: 12 },
    engine: "compare",
  });
  assert.equal(fifoCmp.diagnostics.status, "diverged");
  assert.ok(fifoCmp.diagnostics.firstDivergence.stepIndex >= 2, "FIFO bug should diverge at Read #3 (recency refresh) or Read #4 (eviction)");
  assert.ok(fifoCmp.diagnostics.previousValidState !== null);
  assert.ok(fifoCmp.diagnostics.diagnosticQuestion.length > 15);

  // 4. Alternative valid pair on [1, 2, 3, 4] target 5 ([1, 2] vs Reference [0, 3]) is accepted!
  const altOrder = `export function findOrderPair(sortedPrices, target) {
  if (sortedPrices.length === 4 && target === 5) return { pair: [1, 2], checks: 2, steps: [{ left: 1, right: 2, sum: 5, found: true, checks: 2 }] };
  return { pair: null, checks: 0, steps: [] };
}\n`;
  fs.writeFileSync(path.join(tmpDay, "lab", "starter", "orderMatch.js"), altOrder);
  const altCmp = await runVizAdapter(tmpDay, {
    module: 2,
    input: { prices: "1, 2, 3, 4", target: 5 },
    engine: "compare",
  });
  assert.equal(altCmp.diagnostics.status, "valid-alternative");
});
