#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getRepoRoot,
  parseCliArgs,
  parseGithubPagesUrl,
  parseGithubRepoUrl,
  runCommand,
} from "./lib/utils.mjs";
import { resolveDayPath, validateDay } from "./validate-day.mjs";
import { updatePortal } from "./update-portal.mjs";

function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  if (flags.help || positional.length === 0) {
    console.log("Usage: node scripts/publish-day.mjs <days/d01-slug> [--no-push]");
    process.exit(flags.help ? 0 : 1);
  }

  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const dayDir = resolveDayPath(positional[0], repoRoot);
  const res = validateDay(dayDir, { repoRoot });
  if (!res.ok) {
    console.error(`Validation FAILED for days/${res.folder}:`);
    for (const err of res.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`PASS  days/${res.folder} [${res.meta.mode} · ${res.meta.difficulty} · ${res.meta.language} · ${res.meta.repoTarget}] (${res.notes.join("; ")})`);

  updatePortal({ repoRoot });
  console.log("Updated README.md index and GitHub Pages index.html portal.");

  const relDay = path.relative(repoRoot, dayDir);
  const addRes = runCommand("git", ["add", relDay, "README.md", "index.html"], { cwd: repoRoot });
  if (addRes.status !== 0) { console.error(`git add failed: ${addRes.stderr}`); process.exit(1); }

  const commitMsg = `feat(${res.meta.day}): build ${res.meta.title} studio from first principles`;
  const commitRes = runCommand("git", ["commit", "-m", commitMsg], { cwd: repoRoot });
  if (commitRes.status !== 0) { console.error(`git commit failed: ${commitRes.stderr || commitRes.stdout}`); process.exit(1); }
  console.log(`Committed: ${commitMsg}`);

  if (!flags["no-push"]) {
    const pushRes = runCommand("git", ["push", "origin", "main"], { cwd: repoRoot });
    if (pushRes.status !== 0) { console.error(`git push failed: ${pushRes.stderr || pushRes.stdout}`); process.exit(1); }
    console.log("Pushed cleanly to origin main.");
  }

  const remoteRes = runCommand("git", ["remote", "get-url", "origin"], { cwd: repoRoot });
  const ghUrl = parseGithubRepoUrl(remoteRes.stdout);
  const pagesUrl = parseGithubPagesUrl(remoteRes.stdout);
  if (ghUrl) {
    console.log(`Why & Guide (README): ${ghUrl}/tree/main/${relDay}`);
    console.log(`Practice Lab Brief:   ${ghUrl}/blob/main/${relDay}/lab/PRACTICE.md`);
  }
  if (pagesUrl) {
    console.log(`Live Input Explainer: ${pagesUrl}/${relDay}/explainer/`);
    console.log(`72-Day Studio Portal: ${pagesUrl}/`);
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
