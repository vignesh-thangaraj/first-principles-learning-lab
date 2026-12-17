import {
  simulateCacheTrace,
  generateAccessTrace,
  scanStrided,
  walkLinked,
  translateVirtualAddress,
  findOrderPair,
} from "../src/index.js";

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

console.log("=== D01 · CPU, Cache Lines, Stack & Heap (Learning Demo) ===\n");

// 1. Modeled Stride Table (32 reads, 4-byte ints, 64B cache lines, empty L1/L2)
console.log("1. Modeled Stride Cost Table (32 reads, base=0B, 64B lines, L1=4c / L2=14c / RAM=180c):");
for (const stride of [1, 2, 4, 8, 16]) {
  const addrs = generateAccessTrace({ layout: "array", count: 32, stride, baseOffset: 0 });
  const { summary } = simulateCacheTrace(addrs, { lineBytes: 64, l1Cap: 4, l2Cap: 12 });
  console.log(
    `   stride=${String(stride).padStart(2)} | L1 hits=${String(summary.l1Hits).padStart(2)} | RAM fetches=${String(summary.ramFetches).padStart(2)} | modeled cycles=${summary.totalCycles}`,
  );
}
const unaligned = simulateCacheTrace(generateAccessTrace({ layout: "array", count: 32, stride: 1, baseOffset: 60 }));
console.log(`   Unaligned follow-up (base=60B, stride=1): RAM fetches=${unaligned.summary.ramFetches} (crosses 3 lines instead of 2!), cycles=${unaligned.summary.totalCycles}`);

// 2. L2 Rescue & FIFO-vs-LRU Bug Catcher (L1=2, L2=12)
console.log("\n2. L1=2, L2=12 Trace on [0, 64, 0, 128, 0, 64] (proves LRU refreshes Line #0 on Read 3):");
const lruTrace = simulateCacheTrace([0, 64, 0, 128, 0, 64], { lineBytes: 64, l1Cap: 2, l2Cap: 12 });
for (const st of lruTrace.steps) {
  console.log(`   Read ${st.step}: addr=${String(st.address).padStart(3)} -> ${st.tier.padEnd(3)} | L1=[${st.l1.join(", ")}]`);
}

// 3. Virtual Memory Worked Example (4 KiB pages)
const vm = translateVirtualAddress(0x3a4c, 4096, new Map([[3, 11]]));
console.log(
  `\n3. Virtual Address Translation: 0x${vm.virtualAddress.toString(16).toUpperCase()} (${vm.virtualAddress}) -> VPN=${vm.vpn}, Offset=${vm.offset} (0x${vm.offset.toString(16).toUpperCase()}) -> PFN=${vm.pfn} -> Physical=0x${vm.physicalAddress.toString(16).toUpperCase()} (${vm.physicalAddress})`,
);

// 4. Real Node.js Benchmark (setup separated, warmup, repeated trials, equivalent read count & sum)
const N = 65_536;
const arr = new Int32Array(N);
const nodes = new Array(N);
for (let i = 0; i < N; i += 1) {
  arr[i] = i;
  nodes[i] = { value: i, pad: i & 7, next: null };
}
// Deterministic coprime permutation so Heap objects hop non-sequentially across memory
const perm = Array.from({ length: N }, (_, i) => (i * 2654435761) % N);
for (let i = 0; i < N - 1; i += 1) nodes[perm[i]].next = nodes[perm[i + 1]];
const head = nodes[perm[0]];

// Warmup JIT before timing
scanStrided(arr, 1);
walkLinked(head, N);

const arrayTimes = [];
const linkedTimes = [];
let lastA = null;
let lastL = null;
for (let trial = 0; trial < 7; trial += 1) {
  lastA = scanStrided(arr, 1);
  lastL = walkLinked(head, N);
  arrayTimes.push(lastA.elapsedMs);
  linkedTimes.push(lastL.elapsedMs);
}
const medArrMs = median(arrayTimes);
const medLinkMs = median(linkedTimes);
console.log(`\n4. Real Node.js Benchmark (dataset=${N} ints, 7 trials after warmup, setup excluded):`);
console.log(`   Equivalent work verified: array sum=${lastA.sum} (${lastA.reads} reads) === linked sum=${lastL.sum} (${lastL.reads} reads)`);
console.log(`   Contiguous Int32Array median: ${medArrMs}ms (${((medArrMs * 1e6) / N).toFixed(1)} ns/read)`);
console.log(`   Scattered Heap walk median:   ${medLinkMs}ms (${((medLinkMs * 1e6) / N).toFixed(1)} ns/read)`);

// 5. Sorted Order-Book Two-Pointer Match
const prices = [2, 5, 8, 12, 16, 23, 38, 56];
const match = findOrderPair(prices, 28);
console.log(`\n5. Two-Pointer Order Match on [${prices.join(", ")}] target=28 -> pair=${JSON.stringify(match.pair)} in ${match.checks} checks`);
