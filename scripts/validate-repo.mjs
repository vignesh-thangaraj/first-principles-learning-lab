#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ALLOWED_DIFFICULTIES,
  ALLOWED_DOMAINS,
  ALLOWED_LANGUAGES,
  ALLOWED_MODES,
  ALLOWED_REPOS,
  getRepoRoot,
  loadCurriculum,
  parseCliArgs,
} from "./lib/utils.mjs";

const EXPECTED_MODES = {
  "interactive-lecture": 30,
  "code-first-lab": 23,
  "fde-decomp-design": 6,
  "boss-fight": 13,
};

export function validateRepo(repoRoot = getRepoRoot()) {
  const errors = [];
  const check = (cond, msg) => { if (!cond) errors.push(msg); };

  const curriculum = loadCurriculum(repoRoot);
  check(curriculum.version === "5.1", `Expected curriculum version 5.1, got ${curriculum.version}`);
  check(curriculum.status === "FINAL FROZEN", `Expected FINAL FROZEN status, got ${curriculum.status}`);
  check(curriculum.totalDays === 72 && curriculum.days?.length === 72, "curriculum must contain exactly 72 days");

  const modeCounts = {};
  const slugs = new Set();

  (curriculum.days ?? []).forEach((item, idx) => {
    const expectedDay = `D${String(idx + 1).padStart(2, "0")}`;
    check(item.day === expectedDay, `Index ${idx}: expected ${expectedDay}, got ${item.day}`);
    check(item.dayNumber === idx + 1, `${expectedDay}: dayNumber mismatch`);
    check(item.week === Math.floor(idx / 6) + 1, `${expectedDay}: week mismatch`);
    check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug || ""), `${expectedDay}: invalid slug "${item.slug}"`);
    check(!slugs.has(item.slug), `${expectedDay}: duplicate slug "${item.slug}"`);
    slugs.add(item.slug);
    check(ALLOWED_DOMAINS.has(item.domain), `${expectedDay}: invalid domain "${item.domain}"`);
    check(ALLOWED_MODES.has(item.mode), `${expectedDay}: invalid mode "${item.mode}"`);
    check(ALLOWED_DIFFICULTIES.has(item.difficulty), `${expectedDay}: invalid difficulty "${item.difficulty}"`);
    check(ALLOWED_LANGUAGES.has(item.language), `${expectedDay}: invalid language "${item.language}"`);
    check(ALLOWED_REPOS.has(item.repoTarget), `${expectedDay}: invalid repoTarget "${item.repoTarget}"`);
    check(typeof item.simulationSpec === "string" && item.simulationSpec.length >= 20, `${expectedDay}: missing simulationSpec`);
    check(typeof item.practiceSpec === "string" && item.practiceSpec.length >= 20, `${expectedDay}: missing practiceSpec`);
    modeCounts[item.mode] = (modeCounts[item.mode] ?? 0) + 1;
  });

  for (const [m, count] of Object.entries(EXPECTED_MODES)) {
    check(modeCounts[m] === count, `Mode ${m}: expected ${count}, got ${modeCounts[m] ?? 0}`);
  }

  const skillsRoot = path.join(repoRoot, "skills");
  const skillDirs = fs.readdirSync(skillsRoot, { withFileTypes: true }).filter((d) => d.isDirectory());
  check(skillDirs.length >= 3, `Expected >= 3 skills under skills/, found ${skillDirs.length}`);

  for (const d of skillDirs) {
    check(d.name.startsWith("fp-"), `Skill "${d.name}" must use fp-* prefix to stay isolated`);
    const file = path.join(skillsRoot, d.name, "SKILL.md");
    check(fs.existsSync(file), `Missing SKILL.md in skills/${d.name}`);
    if (!fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, "utf8");
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    check(Boolean(fm), `skills/${d.name}/SKILL.md missing YAML frontmatter`);
    if (fm) {
      const name = (fm[1].match(/^name:\s*(.+)$/m)?.[1] || "").trim().replace(/^["']|["']$/g, "");
      const desc = (fm[1].match(/^description:\s*(.+)$/m)?.[1] || "").trim().replace(/^["']|["']$/g, "");
      check(name === d.name && name.length <= 80, `skills/${d.name}/SKILL.md name mismatch or >80 chars`);
      check(desc.length >= 20 && desc.length <= 500, `skills/${d.name}/SKILL.md description must be 20..500 chars`);
    }
    check(!/file:\/\/\/Users\//.test(raw), `skills/${d.name}/SKILL.md contains local file:// path`);
  }

  const expTpl = fs.readFileSync(path.join(repoRoot, "templates", "explainer.template.html"), "utf8");
  check(!/<(?:script|link|img|iframe)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//i.test(expTpl), "templates/explainer.template.html must have zero CDN assets");
  check(/<canvas\b/i.test(expTpl) && /<script\b/i.test(expTpl) && /<input\b/i.test(expTpl), "templates/explainer.template.html must include <canvas>, <input>, and <script>");

  const svgTpl = fs.readFileSync(path.join(repoRoot, "templates", "explainer.template.svg"), "utf8");
  check(/<svg\b/i.test(svgTpl) && /@keyframes/i.test(svgTpl) && !/<script\b/i.test(svgTpl), "templates/explainer.template.svg must be zero-JS animated SVG");

  return { ok: errors.length === 0, errors, modeCounts, skillCount: skillDirs.length };
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2));
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const res = validateRepo(repoRoot);
  if (!res.ok) {
    console.error(`FAIL  validate-repo (${res.errors.length} error(s)):`);
    for (const e of res.errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`PASS  curriculum.v5.1.json (72 days) + ${res.skillCount} isolated fp-* skills + 3-zone templates verified.`);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
