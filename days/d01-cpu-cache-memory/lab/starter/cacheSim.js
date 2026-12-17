/**
 * Challenge 1 (Core Primitive): Implement an LRU L1/L2/RAM CPU Cache-Line Simulator.
 * Run `npm run lab:test` until Challenge 1 tests pass, then plug into `npm run lab:viz`!
 *
 * @param {number[]} addresses - Non-negative byte addresses accessed by the CPU
 * @param {{ lineBytes?: number, l1Cap?: number, l2Cap?: number }} [options]
 * @returns {{ steps: Array<object>, summary: { reads: number, l1Hits: number, l2Hits: number, ramFetches: number, totalCycles: number, avgCycles: number, l1MissRate: number } }}
 */
export function simulateCacheTrace(_addresses, _options = {}) {
  throw new Error("TODO: implement simulateCacheTrace() in lab/starter/cacheSim.js");
}
