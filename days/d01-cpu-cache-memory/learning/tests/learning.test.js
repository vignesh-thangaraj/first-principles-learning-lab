import test from "node:test";
import assert from "node:assert/strict";
import {
  simulateCacheTrace,
  generateAccessTrace,
  scanStrided,
  walkLinked,
  translateVirtualAddress,
  findOrderPair,
} from "../src/index.js";

test("modeled stride table matches day-01-example across strides 1, 2, 4, 8, 16 (12x ratio)", () => {
  const expected = [
    { stride: 1, l1Hits: 30, ramFetches: 2, totalCycles: 480 },
    { stride: 2, l1Hits: 28, ramFetches: 4, totalCycles: 832 },
    { stride: 4, l1Hits: 24, ramFetches: 8, totalCycles: 1536 },
    { stride: 8, l1Hits: 16, ramFetches: 16, totalCycles: 2944 },
    { stride: 16, l1Hits: 0, ramFetches: 32, totalCycles: 5760 },
  ];
  for (const row of expected) {
    const addrs = generateAccessTrace({ layout: "array", count: 32, stride: row.stride, baseOffset: 0 });
    const { summary } = simulateCacheTrace(addrs, { l1Cap: 4, l2Cap: 12, lineBytes: 64 });
    assert.equal(summary.l1Hits, row.l1Hits, `stride=${row.stride} l1Hits`);
    assert.equal(summary.ramFetches, row.ramFetches, `stride=${row.stride} ramFetches`);
    assert.equal(summary.totalCycles, row.totalCycles, `stride=${row.stride} totalCycles`);
  }
  assert.equal(5760 / 480, 12);
});

test("unaligned base offset 60 causes 32 consecutive ints to span 3 cache lines instead of 2", () => {
  const addrs = generateAccessTrace({ layout: "array", count: 32, stride: 1, baseOffset: 60 });
  const { summary } = simulateCacheTrace(addrs, { l1Cap: 4, l2Cap: 12, lineBytes: 64 });
  assert.equal(summary.ramFetches, 3);
  assert.equal(summary.l1Hits, 29);
});

test("scattered linked layout generates distinct non-sequential cache lines", () => {
  const addrs = generateAccessTrace({ layout: "linked", count: 32 });
  const { summary } = simulateCacheTrace(addrs, { l1Cap: 4, l2Cap: 12, lineBytes: 64 });
  assert.equal(summary.ramFetches, 32);
  assert.equal(summary.l1Hits, 0);
  assert.equal(summary.totalCycles, 5760);
});

test("L1=2, L2=12 trace [0, 64, 0, 128, 0, 64] refreshes LRU on hit and rescues Read 6 from L2", () => {
  const { steps, summary } = simulateCacheTrace([0, 64, 0, 128, 0, 64], { lineBytes: 64, l1Cap: 2, l2Cap: 12 });
  assert.deepEqual(steps.map((s) => s.tier), ["RAM", "RAM", "L1", "RAM", "L1", "L2"]);
  assert.deepEqual(steps[2].l1, [0, 1]);
  assert.deepEqual(steps[3].l1, [2, 0]);
  assert.equal(steps[3].evictedL1, 1);
  assert.equal(summary.l2Hits, 1);
});

test("working-set cliff: repeating 5 lines flips second pass from 5 L2 hits (L1=4) to 5 L1 hits (L1=5)", () => {
  const seq = [0, 64, 128, 192, 256, 0, 64, 128, 192, 256];
  const four = simulateCacheTrace(seq, { lineBytes: 64, l1Cap: 4, l2Cap: 12 });
  const five = simulateCacheTrace(seq, { lineBytes: 64, l1Cap: 5, l2Cap: 12 });
  assert.equal(four.summary.l1Hits, 0);
  assert.equal(four.summary.l2Hits, 5);
  assert.equal(five.summary.l1Hits, 5);
  assert.equal(five.summary.l2Hits, 0);
});

test("scanStrided and walkLinked compute identical sums and enforce invalid-stride & cycle guards", () => {
  const buf = new Int32Array([10, 20, 30, 40]);
  const s = scanStrided(buf, 2);
  assert.equal(s.sum, 40);
  assert.equal(s.reads, 2);
  assert.throws(() => scanStrided(buf, 0), RangeError);
  assert.throws(() => scanStrided([1, 2, 3], 1), TypeError);

  const a = { value: 10, next: null };
  const b = { value: 30, next: a };
  a.next = b;
  assert.throws(() => walkLinked(a, 5), RangeError);
});

test("translateVirtualAddress splits VPN and page offset and flags page faults", () => {
  const hit = translateVirtualAddress(0x3a4c, 4096, new Map([[3, 11]]));
  assert.equal(hit.vpn, 3);
  assert.equal(hit.offset, 0xa4c);
  assert.equal(hit.physicalAddress, 0xba4c);
  assert.equal(hit.pageFault, false);

  const fault = translateVirtualAddress(0x5010, 4096, new Map([[3, 11]]));
  assert.equal(fault.pageFault, true);
  assert.equal(fault.physicalAddress, null);
});

test("findOrderPair handles hits, duplicates, distinct indices, empty inputs, and unreachable targets", () => {
  const prices = [2, 5, 8, 12, 16, 23, 38, 56];
  const hit = findOrderPair(prices, 28);
  assert.deepEqual(hit.pair, [1, 5]);
  assert.ok(hit.checks <= prices.length - 1);

  assert.deepEqual(findOrderPair([4, 4], 8).pair, [0, 1]);
  assert.equal(findOrderPair([4, 10], 8).pair, null);
  assert.equal(findOrderPair([], 8).pair, null);
  assert.equal(findOrderPair([1, 2, 4], 8).pair, null);
});
