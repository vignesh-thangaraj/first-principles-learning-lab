/**
 * CHALLENGE 1 (Subtask 1A) — Stride & Pointer-Chasing Traversal Benchmarks
 * Implement BOTH functions from scratch without peeking at `learning/src/stride.js`!
 * Run `npm run lab:test` until every Subtask 1A test turns GREEN.
 */

/**
 * Scan a contiguous Int32Array stepping by `stride` elements.
 * Must validate:
 *  - `buffer` is an `Int32Array` (else throw TypeError)
 *  - `stride` is a positive integer > 0 (else throw RangeError)
 * Returns `{ sum, reads, elapsedMs }`.
 */
export function scanStrided(_buffer, _stride = 1) {
  throw new Error("TODO: implement scanStrided() inside lab/starter/stride.js");
}

/**
 * Walk a linked list of `{ value, next }` objects starting at `head`.
 * Must validate:
 *  - `maxReads` is a non-negative integer (else throw RangeError)
 *  - Guard against cycles: if reads reaches `maxReads` while nodes remain, throw RangeError
 * Returns `{ sum, reads, elapsedMs }`.
 */
export function walkLinked(_head, _maxReads = 1_000_000) {
  throw new Error("TODO: implement walkLinked() inside lab/starter/stride.js");
}
