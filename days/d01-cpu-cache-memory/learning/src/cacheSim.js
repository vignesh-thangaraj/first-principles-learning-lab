/**
 * Deterministic CPU Cache-Line Simulator (L1 -> L2 -> DRAM) with LRU eviction.
 * Models why RAM ships whole 64-byte cache lines instead of single bytes.
 */
export function simulateCacheTrace(addresses, options = {}) {
  if (!Array.isArray(addresses)) {
    throw new TypeError("addresses must be an array of non-negative byte offsets");
  }
  const lineBytes = options.lineBytes ?? 64;
  const l1Cap = options.l1Cap ?? 4;
  const l2Cap = options.l2Cap ?? 12;
  if (!Number.isInteger(lineBytes) || lineBytes <= 0) throw new RangeError("lineBytes must be a positive integer");
  if (!Number.isInteger(l1Cap) || l1Cap <= 0) throw new RangeError("l1Cap must be a positive integer");
  if (!Number.isInteger(l2Cap) || l2Cap < l1Cap) throw new RangeError("l2Cap must be >= l1Cap");

  const l1 = [];
  const l2 = [];
  const steps = [];
  let totalCycles = 0;
  let l1Hits = 0;
  let l2Hits = 0;
  let ramFetches = 0;

  function touchLRU(cache, lineId, cap) {
    const idx = cache.indexOf(lineId);
    if (idx !== -1) cache.splice(idx, 1);
    cache.unshift(lineId);
    let evicted = null;
    if (cache.length > cap) evicted = cache.pop();
    return evicted;
  }

  for (let i = 0; i < addresses.length; i += 1) {
    const addr = addresses[i];
    if (!Number.isFinite(addr) || addr < 0) {
      throw new RangeError(`Invalid byte address at index ${i}: ${addr}`);
    }
    const lineId = Math.floor(addr / lineBytes);
    let tier = "RAM";
    let cost = 180;
    let execLine = 5;

    if (l1.includes(lineId)) {
      tier = "L1";
      cost = 4;
      execLine = 2;
      l1Hits += 1;
    } else if (l2.includes(lineId)) {
      tier = "L2";
      cost = 14;
      execLine = 4;
      l2Hits += 1;
    } else {
      ramFetches += 1;
    }

    totalCycles += cost;
    const evictedL1 = touchLRU(l1, lineId, l1Cap);
    touchLRU(l2, lineId, l2Cap);

    steps.push({
      step: i + 1,
      address: addr,
      lineId,
      tier,
      cost,
      execLine,
      evictedL1,
      l1: [...l1],
      l2: [...l2],
      totalCycles,
      missRate: Number((((l2Hits + ramFetches) / (i + 1)) * 100).toFixed(1)),
      caption:
        tier === "L1"
          ? `Read #${i + 1}: addr ${addr} -> Line #${lineId} HIT in L1 (${cost} cyc)! Neighbor bytes were already loaded.`
          : tier === "L2"
            ? `Read #${i + 1}: addr ${addr} -> Line #${lineId} missed L1, rescued by L2 (${cost} cyc).`
            : `Read #${i + 1}: addr ${addr} -> Line #${lineId} MISSED both caches -> 180-cycle DRAM stall fetching 64B line${evictedL1 !== null ? ` (evicted L1 Line #${evictedL1})` : ""}.`,
    });
  }

  const reads = addresses.length;
  return {
    steps,
    summary: {
      reads,
      l1Hits,
      l2Hits,
      ramFetches,
      totalCycles,
      avgCycles: reads ? Number((totalCycles / reads).toFixed(1)) : 0,
      l1MissRate: reads ? Number((((l2Hits + ramFetches) / reads) * 100).toFixed(1)) : 0,
    },
  };
}
