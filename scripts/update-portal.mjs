#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getRepoRoot,
  listPublishedDays,
  loadCurriculum,
  MODE_ICONS,
  parseCliArgs,
} from "./lib/utils.mjs";

const STATS_START = "<!-- DAY_STATS_START -->";
const STATS_END = "<!-- DAY_STATS_END -->";
const INDEX_START = "<!-- DAY_INDEX_START -->";
const INDEX_END = "<!-- DAY_INDEX_END -->";
const PAGES_BASE = "https://vignesh-thangaraj.github.io/first-principles-learning-lab";
const GH_BASE = "https://github.com/vignesh-thangaraj/first-principles-learning-lab";

function escapePipe(str) {
  return String(str ?? "").replaceAll("|", "\\|");
}

function replaceBlock(content, startMarker, endMarker, replacement) {
  const startIdx = content.indexOf(startMarker);
  const endIdx = content.indexOf(endMarker);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing markers in README.md: ${startMarker} ... ${endMarker}`);
  }
  return `${content.slice(0, startIdx + startMarker.length)}\n${replacement}\n${content.slice(endIdx)}`;
}

export function renderReadmeSections(published) {
  if (published.length === 0) {
    return {
      stats: "**Published Days:** 0 / 72 · **Interactive Explainers:** 0 · **Last Updated:** _Not yet populated_",
      table: [
        "| Day | Mode | Topic | Domain | Difficulty · Lang | Studio Links |",
        "|---|---|---|---|---|---|",
        '| — | — | _No days published yet. Message **First Principles learning path** with `"Build Day 01"` to launch!_ | — | — | — |',
      ].join("\n"),
    };
  }

  const expCount = published.filter((d) => d.meta.hasInteractiveExplainer).length;
  const latestDate = published.map((d) => d.meta.date).filter(Boolean).sort().at(-1) ?? "—";
  const stats = `**Published Days:** ${published.length} / 72 · **Interactive Explainers:** ${expCount} · **Last Updated:** ${latestDate}`;

  const rows = [
    "| Day | Mode | Topic | Domain | Difficulty · Lang | Studio Links |",
    "|---|---|---|---|---|---|",
  ];

  for (const { folder, dir, meta } of published) {
    const icon = MODE_ICONS[meta.mode] || "";
    const links = [
      `[▶ Play Explainer](${PAGES_BASE}/days/${folder}/explainer/)`,
      `[Why & Guide](days/${folder}/README.md)`,
      `[Learning](days/${folder}/learning/)`,
      `[Lab](days/${folder}/lab/PRACTICE.md)`,
    ];
    if (fs.existsSync(path.join(dir, "lab", "BOSS_FIGHT.md"))) {
      links.push(`[Boss Fight](days/${folder}/lab/BOSS_FIGHT.md)`);
    }
    if (fs.existsSync(path.join(dir, "lab", "DECOMP_BRIEF.md"))) {
      links.push(`[Decomp Brief](days/${folder}/lab/DECOMP_BRIEF.md)`);
    }
    if (fs.existsSync(path.join(dir, "FLAGSHIP_INTEGRATION.md"))) {
      links.push(`[Flagship](days/${folder}/FLAGSHIP_INTEGRATION.md)`);
    }
    rows.push(
      `| **${escapePipe(meta.day)}** | ${icon} \`${escapePipe(meta.mode)}\` | ${escapePipe(meta.title)} | ${escapePipe(meta.domain)} | ${escapePipe(meta.difficulty)} · ${escapePipe(meta.language)} | ${links.join(" · ")} |`,
    );
  }

  return { stats, table: rows.join("\n") };
}

export function renderPortalHtml(curriculum, published) {
  const pubMap = {};
  for (const { folder, dir, meta } of published) {
    pubMap[meta.day] = {
      folder,
      date: meta.date,
      explainerUrl: `days/${folder}/explainer/index.html`,
      guideUrl: `${GH_BASE}/tree/main/days/${folder}`,
      learningUrl: `${GH_BASE}/tree/main/days/${folder}/learning`,
      labUrl: `${GH_BASE}/blob/main/days/${folder}/lab/PRACTICE.md`,
      bossUrl: fs.existsSync(path.join(dir, "lab", "BOSS_FIGHT.md")) ? `${GH_BASE}/blob/main/days/${folder}/lab/BOSS_FIGHT.md` : null,
      decompUrl: fs.existsSync(path.join(dir, "lab", "DECOMP_BRIEF.md")) ? `${GH_BASE}/blob/main/days/${folder}/lab/DECOMP_BRIEF.md` : null,
      flagshipUrl: fs.existsSync(path.join(dir, "FLAGSHIP_INTEGRATION.md")) ? `${GH_BASE}/blob/main/days/${folder}/FLAGSHIP_INTEGRATION.md` : null,
    };
  }

  const compactDays = curriculum.days.map((d) => ({
    d: d.day, n: d.dayNumber, w: d.week, wt: d.weekTitle, p: d.phase,
    m: d.mode, mi: d.modeIcon, t: d.title, q: d.question, k: d.primitives,
    c: d.codingTrack, dom: d.domain, diff: d.difficulty, lang: d.language, repo: d.repoTarget,
    pub: pubMap[d.day] || null,
  }));

  const payload = JSON.stringify(compactDays).replaceAll("</script>", "<\\/script>");

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>First-Principles Learning Lab · 72-Day Studio Portal (v5.1)</title>
  <style>
    :root[data-theme="dark"] {
      --bg: #0c0f16; --card: #151a25; --card-alt: #1b2230; --border: #283145;
      --fg: #edf1f8; --muted: #9aa5bc; --primary: #4f8cff; --primary-fg: #ffffff;
      --success: #22c55e; --warning: #f59e0b; --error: #ef4444;
    }
    :root[data-theme="light"] {
      --bg: #f5f7fb; --card: #ffffff; --card-alt: #eef2f8; --border: #d7dfec;
      --fg: #121725; --muted: #556078; --primary: #2563eb; --primary-fg: #ffffff;
      --success: #16a34a; --warning: #d97706; --error: #dc2626;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font: 14px/1.5 system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); }
    a { color: var(--primary); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1120px; margin: 0 auto; padding: 20px 16px 56px; display: grid; gap: 18px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px; }
    .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
    .kpi { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; }
    .kpi-val { font-size: 24px; font-weight: 800; font-variant-numeric: tabular-nums; margin: 4px 0 2px; }
    .muted { color: var(--muted); font-size: 12px; }
    .badge { font-size: 12px; font-weight: 600; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--border); display: inline-block; }
    .badge-live { color: var(--success); border-color: var(--success); }
    .badge-primary { color: var(--primary); border-color: var(--primary); }
    .badge-warn { color: var(--warning); border-color: var(--warning); }
    .fog-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; }
    .fog-node { text-align: left; background: var(--card-alt); border: 1px dashed var(--border); border-radius: 12px; padding: 12px; color: var(--fg); cursor: pointer; display: grid; gap: 6px; }
    .fog-node.active { border-style: solid; border-color: var(--warning); }
    .fog-node.done { border-style: solid; border-color: var(--success); }
    .fog-node:hover { border-color: var(--primary); }
    .bar { height: 6px; border-radius: 999px; background: var(--bg); overflow: hidden; }
    .bar > div { height: 100%; background: var(--primary); transition: width .25s; }
    .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    select, input[type="search"], button {
      font: inherit; font-size: 12px; padding: 7px 10px; border-radius: 8px;
      border: 1px solid var(--border); background: var(--bg); color: var(--fg);
    }
    button { cursor: pointer; }
    .days-list { display: grid; gap: 10px; }
    .day-card { background: var(--card-alt); border: 1px solid var(--border); border-radius: 12px; padding: 14px; display: grid; gap: 8px; }
    .day-card.published { border-left: 4px solid var(--success); }
    .lvl-0 { color: var(--muted); }
    .lvl-1 { color: var(--warning); border-color: var(--warning); }
    .lvl-2 { color: var(--success); border-color: var(--success); }
    .links { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <main class="wrap">
    <header class="card row">
      <div>
        <div class="row" style="justify-content:flex-start; gap:8px;">
          <span class="badge badge-live">FINAL FROZEN v5.1 · 3-ZONE STUDIO</span>
          <span class="muted">Predict-Run-Explain · Notion Guide · Reference Code · Compare Gap Lab</span>
        </div>
        <h1 style="margin:6px 0 4px; font-size:22px;">First-Principles Learning Lab</h1>
        <p class="muted" style="margin:0;">Every published day lights up with its Predict-Run-Explain Canvas studio, consolidated Notion-style guide, verified reference code, and plug-and-play Practice Lab. Self-assessment is stored locally in your browser separately from automated test results.</p>
      </div>
      <div class="controls">
        <button id="btn-theme" type="button">Light / Dark</button>
        <button id="btn-export" type="button">Export Progress</button>
        <a href="${GH_BASE}" target="_blank" rel="noreferrer" class="badge badge-primary">GitHub Repo</a>
      </div>
    </header>

    <section class="kpis">
      <div class="kpi"><div class="muted">Published Studios</div><div id="k-pub" class="kpi-val">0 / 72</div><div class="muted">Auto-synced via publish-day.mjs</div></div>
      <div class="kpi"><div class="muted">Self-Assessed Derived (L1+)</div><div id="k-l1" class="kpi-val" style="color:var(--warning);">0 / 72</div><div class="muted">Separate from automated tests</div></div>
      <div class="kpi"><div class="muted">Self-Assessed Transfer (L2)</div><div id="k-l2" class="kpi-val" style="color:var(--success);">0 / 72</div><div class="muted">Built, debugged &amp; transferred</div></div>
      <div class="kpi"><div class="muted">Morning Coding Track</div><div id="k-code" class="kpi-val" style="color:var(--primary);">0 / 72</div><div class="muted">DSA + Practical + 8 Mocks</div></div>
    </section>

    <section class="card" style="display:grid; gap:12px;">
      <div class="row">
        <div>
          <h2 style="margin:0; font-size:16px;">12-Week Fog-of-War Architecture Map</h2>
          <div class="muted">Click any week to filter its 6 days below. M1: D24 Resume · M2: D36 Flagship #1 · M3: D60 Flagship #2</div>
        </div>
        <button id="btn-clear-week" type="button">Show All Weeks</button>
      </div>
      <div id="fog-grid" class="fog-grid"></div>
    </section>

    <section class="card" style="display:grid; gap:12px;">
      <div class="row">
        <h2 style="margin:0; font-size:16px;">72-Day Interactive Syllabus</h2>
        <div class="controls">
          <select id="f-phase">
            <option value="all">All Phases</option>
            <option value="1">Phase 1 (Wks 1–3)</option>
            <option value="2">Phase 2 (Wks 4–5)</option>
            <option value="3">Phase 3 (Wks 6–8)</option>
            <option value="4">Phase 4 (Wks 9–12)</option>
          </select>
          <select id="f-mode">
            <option value="all">All Modes</option>
            <option value="interactive-lecture">🎮 Interactive Lecture (30)</option>
            <option value="code-first-lab">🛠️ Code-First Lab (23)</option>
            <option value="fde-decomp-design">🎯 FDE Decomp (6)</option>
            <option value="boss-fight">🏆 Boss Fight (13)</option>
          </select>
          <select id="f-pub">
            <option value="all">Published + Upcoming</option>
            <option value="published">Published Only</option>
            <option value="upcoming">Upcoming Only</option>
          </select>
          <input id="f-search" type="search" placeholder="Search TLS, React, MCP..." />
        </div>
      </div>
      <div id="days-list" class="days-list"></div>
    </section>
  </main>

  <script>
    const DAYS = ${payload};
    const KEY = "fp_learning_lab_portal_v51";
    let state = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } })();
    state.levels = state.levels || {};
    state.coding = state.coding || {};
    let selectedWeek = "all";

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
    const esc = (s) => String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    const lvlOf = (d) => state.levels[d] || 0;
    const lvlLabel = (l) => l === 2 ? "L2 · Built & Transferred" : l === 1 ? "L1 · Explained & Predicted" : "L0 · Unobserved";

    function render() {
      document.getElementById("k-pub").textContent = DAYS.filter(x => x.pub).length + " / 72";
      document.getElementById("k-l1").textContent = DAYS.filter(x => lvlOf(x.d) >= 1).length + " / 72";
      document.getElementById("k-l2").textContent = DAYS.filter(x => lvlOf(x.d) === 2).length + " / 72";
      document.getElementById("k-code").textContent = DAYS.filter(x => state.coding[x.d]).length + " / 72";

      let fog = "";
      for (let w = 1; w <= 12; w++) {
        const wd = DAYS.filter(x => x.w === w);
        const wPub = wd.filter(x => x.pub).length;
        const wL2 = wd.filter(x => lvlOf(x.d) === 2).length;
        const pct = Math.round((wd.reduce((s, x) => s + lvlOf(x.d), 0) / (wd.length * 2)) * 100);
        const cls = wL2 === wd.length ? "done" : (wPub > 0 || pct > 0) ? "active" : "";
        fog += '<button class="fog-node ' + cls + '" data-w="' + w + '">' +
          '<div class="row"><strong>W' + w + ' · ' + wd[0].d + '–' + wd[wd.length-1].d + '</strong><span class="muted">' + wPub + '/6 live</span></div>' +
          '<div style="font-size:12px;font-weight:600;">' + esc(wd[0].wt) + '</div>' +
          '<div class="bar"><div style="width:' + pct + '%;"></div></div></button>';
      }
      const fogEl = document.getElementById("fog-grid");
      fogEl.innerHTML = fog;
      fogEl.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { selectedWeek = Number(b.dataset.w); render(); });

      const fp = document.getElementById("f-phase").value;
      const fm = document.getElementById("f-mode").value;
      const fpub = document.getElementById("f-pub").value;
      const q = document.getElementById("f-search").value.trim().toLowerCase();

      const filtered = DAYS.filter(x => {
        if (selectedWeek !== "all" && x.w !== selectedWeek) return false;
        if (fp !== "all" && String(x.p) !== fp) return false;
        if (fm !== "all" && x.m !== fm) return false;
        if (fpub === "published" && !x.pub) return false;
        if (fpub === "upcoming" && x.pub) return false;
        if (q && !(x.d + " " + x.t + " " + x.q + " " + x.k + " " + x.c + " " + x.dom + " " + x.diff + " " + x.repo).toLowerCase().includes(q)) return false;
        return true;
      });

      const list = document.getElementById("days-list");
      if (!filtered.length) {
        list.innerHTML = '<div class="muted" style="padding:12px;text-align:center;">No days match the current filter.</div>';
        return;
      }
      list.innerHTML = filtered.map(x => {
        const l = lvlOf(x.d);
        const flagshipBadge = x.repo !== "first-principles-learning-lab" ? '<span class="badge badge-warn">' + esc(x.repo) + '</span>' : '';
        const linksHtml = x.pub
          ? '<a class="badge badge-live" href="' + x.pub.explainerUrl + '">▶ Play Input Explainer</a>' +
            '<a href="' + x.pub.guideUrl + '" target="_blank" rel="noreferrer">Why &amp; Guide (README)</a>' +
            '<a href="' + x.pub.learningUrl + '" target="_blank" rel="noreferrer">Learning Code</a>' +
            '<a href="' + x.pub.labUrl + '" target="_blank" rel="noreferrer">Practice Lab</a>' +
            (x.pub.bossUrl ? '<a href="' + x.pub.bossUrl + '" target="_blank" rel="noreferrer">Boss Fight</a>' : '') +
            (x.pub.decompUrl ? '<a href="' + x.pub.decompUrl + '" target="_blank" rel="noreferrer">Decomp Brief</a>' : '') +
            (x.pub.flagshipUrl ? '<a href="' + x.pub.flagshipUrl + '" target="_blank" rel="noreferrer">Flagship Guide</a>' : '')
          : '<span class="muted">Upcoming — message bot: "Build ' + x.d + '"</span>';
        return '<article class="day-card ' + (x.pub ? 'published' : '') + '">' +
          '<div class="row">' +
            '<div class="row" style="justify-content:flex-start;gap:8px;"><strong>' + x.d + '</strong><span class="badge">' + x.mi + ' ' + esc(x.m) + '</span><span class="muted">' + esc(x.dom) + ' · ' + esc(x.diff) + ' · ' + esc(x.lang) + '</span>' + flagshipBadge + '</div>' +
            '<button class="lvl-' + l + '" data-lvl="' + x.d + '">' + lvlLabel(l) + '</button>' +
          '</div>' +
          '<div style="font-weight:700;font-size:15px;">' + esc(x.t) + '</div>' +
          (x.q ? '<div class="muted" style="font-style:italic;">"' + esc(x.q) + '"</div>' : '') +
          '<div class="muted"><strong>Primitives:</strong> ' + esc(x.k) + '</div>' +
          '<label class="row" style="justify-content:flex-start;gap:8px;font-size:12px;cursor:pointer;"><input type="checkbox" data-code="' + x.d + '" ' + (state.coding[x.d] ? 'checked' : '') + ' /><span><strong>Morning Coding:</strong> ' + esc(x.c) + '</span></label>' +
          '<div class="links">' + linksHtml + '</div></article>';
      }).join("");

      list.querySelectorAll("[data-lvl]").forEach(b => b.onclick = () => { const d = b.dataset.lvl; state.levels[d] = (lvlOf(d) + 1) % 3; save(); render(); });
      list.querySelectorAll("[data-code]").forEach(cb => cb.onchange = () => { state.coding[cb.dataset.code] = cb.checked; save(); render(); });
    }

    document.getElementById("btn-theme").onclick = () => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; };
    document.getElementById("btn-clear-week").onclick = () => { selectedWeek = "all"; render(); };
    document.getElementById("btn-export").onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const u = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = u; a.download = "fp-learning-lab-progress.json"; a.click(); URL.revokeObjectURL(u);
    };
    ["f-phase","f-mode","f-pub"].forEach(id => document.getElementById(id).onchange = render);
    document.getElementById("f-search").oninput = render;
    render();
  </script>
</body>
</html>
`;
}

export function updatePortal({ repoRoot = getRepoRoot(), checkOnly = false } = {}) {
  const curriculum = loadCurriculum(repoRoot);
  const published = listPublishedDays(repoRoot);
  const readmePath = path.join(repoRoot, "README.md");
  const indexPath = path.join(repoRoot, "index.html");

  const { stats, table } = renderReadmeSections(published);
  const origReadme = fs.readFileSync(readmePath, "utf8");
  let nextReadme = replaceBlock(origReadme, STATS_START, STATS_END, stats);
  nextReadme = replaceBlock(nextReadme, INDEX_START, INDEX_END, table);

  const nextIndex = renderPortalHtml(curriculum, published);
  const origIndex = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, "utf8") : "";

  const changed = nextReadme !== origReadme || nextIndex !== origIndex;
  if (changed && !checkOnly) {
    fs.writeFileSync(readmePath, nextReadme, "utf8");
    fs.writeFileSync(indexPath, nextIndex, "utf8");
  }
  return { changed, publishedCount: published.length, readmePath, indexPath };
}

function main() {
  const { flags } = parseCliArgs(process.argv.slice(2));
  const repoRoot = typeof flags.repo === "string" ? getRepoRoot(flags.repo) : getRepoRoot();
  const checkOnly = Boolean(flags.check);
  const res = updatePortal({ repoRoot, checkOnly });
  if (checkOnly && res.changed) {
    console.error("README.md or index.html portal is out of date. Run: npm run portal");
    process.exit(1);
  }
  console.log(
    res.changed
      ? `Updated README.md and GitHub Pages index.html portal (${res.publishedCount}/72 days published).`
      : `Portal and README.md are up to date (${res.publishedCount}/72 days published).`,
  );
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) main();
