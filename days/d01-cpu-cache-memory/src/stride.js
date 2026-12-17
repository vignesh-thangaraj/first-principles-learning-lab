/** Sum Int32Array values from index 0 every step. Reject nonpositive or fractional steps with RangeError. Return {sum, reads, ms}. */
export function stride(values, step = 1) {
  if (!Number.isSafeInteger(step) || step < 1) throw new RangeError('invalid step')
  let sum = 0, reads = 0
  const start = performance.now()
  for (let i = 0; i < values.length; i += step) {
    sum += values[i]
    reads++
  }
  return {sum, reads, ms: performance.now() - start}
}
