import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dayRoot = path.resolve(__dirname, "..");

function parseNumbers(raw) {
  return String(raw || "")
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter(Number.isFinite);
}

export async function runComparison({ module: modIndex = 0, input = {}, engine = "reference" } = {}) {
  const ts = Date.now();
  const refMod = await import(`${pathToFileURL(path.join(dayRoot, "learning/src/index.js")).href}?t=${ts}`);

  if (modIndex === 0) {
    const addresses = parseNumbers(input.addresses ?? "0, 4, 8, 12, 64, 68, 128, 0");
    const l1Cap = Math.max(1, Math.min(8, Number(input.l1Cap) || 4));
    const reference = refMod.simulateCacheTrace(addresses, { l1Cap, l2Cap: 12, lineBytes: 64 });

    if (engine === "reference") return { reference };

    const labMod = await import(`${pathToFileURL(path.join(dayRoot, "lab/starter/index.js")).href}?t=${ts}`);
    const lab = labMod.simulateCacheTrace(addresses, { l1Cap, l2Cap: 12, lineBytes: 64 });
    const sameCycles = reference.summary.totalCycles === lab.summary.totalCycles;
    const sameMiss = reference.summary.l1MissRate === lab.summary.l1MissRate;
    const gapSummary =
      sameCycles && sameMiss
        ? `Exact match! Both hit ${reference.summary.l1MissRate}% L1 miss rate and ${reference.summary.totalCycles} total cycles.`
        : `Gap detected — Reference: ${reference.summary.l1MissRate}% L1 miss (${reference.summary.totalCycles} cyc) vs My Code: ${lab.summary?.l1MissRate}% L1 miss (${lab.summary?.totalCycles} cyc).`;
    return { reference, lab, gapSummary };
  }

  if (modIndex === 2) {
    const prices = parseNumbers(input.prices ?? "2, 5, 8, 12, 16, 23, 38, 56").sort((a, b) => a - b);
    const target = Number(input.target ?? 28);
    const reference = refMod.findOrderPair(prices, target);

    if (engine === "reference") return { reference };

    const labMod = await import(`${pathToFileURL(path.join(dayRoot, "lab/starter/index.js")).href}?t=${ts}`);
    const lab = labMod.findOrderPair(prices, target);
    const refPair = JSON.stringify(reference.pair);
    const labPair = JSON.stringify(lab.pair);
    const gapSummary =
      refPair === labPair && lab.checks <= reference.checks + 1
        ? `Exact match! Both returned ${refPair} in ${lab.checks} check(s).`
        : `Gap detected — Reference: pair=${refPair} in ${reference.checks} check(s) vs My Code: pair=${labPair} in ${lab.checks} check(s).`;
    return { reference, lab, gapSummary };
  }

  return { error: "Module 2 (Stack vs Heap) uses the built-in conceptual visualizer; test Modules 1 & 3 with your lab/starter/ code!" };
}
