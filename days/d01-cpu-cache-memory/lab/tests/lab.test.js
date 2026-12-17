import test from "node:test";
import assert from "node:assert/strict";
import { scanStrided, walkLinked, simulateCacheTrace, findOrderPair } from "../starter/index.js";

test("Challenge 1A: scanStrided sums strided elements, counts reads, and rejects bad inputs", () => {
  const buf = new Int32Array([10, 20, 30, 40, 50, 60]);
  const s1 = scanStrided(buf, 1);
  assert.equal(s1.sum, 210);
  assert.equal(s1.reads, 6);

  const s2 = scanStrided(buf, 2);
  assert.equal(s2.sum, 90);
  assert.equal(s2.reads, 3);

  assert.throws(() => scanStrided(buf, 0), RangeError);
  assert.throws(() => scanStrided(buf, -2), RangeError);
  assert.throws(() => scanStrided(buf, 1.5), RangeError);
  assert.throws(() => scanStrided([10, 20, 30], 1), TypeError);
});

test("Challenge 1A: walkLinked sums linked nodes, tracks reads, and catches cycles", () => {
  const n3 = { value: 30, next: null };
  const n2 = { value: 20, next: n3 };
  const n1 = { value: 10, next: n2 };
  const res = walkLinked(n1, 10);
  assert.equal(res.sum, 60);
  assert.equal(res.reads, 3);
  assert.equal(walkLinked(null, 5).reads, 0);

  // Cycle guard
  const a = { value: 1, next: null };
  const b = { value: 2, next: a };
  a.next = b;
  assert.throws(() => walkLinked(a, 5), RangeError);
});

test("Challenge 1B: packed sequential reads hit L1 after 1 cold RAM fetch per 64B line (480 cycles)", () => {
  const addrs = Array.from({ length: 32 }, (_, i) => i * 4);
  const res = simulateCacheTrace(addrs, { lineBytes: 64, l1Cap: 4, l2Cap: 12 });
  assert.equal(res.summary.ramFetches, 2);
  assert.equal(res.summary.l1Hits, 30);
  assert.equal(res.summary.totalCycles, 480);
});

test("Challenge 1B: L1=2, L2=12 trace [0, 64, 0, 128, 0, 64] catches FIFO bug and rescues Read 6 from L2", () => {
  const res = simulateCacheTrace([0, 64, 0, 128, 0, 64], { lineBytes: 64, l1Cap: 2, l2Cap: 12 });
  assert.deepEqual(
    res.steps.map((s) => s.tier),
    ["RAM", "RAM", "L1", "RAM", "L1", "L2"],
    "Read 3 must refresh Line #0 in L1 so Read 4 evicts Line #1 (not Line #0), making Read 5 an L1 hit and Read 6 an L2 hit!",
  );
  assert.equal(res.summary.l1Hits, 2);
  assert.equal(res.summary.l2Hits, 1);
  assert.equal(res.summary.ramFetches, 3);
});

test("Challenge 1B: working-set cliff flips 5-line repeat from L2 hits (L1=4) to L1 hits (L1=5)", () => {
  const seq = [0, 64, 128, 192, 256, 0, 64, 128, 192, 256];
  const cap4 = simulateCacheTrace(seq, { lineBytes: 64, l1Cap: 4, l2Cap: 12 });
  const cap5 = simulateCacheTrace(seq, { lineBytes: 64, l1Cap: 5, l2Cap: 12 });
  assert.equal(cap4.summary.l2Hits, 5);
  assert.equal(cap5.summary.l1Hits, 5);
});

test("Challenge 1B: rejects negative byte addresses or invalid cache capacities", () => {
  assert.throws(() => simulateCacheTrace([-4]), RangeError);
  assert.throws(() => simulateCacheTrace([0], { l1Cap: 0 }), RangeError);
  assert.throws(() => simulateCacheTrace([0], { l1Cap: 8, l2Cap: 4 }), RangeError);
});

test("Challenge 2: finds valid distinct pair in O(n) checks on sorted order book", () => {
  const prices = [2, 5, 8, 12, 16, 23, 38, 56];
  const res = findOrderPair(prices, 28);
  assert.ok(Array.isArray(res.pair) && res.pair.length === 2);
  const [i, j] = res.pair;
  assert.ok(i >= 0 && j > i && j < prices.length, "indices must be distinct and ordered");
  assert.equal(prices[i] + prices[j], 28);
  assert.ok(res.checks <= prices.length - 1, `Expected <= ${prices.length - 1} checks, got ${res.checks}`);
  assert.ok(Array.isArray(res.steps) && res.steps.length >= 1);
});

test("Challenge 2: handles duplicate values, distinct indices, empty/single inputs, and unreachable targets", () => {
  assert.deepEqual(findOrderPair([4, 4], 8).pair, [0, 1]);
  assert.equal(findOrderPair([4, 10], 8).pair, null);
  assert.equal(findOrderPair([8], 8).pair, null);
  assert.equal(findOrderPair([], 10).pair, null);
  assert.equal(findOrderPair([2, 5, 8, 12, 16, 23, 38, 56], 29).pair, null);
});
