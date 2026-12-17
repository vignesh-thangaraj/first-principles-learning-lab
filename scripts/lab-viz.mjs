#!/usr/bin/env node
/**
 * Zero-dependency local Compare Visualizer Server (`npm run lab:viz`).
 * Serves `explainer/index.html` and executes BOTH `learning/src/` (Reference)
 * and `lab/starter/` (My Code) live on any custom user input so you can
 * visually compare behavior, metrics, and step-by-step gaps!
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

export async function runVizAdapter(dayDir, payload) {
  const jsAdapter = path.join(dayDir, "lab", "viz-adapter.mjs");
  const pyAdapter = path.join(dayDir, "lab", "viz_adapter.py");

  if (fs.existsSync(jsAdapter)) {
    // Cache-bust query ensures edits to lab/starter/ take effect immediately without restarting!
    const url = `${pathToFileURL(jsAdapter).href}?t=${Date.now()}`;
    const mod = await import(url);
    if (typeof mod.runComparison !== "function") {
      throw new Error("lab/viz-adapter.mjs must export async function runComparison({ module, input, engine })");
    }
    return await mod.runComparison(payload);
  }

  if (fs.existsSync(pyAdapter)) {
    const res = spawnSync("python3", [pyAdapter], {
      cwd: dayDir,
      input: JSON.stringify(payload),
      encoding: "utf8",
      timeout: 15_000,
    });
    if (res.status !== 0) {
      throw new Error(res.stderr || res.stdout || `Python viz_adapter exited ${res.status}`);
    }
    return JSON.parse(res.stdout);
  }

  throw new Error("No lab/viz-adapter.mjs or lab/viz_adapter.py found in this day directory.");
}

export function createLabVizServer(dayDir) {
  const explainerDir = path.join(dayDir, "explainer");
  const metaPath = path.join(dayDir, "DAY_META.json");
  const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, "utf8")) : {};

  return http.createServer(async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (req.method === "GET" && urlPath === "/api/capabilities") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ localViz: true, day: meta.day || null, title: meta.title || null }));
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
