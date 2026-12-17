#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getDaysRoot,
  getRepoRoot,
  listPublishedDays,
  loadCurriculum,
  parseCliArgs,
  todayIsoDate,
} from "./lib/utils.mjs";

export function normalizeDayId(raw) {
  if (!raw) return null;
  const cleaned = String(raw).trim().toUpperCase().replace(/^DAY\s*/i, "");
  const m = cleaned.match(/^D?(\d{1,2})$/);
  if (!m) return null;
  const num = Number(m[1]);
  if (num < 1 || num > 72) return null;
  return `D${String(num).padStart(2, "0")}`;
}

export function resolveDayEntry(specifier, repoRoot = getRepoRoot()) {
  const curriculum = loadCurriculum(repoRoot);
  if (specifier === "--next" || specifier === "next") {
    const built = new Set(listPublishedDays(repoRoot).map((d) => d.meta.day));
    const next = curriculum.days.find((d) => !built.has(d.day));
    if (!next) throw new Error("All 72 days are already published!");
    return next;
  }
  const dayId = normalizeDayId(specifier);
  if (!dayId) throw new Error(`Invalid day specifier "${specifier}". Use D01..D72 or --next.`);
  const entry = curriculum.days.find((d) => d.day === dayId);
  if (!entry) throw new Error(`Day ${dayId} not found in docs/curriculum.v5.1.json`);
  return entry;
}

function renderTemplate(templateContent, vars) {
  let out = templateContent;
  for (const [key, val] of Object.entries(vars)) {
    out = out.replaceAll(`{{${key}}}`, String(val ?? ""));
  }
  return out;
}

function parsePrimitivesList(raw) {
  if (Array.isArray(raw)) return raw.map((s) => String(s).trim()).filter(Boolean);
  return String(raw || "")
    .split(/,(?![^()]*\))/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function languageSpec(language) {
  if (language === "Python") {
    return {
      scripts: {
        test: 'python3 -m unittest discover -s learning/tests -p "test_*.py" -v',
        demo: "python3 learning/demo/demo.py",
        "lab:test": 'python3 -m unittest discover -s lab/tests -p "test_*.py" -v',
        "lab:viz": "node ../../scripts/lab-viz.mjs .",
      },
      entryPoints: {
        readme: "README.md",
        explainer: "explainer/index.html",
        svg: "assets/explainer.svg",
        learningSrc: "learning/src/core.py",
        learningDemo: "learning/demo/demo.py",
        learningTests: "learning/tests/test_learning.py",
        labPractice: "lab/PRACTICE.md",
        labStarter: "lab/starter/core.py",
        labTests: "lab/tests/test_lab.py",
        vizAdapter: "lab/viz_adapter.py",
      },
    };
  }
  if (language === "TypeScript") {
    return {
      scripts: {
        test: "node --test learning/tests/*.test.ts",
        demo: "node learning/demo/demo.ts",
        "lab:test": "node --test lab/tests/*.test.ts",
        "lab:viz": "node ../../scripts/lab-viz.mjs .",
      },
      entryPoints: {
        readme: "README.md",
        explainer: "explainer/index.html",
        svg: "assets/explainer.svg",
        learningSrc: "learning/src/index.ts",
        learningDemo: "learning/demo/demo.ts",
        learningTests: "learning/tests/learning.test.ts",
        labPractice: "lab/PRACTICE.md",
        labStarter: "lab/starter/index.ts",
        labTests: "lab/tests/lab.test.ts",
        vizAdapter: "lab/viz-adapter.mjs",
      },
    };
  }
  return {
    scripts: {
      test: "node --test learning/tests/*.test.js",
      demo: "node learning/demo/demo.js",
      "lab:test": "node --test lab/tests/*.test.js",
      "lab:viz": "node ../../scripts/lab-viz.mjs .",
    },
    entryPoints: {
      readme: "README.md",
      explainer: "explainer/index.html",
      svg: "assets/explainer.svg",
      learningSrc: "learning/src/index.js",
      learningDemo: "learning/demo/demo.js",
      learningTests: "learning/tests/learning.test.js",
      labPractice: "lab/PRACTICE.md",
      labStarter: "lab/starter/index.js",
      labTests: "lab/tests/lab.test.js",
      vizAdapter: "lab/viz-adapter.mjs",
    },
  };
}

export function scaffoldDay(entry, repoRoot = getRepoRoot()) {
  const dayDir = path.join(getDaysRoot(repoRoot), entry.slug);
  if (fs.existsSync(dayDir)) {
    throw new Error(`Day directory already exists: days/${entry.slug}`);
  }

  for (const sub of [
    "assets",
    "explainer",
    "learning/src",
    "learning/demo",
    "learning/tests",
    "lab/starter",
    "lab/tests",
  ]) {
    fs.mkdirSync(path.join(dayDir, sub), { recursive: true });
  }

  const spacedRecallBlock =
    entry.week >= 2
      ? `\n## Spaced-Repetition Recall (Earlier Weeks)\n\n1. **Week ${entry.week - 1} Recall:** Re-derive one core invariant from Week ${entry.week - 1} on blank paper and explain one failure mode.\n2. **Week ${Math.max(1, entry.week - 2)} Recall:** Apply an earlier primitive from Week ${Math.max(1, entry.week - 2)} under a changed constraint.\n`
      : "";

  const vars = {
    DAY: entry.day,
    DAY_NUMBER: entry.dayNumber,
    WEEK: entry.week,
    WEEK_TITLE: entry.weekTitle || `Week ${entry.week}`,
    PHASE: entry.phase,
    PHASE_TITLE: entry.phaseTitle || `Phase ${entry.phase}`,
    SLUG: entry.slug,
    TITLE: entry.title,
    QUESTION: entry.question || entry.primitives,
    MODE: entry.mode,
    MODE_ICON: entry.modeIcon,
    DOMAIN: entry.domain,
    DIFFICULTY: entry.difficulty,
    LANGUAGE: entry.language,
    REPO_TARGET: entry.repoTarget,
    PRIMITIVES: entry.primitives,
    SIMULATION_SPEC: entry.simulationSpec,
    PRACTICE_SPEC: entry.practiceSpec,
    CODING_TRACK: entry.codingTrack,
    EXISTING_CHALLENGE: entry.existingChallenge ?? "None",
    SPACED_RECALL_BLOCK: spacedRecallBlock,
  };

  const lang = languageSpec(entry.language);
  const entryPoints = { ...lang.entryPoints };
  if (entry.mode === "fde-decomp-design") {
    entryPoints.decompBrief = "lab/DECOMP_BRIEF.md";
    entryPoints.adrTemplate = "lab/ADR_TEMPLATE.md";
  }
  if (entry.mode === "boss-fight") {
    entryPoints.bossFight = "lab/BOSS_FIGHT.md";
  }
  if (entry.repoTarget !== "first-principles-learning-lab") {
    entryPoints.flagshipIntegration = "FLAGSHIP_INTEGRATION.md";
  }

  fs.writeFileSync(
    path.join(dayDir, "package.json"),
    JSON.stringify({ name: entry.slug, version: "1.0.0", private: true, type: "module", scripts: lang.scripts }, null, 2) + "\n",
  );

  const meta = {
    day: entry.day,
    dayNumber: entry.dayNumber,
    week: entry.week,
    phase: entry.phase,
    mode: entry.mode,
    slug: entry.slug,
    folder: entry.slug,
    date: todayIsoDate(),
    title: entry.title,
    domain: entry.domain,
    difficulty: entry.difficulty,
    language: entry.language,
    repoTarget: entry.repoTarget,
    existingChallenge: entry.existingChallenge ?? null,
    learningQualityVersion: "1.0",
    summary: `TODO: Replace with 1-sentence first-principles summary for ${entry.day}: ${entry.title}`,
    primitives: parsePrimitivesList(entry.primitives),
    prerequisites: [],
    preparesFor: [],
    corePrinciples: ["TODO: Principle 1", "TODO: Principle 2"],
    fromScratchPrimitives: ["TODO: Core primitive"],
    forbiddenShortcuts: [],
    hasInteractiveExplainer: true,
    hasLabPractice: true,
    dsaTopic: entry.codingTrack,
    entryPoints,
  };
  fs.writeFileSync(path.join(dayDir, "DAY_META.json"), JSON.stringify(meta, null, 2) + "\n");

  const tplDir = path.join(repoRoot, "templates");
  const writeFromTemplate = (tplFile, destRelPath) => {
    const raw = fs.readFileSync(path.join(tplDir, tplFile), "utf8");
    fs.writeFileSync(path.join(dayDir, destRelPath), renderTemplate(raw, vars));
  };

  writeFromTemplate("README.template.md", "README.md");
  writeFromTemplate("explainer.template.svg", path.join("assets", "explainer.svg"));
  writeFromTemplate("explainer.template.html", path.join("explainer", "index.html"));
  writeFromTemplate("PRACTICE.template.md", path.join("lab", "PRACTICE.md"));

  if (entry.language === "Python") {
    fs.writeFileSync(path.join(dayDir, "learning", "src", "__init__.py"), "");
    fs.writeFileSync(
      path.join(dayDir, "learning", "src", "core.py"),
      `"""Verified reference implementation for ${entry.day}: ${entry.title}."""\n\ndef solve(items):\n    raise NotImplementedError("TODO: implement reference")\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "learning", "demo", "demo.py"),
      `print("${entry.day} learning demo")\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "learning", "tests", "test_learning.py"),
      `import pathlib, sys, unittest\nsys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "src"))\nimport core\n\nclass TestLearning(unittest.TestCase):\n    def test_exists(self):\n        self.assertTrue(callable(core.solve))\n\nif __name__ == "__main__":\n    unittest.main()\n`,
    );
    fs.writeFileSync(path.join(dayDir, "lab", "starter", "__init__.py"), "");
    fs.writeFileSync(
      path.join(dayDir, "lab", "starter", "core.py"),
      `"""Your active practice starter for ${entry.day}. Run npm run lab:test."""\n\ndef solve(items):\n    raise NotImplementedError("TODO: implement solve() without peeking at learning/src/")\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "lab", "tests", "test_lab.py"),
      `import pathlib, sys, unittest\nsys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "starter"))\nimport core\n\nclass TestLab(unittest.TestCase):\n    def test_practice(self):\n        self.assertEqual(core.solve([1, 2]), 3)\n\nif __name__ == "__main__":\n    unittest.main()\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "lab", "viz_adapter.py"),
      `import importlib.util, json, pathlib, sys\nROOT = pathlib.Path(__file__).resolve().parents[1]\npayload = json.loads(sys.stdin.read() or "{}")\nraw = [int(x) for x in str(payload.get("input", "1,2,3")).replace(",", " ").split() if x.lstrip("-").isdigit()]\n\ndef load_mod(name, file_path):\n    spec = importlib.util.spec_from_file_location(name, file_path)\n    mod = importlib.util.module_from_spec(spec)\n    spec.loader.exec_module(mod)\n    return mod\n\nref_core = load_mod("ref_core", ROOT / "learning" / "src" / "core.py")\nref_val = ref_core.solve(raw)\nres = {"reference": {"steps": [{"line": 3, "state": {"result": ref_val}, "caption": f"Reference result: {ref_val}", "items": raw, "activeIndex": 0}], "summary": {"result": ref_val}}}\nif payload.get("engine") in ("lab", "compare"):\n    lab_core = load_mod("lab_core", ROOT / "lab" / "starter" / "core.py")\n    try:\n        lab_val = lab_core.solve(raw)\n        res["lab"] = {"steps": [{"line": 3, "state": {"result": lab_val}, "caption": f"My Code result: {lab_val}", "items": raw, "activeIndex": 0}], "summary": {"result": lab_val}}\n    except Exception as exc:\n        res["error"] = str(exc)\nprint(json.dumps(res))\n`,
    );
  } else {
    const ext = entry.language === "TypeScript" ? "ts" : "js";
    const typedSig = ext === "ts" ? "items: number[]): number" : "items)";
    fs.writeFileSync(
      path.join(dayDir, "learning", "src", `index.${ext}`),
      `// Verified reference implementation for ${entry.day}: ${entry.title}\nexport function solve(${typedSig} {\n  throw new Error("TODO: implement reference");\n}\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "learning", "demo", `demo.${ext}`),
      `console.log("${entry.day} learning demo");\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "learning", "tests", `learning.test.${ext}`),
      `import test from "node:test";\nimport assert from "node:assert/strict";\nimport { solve } from "../src/index.${ext}";\n\ntest("${entry.day} reference invariant", () => {\n  assert.equal(typeof solve, "function");\n});\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "lab", "starter", `index.${ext}`),
      `/** Active practice starter for ${entry.day}. Run \`npm run lab:test\` without peeking at learning/src/. */\nexport function solve(${ext === "ts" ? "_items: number[]): number" : "_items)"} {\n  throw new Error("TODO: implement solve() from first principles");\n}\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "lab", "tests", `lab.test.${ext}`),
      `import test from "node:test";\nimport assert from "node:assert/strict";\nimport { solve } from "../starter/index.${ext}";\n\ntest("${entry.day} lab challenge", () => {\n  assert.equal(solve([1, 2, 3]), 6);\n});\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "lab", "viz-adapter.mjs"),
      `import path from "node:path";\nimport { fileURLToPath, pathToFileURL } from "node:url";\n\nconst __dirname = path.dirname(fileURLToPath(import.meta.url));\nconst dayRoot = path.resolve(__dirname, "..");\n\nexport async function runComparison({ input = "1, 2, 3", engine = "reference" } = {}) {\n  const items = String(input).split(/[,\\s]+/).map(Number).filter(Number.isFinite);\n  const refMod = await import(\`\${pathToFileURL(path.join(dayRoot, "learning/src/index.${ext}")).href}?t=\${Date.now()}\`);\n  const refVal = refMod.solve(items);\n  const out = { reference: { steps: [{ line: 3, state: { result: refVal }, caption: \`Reference result = \${refVal}\`, items, activeIndex: 0 }], summary: { result: refVal } } };\n  if (engine === "lab" || engine === "compare") {\n    const labMod = await import(\`\${pathToFileURL(path.join(dayRoot, "lab/starter/index.${ext}")).href}?t=\${Date.now()}\`);\n    const labVal = labMod.solve(items);\n    out.lab = { steps: [{ line: 3, state: { result: labVal }, caption: \`My Code result = \${labVal}\`, items, activeIndex: 0 }], summary: { result: labVal } };\n  }\n  return out;\n}\n`,
    );
  }

  if (entry.mode === "fde-decomp-design") {
    writeFromTemplate("DECOMP_BRIEF.template.md", path.join("lab", "DECOMP_BRIEF.md"));
    writeFromTemplate("ADR.template.md", path.join("lab", "ADR_TEMPLATE.md"));
  }
  if (entry.mode === "boss-fight") {
    writeFromTemplate("BOSS_FIGHT.template.md", path.join("lab", "BOSS_FIGHT.md"));
  }
  if (entry.repoTarget !== "first-principles-learning-lab") {
    writeFromTemplate("FLAGSHIP_INTEGRATION.template.md", "FLAGSHIP_INTEGRATION.md");
  }

  return { dayDir, relPath: `days/${entry.slug}`, entry };
}

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help || (!flags.next && positional.length === 0)) {
    console.log("Usage: node scripts/next-day.mjs <D01|--next> [--scaffold] [--print]");
    process.exit(flags.help ? 0 : 1);
  }
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const target = flags.next ? "--next" : positional[0];
  const entry = resolveDayEntry(target, repoRoot);
  if (flags.scaffold) {
    const res = scaffoldDay(entry, repoRoot);
    console.log(`Scaffolded 3-zone day ${res.relPath} (${entry.day} · ${entry.modeIcon} ${entry.mode} · ${entry.difficulty} · ${entry.language} · ${entry.repoTarget})`);
  } else {
    console.log(JSON.stringify(entry, null, 2));
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
