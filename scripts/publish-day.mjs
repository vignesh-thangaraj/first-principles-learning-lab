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
  const res = validateDay(dayDir);
  if (!res.ok) {
    console.error(`Validation FAILED for days/${res.folder}:`);
    for (const err of res.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`PASS  days/${res.folder} (${res.notes.join("; ")})`);

  updatePortal({ repoRoot });
  console.log("Updated README.md index and GitHub Pages index.html portal.");

  const relDay = path.relative(repoRoot, dayDir);
  const addRes = runCommand("git", ["add", relDay, "README.md", "index.html"], { cwd: repoRoot });
  if (addRes.status !== 0) {
    console.error(`git add failed: ${addRes.stderr}`);
    process.exit(1);
  }

  const commitMsg = `feat(${res.meta.day}): build ${res.meta.title} from first principles`;
  const commitRes = runCommand("git", ["commit", "-m", commitMsg], { cwd: repoRoot });
  if (commitRes.status !== 0) {
    console.error(`git commit failed: ${commitRes.stderr || commitRes.stdout}`);
    process.exit(1);
  }
  console.log(`Committed: ${commitMsg}`);

  if (!flags["no-push"]) {
    const pushRes = runCommand("git", ["push", "origin", "main"], { cwd: repoRoot });
    if (pushRes.status !== 0) {
      console.error(`git push failed: ${pushRes.stderr || pushRes.stdout}`);
      process.exit(1);
    }
    console.log("Pushed cleanly to origin main.");
  }

  const remoteRes = runCommand("git", ["remote", "get-url", "origin"], { cwd: repoRoot });
  const ghUrl = parseGithubRepoUrl(remoteRes.stdout);
  const pagesUrl = parseGithubPagesUrl(remoteRes.stdout);
  if (ghUrl) {
    console.log(`GitHub Folder:     ${ghUrl}/tree/main/${relDay}`);
    console.log(`FIRST_PRINCIPLES:  ${ghUrl}/blob/main/${relDay}/FIRST_PRINCIPLES.md`);
  }
  if (pagesUrl) {
    console.log(`Live Canvas Lab:   ${pagesUrl}/${relDay}/lab/`);
    console.log(`72-Day Portal:     ${pagesUrl}/`);
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
