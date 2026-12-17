/** For ascending integers with safe sums, return any [i,j] with i < j and sum equal to target, else null. Linear time, constant extra space, no mutations. */
export function pair(values, target) {
  let left = 0, right = values.length - 1
  while (left < right) {
    const sum = values[left] + values[right]
    if (sum === target) return [left, right]
    // Even the largest partner is too small for this left endpoint.
    if (sum < target) left++
    else right--
  }
  return null
}
