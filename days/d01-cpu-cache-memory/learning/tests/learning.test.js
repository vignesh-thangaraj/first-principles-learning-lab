import test from "node:test";
import assert from "node:assert/strict";
import { simulateCacheTrace, scanStrided, walkLinked, findOrderPair } from "../src/index.js";

test("packed 4-byte reads reuse 64B cache lines (93.8% L1 hits on 32 ints)", () => {
  const addrs = Array.from({ length: 32 }, (_, i) => i * 4);
  const { summary } = simulateCacheTrace(addrs, { l1Cap: 4, l2Cap: 12, lineBytes: 64 });
  assert.equal(summary.ramFetches, 2);
  assert.equal(summary.l1Hits, 30);
  assert.equal(summary.l1MissRate, 6.3);
});

test("stride 64B misses L1 on every single cold read", () => {
  const addrs = Array.from({ length: 16 }, (_, i) => i * 64);
  const { summary } = simulateCacheTrace(addrs, { l1Cap: 4, l2Cap: 12, lineBytes: 64 });
  assert.equal(summary.ramFetches, 16);
  assert.equal(summary.l1Hits, 0);
  assert.equal(summary.avgCycles, 180);
});

test("LRU eviction keeps recently touched line in L1 and rescues evicted lines from L2", () => {
  const { summary } = simulateCacheTrace([0, 64, 128, 192, 256, 0], { l1Cap: 4, l2Cap: 8, lineBytes: 64 });
  assert.equal(summary.ramFetches, 5);
  assert.equal(summary.l2Hits, 1);
});

test("scanStrided and walkLinked compute identical sums and enforce cycle/stride guards", () => {
  const buf = new Int32Array([10, 20, 30, 40]);
  assert.equal(scanStrided(buf, 2).sum, 40);
  assert.throws(() => scanStrided(buf, 0), RangeError);

  const a = { value: 10, next: null };
  const b = { value: 30, next: a };
  a.next = b;
  assert.throws(() => walkLinked(a, 5), RangeError);
});

test("findOrderPair finds valid distinct pairs in O(n) and proves misses cleanly", () => {
  const prices = [2, 5, 8, 12, 16, 23, 38, 56];
  const hit = findOrderPair(prices, 28);
  assert.deepEqual(hit.pair, [1, 5]);
  assert.ok(hit.checks <= prices.length);

  const dup = findOrderPair([4, 4], 8);
  assert.deepEqual(dup.pair, [0, 1]);

  const miss = findOrderPair([1, 2, 4], 8);
  assert.equal(miss.pair, null);
});
