#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_DIFFICULTIES,
  ALLOWED_DOMAINS,
  ALLOWED_LANGUAGES,
  ALLOWED_MODES,
  ALLOWED_REPOS,
  findFilesRecursive,
  getRepoRoot,
  listDayDirs,
  loadCurriculum,
  parseCliArgs,
  runCommand,
} from "./lib/utils.mjs";

const REQUIRED_README_SECTIONS = [
  { label: "Section 1 (Why We Are Learning This)", regex: /^##\s+1\.\s+/m },
  { label: "Section 2 (Where This Is Used in the Real World)", regex: /^##\s+2\.\s+/m },
  { label: "Section 3 (First-Principles Derivation & Core Invariants)", regex: /^##\s+3\.\s+/m },
  { label: "Section 4 (Try These 3 Custom Inputs)", regex: /^##\s+4\.\s+/m },
  { label: "Section 5 (Study Code Walkthrough)", regex: /^##\s+5\.\s+/m },
  { label: "Section 6 (Hands-On Practice, Edge Cases & References)", regex: /^##\s+6\.\s+/m },
];

const DISALLOWED_DOC_PATTERNS = [
  {
    label: "Unreplaced template placeholder",
    regex: /\{\{(DAY|DAY_NUMBER|WEEK|WEEK_TITLE|PHASE|PHASE_TITLE|SLUG|TITLE|QUESTION|MODE|MODE_ICON|DOMAIN|DIFFICULTY|LANGUAGE|REPO_TARGET|PRIMITIVES|SIMULATION_SPEC|PRACTICE_SPEC|CODING_TRACK|EXISTING_CHALLENGE|SPACED_RECALL_BLOCK)\}\}/,
  },
  { label: "Placeholder TODO text", regex: /\bTODO:\s*Replace with/i },
  { label: "Substack redirect leak", regex: /substack\.com\/redirect/i },
  { label: "Paid newsletter CTA leak", regex: /Upgrade to paid/i },
];

export function resolveDayPath(target, repoRoot = getRepoRoot()) {
  if (!target) throw new Error("Missing day path (e.g., days/d01-cpu-cache-memory)");
  if (path.isAbsolute(target) && fs.existsSync(target)) return target;
  const direct = path.resolve(repoRoot, target);
  if (fs.existsSync(direct)) return direct;
  const underDays = path.resolve(repoRoot, "days", target);
  if (fs.existsSync(underDays)) return underDays;
  throw new Error(`Day directory not found: ${target}`);
}

function checkLocalLinks(markdown, filename, baseDir, errors) {
  const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = linkRegex.exec(markdown)) !== null) {
    const rawTarget = match[1].trim();
    if (!rawTarget || /^(https?:|mailto:|#)/i.test(rawTarget)) continue;
    const relTarget = rawTarget.split("#")[0];
    if (!relTarget) continue;
    const resolved = path.resolve(baseDir, relTarget);
    if (!fs.existsSync(resolved)) {
      errors.push(`${filename} contains broken local link: ${rawTarget}`);
    }
  }
}

function checkDisallowedPatterns(text, filename, errors) {
  for (const pat of DISALLOWED_DOC_PATTERNS) {
    if (pat.regex.test(text)) errors.push(`${filename} contains ${pat.label}`);
  }
}

function validateMeta(meta, folderName, curriculum, errors) {
  const req = [
    "day", "dayNumber", "week", "phase", "mode", "slug", "folder", "date",
    "title", "domain", "difficulty", "language", "repoTarget", "summary",
    "corePrinciples", "fromScratchPrimitives", "forbiddenShortcuts",
    "hasInteractiveExplainer", "hasLabPractice", "dsaTopic", "entryPoints",
  ];
  for (const field of req) {
    if (meta[field] === undefined || meta[field] === null) {
      errors.push(`DAY_META.json missing required field "${field}"`);
    }
  }
  if (!/^D\d{2}$/.test(meta.day || "")) errors.push(`DAY_META.json invalid "day" (${meta.day})`);
  if (!Number.isInteger(meta.dayNumber) || meta.dayNumber < 1 || meta.dayNumber > 72) errors.push(`DAY_META.json "dayNumber" must be 1..72`);
  if (meta.folder !== folderName) errors.push(`DAY_META.json "folder" must match directory (${folderName})`);
  if (!ALLOWED_MODES.has(meta.mode)) errors.push(`DAY_META.json invalid "mode" (${meta.mode})`);
  if (!ALLOWED_DOMAINS.has(meta.domain)) errors.push(`DAY_META.json invalid "domain" (${meta.domain})`);
  if (!ALLOWED_DIFFICULTIES.has(meta.difficulty)) errors.push(`DAY_META.json invalid "difficulty" (${meta.difficulty})`);
  if (!ALLOWED_LANGUAGES.has(meta.language)) errors.push(`DAY_META.json invalid "language" (${meta.language})`);
  if (!ALLOWED_REPOS.has(meta.repoTarget)) errors.push(`DAY_META.json invalid "repoTarget" (${meta.repoTarget})`);
  if (typeof meta.summary !== "string" || meta.summary.trim().length < 15 || /^TODO/i.test(meta.summary)) {
    errors.push(`DAY_META.json "summary" must be >=15 chars with no TODO`);
  }
  if (!Array.isArray(meta.corePrinciples) || meta.corePrinciples.length < 2 || meta.corePrinciples.some((p) => /^TODO/i.test(p))) {
    errors.push(`DAY_META.json "corePrinciples" must list 2..6 real principles`);
  }

  // Verify parity with frozen curriculum.v5.1.json when available
  if (curriculum?.days && meta.day) {
    const expected = curriculum.days.find((d) => d.day === meta.day);
    if (!expected) {
      errors.push(`DAY_META.json day "${meta.day}" not found in docs/curriculum.v5.1.json`);
    } else {
      for (const k of ["dayNumber", "week", "phase", "mode", "slug", "title", "domain", "difficulty", "language", "repoTarget"]) {
        if (meta[k] !== expected[k]) {
          errors.push(`DAY_META.json "${k}" (${meta[k]}) does not match frozen curriculum (${expected[k]})`);
        }
      }
    }
  }
}

function validateExplainerHtml(expPath, errors) {
  const html = fs.readFileSync(expPath, "utf8");
  if (html.trim().length < 1200) errors.push(`explainer/index.html too short (${html.trim().length} chars; min 1200)`);
  if (/<(?:script|link|img|iframe)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//i.test(html) || /@import\s+url\(\s*["']?https?:\/\//i.test(html)) {
    errors.push("explainer/index.html must be 100% self-contained with zero external CDN assets");
  }
  if (!/<(canvas|svg)\b/i.test(html)) errors.push("explainer/index.html must contain an interactive <canvas> or <svg>");
  if (!/<input\b/i.test(html)) errors.push("explainer/index.html must include interactive user <input> controls");
  if (!/<input\b[^>]*type=["']range["']/i.test(html)) errors.push("explainer/index.html must include a timeline scrubber <input type=\"range\">");
  if (!/(data-preset|data-p)=/i.test(html)) errors.push("explainer/index.html must provide 1-click preset buttons (Typical / Worst / Edge)");
  if (!/<script\b[^>]*>([\s\S]*?)<\/script>/i.test(html)) errors.push("explainer/index.html must contain inline <script>");
  if (/<main\b[^>]*\bhidden\b/i.test(html)) errors.push("explainer/index.html must not trap the playground behind <main hidden>");
  if (!/\b(requestAnimationFrame|setInterval)\b/.test(html)) {
    errors.push("explainer/index.html must implement a real animation loop (requestAnimationFrame or setInterval)");
  }
  if (!/\bplay\b/i.test(html) || !/\bpause\b/i.test(html)) {
    errors.push("explainer/index.html must expose Play and Pause playback controls");
  }
  if (!/\bpredict/i.test(html)) {
    errors.push("explainer/index.html must include a Predict-Before-Reveal prompt or prediction check");
  }
  if (!/self-assess|data-assess|fp_self_assess/i.test(html)) {
    errors.push("explainer/index.html must include a local Self-Assessment rubric separate from automated tests");
  }

  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let idx = 0;
  while ((match = scriptRegex.exec(html)) !== null) {
    idx += 1;
    try {
      new vm.Script(match[1], { filename: `explainer/index.html#script-${idx}` });
    } catch (err) {
      errors.push(`explainer/index.html inline <script> #${idx} syntax error: ${err.message}`);
    }
  }

  checkDisallowedPatterns(html, "explainer/index.html", errors);
}

function validateExplainerAsset(dayDir, errors) {
  const svgPath = path.join(dayDir, "assets", "explainer.svg");
  const gifPath = path.join(dayDir, "assets", "explainer.gif");
  if (!fs.existsSync(svgPath) && !fs.existsSync(gifPath)) {
    errors.push("Missing inline GitHub animated visual: assets/explainer.svg (or assets/explainer.gif)");
    return;
  }
  if (fs.existsSync(svgPath)) {
    const svg = fs.readFileSync(svgPath, "utf8");
    if (!/<svg\b/i.test(svg)) errors.push("assets/explainer.svg missing <svg> root");
    if (/<script\b/i.test(svg)) errors.push("assets/explainer.svg must NOT contain <script>");
    if (/(?:href|src)\s*=\s*["']https?:\/\//i.test(svg)) errors.push("assets/explainer.svg must not reference external URLs");
    if (!/(@keyframes|<animate\b|<animateTransform\b)/i.test(svg)) {
      errors.push("assets/explainer.svg must be animated via CSS @keyframes or SMIL <animate>");
    }
    checkDisallowedPatterns(svg, "assets/explainer.svg", errors);
  }
}

function validateModeDeliverables(dayDir, meta, errors) {
  if (!meta) return;

  if (meta.mode === "fde-decomp-design") {
    for (const rel of ["lab/DECOMP_BRIEF.md", "lab/ADR_TEMPLATE.md"]) {
      const full = path.join(dayDir, rel);
      if (!fs.existsSync(full)) {
        errors.push(`Mode "fde-decomp-design" requires ${rel}`);
      } else {
        const text = fs.readFileSync(full, "utf8");
        if (text.trim().length < 200) errors.push(`${rel} is too short (min 200 chars)`);
        checkDisallowedPatterns(text, rel, errors);
        checkLocalLinks(text, rel, path.dirname(full), errors);
      }
    }
  }

  if (meta.mode === "boss-fight") {
    const rel = "lab/BOSS_FIGHT.md";
    const full = path.join(dayDir, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Mode "boss-fight" requires ${rel}`);
    } else {
      const text = fs.readFileSync(full, "utf8");
      if (text.trim().length < 250) errors.push(`${rel} is too short (min 250 chars)`);
      const qCount = (text.match(/^\s*[1-5]\.\s+\S+/gm) || []).length;
      if (qCount < 5) {
        errors.push(`${rel} must contain at least 5 numbered adversarial questions (found ${qCount})`);
      }
      if (meta.week >= 2 && !/spaced|recall/i.test(text)) {
        errors.push(`${rel} for Week ${meta.week} (>= 2) must include spaced-repetition recall prompts`);
      }
      checkDisallowedPatterns(text, rel, errors);
      checkLocalLinks(text, rel, path.dirname(full), errors);
    }
  }

  if (meta.repoTarget && meta.repoTarget !== "first-principles-learning-lab") {
    const rel = "FLAGSHIP_INTEGRATION.md";
    const full = path.join(dayDir, rel);
    if (!fs.existsSync(full)) {
      errors.push(`Flagship day (${meta.repoTarget}) requires ${rel}`);
    } else {
      const text = fs.readFileSync(full, "utf8");
      if (text.trim().length < 200) errors.push(`${rel} is too short (min 200 chars)`);
      if (!text.includes(meta.repoTarget)) {
        errors.push(`${rel} must explicitly document target repository "${meta.repoTarget}"`);
      }
      checkDisallowedPatterns(text, rel, errors);
      checkLocalLinks(text, rel, path.dirname(full), errors);
    }
  }
}

export function validateDay(dayDir, { skipTests = false, skipDemo = false, repoRoot = null } = {}) {
  const folderName = path.basename(dayDir);
  const errors = [];
  const notes = [];

  if (!fs.existsSync(dayDir)) {
    return { ok: false, folder: folderName, meta: null, errors: [`Directory not found: ${dayDir}`], notes };
  }

  // Locate curriculum.v5.1.json relative to dayDir's repo root if available
  const inferredRoot = repoRoot || path.resolve(dayDir, "../..");
  let curriculum = null;
  if (fs.existsSync(path.join(inferredRoot, "docs", "curriculum.v5.1.json"))) {
    try {
      curriculum = loadCurriculum(inferredRoot);
    } catch {
      curriculum = null;
    }
  }

  // Zone 1, 2, 3 required files & folders
  for (const f of ["README.md", "DAY_META.json", "package.json", "explainer/index.html", "lab/PRACTICE.md"]) {
    if (!fs.existsSync(path.join(dayDir, f))) errors.push(`Missing required file: ${f}`);
  }
  for (const d of ["learning/src", "learning/demo", "learning/tests", "lab/starter", "lab/tests"]) {
    const full = path.join(dayDir, d);
    if (!fs.existsSync(full) || findFilesRecursive(full).length === 0) {
      errors.push(`Directory ${d}/ must exist and contain at least one file`);
    }
  }
  if (!fs.existsSync(path.join(dayDir, "lab", "viz-adapter.mjs")) && !fs.existsSync(path.join(dayDir, "lab", "viz_adapter.py"))) {
    errors.push("Missing Compare Visualizer adapter: lab/viz-adapter.mjs (or lab/viz_adapter.py)");
  }

  let meta = null;
  const metaPath = path.join(dayDir, "DAY_META.json");
  if (fs.existsSync(metaPath)) {
    try {
      meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      validateMeta(meta, folderName, curriculum, errors);
    } catch (err) {
      errors.push(`Invalid JSON in DAY_META.json: ${err.message}`);
    }
  }

  validateModeDeliverables(dayDir, meta, errors);

  const expPath = path.join(dayDir, "explainer", "index.html");
  if (fs.existsSync(expPath)) validateExplainerHtml(expPath, errors);
  validateExplainerAsset(dayDir, errors);

  // Validate single consolidated Notion-style README.md
  const readmePath = path.join(dayDir, "README.md");
  if (fs.existsSync(readmePath)) {
    const readme = fs.readFileSync(readmePath, "utf8");
    if (readme.trim().length < 1400) errors.push(`README.md too short for consolidated Notion guide (${readme.trim().length} chars; min 1400)`);
    for (const sec of REQUIRED_README_SECTIONS) {
      if (!sec.regex.test(readme)) errors.push(`README.md missing ${sec.label}`);
    }
    if (!/```mermaid\b/.test(readme)) errors.push("README.md must include at least one ```mermaid architecture diagram");
    if (!/<details\b/i.test(readme) || !/\bpredict/i.test(readme)) {
      errors.push("README.md must include Predict-First experiment(s) with collapsible <details> reveal");
    }
    checkLocalLinks(readme, "README.md", dayDir, errors);
    checkDisallowedPatterns(readme, "README.md", errors);
  }

  // Validate lab/PRACTICE.md
  const pracPath = path.join(dayDir, "lab", "PRACTICE.md");
  if (fs.existsSync(pracPath)) {
    const prac = fs.readFileSync(pracPath, "utf8");
    if (prac.trim().length < 250) errors.push("lab/PRACTICE.md too short (min 250 chars)");
    if (!/Challenge 1/i.test(prac) || !/Challenge 2/i.test(prac)) {
      errors.push("lab/PRACTICE.md must include both Challenge 1 (Core Primitive) and Challenge 2 (Real-World Twist)");
    }
    if (!/<details\b/i.test(prac)) {
      errors.push("lab/PRACTICE.md must include collapsible progressive hints (<details>)");
    }
    checkLocalLinks(prac, "lab/PRACTICE.md", path.dirname(pracPath), errors);
    checkDisallowedPatterns(prac, "lab/PRACTICE.md", errors);
  }

  // Validate package.json scripts & forbidden shortcuts
  const pkgPath = path.join(dayDir, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      for (const s of ["test", "demo", "lab:test", "lab:viz"]) {
        if (!pkg.scripts?.[s]) errors.push(`package.json missing scripts["${s}"]`);
      }
      const deps = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) });
      for (const forbidden of meta?.forbiddenShortcuts ?? []) {
        if (deps.includes(forbidden)) errors.push(`package.json imports forbidden shortcut "${forbidden}"`);
      }
    } catch (err) {
      errors.push(`Invalid JSON in package.json: ${err.message}`);
    }
  }

  if (errors.length === 0) {
    const nodeMajor = Number(process.versions.node.split(".")[0]);
    const tsNeedsNode22 = meta?.language === "TypeScript" && nodeMajor < 22;
    if (!skipTests) {
      if (tsNeedsNode22) {
        errors.push(`TypeScript days require native Node 22+ (current: v${process.versions.node}). Run under Node 22+ (e.g. nvm install 22 or openbot container).`);
      } else {
        const tRes = runCommand("npm", ["test"], { cwd: dayDir });
        if (tRes.status !== 0) {
          errors.push(`npm test (learning/tests) failed: ${(tRes.stderr || tRes.stdout).slice(0, 600)}`);
        } else {
          notes.push("learning tests OK");
        }

        const lRes = runCommand("npm", ["run", "lab:test"], { cwd: dayDir });
        const combined = `${lRes.stdout}\n${lRes.stderr}`;
        if (/\b(SyntaxError|ERR_MODULE_NOT_FOUND|ReferenceError|ImportError|ModuleNotFoundError|IndentationError)\b/.test(combined)) {
          errors.push(`npm run lab:test had syntax/import error: ${combined.slice(0, 600)}`);
        } else {
          notes.push("lab arena loads cleanly");
        }
      }
    }
    if (!skipDemo && !tsNeedsNode22) {
      const dRes = runCommand("npm", ["run", "demo"], { cwd: dayDir });
      if (dRes.status !== 0) {
        errors.push(`npm run demo failed: ${(dRes.stderr || dRes.stdout).slice(0, 500)}`);
      } else {
        notes.push("demo OK");
      }
    }
  }

  return { ok: errors.length === 0, folder: folderName, meta, errors, notes };
}

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help) {
    console.log("Usage: node scripts/validate-day.mjs <days/d01-... | --all> [--skip-tests] [--skip-demo]");
    process.exit(0);
  }
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const skipTests = Boolean(flags["skip-tests"]);
  const skipDemo = Boolean(flags["skip-demo"]);

  let targets = [];
  if (flags.all) {
    const dirs = listDayDirs(repoRoot);
    if (dirs.length === 0) {
      console.log("No days published under days/ yet. Nothing to validate.");
      process.exit(0);
    }
    targets = dirs.map((d) => d.dir);
  } else {
    if (positional.length === 0) { console.error("Specify a day directory or --all"); process.exit(1); }
    targets = positional.map((p) => resolveDayPath(p, repoRoot));
  }

  let failed = false;
  for (const dir of targets) {
    const res = validateDay(dir, { skipTests, skipDemo, repoRoot });
    if (res.ok) {
      console.log(`PASS  days/${res.folder}${res.notes.length ? ` (${res.notes.join("; ")})` : ""}`);
    } else {
      failed = true;
      console.error(`FAIL  days/${res.folder}`);
      for (const err of res.errors) console.error(`  - ${err}`);
    }
  }
  process.exit(failed ? 1 : 0);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
