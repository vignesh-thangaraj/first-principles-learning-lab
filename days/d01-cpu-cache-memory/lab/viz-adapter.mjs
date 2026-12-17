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

function projectCacheStep(st) {
  if (!st) return null;
  return {
    step: st.step,
    address: st.address,
    lineId: st.lineId,
    tier: st.tier,
    cost: st.cost,
    l1: st.l1,
    l2: st.l2,
  };
}

function diagnoseCache(reference, lab) {
  const refSteps = reference.steps || [];
  const labSteps = lab.steps || [];
  const maxLen = Math.max(refSteps.length, labSteps.length);
  for (let i = 0; i < maxLen; i += 1) {
    const r = projectCacheStep(refSteps[i]);
    const l = projectCacheStep(labSteps[i]);
    if (JSON.stringify(r) !== JSON.stringify(l)) {
      const prev = i > 0 ? projectCacheStep(refSteps[i - 1]) : null;
      const isLruOrderGap = r && l && r.tier === l.tier && JSON.stringify(r.l1) !== JSON.stringify(l.l1);
      const isTierGap = r && l && r.tier !== l.tier;
      const diagnosticQuestion = isLruOrderGap
        ? `At Read #${i + 1}, both hit ${r.tier}, yet L1 ordering diverged (${JSON.stringify(l.l1)} vs ${JSON.stringify(r.l1)}). Did an L1 hit refresh that line to the most-recently-used front of L1?`
        : isTierGap
          ? `At Read #${i + 1} (addr ${r.address}, Line #${r.lineId}), Reference served from ${r.tier} while My Code served from ${l.tier}. Look at Previous Valid State L1=${JSON.stringify(prev?.l1 ?? [])} — which line should have been evicted?`
          : `Compare Read #${i + 1}: why did your step state differ from Reference?`;
      return {
        status: "diverged",
        gapSummary: `Diverged at Read #${i + 1}: Reference=${r?.tier ?? "end"} (L1=${JSON.stringify(r?.l1)}) vs My Code=${l?.tier ?? "end"} (L1=${JSON.stringify(l?.l1)}).`,
        firstDivergence: {
          stepIndex: i,
          expected: r,
          actual: l,
          reason: isLruOrderGap
            ? "L1 LRU recency order diverged after a cache touch."
            : isTierGap
              ? `Cache tier mismatch (${l?.tier} vs expected ${r?.tier}).`
              : "Cache step state diverged.",
        },
        previousValidState: prev,
        diagnosticQuestion,
      };
    }
  }
  const sameSummary = JSON.stringify(reference.summary) === JSON.stringify(lab.summary);
  if (!sameSummary) {
    return {
      status: "diverged",
      gapSummary: `Steps matched, but summary differed (Reference=${reference.summary.totalCycles} cyc vs My Code=${lab.summary?.totalCycles} cyc).`,
      firstDivergence: {
        stepIndex: Math.max(0, refSteps.length - 1),
        expected: reference.summary,
        actual: lab.summary,
        reason: "Summary metrics did not match step costs.",
      },
      previousValidState: refSteps.length ? projectCacheStep(refSteps[refSteps.length - 1]) : null,
      diagnosticQuestion: "Check how totalCycles, avgCycles, and l1MissRate aggregate hits and misses across all reads.",
    };
  }
  return {
    status: "exact-match",
    gapSummary: `Exact match! Both hit ${reference.summary.l1MissRate}% L1 miss rate and ${reference.summary.totalCycles} total cycles.`,
    firstDivergence: null,
    previousValidState: null,
    diagnosticQuestion: null,
  };
}

function diagnoseOrderMatch(prices, target, reference, lab) {
  const maxChecks = Math.max(0, prices.length - 1);
  const labPair = lab?.pair ?? null;
  const refPair = reference?.pair ?? null;

  if (refPair === null && labPair === null && (lab.checks ?? 0) <= maxChecks) {
    return {
      status: "exact-match",
      gapSummary: `Exact match! Both proved no pair sums to ${target} within ${lab.checks} O(n) checks.`,
      firstDivergence: null,
      previousValidState: null,
      diagnosticQuestion: null,
    };
  }

  const validDistinctPair =
    Array.isArray(labPair) &&
    labPair.length === 2 &&
    Number.isInteger(labPair[0]) &&
    Number.isInteger(labPair[1]) &&
    labPair[0] >= 0 &&
    labPair[1] > labPair[0] &&
    labPair[1] < prices.length &&
    prices[labPair[0]] + prices[labPair[1]] === target;

  if (validDistinctPair && (lab.checks ?? 0) <= maxChecks) {
    const exact = JSON.stringify(refPair) === JSON.stringify(labPair);
    return {
      status: exact ? "exact-match" : "valid-alternative",
      gapSummary: exact
        ? `Exact match! Both found ${JSON.stringify(refPair)} in ${lab.checks} check(s).`
        : `Valid alternative accepted! Your pair ${JSON.stringify(labPair)} sums to ${target} in ${lab.checks} O(n) check(s) (Reference returned ${JSON.stringify(refPair)}).`,
      firstDivergence: null,
      previousValidState: null,
      diagnosticQuestion: null,
    };
  }

  const refSteps = reference.steps || [];
  const labSteps = lab.steps || [];
  let divIdx = 0;
  let prev = null;
  for (let i = 0; i < Math.max(refSteps.length, labSteps.length); i += 1) {
    const r = refSteps[i] ? { left: refSteps[i].left, right: refSteps[i].right, sum: refSteps[i].sum, found: refSteps[i].found } : null;
    const l = labSteps[i] ? { left: labSteps[i].left, right: labSteps[i].right, sum: labSteps[i].sum, found: labSteps[i].found } : null;
    if (JSON.stringify(r) !== JSON.stringify(l)) {
      divIdx = i;
      prev = i > 0 ? { left: refSteps[i - 1].left, right: refSteps[i - 1].right, sum: refSteps[i - 1].sum } : null;
      break;
    }
  }

  return {
    status: "diverged",
    gapSummary: `Gap detected — Reference: pair=${JSON.stringify(refPair)} (${reference.checks} checks) vs My Code: pair=${JSON.stringify(labPair)} (${lab.checks} checks, O(n) limit=${maxChecks}).`,
    firstDivergence: {
      stepIndex: divIdx,
      expected: { pair: refPair, checksBound: `<= ${maxChecks}` },
      actual: { pair: labPair, checks: lab.checks },
      reason: !validDistinctPair && refPair !== null
        ? "Returned pair is missing, out of bounds, reuses an index, or does not sum to target."
        : (lab.checks ?? 0) > maxChecks
          ? `Exceeded O(n) check budget (${lab.checks} > ${maxChecks}).`
          : "Returned a match when no valid distinct pair exists.",
    },
    previousValidState: prev,
    diagnosticQuestion:
      "When prices[left] + prices[right] is smaller or larger than target, which single pointer can move without skipping any valid pair?",
  };
}

export async function runComparison({ module: modIndex = 0, input = {}, engine = "reference" } = {}) {
  const ts = Date.now();
  const refMod = await import(`${pathToFileURL(path.join(dayRoot, "learning/src/index.js")).href}?t=${ts}`);

  if (modIndex === 0) {
    let addresses;
    if (input.layoutMode === "array" || input.layoutMode === "linked") {
      addresses = refMod.generateAccessTrace({
        layout: input.layoutMode,
        count: Math.max(1, Math.min(64, Number(input.count) || 32)),
        stride: Math.max(1, Math.min(32, Number(input.stride) || 1)),
        baseOffset: Math.max(0, Number(input.baseOffset) || 0),
      });
    } else {
      addresses = parseNumbers(input.addresses ?? "0, 64, 0, 128, 0, 64");
    }
    const l1Cap = Math.max(1, Math.min(8, Number(input.l1Cap) || 4));
    const l2Cap = Math.max(l1Cap, Math.min(24, Number(input.l2Cap) || 12));
    const reference = refMod.simulateCacheTrace(addresses, { l1Cap, l2Cap, lineBytes: 64 });

    if (engine === "reference") return { reference, addresses };

    // Import leaf starter module directly with cache-bust query so edits hot-reload without restarting lab:viz!
    const labMod = await import(`${pathToFileURL(path.join(dayRoot, "lab/starter/cacheSim.js")).href}?t=${ts}`);
    const lab = labMod.simulateCacheTrace(addresses, { l1Cap, l2Cap, lineBytes: 64 });
    const diagnostics = diagnoseCache(reference, lab);
    return { reference, lab, addresses, gapSummary: diagnostics.gapSummary, diagnostics };
  }

  if (modIndex === 2) {
    const prices = parseNumbers(input.prices ?? "2, 5, 8, 12, 16, 23, 38, 56").sort((a, b) => a - b);
    const target = Number(input.target ?? 28);
    const reference = refMod.findOrderPair(prices, target);

    if (engine === "reference") return { reference };

    const labMod = await import(`${pathToFileURL(path.join(dayRoot, "lab/starter/orderMatch.js")).href}?t=${ts}`);
    const lab = labMod.findOrderPair(prices, target);
    const diagnostics = diagnoseOrderMatch(prices, target, reference, lab);
    return { reference, lab, gapSummary: diagnostics.gapSummary, diagnostics };
  }

  return { error: "Module 2 (Stack, Heap & Virtual Memory) uses the built-in conceptual visualizer; plug your lab/starter/ code into Modules 1 & 3!" };
}
