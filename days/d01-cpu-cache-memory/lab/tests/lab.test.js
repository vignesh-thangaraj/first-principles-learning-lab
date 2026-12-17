import test from "node:test";
import assert from "node:assert/strict";
import { simulateCacheTrace, findOrderPair } from "../starter/index.js";

test("Challenge 1: packed sequential reads hit L1 after 1 cold RAM fetch per 64B line", () => {
  const addrs = Array.from({ length: 32 }, (_, i) => i * 4);
  const res = simulateCacheTrace(addrs, { lineBytes: 64, l1Cap: 4, l2Cap: 12 });
  assert.equal(res.summary.ramFetches, 2);
  assert.equal(res.summary.l1Hits, 30);
  assert.equal(res.summary.totalCycles, 2 * 180 + 30 * 4);
});

test("Challenge 1: LRU eviction evicts oldest line to L2 and rescues it in 14 cycles", () => {
  const res = simulateCacheTrace([0, 64, 128, 192, 256, 0], { lineBytes: 64, l1Cap: 4, l2Cap: 8 });
  assert.equal(res.summary.ramFetches, 5);
  assert.equal(res.summary.l2Hits, 1);
});

test("Challenge 1: rejects invalid negative addresses or bad cache capacities", () => {
  assert.throws(() => simulateCacheTrace([-4]), RangeError);
  assert.throws(() => simulateCacheTrace([0], { l1Cap: 0 }), RangeError);
});

test("Challenge 2: finds matching pair in O(n) checks on sorted order book", () => {
  const prices = [2, 5, 8, 12, 16, 23, 38, 56];
  const res = findOrderPair(prices, 28);
  assert.deepEqual(res.pair, [1, 5]);
  assert.ok(res.checks <= prices.length - 1, `Expected <= ${prices.length - 1} checks, got ${res.checks}`);
  assert.ok(Array.isArray(res.steps) && res.steps.length >= 1);
});

test("Challenge 2: handles duplicate values without reusing same index and returns null on miss", () => {
  assert.deepEqual(findOrderPair([4, 4], 8).pair, [0, 1]);
  assert.equal(findOrderPair([4, 10], 8).pair, null);
  assert.equal(findOrderPair([], 10).pair, null);
});
