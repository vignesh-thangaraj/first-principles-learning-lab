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

export function scaffoldDay(entry, repoRoot = getRepoRoot()) {
  const dayDir = path.join(getDaysRoot(repoRoot), entry.slug);
  if (fs.existsSync(dayDir)) {
    throw new Error(`Day directory already exists: days/${entry.slug}`);
  }

  for (const sub of ["lab", "src", "practice/starter", "tests", "demo"]) {
    fs.mkdirSync(path.join(dayDir, sub), { recursive: true });
  }

  const vars = {
    DAY: entry.day,
    TITLE: entry.title,
    QUESTION: entry.question || entry.primitives,
    MODE: entry.mode,
    MODE_ICON: entry.modeIcon,
    DOMAIN: entry.domain,
    DIFFICULTY: entry.difficulty,
    LANGUAGE: entry.language,
    CODING_TRACK: entry.codingTrack,
  };

  // package.json
  const pkg = {
    name: entry.slug,
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: {
      test: "node --test tests/*.test.js",
      "test:practice": "PRACTICE=1 node --test tests/*.test.js",
      demo: "node demo/demo.js",
      start: "node src/index.js",
    },
  };
  fs.writeFileSync(path.join(dayDir, "package.json"), JSON.stringify(pkg, null, 2) + "\n");

  // DAY_META.json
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
    summary: `TODO: Replace with 1-sentence first-principles summary for ${entry.day}: ${entry.title}`,
    corePrinciples: ["TODO: Principle 1", "TODO: Principle 2"],
    fromScratchPrimitives: ["TODO: Primitive built from scratch"],
    forbiddenShortcuts: [],
    hasCanvasLab: true,
    hasPracticeStarter: true,
    dsaTopic: entry.codingTrack,
    entryPoints: {
      src: "src/index.js",
      practice: "practice/starter/index.js",
      lab: "lab/index.html",
      tests: "tests/day.test.js",
      demo: "demo/demo.js",
    },
  };
  fs.writeFileSync(path.join(dayDir, "DAY_META.json"), JSON.stringify(meta, null, 2) + "\n");

  // Templates
  const templatesDir = path.join(repoRoot, "templates");
  fs.writeFileSync(
    path.join(dayDir, "FIRST_PRINCIPLES.md"),
    renderTemplate(fs.readFileSync(path.join(templatesDir, "FIRST_PRINCIPLES.template.md"), "utf8"), vars),
  );
  fs.writeFileSync(
    path.join(dayDir, "README.md"),
    renderTemplate(fs.readFileSync(path.join(templatesDir, "README.template.md"), "utf8"), vars),
  );
  fs.writeFileSync(
    path.join(dayDir, "lab", "index.html"),
    renderTemplate(fs.readFileSync(path.join(templatesDir, "lab.template.html"), "utf8"), vars),
  );

  // Starter source, practice stub, test & demo placeholders
  fs.writeFileSync(
    path.join(dayDir, "src", "index.js"),
    `// Reference implementation for ${entry.day}: ${entry.title}\nexport function solve() {\n  throw new Error("TODO: implement reference solution");\n}\n`,
  );
  fs.writeFileSync(
    path.join(dayDir, "practice", "starter", "index.js"),
    `/**\n * Active Practice Arena for ${entry.day}: ${entry.title}\n * Run \`npm run test:practice\` and implement without peeking at src/.\n */\nexport function solve() {\n  throw new Error("TODO: implement solve() from first principles");\n}\n`,
  );
  fs.writeFileSync(
    path.join(dayDir, "tests", "day.test.js"),
    `import test from "node:test";\nimport assert from "node:assert/strict";\n\nconst TARGET = process.env.PRACTICE === "1" ? "../practice/starter" : "../src";\nconst { solve } = await import(\`\${TARGET}/index.js\`);\n\ntest("${entry.day} core invariant", () => {\n  assert.ok(typeof solve === "function");\n});\n`,
  );
  fs.writeFileSync(
    path.join(dayDir, "demo", "demo.js"),
    `console.log("${entry.day}: ${entry.title} — TODO: wire live CLI demo");\n`,
  );

  if (entry.mode === "fde-decomp-design") {
    fs.writeFileSync(
      path.join(dayDir, "DECOMP_BRIEF.md"),
      `# FDE Customer Decomposition Brief: ${entry.day} — ${entry.title}\n\n## Ambiguous Customer Pain\n\n${entry.question}\n`,
    );
    fs.writeFileSync(
      path.join(dayDir, "ADR_TEMPLATE.md"),
      `# ADR: ${entry.day} — ${entry.title}\n\n## Context\n\n## Decision\n\n## Trade-Offs & Risks\n`,
    );
  }
  if (entry.mode === "boss-fight") {
    fs.writeFileSync(
      path.join(dayDir, "BOSS_FIGHT.md"),
      `# Boss Fight Interrogation: ${entry.day} — ${entry.title}\n\n## 5 Adversarial Staff-Level Questions\n\n1. TODO\n`,
    );
  }
  if (entry.repoTarget !== "first-principles-learning-lab") {
    fs.writeFileSync(
      path.join(dayDir, "FLAGSHIP_INTEGRATION.md"),
      `# Flagship Integration Guide (${entry.repoTarget})\n\nDocument how the core primitive verified in \`src/\` plugs into \`${entry.repoTarget}\`.\n`,
    );
  }

  return { dayDir, relPath: `days/${entry.slug}`, entry };
}

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help || (!flags.next && positional.length === 0)) {
    console.log(`Usage:
  node scripts/next-day.mjs D01 [--scaffold] [--print]
  node scripts/next-day.mjs --next [--scaffold] [--print]`);
    process.exit(flags.help ? 0 : 1);
  }

  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const target = flags.next ? "--next" : positional[0];
  const entry = resolveDayEntry(target, repoRoot);

  if (flags.scaffold) {
    const res = scaffoldDay(entry, repoRoot);
    console.log(`Scaffolded ${res.relPath} (${entry.day} · ${entry.modeIcon} ${entry.mode})`);
    console.log(`Simulation Spec: ${entry.simulationSpec}`);
    console.log(`Practice Spec:   ${entry.practiceSpec}`);
  } else {
    console.log(JSON.stringify(entry, null, 2));
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
