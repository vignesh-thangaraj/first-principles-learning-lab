/** Follow {value, next} nodes until null. Return {sum, reads, ms}. Throw RangeError if reads would exceed the nonnegative safe integer limit or limit is invalid. */
export function chase(head, limit) {
  if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError('invalid limit')
  let sum = 0, reads = 0
  const start = performance.now()
  for (let node = head; node !== null; node = node.next) {
    // Bound cyclic walks without allocating a visited set in the timed loop.
    if (reads === limit) throw new RangeError('read budget exhausted')
    sum += node.value
    reads++
  }
  return {sum, reads, ms: performance.now() - start}
}
