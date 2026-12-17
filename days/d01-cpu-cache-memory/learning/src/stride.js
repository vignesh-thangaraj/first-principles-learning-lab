import { performance } from "node:perf_hooks";

/** Contiguous Int32Array scan stepping by `stride` 4-byte elements. */
export function scanStrided(buffer, stride = 1) {
  if (!(buffer instanceof Int32Array)) throw new TypeError("buffer must be an Int32Array");
  if (!Number.isInteger(stride) || stride <= 0) throw new RangeError("stride must be a positive integer");
  const start = performance.now();
  let sum = 0;
  let reads = 0;
  for (let i = 0; i < buffer.length; i += stride) {
    sum += buffer[i];
    reads += 1;
  }
  return { sum, reads, elapsedMs: Number((performance.now() - start).toFixed(3)) };
}

/** Scattered Heap object walk following `node.next` pointers with cycle guard. */
export function walkLinked(head, maxReads = 1_000_000) {
  if (!Number.isInteger(maxReads) || maxReads < 0) throw new RangeError("maxReads must be >= 0");
  const start = performance.now();
  let sum = 0;
  let reads = 0;
  let curr = head;
  while (curr !== null && curr !== undefined) {
    if (reads >= maxReads) throw new RangeError(`Cycle or budget exceeded (${maxReads} reads)`);
    sum += curr.value;
    reads += 1;
    curr = curr.next ?? null;
  }
  return { sum, reads, elapsedMs: Number((performance.now() - start).toFixed(3)) };
}

/**
 * Virtual-to-Physical address translation separating Virtual Page Number (VPN) and Page Offset.
 * Defaults to 4 KiB (4096-byte) pages.
 */
export function translateVirtualAddress(virtualAddress, pageSize = 4096, pageTable = new Map([[3, 11]])) {
  if (!Number.isInteger(virtualAddress) || virtualAddress < 0) {
    throw new RangeError("virtualAddress must be a non-negative integer");
  }
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new RangeError("pageSize must be a positive integer");
  }
  const vpn = Math.floor(virtualAddress / pageSize);
  const offset = virtualAddress % pageSize;
  const pfn = pageTable instanceof Map ? (pageTable.has(vpn) ? pageTable.get(vpn) : null) : (pageTable?.[vpn] ?? null);
  const pageFault = pfn === null || pfn === undefined;
  const physicalAddress = pageFault ? null : pfn * pageSize + offset;
  return { virtualAddress, pageSize, vpn, offset, pfn: pageFault ? null : pfn, pageFault, physicalAddress };
}
