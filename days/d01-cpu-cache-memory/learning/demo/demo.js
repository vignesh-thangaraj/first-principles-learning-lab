import { simulateCacheTrace, scanStrided, walkLinked, findOrderPair } from "../src/index.js";

console.log("=== D01 · CPU, Cache Lines, Stack & Heap (Learning Demo) ===\n");

// 1. Deterministic Cache-Line Comparison (Packed vs Stride 16)
const packedAddrs = Array.from({ length: 32 }, (_, i) => i * 4);
const stridedAddrs = Array.from({ length: 32 }, (_, i) => i * 64);
console.log("1. Packed 4-byte sequential scan (32 ints):", simulateCacheTrace(packedAddrs).summary);
console.log("2. Stride-64B (1 new cache line per read): ", simulateCacheTrace(stridedAddrs).summary);

// 2. Real Memory Layout Benchmark (Int32Array vs Scattered Linked Objects)
const N = 65_536;
const arr = new Int32Array(N);
const nodes = new Array(N);
for (let i = 0; i < N; i += 1) {
  arr[i] = i;
  nodes[i] = { value: i, pad: i & 7, next: null };
}
// Deterministic pseudo-random permutation so Heap objects hop non-sequentially
const order = Array.from({ length: N }, (_, i) => (i * 2654435761) % N);
for (let i = 0; i < N - 1; i += 1) nodes[order[i]].next = nodes[order[i + 1]];

const aRes = scanStrided(arr, 1);
const lRes = walkLinked(nodes[order[0]], N);
console.log(`\n3. Live Node.js Benchmark (${N} reads):`);
console.log(`   Int32Array contiguous: sum=${aRes.sum}, elapsed=${aRes.elapsedMs}ms`);
console.log(`   Scattered Heap nodes:  sum=${lRes.sum}, elapsed=${lRes.elapsedMs}ms`);

// 3. Sorted Order-Book Two-Pointer Match
const prices = [2, 5, 8, 12, 16, 23, 38, 56];
const match = findOrderPair(prices, 28);
console.log(`\n4. Two-Pointer Order Match on [${prices.join(", ")}] target=28 -> pair=${JSON.stringify(match.pair)} in ${match.checks} checks`);
