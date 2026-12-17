#!/usr/bin/env node
/**
 * Zero-dependency local Compare Visualizer Server (`npm run lab:viz`).
 * Serves `explainer/index.html` and executes BOTH `learning/src/` (Reference)
 * and `lab/starter/` (My Code) live on any custom user input so you can
 * visually compare behavior, metrics, first meaningful divergence, and previous valid state.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

const COSMETIC_KEYS = new Set(["caption", "execLine", "line", "elapsedMs"]);

function stripCosmetic(stepObj) {
  if (!stepObj || typeof stepObj !== "object") return stepObj;
  const out = {};
  for (const [k, v] of Object.entries(stepObj)) {
    if (COSMETIC_KEYS.has(k)) continue;
    out[k] = v;
  }
  return out;
}

function stableEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Compare reference vs learner execution traces.
 * Highlights the first meaningful divergence, previous valid state, and a diagnostic question,
 * while accepting alternative valid implementations when `acceptAlternative` returns true.
 */
export function compareTraces(refResult, labResult, options = {}) {
  const {
    acceptAlternative = null,
    diagnosticQuestion = "What state transition or invariant changed between the previous valid step and this first divergence?",
    compareFields = null,
  } = options;

  const project = (stepObj) => {
    if (!stepObj || typeof stepObj !== "object") return stepObj;
    if (!compareFields) return stripCosmetic(stepObj);
    const out = {};
    for (const f of compareFields) {
      if (f in stepObj) out[f] = stepObj[f];
    }
    return out;
  };

  if (typeof acceptAlternative === "function") {
    const alt = acceptAlternative(refResult, labResult);
    if (alt && alt.accepted) {
      return {
        status: alt.exact ? "exact-match" : "valid-alternative",
        gapSummary: alt.summary || (alt.exact ? "Exact match with Reference!" : "Valid alternative implementation accepted!"),
        firstDivergence: null,
        previousValidState: null,
        diagnosticQuestion: null,
      };
    }
  }

  const refSteps = Array.isArray(refResult?.steps) ? refResult.steps : [];
  const labSteps = Array.isArray(labResult?.steps) ? labResult.steps : [];
  const maxLen = Math.max(refSteps.length, labSteps.length);

  let firstDivergence = null;
  let previousValidState = null;

  for (let i = 0; i < maxLen; i += 1) {
    const r = i < refSteps.length ? project(refSteps[i]) : null;
    const l = i < labSteps.length ? project(labSteps[i]) : null;
    if (!stableEqual(r, l)) {
      firstDivergence = {
        stepIndex: i,
        expected: r,
        actual: l,
        reason:
          l === null
            ? `Your trace ended early at step ${i + 1} (Reference had ${refSteps.length} steps).`
            : r === null
              ? `Your trace ran extra steps past Reference (${labSteps.length} vs ${refSteps.length}).`
              : `Step ${i + 1} state diverged from Reference.`,
      };
      previousValidState = i > 0 ? project(refSteps[i - 1]) : null;
      break;
    }
  }

  const refSummary = refResult?.summary ?? (refResult?.pair !== undefined ? { pair: refResult.pair, checks: refResult.checks } : null);
  const labSummary = labResult?.summary ?? (labResult?.pair !== undefined ? { pair: labResult.pair, checks: labResult.checks } : null);
  const summaryMatches = stableEqual(refSummary, labSummary);

  if (!firstDivergence && summaryMatches) {
    return {
      status: "exact-match",
      gapSummary: "Exact match with Reference across all steps and summary metrics!",
      firstDivergence: null,
      previousValidState: null,
      diagnosticQuestion: null,
    };
  }

  if (!firstDivergence && !summaryMatches) {
    firstDivergence = {
      stepIndex: Math.max(0, refSteps.length - 1),
      expected: refSummary,
      actual: labSummary,
      reason: "Step trace aligned, but final summary metrics differed from Reference.",
    };
    previousValidState = refSteps.length ? project(refSteps[refSteps.length - 1]) : null;
  }

  return {
    status: "diverged",
    gapSummary: `Gap detected at step ${firstDivergence.stepIndex + 1}: ${firstDivergence.reason}`,
    firstDivergence,
    previousValidState,
    diagnosticQuestion:
      typeof diagnosticQuestion === "function"
        ? diagnosticQuestion(firstDivergence, previousValidState, refResult, labResult)
        : diagnosticQuestion,
  };
}

export async function runVizAdapter(dayDir, payload) {
  const jsAdapter = path.join(dayDir, "lab", "viz-adapter.mjs");
  const pyAdapter = path.join(dayDir, "lab", "viz_adapter.py");

  let result;
  if (fs.existsSync(jsAdapter)) {
    // Cache-bust query ensures edits to lab/starter/ take effect immediately without restarting.
    const url = `${pathToFileURL(jsAdapter).href}?t=${Date.now()}`;
    const mod = await import(url);
    if (typeof mod.runComparison !== "function") {
      throw new Error("lab/viz-adapter.mjs must export async function runComparison({ module, input, engine })");
    }
    result = await mod.runComparison(payload);
  } else if (fs.existsSync(pyAdapter)) {
    const res = spawnSync("python3", [pyAdapter], {
      cwd: dayDir,
      input: JSON.stringify(payload),
      encoding: "utf8",
      timeout: 15_000,
    });
    if (res.status !== 0) {
      throw new Error(res.stderr || res.stdout || `Python viz_adapter exited ${res.status}`);
    }
    result = JSON.parse(res.stdout);
  } else {
    throw new Error("No lab/viz-adapter.mjs or lab/viz_adapter.py found in this day directory.");
  }

  if (payload?.engine === "compare" && result && !result.error && result.reference && result.lab && !result.diagnostics) {
    result.diagnostics = compareTraces(result.reference, result.lab);
    if (!result.gapSummary) result.gapSummary = result.diagnostics.gapSummary;
  }

  return result;
}

export function createLabVizServer(dayDir) {
  const explainerDir = path.join(dayDir, "explainer");
  const metaPath = path.join(dayDir, "DAY_META.json");
  const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};

  return http.createServer(async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (req.method === "GET" && urlPath === "/api/capabilities") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          localViz: true,
          compareDiagnostics: true,
          day: meta.day || null,
          title: meta.title || null,
          mode: meta.mode || null,
          language: meta.language || null,
        }),
      );
      return;
    }

    if (req.method === "POST" && urlPath === "/api/run") {
      let body = "";
      for await (const chunk of req) body += chunk;
      try {
        const payload = JSON.parse(body || "{}");
        const result = await runVizAdapter(dayDir, payload);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    // Serve static files from explainer/ or assets/
    const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    const candidate = rel.startsWith("assets/")
      ? path.resolve(dayDir, rel)
      : path.resolve(explainerDir, rel);

    if (!candidate.startsWith(path.resolve(dayDir)) || !fs.existsSync(candidate) || fs.statSync(candidate).isDirectory()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(candidate).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(candidate).pipe(res);
  });
}

function main() {
  const dayDir = path.resolve(process.argv[2] || process.cwd());
  const port = Number(process.env.PORT || 4173);
  const server = createLabVizServer(dayDir);
  server.listen(port, "127.0.0.1", () => {
    console.log(`First-Principles Live Compare Visualizer running for ${path.basename(dayDir)}`);
    console.log(`Open in browser: http://127.0.0.1:${port}/`);
    console.log("Edit lab/starter/ in VS Code and click 'Run Input' — zero restart needed! Press Ctrl+C to stop.");
  });
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
