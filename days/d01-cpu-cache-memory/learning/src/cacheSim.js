/**
 * Deterministic CPU Cache-Line Simulator (L1 -> L2 -> DRAM) with LRU eviction.
 * Models why RAM transfers whole 64-byte cache lines instead of individual bytes.
 * Note: L3 and SSD tiers are intentionally omitted from this 3-tier simulator so
 * L1/L2 capacity cliffs and DRAM stalls stay transparent.
 */

export function generateAccessTrace({
  layout = "array",
  count = 32,
  stride = 1,
  baseOffset = 0,
  elementBytes = 4,
} = {}) {
  if (!Number.isInteger(count) || count < 0) throw new RangeError("count must be a non-negative integer");
  if (!Number.isInteger(stride) || stride <= 0) throw new RangeError("stride must be a positive integer");
  if (!Number.isInteger(baseOffset) || baseOffset < 0) throw new RangeError("baseOffset must be a non-negative integer");
  if (!Number.isInteger(elementBytes) || elementBytes <= 0) throw new RangeError("elementBytes must be a positive integer");

  const addresses = [];
  if (layout === "linked") {
    // Deterministic pseudo-random permutation across distinct 64-byte cache lines
    // simulating scattered heap nodes where every node.next hop crosses a cache line.
    const hopSpan = Math.max(64, stride * 64);
    const mod = Math.max(1, count);
    // Pick an odd step coprime to powers of two; fall back to searching for gcd === 1
    let step = 17;
    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    while (mod > 1 && gcd(step, mod) !== 1) step += 2;
    for (let i = 0; i < count; i += 1) {
      const slot = (i * step + 3) % mod;
      addresses.push(baseOffset + slot * hopSpan);
    }
    return addresses;
  }

  for (let i = 0; i < count; i += 1) {
    addresses.push(baseOffset + i * stride * elementBytes);
  }
  return addresses;
}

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
    let execLine = 4;

    if (l1.includes(lineId)) {
      tier = "L1";
      cost = 4;
      execLine = 2;
      l1Hits += 1;
    } else if (l2.includes(lineId)) {
      tier = "L2";
      cost = 14;
      execLine = 3;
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
          ? `Read #${i + 1}: addr ${addr} -> Line #${lineId} HIT in L1 (${cost} cyc)! Recency refreshed: L1=[${l1.join(", ")}].`
          : tier === "L2"
            ? `Read #${i + 1}: addr ${addr} -> Line #${lineId} missed L1, rescued by L2 (${cost} cyc)! L1=[${l1.join(", ")}].`
            : `Read #${i + 1}: addr ${addr} -> Line #${lineId} MISSED both -> 180-cycle DRAM stall fetching 64B line${evictedL1 !== null ? ` (evicted L1 Line #${evictedL1})` : ""}. L1=[${l1.join(", ")}].`,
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
