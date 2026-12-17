import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ALLOWED_DOMAINS = new Set([
  "Networking",
  "Storage & Databases",
  "Distributed Systems",
  "Compilers & Parsers",
  "OS & Runtime",
  "Cryptography & Security",
  "Concurrency",
  "Developer Tooling",
  "Data Structures & Algorithms",
  "Frontend & Browser",
  "AI & Agentic Systems",
  "System Design",
]);

export const ALLOWED_MODES = new Set([
  "interactive-lecture",
  "code-first-lab",
  "fde-decomp-design",
  "boss-fight",
]);

export const MODE_ICONS = {
  "interactive-lecture": "🎮",
  "code-first-lab": "🛠️",
  "fde-decomp-design": "🎯",
  "boss-fight": "🏆",
};

export const ALLOWED_DIFFICULTIES = new Set([
  "Foundational",
  "Intermediate",
  "Advanced",
]);

export const ALLOWED_LANGUAGES = new Set([
  "JavaScript",
  "TypeScript",
  "Python",
  "Go",
  "Rust",
  "Java",
]);

export const ALLOWED_REPOS = new Set([
  "first-principles-learning-lab",
  "flagship-1-hybrid-rag",
  "flagship-2-hitl-mcp-evals",
]);

export function getRepoRoot(customRepo) {
  if (customRepo) return path.resolve(customRepo);
  return path.resolve(__dirname, "../..");
}

export function todayIsoDate(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function loadCurriculum(repoRoot = getRepoRoot()) {
  const filePath = path.join(repoRoot, "docs", "curriculum.v5.1.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function getDaysRoot(repoRoot = getRepoRoot()) {
  return path.join(repoRoot, "days");
}

export function listDayDirs(repoRoot = getRepoRoot()) {
  const daysRoot = getDaysRoot(repoRoot);
  if (!fs.existsSync(daysRoot)) return [];
  return fs
    .readdirSync(daysRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => ({
      folder: entry.name,
      dir: path.join(daysRoot, entry.name),
    }))
    .sort((a, b) => a.folder.localeCompare(b.folder));
}

export function listPublishedDays(repoRoot = getRepoRoot()) {
  const dirs = listDayDirs(repoRoot);
  const items = [];
  for (const { folder, dir } of dirs) {
    const metaPath = path.join(dir, "DAY_META.json");
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    items.push({ folder, dir, meta });
  }
  items.sort((a, b) => (a.meta?.dayNumber ?? 0) - (b.meta?.dayNumber ?? 0));
  return items;
}

export function findFilesRecursive(rootDir, predicate = () => true) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;
  function walk(currentDir) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name === ".git") continue;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) walk(fullPath);
      else if (entry.isFile() && predicate(fullPath, entry.name)) results.push(fullPath);
    }
  }
  walk(rootDir);
  results.sort();
  return results;
}

export function parseGithubRepoUrl(remoteUrl) {
  if (!remoteUrl) return null;
  const trimmed = remoteUrl.trim();
  const sshMatch = trimmed.match(/^git@github\.com:([^/]+)\/(.+?)(?:\.git)?$/);
  if (sshMatch) return `https://github.com/${sshMatch[1]}/${sshMatch[2]}`;
  const httpsMatch = trimmed.match(/^https?:\/\/github\.com\/([^/]+)\/(.+?)(?:\.git)?$/);
  if (httpsMatch) return `https://github.com/${httpsMatch[1]}/${httpsMatch[2]}`;
  return null;
}

export function parseGithubPagesUrl(remoteUrl) {
  const gh = parseGithubRepoUrl(remoteUrl);
  if (!gh) return null;
  const m = gh.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)$/);
  if (!m) return null;
  return `https://${m[1]}.github.io/${m[2]}`;
}

export function runCommand(cmd, args, options = {}) {
  const { cwd, timeoutMs = 60_000, env } = options;
  // Clear NODE_TEST_CONTEXT so nested `node --test` runs report real exit codes on Node 22+
  const childEnv = { ...(env ?? process.env) };
  delete childEnv.NODE_TEST_CONTEXT;
  const res = spawnSync(cmd, args, {
    cwd,
    env: childEnv,
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 10 * 1024 * 1024,
  });
  return {
    status: res.status,
    stdout: res.stdout ?? "",
    stderr: res.stderr ?? "",
    timedOut: Boolean(res.error && res.error.code === "ETIMEDOUT"),
    error: res.error ?? null,
  };
}

export function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const eqIdx = token.indexOf("=");
      if (eqIdx !== -1) {
        flags[token.slice(2, eqIdx)] = token.slice(eqIdx + 1);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("--") && !["scaffold", "print", "next", "all", "check", "help", "skip-tests", "skip-demo", "no-push"].includes(key)) {
          flags[key] = next;
          i += 1;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}
